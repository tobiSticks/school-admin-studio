import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { TimetableEntry, SchoolLevel, LEVEL_PERIODS, DAYS } from "../types/timetable";

interface ExportOptions {
  level: SchoolLevel;
  className: string;
  arm: string;
  term: string;
  academicYear: string;
}

export function exportTimetablePDF(entries: TimetableEntry[], opts: ExportOptions) {
  const { level, className, arm, term, academicYear } = opts;
  const doc = new jsPDF({ orientation: "landscape" });
  const periods = LEVEL_PERIODS[level];

  // Header
  let y = 15;
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(`${className} — Arm ${arm}`, 148, y, { align: "center" });
  y += 7;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`${term} • ${academicYear} • ${level.charAt(0).toUpperCase() + level.slice(1)} Level`, 148, y, { align: "center" });
  y += 8;

  // Build table data
  const head = [["Time", ...DAYS]];
  const body: string[][] = [];

  for (const slot of periods) {
    const timeCol = `${slot.start_time}\n${slot.end_time}`;
    if (slot.is_break) {
      body.push([timeCol, ...DAYS.map(() => slot.break_label || "BREAK")]);
    } else {
      const cells = DAYS.map(day => {
        const entry = entries.find(e => e.day_of_week === day && e.period_number === slot.period_number);
        if (!entry?.subject) return "";
        let text = entry.subject;
        if (entry.teacher_name) text += `\n${entry.teacher_name}`;
        if (entry.classroom) text += `\n${entry.classroom}`;
        return text;
      });
      body.push([timeCol, ...cells]);
    }
  }

  autoTable(doc, {
    startY: y,
    head,
    body,
    theme: "grid",
    styles: { fontSize: 7, cellPadding: 2, valign: "middle", halign: "center" },
    headStyles: { fillColor: [60, 60, 60], textColor: [255, 255, 255], fontStyle: "bold" },
    columnStyles: { 0: { cellWidth: 22, fontStyle: "bold" } },
    didParseCell: (data) => {
      // Style break rows
      if (data.section === "body" && data.row.index !== undefined) {
        const slot = periods[data.row.index];
        if (slot?.is_break) {
          data.cell.styles.fillColor = [230, 230, 230];
          data.cell.styles.fontStyle = "italic";
        }
      }
    },
  });

  doc.save(`Timetable_${className}_Arm${arm}_${term.replace(/ /g, "")}_${academicYear.replace("/", "-")}.pdf`);
}
