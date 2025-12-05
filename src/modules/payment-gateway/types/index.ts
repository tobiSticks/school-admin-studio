export type PaymentProvider = 'paystack' | 'flutterwave' | 'stripe' | 'manual';
export type PaymentMethod = 'card' | 'bank_transfer' | 'ussd' | 'wallet' | 'cash';
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded' | 'cancelled';
export type TransactionType = 'payment' | 'refund' | 'transfer' | 'wallet_topup' | 'withdrawal';

export interface PaymentProviderConfig {
  id: PaymentProvider;
  name: string;
  logo: string;
  isActive: boolean;
  isDefault: boolean;
  publicKey?: string;
  secretKey?: string;
  webhookSecret?: string;
  testMode: boolean;
  supportedMethods: PaymentMethod[];
  supportedCurrencies: string[];
  fees: {
    percentage: number;
    fixed: number;
    cap?: number;
  };
}

export interface PaymentTransaction {
  id: string;
  reference: string;
  provider: PaymentProvider;
  method: PaymentMethod;
  type: TransactionType;
  amount: number;
  fee: number;
  netAmount: number;
  currency: string;
  status: PaymentStatus;
  description: string;
  metadata: Record<string, any>;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  providerReference?: string;
  providerResponse?: Record<string, any>;
  errorMessage?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRequest {
  amount: number;
  currency?: string;
  method: PaymentMethod;
  provider?: PaymentProvider;
  description: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  metadata?: Record<string, any>;
  callbackUrl?: string;
  redirectUrl?: string;
}

export interface PaymentResponse {
  success: boolean;
  transaction?: PaymentTransaction;
  authorizationUrl?: string;
  accessCode?: string;
  reference?: string;
  error?: string;
}

export interface RefundRequest {
  transactionId: string;
  amount?: number;
  reason: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  isVerified: boolean;
  isPrimary: boolean;
  createdAt: string;
}

export interface VirtualAccount {
  id: string;
  provider: PaymentProvider;
  bankName: string;
  accountNumber: string;
  accountName: string;
  expiresAt?: string;
  isActive: boolean;
  createdAt: string;
}

export interface PaymentGatewaySettings {
  defaultProvider: PaymentProvider;
  defaultCurrency: string;
  autoRetry: boolean;
  retryAttempts: number;
  webhookUrl: string;
  notifyOnSuccess: boolean;
  notifyOnFailure: boolean;
  allowPartialPayments: boolean;
  minimumAmount: number;
  maximumAmount: number;
}

export interface PaymentStats {
  totalTransactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  totalAmount: number;
  totalFees: number;
  averageAmount: number;
  successRate: number;
}

export const PAYMENT_PROVIDERS: PaymentProviderConfig[] = [
  {
    id: 'paystack',
    name: 'Paystack',
    logo: '💳',
    isActive: true,
    isDefault: true,
    testMode: true,
    supportedMethods: ['card', 'bank_transfer', 'ussd'],
    supportedCurrencies: ['NGN', 'GHS', 'ZAR', 'USD'],
    fees: { percentage: 1.5, fixed: 100, cap: 2000 }
  },
  {
    id: 'flutterwave',
    name: 'Flutterwave',
    logo: '🦋',
    isActive: true,
    isDefault: false,
    testMode: true,
    supportedMethods: ['card', 'bank_transfer', 'ussd'],
    supportedCurrencies: ['NGN', 'GHS', 'KES', 'ZAR', 'USD', 'EUR', 'GBP'],
    fees: { percentage: 1.4, fixed: 0 }
  },
  {
    id: 'stripe',
    name: 'Stripe',
    logo: '💠',
    isActive: false,
    isDefault: false,
    testMode: true,
    supportedMethods: ['card'],
    supportedCurrencies: ['USD', 'EUR', 'GBP', 'NGN'],
    fees: { percentage: 2.9, fixed: 30 }
  },
  {
    id: 'manual',
    name: 'Manual/Offline',
    logo: '📝',
    isActive: true,
    isDefault: false,
    testMode: false,
    supportedMethods: ['bank_transfer', 'cash'],
    supportedCurrencies: ['NGN'],
    fees: { percentage: 0, fixed: 0 }
  }
];

export const NIGERIAN_BANKS = [
  { code: '044', name: 'Access Bank' },
  { code: '023', name: 'Citibank Nigeria' },
  { code: '063', name: 'Diamond Bank' },
  { code: '050', name: 'Ecobank Nigeria' },
  { code: '084', name: 'Enterprise Bank' },
  { code: '070', name: 'Fidelity Bank' },
  { code: '011', name: 'First Bank of Nigeria' },
  { code: '214', name: 'First City Monument Bank' },
  { code: '058', name: 'Guaranty Trust Bank' },
  { code: '030', name: 'Heritage Bank' },
  { code: '301', name: 'Jaiz Bank' },
  { code: '082', name: 'Keystone Bank' },
  { code: '526', name: 'Parallex Bank' },
  { code: '076', name: 'Polaris Bank' },
  { code: '101', name: 'Providus Bank' },
  { code: '221', name: 'Stanbic IBTC Bank' },
  { code: '068', name: 'Standard Chartered Bank' },
  { code: '232', name: 'Sterling Bank' },
  { code: '100', name: 'Suntrust Bank' },
  { code: '032', name: 'Union Bank of Nigeria' },
  { code: '033', name: 'United Bank for Africa' },
  { code: '215', name: 'Unity Bank' },
  { code: '035', name: 'Wema Bank' },
  { code: '057', name: 'Zenith Bank' }
];

export const defaultGatewaySettings: PaymentGatewaySettings = {
  defaultProvider: 'paystack',
  defaultCurrency: 'NGN',
  autoRetry: true,
  retryAttempts: 3,
  webhookUrl: '',
  notifyOnSuccess: true,
  notifyOnFailure: true,
  allowPartialPayments: false,
  minimumAmount: 100,
  maximumAmount: 10000000
};
