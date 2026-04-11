import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { EXAM_BOARD_CONFIG, EXAM_TYPES, type ExamBoard, type GeneratedQuestionRaw, type Question, type SubQuestion } from "../types";

const optionLabels = ["A", "B", "C", "D", "E"] as const;

type QuestionLike = GeneratedQuestionRaw | Question;

function getOptions(q: QuestionLike): (string | null)[] {
  return [q.option_a || null, q.option_b || null, q.option_c || null, q.option_d || null, q.option_e || null];
}

export function exportExamPDF(
  questions: QuestionLike[],
  opts: {
    examBoard: ExamBoard;
    subject: string;
    classLevel: string;
    title?: string;
    includeAnswers?: boolean;
    schoolName?: string;
    examType?: string;
    timeAllowed?: string;
    instructions?: string;
  }
) {
  const { examBoard, subject, classLevel, title, includeAnswers = false, schoolName, examType, timeAllowed, instructions } = opts;
  const config = EXAM_BOARD_CONFIG[examBoard];
  const doc = new jsPDF();
  let y = 15;

  // School name
  if (schoolName) {
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(schoolName.toUpperCase(), 105, y, { align: "center" });
    y += 7;
  }

  // Exam type
  if (examType) {
    const typeLabel = EXAM_TYPES.find(t => t.value === examType)?.label || examType;
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(typeLabel.toUpperCase(), 105, y, { align: "center" });
    y += 6;
  }

  // Board label
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(config.label, 105, y, { align: "center" });
  y += 8;

  // Subject
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(subject.toUpperCase(), 105, y, { align: "center" });
  y += 7;

  // Class level
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(classLevel, 105, y, { align: "center" });
  y += 6;

  if (title) {
    doc.setFontSize(9);
    doc.text(title, 105, y, { align: "center" });
    y += 5;
  }

  // Time
  const displayTime = timeAllowed || { jamb: "60 Minutes", waec: "2 Hours 30 Minutes", neco: "2 Hours", custom: "" }[examBoard];
  if (displayTime) {
    doc.setFontSize(9);
    doc.text(`Time Allowed: ${displayTime}`, 105, y, { align: "center" });
    y += 5;
  }

  // Instructions
  if (instructions) {
    doc.setFontSize(8);
    doc.setFont("helvetica", "italic");
    const instrLines = doc.splitTextToSize(instructions, 170);
    doc.text(instrLines, 105, y, { align: "center" });
    y += instrLines.length * 4 + 2;
  }

  doc.setLineWidth(0.5);
  doc.line(15, y, 195, y);
  y += 8;

  // Group by section
  const grouped: Record<string, QuestionLike[]> = {};
  questions.forEach((q) => {
    const s = q.section || "A";
    if (!grouped[s]) grouped[s] = [];
    grouped[s].push(q);
  });

  for (const { section, label } of config.sections) {
    const sectionQs = grouped[section];
    if (!sectionQs || sectionQs.length === 0) continue;

    if (y > 260) { doc.addPage(); y = 15; }

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(label, 15, y);
    y += 5;

    if (section === "A") {
      doc.setFontSize(8);
      doc.setFont("helvetica", "italic");
      doc.text("Answer ALL questions. Each question carries 1 mark.", 15, y);
      y += 6;
    } else {
      doc.setFontSize(8);
      doc.setFont("helvetica", "italic");
      doc.text("Show all working clearly.", 15, y);
      y += 6;
    }

    for (const q of sectionQs) {
      if (y > 265) { doc.addPage(); y = 15; }

      // Comprehension passage
      const passageText = (q as any).passage_text;
      if (passageText) {
        doc.setFontSize(9);
        doc.setFont("helvetica", "italic");
        const passageLines = doc.splitTextToSize(`Passage: ${passageText}`, 170);
        doc.text(passageLines, 15, y);
        y += passageLines.length * 4 + 4;
        if (y > 265) { doc.addPage(); y = 15; }
      }

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");

      const qText = `${q.question_number}. ${q.question_text}`;
      const lines = doc.splitTextToSize(qText, 170);
      doc.text(lines, 15, y);
      y += lines.length * 5;

      // Options for objectives
      if (q.question_type === "objective") {
        const options = getOptions(q);
        for (let i = 0; i < options.length; i++) {
          if (!options[i]) continue;
          if (y > 275) { doc.addPage(); y = 15; }
          const optText = `   (${optionLabels[i]}) ${options[i]}`;
          const optLines = doc.splitTextToSize(optText, 160);
          doc.text(optLines, 20, y);
          y += optLines.length * 4.5;
        }
      }

      // Sub-questions for theory
      const subQs = (q as any).sub_questions as SubQuestion[] | undefined;
      if (subQs && subQs.length > 0) {
        for (const sq of subQs) {
          if (y > 275) { doc.addPage(); y = 15; }
          const sqText = `   (${sq.label}) ${sq.text}`;
          const sqLines = doc.splitTextToSize(sqText, 160);
          doc.text(sqLines, 20, y);
          y += sqLines.length * 4.5;
          doc.setFontSize(8);
          doc.text(`[${sq.marks} marks]`, 175, y - 2);
          doc.setFontSize(10);
        }
      }

      // Marks
      if (q.marks > 1 && (!subQs || subQs.length === 0)) {
        doc.setFontSize(8);
        doc.setFont("helvetica", "italic");
        doc.text(`[${q.marks} marks]`, 180, y - 2);
      }

      y += 4;
    }

    y += 4;
  }

  // Answer key page (only if includeAnswers)
  if (includeAnswers) {
    doc.addPage();
    y = 15;
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("MARKING SCHEME", 105, y, { align: "center" });
    y += 10;

    const objectives = questions.filter((q) => q.question_type === "objective");
    if (objectives.length > 0) {
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Objective Answers", 15, y);
      y += 6;
      const tableData = objectives.map((q) => [String(q.question_number), q.correct_answer || ""]);
      autoTable(doc, {
        startY: y,
        head: [["Q", "Answer"]],
        body: tableData,
        theme: "grid",
        styles: { fontSize: 9, cellPadding: 2 },
        headStyles: { fillColor: [60, 60, 60] },
        columnStyles: { 0: { cellWidth: 20 }, 1: { cellWidth: 20 } },
      });
    }

    const theories = questions.filter((q) => q.question_type !== "objective" && (q.model_answer || ((q as any).sub_questions?.length > 0)));
    if (theories.length > 0) {
      y = (doc as any).lastAutoTable?.finalY ?? y + 10;
      y += 10;
      if (y > 260) { doc.addPage(); y = 15; }
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("Theory / Essay Model Answers", 15, y);
      y += 8;

      for (const q of theories) {
        if (y > 250) { doc.addPage(); y = 15; }
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(`Q${q.question_number}:`, 15, y);
        y += 5;
        doc.setFont("helvetica", "normal");

        // Sub-question answers
        const subQs = (q as any).sub_questions as SubQuestion[] | undefined;
        if (subQs && subQs.length > 0) {
          for (const sq of subQs) {
            if (y > 260) { doc.addPage(); y = 15; }
            doc.setFont("helvetica", "bold");
            doc.text(`(${sq.label})`, 15, y);
            doc.setFont("helvetica", "normal");
            if (sq.model_answer) {
              const sqLines = doc.splitTextToSize(sq.model_answer, 160);
              doc.text(sqLines, 25, y);
              y += sqLines.length * 5 + 2;
            } else {
              y += 5;
            }
          }
        }

        if (q.model_answer) {
          const ansLines = doc.splitTextToSize(q.model_answer || "", 170);
          doc.text(ansLines, 15, y);
          y += ansLines.length * 5 + 4;
        }
      }
    }
  }

  const suffix = includeAnswers ? "MarkingScheme" : "StudentPaper";
  doc.save(`${subject}_${examBoard.toUpperCase()}_${classLevel.replace(/ /g, "_")}_${suffix}.pdf`);
}
