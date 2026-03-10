import jsPDF from 'jspdf';

interface ReceiptData {
  schoolName: string;
  parentName: string;
  childName?: string;
  amount: number;
  reference: string;
  date: string;
  category: string;
  description: string;
  balanceAfter: number;
}

export function generateReceipt(data: ReceiptData) {
  const doc = new jsPDF({ unit: 'mm', format: 'a5' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  let y = 20;

  // Header
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(data.schoolName, pageWidth / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('PAYMENT RECEIPT', pageWidth / 2, y, { align: 'center' });
  y += 4;
  doc.setDrawColor(0, 100, 0);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Receipt details
  const addRow = (label: string, value: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(label, margin, y);
    doc.setFont('helvetica', 'bold');
    doc.text(value, pageWidth - margin, y, { align: 'right' });
    y += 7;
  };

  addRow('Reference:', data.reference);
  addRow('Date:', data.date);
  addRow('Category:', getCategoryLabel(data.category));
  if (data.childName) addRow('Student:', data.childName);
  addRow('Parent/Guardian:', data.parentName);

  y += 3;
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.2);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Amount
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('Amount Paid:', margin, y);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`₦${data.amount.toLocaleString()}`, pageWidth - margin, y, { align: 'right' });
  y += 10;

  addRow('Balance After:', `₦${data.balanceAfter.toLocaleString()}`);

  y += 5;
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Description
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Description:', margin, y);
  y += 5;
  doc.setFont('helvetica', 'italic');
  const splitDesc = doc.splitTextToSize(data.description, pageWidth - 2 * margin);
  doc.text(splitDesc, margin, y);
  y += splitDesc.length * 5 + 10;

  // Footer
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(128, 128, 128);
  doc.text('This is a computer-generated receipt. No signature required.', pageWidth / 2, y, { align: 'center' });
  y += 5;
  doc.text(`Generated on ${new Date().toLocaleString('en-NG')}`, pageWidth / 2, y, { align: 'center' });

  doc.save(`Receipt-${data.reference}.pdf`);
}

function getCategoryLabel(cat: string): string {
  const labels: Record<string, string> = {
    deposit: 'Wallet Deposit',
    withdrawal: 'Withdrawal',
    fee_payment: 'School Fee Payment',
    savings_contribution: 'Savings Contribution',
    refund: 'Refund',
    transfer: 'Transfer',
    interest: 'Interest',
    installment: 'Installment Payment',
  };
  return labels[cat] || cat;
}
