import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatCurrency } from '@/lib/currency';

function addHeader(doc: jsPDF, title: string) {
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 20);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 28);
  doc.setDrawColor(0, 0, 0);
  doc.line(14, 32, 196, 32);
}

interface TrialBalanceRow {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
}

export function exportTrialBalancePDF(rows: TrialBalanceRow[], totalDebits: number, totalCredits: number) {
  const doc = new jsPDF();
  addHeader(doc, 'Trial Balance');

  autoTable(doc, {
    startY: 38,
    head: [['Code', 'Account', 'Debit (₦)', 'Credit (₦)']],
    body: [
      ...rows.map(r => [r.accountCode, r.accountName, r.debit > 0 ? formatCurrency(r.debit) : '—', r.credit > 0 ? formatCurrency(r.credit) : '—']),
      ['', 'TOTAL', formatCurrency(totalDebits), formatCurrency(totalCredits)],
    ],
    styles: { fontSize: 9 },
    headStyles: { fillColor: [41, 128, 185] },
    footStyles: { fontStyle: 'bold' },
  });

  doc.save('trial-balance.pdf');
}

interface AccountRow {
  id: string;
  name: string;
  balance: number | string;
}

export function exportProfitLossPDF(
  revenueAccounts: AccountRow[],
  expenseAccounts: AccountRow[],
  totalRevenue: number,
  totalExpenses: number
) {
  const doc = new jsPDF();
  addHeader(doc, 'Profit & Loss Statement');

  const body: any[] = [
    [{ content: 'REVENUE', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [220, 255, 220] } }],
    ...revenueAccounts.map(a => [a.name, formatCurrency(Number(a.balance))]),
    [{ content: 'Total Revenue', styles: { fontStyle: 'bold' } }, { content: formatCurrency(totalRevenue), styles: { fontStyle: 'bold' } }],
    [{ content: '', colSpan: 2 }],
    [{ content: 'EXPENSES', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [255, 220, 220] } }],
    ...expenseAccounts.map(a => [a.name, formatCurrency(Number(a.balance))]),
    [{ content: 'Total Expenses', styles: { fontStyle: 'bold' } }, { content: formatCurrency(totalExpenses), styles: { fontStyle: 'bold' } }],
    [{ content: '', colSpan: 2 }],
    [{ content: 'NET INCOME', styles: { fontStyle: 'bold', fontSize: 11 } }, { content: formatCurrency(totalRevenue - totalExpenses), styles: { fontStyle: 'bold', fontSize: 11 } }],
  ];

  autoTable(doc, {
    startY: 38,
    head: [['Description', 'Amount (₦)']],
    body,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [41, 128, 185] },
    columnStyles: { 1: { halign: 'right' } },
  });

  doc.save('profit-loss-statement.pdf');
}

export function exportBalanceSheetPDF(
  assetAccounts: AccountRow[],
  liabilityAccounts: AccountRow[],
  equityAccounts: AccountRow[],
  totalAssets: number,
  totalLiabilities: number,
  totalEquity: number
) {
  const doc = new jsPDF();
  addHeader(doc, 'Balance Sheet');

  const body: any[] = [
    [{ content: 'ASSETS', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [220, 235, 255] } }],
    ...assetAccounts.map(a => [a.name, formatCurrency(Number(a.balance))]),
    [{ content: 'Total Assets', styles: { fontStyle: 'bold' } }, { content: formatCurrency(totalAssets), styles: { fontStyle: 'bold' } }],
    [{ content: '', colSpan: 2 }],
    [{ content: 'LIABILITIES', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [255, 235, 220] } }],
    ...liabilityAccounts.map(a => [a.name, formatCurrency(Number(a.balance))]),
    [{ content: 'Total Liabilities', styles: { fontStyle: 'bold' } }, { content: formatCurrency(totalLiabilities), styles: { fontStyle: 'bold' } }],
    [{ content: '', colSpan: 2 }],
    [{ content: 'EQUITY', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [235, 255, 235] } }],
    ...equityAccounts.map(a => [a.name, formatCurrency(Number(a.balance))]),
    [{ content: 'Total Equity', styles: { fontStyle: 'bold' } }, { content: formatCurrency(totalEquity), styles: { fontStyle: 'bold' } }],
    [{ content: '', colSpan: 2 }],
    [{ content: 'LIABILITIES + EQUITY', styles: { fontStyle: 'bold', fontSize: 11 } }, { content: formatCurrency(totalLiabilities + totalEquity), styles: { fontStyle: 'bold', fontSize: 11 } }],
  ];

  autoTable(doc, {
    startY: 38,
    head: [['Description', 'Amount (₦)']],
    body,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [41, 128, 185] },
    columnStyles: { 1: { halign: 'right' } },
  });

  doc.save('balance-sheet.pdf');
}
