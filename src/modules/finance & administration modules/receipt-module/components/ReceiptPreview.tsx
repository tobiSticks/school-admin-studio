import React, { useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Printer, Download, X, CheckCircle, XCircle } from 'lucide-react';
import { Receipt } from '../types';
import { useReceipt } from '../contexts/ReceiptContext';
import { formatCurrency, formatDate, formatDateTime, getTermLabel, getPaymentMethodLabel, numberToWords, getStatusColor } from '../lib/utils';
import { getCurrencySymbol } from '@/lib/currency';

interface ReceiptPreviewProps {
  receipt: Receipt | null;
  open: boolean;
  onClose: () => void;
}

export function ReceiptPreview({ receipt, open, onClose }: ReceiptPreviewProps) {
  const { template } = useReceipt();
  const printRef = useRef<HTMLDivElement>(null);

  if (!receipt) return null;

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt - ${receipt.receiptNumber}</title>
          <style>
            @media print {
              body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
              .no-print { display: none; }
            }
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; border-bottom: 2px solid #1e40af; padding-bottom: 20px; margin-bottom: 20px; }
            .school-name { font-size: 24px; font-weight: bold; color: #1e40af; }
            .school-motto { font-style: italic; color: #666; }
            .receipt-title { font-size: 18px; font-weight: bold; margin-top: 10px; text-transform: uppercase; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; }
            .info-item { padding: 5px 0; }
            .info-label { font-weight: bold; color: #333; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background-color: #f5f5f5; font-weight: bold; }
            .amount { text-align: right; }
            .total-row { font-weight: bold; background-color: #f0f9ff; }
            .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; }
            .verification { background-color: #f5f5f5; padding: 10px; border-radius: 5px; text-align: center; margin-top: 20px; }
            .amount-words { font-style: italic; margin-top: 10px; }
            .status-valid { color: green; }
            .status-cancelled { color: red; text-decoration: line-through; }
            .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 100px; color: rgba(0,0,0,0.05); pointer-events: none; }
            .cancelled-stamp { color: red; font-size: 48px; transform: rotate(-15deg); position: absolute; top: 40%; left: 30%; border: 5px solid red; padding: 10px 20px; }
          </style>
        </head>
        <body>
          ${receipt.status === 'cancelled' ? '<div class="cancelled-stamp">CANCELLED</div>' : ''}
          ${template.showWatermark ? '<div class="watermark">PAID</div>' : ''}
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Receipt Preview</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div ref={printRef} className="bg-white p-6 border rounded-lg">
          {/* Header */}
          <div className="text-center border-b-2 border-primary pb-6 mb-6">
            <h1 className="text-2xl font-bold text-primary">{template.schoolName}</h1>
            {template.schoolMotto && (
              <p className="text-muted-foreground italic">"{template.schoolMotto}"</p>
            )}
            <p className="text-sm text-muted-foreground">{template.schoolAddress}</p>
            <p className="text-sm text-muted-foreground">
              Tel: {template.schoolPhone} | Email: {template.schoolEmail}
            </p>
            <div className="mt-4">
              <h2 className="text-lg font-bold uppercase tracking-wider">Payment Receipt</h2>
              <Badge className={getStatusColor(receipt.status)}>{receipt.status.toUpperCase()}</Badge>
            </div>
          </div>

          {/* Receipt Info */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p><span className="font-semibold">Receipt No:</span> {receipt.receiptNumber}</p>
              <p><span className="font-semibold">Date:</span> {formatDateTime(receipt.issuedDate)}</p>
              <p><span className="font-semibold">Academic Year:</span> {receipt.academicYear}</p>
              <p><span className="font-semibold">Term:</span> {getTermLabel(receipt.term)}</p>
            </div>
            <div>
              <p><span className="font-semibold">Student:</span> {receipt.studentName}</p>
              <p><span className="font-semibold">Admission No:</span> {receipt.admissionNumber}</p>
              <p><span className="font-semibold">Class:</span> {receipt.className} {receipt.section}</p>
              <p><span className="font-semibold">Parent/Guardian:</span> {receipt.parentName}</p>
            </div>
          </div>

          {/* Fee Items Table */}
          <table className="w-full border-collapse mb-6">
            <thead>
              <tr className="bg-muted">
                <th className="border p-3 text-left">S/N</th>
                <th className="border p-3 text-left">Description</th>
                <th className="border p-3 text-right">Amount ({getCurrencySymbol()})</th>
                <th className="border p-3 text-center">Qty</th>
                <th className="border p-3 text-right">Subtotal ({getCurrencySymbol()})</th>
              </tr>
            </thead>
            <tbody>
              {receipt.feeItems.map((item, index) => (
                <tr key={item.id}>
                  <td className="border p-3">{index + 1}</td>
                  <td className="border p-3">{item.name}</td>
                  <td className="border p-3 text-right">{formatCurrency(item.amount)}</td>
                  <td className="border p-3 text-center">{item.quantity}</td>
                  <td className="border p-3 text-right">{formatCurrency(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-muted font-bold">
                <td colSpan={4} className="border p-3 text-right">Total Amount:</td>
                <td className="border p-3 text-right">{formatCurrency(receipt.totalAmount)}</td>
              </tr>
              <tr className="font-bold">
                <td colSpan={4} className="border p-3 text-right">Amount Paid:</td>
                <td className="border p-3 text-right text-green-600">{formatCurrency(receipt.amountPaid)}</td>
              </tr>
              {receipt.balance > 0 && (
                <tr className="font-bold">
                  <td colSpan={4} className="border p-3 text-right">Balance Due:</td>
                  <td className="border p-3 text-right text-red-600">{formatCurrency(receipt.balance)}</td>
                </tr>
              )}
            </tfoot>
          </table>

          {/* Amount in Words */}
          <div className="bg-muted p-3 rounded mb-6">
            <p className="italic">
              <span className="font-semibold">Amount in Words:</span> {numberToWords(receipt.amountPaid)}
            </p>
          </div>

          {/* Payment Details */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p><span className="font-semibold">Payment Method:</span> {getPaymentMethodLabel(receipt.paymentMethod)}</p>
              {receipt.transactionRef && (
                <p><span className="font-semibold">Transaction Ref:</span> {receipt.transactionRef}</p>
              )}
              {receipt.bankName && (
                <p><span className="font-semibold">Bank:</span> {receipt.bankName}</p>
              )}
              {receipt.chequeNumber && (
                <p><span className="font-semibold">Cheque No:</span> {receipt.chequeNumber}</p>
              )}
            </div>
            <div>
              <p><span className="font-semibold">Issued By:</span> {receipt.issuedBy}</p>
              {receipt.notes && (
                <p><span className="font-semibold">Notes:</span> {receipt.notes}</p>
              )}
            </div>
          </div>

          {/* Cancellation Notice */}
          {receipt.status === 'cancelled' && (
            <div className="bg-red-50 border border-red-200 p-4 rounded mb-6">
              <div className="flex items-center gap-2 text-red-800 font-bold mb-2">
                <XCircle className="h-5 w-5" />
                This receipt has been cancelled
              </div>
              <p className="text-red-700 text-sm">
                <span className="font-semibold">Cancelled on:</span> {formatDateTime(receipt.cancelledAt || '')}
              </p>
              <p className="text-red-700 text-sm">
                <span className="font-semibold">Cancelled by:</span> {receipt.cancelledBy}
              </p>
              <p className="text-red-700 text-sm">
                <span className="font-semibold">Reason:</span> {receipt.cancellationReason}
              </p>
            </div>
          )}

          {/* Verification */}
          <div className="bg-muted p-4 rounded text-center mb-6">
            <p className="font-semibold">Verification Code</p>
            <p className="text-2xl font-mono tracking-widest">{receipt.verificationCode}</p>
            <p className="text-xs text-muted-foreground mt-2">
              Verify this receipt at {template.schoolEmail} or call {template.schoolPhone}
            </p>
          </div>

          {/* Footer */}
          <div className="text-center text-sm text-muted-foreground border-t pt-4">
            <p>{template.footerText}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
