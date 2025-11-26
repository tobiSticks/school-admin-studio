import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useReceipt } from '../contexts/ReceiptContext';
import { Receipt } from '../types';
import { formatCurrency, formatDateTime, getStatusColor, getPaymentMethodLabel, getTermLabel } from '../lib/utils';

interface VerifyReceiptProps {
  onViewReceipt: (receipt: Receipt) => void;
}

export function VerifyReceipt({ onViewReceipt }: VerifyReceiptProps) {
  const { verifyReceipt } = useReceipt();
  const [code, setCode] = useState('');
  const [result, setResult] = useState<{ found: boolean; receipt: Receipt | null } | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleVerify = () => {
    if (!code.trim()) return;
    
    setIsSearching(true);
    
    // Simulate verification delay
    setTimeout(() => {
      const receipt = verifyReceipt(code.trim().toUpperCase());
      setResult({ found: !!receipt, receipt });
      setIsSearching(false);
    }, 500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleVerify();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Verify Receipt
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex gap-3">
          <Input
            placeholder="Enter verification code (e.g., A1B2C3D4)"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            onKeyPress={handleKeyPress}
            className="flex-1 font-mono uppercase"
            maxLength={10}
          />
          <Button onClick={handleVerify} disabled={!code.trim() || isSearching}>
            {isSearching ? 'Verifying...' : 'Verify'}
          </Button>
        </div>

        {result && (
          <div className="mt-6">
            {result.found && result.receipt ? (
              <div className="space-y-4">
                <div className={`p-4 rounded-lg flex items-center gap-3 ${
                  result.receipt.status === 'valid' 
                    ? 'bg-green-50 border border-green-200' 
                    : 'bg-red-50 border border-red-200'
                }`}>
                  {result.receipt.status === 'valid' ? (
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  ) : (
                    <XCircle className="h-8 w-8 text-red-600" />
                  )}
                  <div>
                    <h3 className={`font-bold ${
                      result.receipt.status === 'valid' ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {result.receipt.status === 'valid' ? 'Valid Receipt' : 'Cancelled Receipt'}
                    </h3>
                    <p className={`text-sm ${
                      result.receipt.status === 'valid' ? 'text-green-700' : 'text-red-700'
                    }`}>
                      Receipt #{result.receipt.receiptNumber}
                    </p>
                  </div>
                  <Badge className={`ml-auto ${getStatusColor(result.receipt.status)}`}>
                    {result.receipt.status.toUpperCase()}
                  </Badge>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <h4 className="font-semibold">Student Information</h4>
                    <div className="text-sm space-y-1">
                      <p><span className="text-muted-foreground">Name:</span> {result.receipt.studentName}</p>
                      <p><span className="text-muted-foreground">Admission No:</span> {result.receipt.admissionNumber}</p>
                      <p><span className="text-muted-foreground">Class:</span> {result.receipt.className} {result.receipt.section}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold">Payment Information</h4>
                    <div className="text-sm space-y-1">
                      <p><span className="text-muted-foreground">Amount Paid:</span> <span className="font-medium">{formatCurrency(result.receipt.amountPaid)}</span></p>
                      <p><span className="text-muted-foreground">Method:</span> {getPaymentMethodLabel(result.receipt.paymentMethod)}</p>
                      <p><span className="text-muted-foreground">Date:</span> {formatDateTime(result.receipt.issuedDate)}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold">Academic Information</h4>
                    <div className="text-sm space-y-1">
                      <p><span className="text-muted-foreground">Academic Year:</span> {result.receipt.academicYear}</p>
                      <p><span className="text-muted-foreground">Term:</span> {getTermLabel(result.receipt.term)}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold">Balance</h4>
                    <div className="text-sm space-y-1">
                      <p><span className="text-muted-foreground">Total Amount:</span> {formatCurrency(result.receipt.totalAmount)}</p>
                      <p>
                        <span className="text-muted-foreground">Outstanding:</span>{' '}
                        <span className={result.receipt.balance > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                          {formatCurrency(result.receipt.balance)}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {result.receipt.status === 'cancelled' && (
                  <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                    <h4 className="font-semibold text-red-800 mb-2">Cancellation Details</h4>
                    <div className="text-sm text-red-700 space-y-1">
                      <p><span className="text-red-800">Cancelled on:</span> {formatDateTime(result.receipt.cancelledAt || '')}</p>
                      <p><span className="text-red-800">Cancelled by:</span> {result.receipt.cancelledBy}</p>
                      <p><span className="text-red-800">Reason:</span> {result.receipt.cancellationReason}</p>
                    </div>
                  </div>
                )}

                <Button onClick={() => onViewReceipt(result.receipt!)} className="w-full">
                  View Full Receipt
                </Button>
              </div>
            ) : (
              <div className="p-6 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
                <AlertCircle className="h-8 w-8 text-yellow-600" />
                <div>
                  <h3 className="font-bold text-yellow-800">Receipt Not Found</h3>
                  <p className="text-sm text-yellow-700">
                    No receipt found with verification code: <span className="font-mono">{code}</span>
                  </p>
                  <p className="text-xs text-yellow-600 mt-1">
                    Please check the code and try again, or contact the school's finance office.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="text-sm text-muted-foreground">
          <p className="font-medium mb-1">How to verify:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Locate the verification code on the receipt</li>
            <li>Enter the code in the field above</li>
            <li>Click "Verify" to check the receipt authenticity</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
