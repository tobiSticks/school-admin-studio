import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { EXAM_BOARD_CONFIG, type ExamBoard, type GeneratedQuestionRaw, type Question } from "../types";

const optionLabels = ["A", "B", "C", "D", "E"] as const;

type QuestionLike = GeneratedQuestionRaw | Question;

function getOptions(q: QuestionLike): (string | null)[] {
  return [q.option_a || null, q.option_b || null, q.option_c || null, q.option_d || null, q.option_e || null];
}

export function exportExamPDF(
  questions: QuestionLike[],
  opts: { examBoard: ExamBoard; subject: string; classLevel: string; title?: string; includeAnswers?: boolean }
) {
  const { examBoard, subject, classLevel, title, includeAnswers = false } = opts;
  const config = EXAM_BOARD_CONFIG[examBoard];
  const doc = new jsPDF();
  let y = 15;

  // Header
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(config.label, 105, y, { align: "center" });
  y += 8;
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(subject.toUpperCase(), 105, y, { align: "center" });
  y += 7;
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
  const timeMap: Record<ExamBoard, string> = { jamb: "60 Minutes", waec: "2 Hours 30 Minutes", neco: "2 Hours", custom: "" };
  if (timeMap[examBoard]) {
    doc.setFontSize(9);
    doc.text(`Time Allowed: ${timeMap[examBoard]}`, 105, y, { align: "center" });
    y += 5;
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

    // Check page space
    if (y > 260) { doc.addPage(); y = 15; }

    // Section header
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

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");

      // Question text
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

      // Marks
      if (q.marks > 1) {
        doc.setFontSize(8);
        doc.setFont("helvetica", "italic");
        doc.text(`[${q.marks} marks]`, 180, y - 2);
      }

      y += 4;
    }

    y += 4;
  }

  // Answer key page
  if (includeAnswers) {
    doc.addPage();
    y = 15;
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("ANSWER KEY", 105, y, { align: "center" });
    y += 10;

    const objectives = questions.filter((q) => q.question_type === "objective");
    if (objectives.length > 0) {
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

    // Theory model answers
    const theories = questions.filter((q) => q.question_type !== "objective" && q.model_answer);
    if (theories.length > 0) {
      y = (doc as any).lastAutoTable?.finalY ?? y + 10;
      y += 10;
      if (y > 260) { doc.addPage(); y = 15; }
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("Model Answers", 15, y);
      y += 8;

      for (const q of theories) {
        if (y > 250) { doc.addPage(); y = 15; }
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(`Q${q.question_number}:`, 15, y);
        y += 5;
        doc.setFont("helvetica", "normal");
        const ansLines = doc.splitTextToSize(q.model_answer || "", 170);
        doc.text(ansLines, 15, y);
        y += ansLines.length * 5 + 4;
      }
    }
  }

  doc.save(`${subject}_${examBoard.toUpperCase()}_${classLevel.replace(/ /g, "_")}.pdf`);
}
