export type PaymentMethod = 'cash' | 'bank_transfer' | 'pos' | 'online' | 'cheque' | 'mobile_money';
export type ReceiptStatus = 'valid' | 'cancelled' | 'duplicate' | 'pending';
export type PaymentType = 'tuition' | 'boarding' | 'transport' | 'uniform' | 'books' | 'exam' | 'pta' | 'development' | 'other';
export type AcademicTerm = 'first' | 'second' | 'third';

export interface FeeItem {
  id: string;
  name: string;
  type: PaymentType;
  amount: number;
  quantity: number;
  subtotal: number;
}

export interface Receipt {
  id: string;
  receiptNumber: string;
  studentId: string;
  studentName: string;
  admissionNumber: string;
  className: string;
  section: string;
  parentName: string;
  parentPhone: string;
  parentEmail?: string;
  
  // Payment details
  feeItems: FeeItem[];
  totalAmount: number;
  amountPaid: number;
  balance: number;
  paymentMethod: PaymentMethod;
  transactionRef?: string;
  bankName?: string;
  chequeNumber?: string;
  
  // Academic info
  academicYear: string;
  term: AcademicTerm;
  
  // Metadata
  issuedBy: string;
  issuedDate: string;
  dueDate?: string;
  status: ReceiptStatus;
  notes?: string;
  
  // Verification
  verificationCode: string;
  qrCode?: string;
  
  // Audit trail
  createdAt: string;
  updatedAt: string;
  cancelledAt?: string;
  cancelledBy?: string;
  cancellationReason?: string;
}

export interface ReceiptTemplate {
  id: string;
  name: string;
  schoolName: string;
  schoolLogo?: string;
  schoolAddress: string;
  schoolPhone: string;
  schoolEmail: string;
  schoolMotto?: string;
  headerColor: string;
  footerText: string;
  showWatermark: boolean;
  isDefault: boolean;
}

export interface ReceiptStats {
  totalReceipts: number;
  totalAmountCollected: number;
  todayReceipts: number;
  todayAmount: number;
  pendingReceipts: number;
  cancelledReceipts: number;
}

export interface ReceiptFilter {
  search?: string;
  status?: ReceiptStatus;
  paymentMethod?: PaymentMethod;
  paymentType?: PaymentType;
  term?: AcademicTerm;
  dateFrom?: string;
  dateTo?: string;
  className?: string;
}

export interface ReceiptContextType {
  receipts: Receipt[];
  stats: ReceiptStats;
  template: ReceiptTemplate;
  filters: ReceiptFilter;
  setFilters: (filters: ReceiptFilter) => void;
  generateReceipt: (data: Partial<Receipt>) => Receipt;
  cancelReceipt: (id: string, reason: string, cancelledBy: string) => void;
  verifyReceipt: (verificationCode: string) => Receipt | null;
  duplicateReceipt: (id: string) => Receipt;
  getReceiptById: (id: string) => Receipt | undefined;
  exportReceipts: (format: 'pdf' | 'excel') => void;
  refreshData: () => void;
}
