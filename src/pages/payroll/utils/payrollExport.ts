import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { formatCurrency } from "@/lib/currency";

interface PayrollRecord {
  staff_name: string;
  portal_role: string;
  designation: string;
  basic_salary: number;
  housing_allowance: number;
  transport_allowance: number;
  meal_allowance: number;
  other_allowances: number;
  gross_salary: number;
  tax_deduction: number;
  pension_deduction: number;
  loan_deduction: number;
  other_deductions: number;
  total_deductions: number;
  net_salary: number;
  status: string;
  bank_name?: string;
  account_number?: string;
  payment_date?: string;
}

export function exportPayslipPDF(staff: PayrollRecord, month: string, year: string, schoolName?: string) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text(schoolName || "School Management System", pageWidth / 2, 20, { align: "center" });
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("PAYSLIP", pageWidth / 2, 28, { align: "center" });
  doc.setFontSize(10);
  doc.text(`${month} ${year}`, pageWidth / 2, 34, { align: "center" });

  // Line
  doc.setDrawColor(200);
  doc.line(14, 38, pageWidth - 14, 38);

  // Employee details
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("Employee Details", 14, 46);
  doc.setFont("helvetica", "normal");
  doc.text(`Name: ${staff.staff_name}`, 14, 53);
  doc.text(`Role: ${staff.portal_role.replace(/_/g, " ")}`, 14, 59);
  doc.text(`Designation: ${staff.designation}`, 14, 65);
  if (staff.bank_name) {
    doc.text(`Bank: ${staff.bank_name}`, pageWidth / 2, 53);
    doc.text(`Account: ${staff.account_number || "N/A"}`, pageWidth / 2, 59);
  }
  doc.text(`Status: ${staff.status.charAt(0).toUpperCase() + staff.status.slice(1)}`, pageWidth / 2, 65);

  // Earnings table
  autoTable(doc, {
    startY: 72,
    head: [["Earnings", "Amount"]],
    body: [
      ["Basic Salary", formatCurrency(staff.basic_salary)],
      ["Housing Allowance", formatCurrency(staff.housing_allowance)],
      ["Transport Allowance", formatCurrency(staff.transport_allowance)],
      ["Meal Allowance", formatCurrency(staff.meal_allowance)],
      ["Other Allowances", formatCurrency(staff.other_allowances)],
      ["Gross Salary", formatCurrency(staff.gross_salary)],
    ],
    theme: "grid",
    headStyles: { fillColor: [34, 139, 34], fontStyle: "bold" },
    columnStyles: { 1: { halign: "right" } },
    margin: { left: 14, right: pageWidth / 2 + 2 },
  });

  // Deductions table
  autoTable(doc, {
    startY: 72,
    head: [["Deductions", "Amount"]],
    body: [
      ["Tax (PAYE)", formatCurrency(staff.tax_deduction)],
      ["Pension", formatCurrency(staff.pension_deduction)],
      ["Loan", formatCurrency(staff.loan_deduction)],
      ["Other", formatCurrency(staff.other_deductions)],
      ["Total Deductions", formatCurrency(staff.total_deductions)],
    ],
    theme: "grid",
    headStyles: { fillColor: [220, 53, 69], fontStyle: "bold" },
    columnStyles: { 1: { halign: "right" } },
    margin: { left: pageWidth / 2 + 2, right: 14 },
  });

  // Net salary
  const finalY = (doc as any).lastAutoTable?.finalY || 140;
  doc.setFillColor(240, 248, 240);
  doc.rect(14, finalY + 8, pageWidth - 28, 16, "F");
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Net Salary:", 20, finalY + 19);
  doc.text(formatCurrency(staff.net_salary), pageWidth - 20, finalY + 19, { align: "right" });

  // Footer
  doc.setFontSize(8);
  doc.setFont("helvetica", "italic");
  doc.text("This is a computer-generated document.", pageWidth / 2, finalY + 34, { align: "center" });

  doc.save(`Payslip_${staff.staff_name.replace(/\s+/g, "_")}_${month}_${year}.pdf`);
}

export function exportPayrollTablePDF(data: PayrollRecord[], month: string, year: string, schoolName?: string) {
  const doc = new jsPDF({ orientation: "landscape" });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(schoolName || "School Management System", pageWidth / 2, 16, { align: "center" });
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(`Payroll Sheet — ${month} ${year}`, pageWidth / 2, 23, { align: "center" });

  autoTable(doc, {
    startY: 30,
    head: [["S/N", "Staff Name", "Role", "Basic", "Allowances", "Gross", "Tax", "Pension", "Loan", "Other Ded.", "Total Ded.", "Net Salary", "Status"]],
    body: data.map((s, i) => [
      i + 1,
      s.staff_name,
      s.portal_role.replace(/_/g, " "),
      formatCurrency(s.basic_salary),
      formatCurrency(s.housing_allowance + s.transport_allowance + s.meal_allowance + s.other_allowances),
      formatCurrency(s.gross_salary),
      formatCurrency(s.tax_deduction),
      formatCurrency(s.pension_deduction),
      formatCurrency(s.loan_deduction),
      formatCurrency(s.other_deductions),
      formatCurrency(s.total_deductions),
      formatCurrency(s.net_salary),
      s.status.charAt(0).toUpperCase() + s.status.slice(1),
    ]),
    theme: "grid",
    headStyles: { fillColor: [30, 64, 175], fontStyle: "bold", fontSize: 7 },
    bodyStyles: { fontSize: 7 },
    columnStyles: { 0: { halign: "center", cellWidth: 12 } },
    foot: [[
      "", "TOTAL", "", 
      formatCurrency(data.reduce((s, p) => s + p.basic_salary, 0)),
      formatCurrency(data.reduce((s, p) => s + p.housing_allowance + p.transport_allowance + p.meal_allowance + p.other_allowances, 0)),
      formatCurrency(data.reduce((s, p) => s + p.gross_salary, 0)),
      formatCurrency(data.reduce((s, p) => s + p.tax_deduction, 0)),
      formatCurrency(data.reduce((s, p) => s + p.pension_deduction, 0)),
      formatCurrency(data.reduce((s, p) => s + p.loan_deduction, 0)),
      formatCurrency(data.reduce((s, p) => s + p.other_deductions, 0)),
      formatCurrency(data.reduce((s, p) => s + p.total_deductions, 0)),
      formatCurrency(data.reduce((s, p) => s + p.net_salary, 0)),
      "",
    ]],
    footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: "bold", fontSize: 7 },
  });

  doc.save(`Payroll_Sheet_${month}_${year}.pdf`);
}

export function exportPayrollExcel(data: PayrollRecord[], month: string, year: string) {
  const rows = data.map((s, i) => ({
    "S/N": i + 1,
    "Staff Name": s.staff_name,
    "Role": s.portal_role.replace(/_/g, " "),
    "Basic Salary": s.basic_salary,
    "Housing": s.housing_allowance,
    "Transport": s.transport_allowance,
    "Meal": s.meal_allowance,
    "Other Allowances": s.other_allowances,
    "Gross Salary": s.gross_salary,
    "Tax (PAYE)": s.tax_deduction,
    "Pension": s.pension_deduction,
    "Loan": s.loan_deduction,
    "Other Deductions": s.other_deductions,
    "Total Deductions": s.total_deductions,
    "Net Salary": s.net_salary,
    "Status": s.status.charAt(0).toUpperCase() + s.status.slice(1),
    "Bank": s.bank_name || "",
    "Account No.": s.account_number || "",
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `${month} ${year}`);
  XLSX.writeFile(wb, `Payroll_${month}_${year}.xlsx`);
}
