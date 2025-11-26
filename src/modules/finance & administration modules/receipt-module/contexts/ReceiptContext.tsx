import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Receipt, ReceiptContextType, ReceiptFilter, ReceiptStats, ReceiptTemplate } from '../types';
import { mockReceipts, mockStats, mockTemplate } from '../data/mockData';
import { toast } from 'sonner';

const ReceiptContext = createContext<ReceiptContextType | undefined>(undefined);

export function ReceiptProvider({ children }: { children: ReactNode }) {
  const [receipts, setReceipts] = useState<Receipt[]>(mockReceipts);
  const [stats, setStats] = useState<ReceiptStats>(mockStats);
  const [template] = useState<ReceiptTemplate>(mockTemplate);
  const [filters, setFilters] = useState<ReceiptFilter>({});

  const generateReceiptNumber = () => {
    const year = new Date().getFullYear();
    const count = receipts.length + 1;
    return `RCP-${year}-${String(count).padStart(6, '0')}`;
  };

  const generateVerificationCode = () => {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  };

  const generateReceipt = (data: Partial<Receipt>): Receipt => {
    const now = new Date().toISOString();
    const totalAmount = data.feeItems?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
    
    const newReceipt: Receipt = {
      id: String(receipts.length + 1),
      receiptNumber: generateReceiptNumber(),
      studentId: data.studentId || '',
      studentName: data.studentName || '',
      admissionNumber: data.admissionNumber || '',
      className: data.className || '',
      section: data.section || '',
      parentName: data.parentName || '',
      parentPhone: data.parentPhone || '',
      parentEmail: data.parentEmail,
      feeItems: data.feeItems || [],
      totalAmount,
      amountPaid: data.amountPaid || totalAmount,
      balance: totalAmount - (data.amountPaid || totalAmount),
      paymentMethod: data.paymentMethod || 'cash',
      transactionRef: data.transactionRef,
      bankName: data.bankName,
      chequeNumber: data.chequeNumber,
      academicYear: data.academicYear || '2024/2025',
      term: data.term || 'first',
      issuedBy: data.issuedBy || 'System',
      issuedDate: now,
      dueDate: data.dueDate,
      status: 'valid',
      notes: data.notes,
      verificationCode: generateVerificationCode(),
      createdAt: now,
      updatedAt: now,
    };

    setReceipts(prev => [newReceipt, ...prev]);
    setStats(prev => ({
      ...prev,
      totalReceipts: prev.totalReceipts + 1,
      totalAmountCollected: prev.totalAmountCollected + newReceipt.amountPaid,
      todayReceipts: prev.todayReceipts + 1,
      todayAmount: prev.todayAmount + newReceipt.amountPaid,
    }));

    toast.success(`Receipt ${newReceipt.receiptNumber} generated successfully`);
    return newReceipt;
  };

  const cancelReceipt = (id: string, reason: string, cancelledBy: string) => {
    setReceipts(prev => prev.map(receipt => {
      if (receipt.id === id) {
        return {
          ...receipt,
          status: 'cancelled' as const,
          cancelledAt: new Date().toISOString(),
          cancelledBy,
          cancellationReason: reason,
          updatedAt: new Date().toISOString(),
        };
      }
      return receipt;
    }));

    setStats(prev => ({
      ...prev,
      cancelledReceipts: prev.cancelledReceipts + 1,
    }));

    toast.success('Receipt cancelled successfully');
  };

  const verifyReceipt = (verificationCode: string): Receipt | null => {
    const receipt = receipts.find(r => r.verificationCode === verificationCode);
    return receipt || null;
  };

  const duplicateReceipt = (id: string): Receipt => {
    const original = receipts.find(r => r.id === id);
    if (!original) {
      throw new Error('Receipt not found');
    }

    const duplicated = generateReceipt({
      ...original,
      notes: `Duplicate of ${original.receiptNumber}`,
    });

    return duplicated;
  };

  const getReceiptById = (id: string): Receipt | undefined => {
    return receipts.find(r => r.id === id);
  };

  const exportReceipts = (format: 'pdf' | 'excel') => {
    toast.success(`Exporting receipts to ${format.toUpperCase()}...`);
    // Implementation would go here
  };

  const refreshData = () => {
    toast.success('Data refreshed');
  };

  const value: ReceiptContextType = {
    receipts,
    stats,
    template,
    filters,
    setFilters,
    generateReceipt,
    cancelReceipt,
    verifyReceipt,
    duplicateReceipt,
    getReceiptById,
    exportReceipts,
    refreshData,
  };

  return (
    <ReceiptContext.Provider value={value}>
      {children}
    </ReceiptContext.Provider>
  );
}

export function useReceipt() {
  const context = useContext(ReceiptContext);
  if (context === undefined) {
    throw new Error('useReceipt must be used within a ReceiptProvider');
  }
  return context;
}
