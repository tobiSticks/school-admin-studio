import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  PaymentProvider,
  PaymentProviderConfig,
  PaymentTransaction,
  PaymentRequest,
  PaymentResponse,
  PaymentGatewaySettings,
  PaymentStats,
  PAYMENT_PROVIDERS,
  defaultGatewaySettings,
  PaymentStatus
} from '../types';

interface PaymentGatewayContextType {
  providers: PaymentProviderConfig[];
  transactions: PaymentTransaction[];
  settings: PaymentGatewaySettings;
  stats: PaymentStats;
  isProcessing: boolean;
  
  // Provider management
  updateProvider: (providerId: PaymentProvider, updates: Partial<PaymentProviderConfig>) => void;
  setDefaultProvider: (providerId: PaymentProvider) => void;
  toggleProvider: (providerId: PaymentProvider) => void;
  
  // Payment operations
  initiatePayment: (request: PaymentRequest) => Promise<PaymentResponse>;
  verifyPayment: (reference: string) => Promise<PaymentTransaction | null>;
  refundPayment: (transactionId: string, amount?: number, reason?: string) => Promise<boolean>;
  
  // Transaction management
  getTransaction: (id: string) => PaymentTransaction | undefined;
  getTransactionsByStatus: (status: PaymentStatus) => PaymentTransaction[];
  updateTransactionStatus: (id: string, status: PaymentStatus) => void;
  
  // Settings
  updateSettings: (updates: Partial<PaymentGatewaySettings>) => void;
  
  // Utilities
  calculateFee: (amount: number, provider: PaymentProvider) => number;
  formatCurrency: (amount: number, currency?: string) => string;
}

const PaymentGatewayContext = createContext<PaymentGatewayContextType | undefined>(undefined);

const STORAGE_KEY = 'school_payment_gateway';

const generateMockTransactions = (): PaymentTransaction[] => {
  const statuses: PaymentStatus[] = ['completed', 'completed', 'completed', 'pending', 'failed'];
  const methods = ['card', 'bank_transfer', 'wallet'] as const;
  const providers = ['paystack', 'flutterwave'] as const;
  
  return Array.from({ length: 15 }, (_, i) => {
    const amount = Math.floor(Math.random() * 50000) + 5000;
    const fee = Math.floor(amount * 0.015);
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    
    return {
      id: `txn_${Date.now()}_${i}`,
      reference: `REF${Date.now()}${i}`,
      provider: providers[Math.floor(Math.random() * providers.length)],
      method: methods[Math.floor(Math.random() * methods.length)],
      type: 'wallet_topup',
      amount,
      fee,
      netAmount: amount - fee,
      currency: 'NGN',
      status,
      description: 'Wallet Top-up',
      metadata: {},
      customerName: ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Brown'][Math.floor(Math.random() * 4)],
      customerEmail: 'customer@example.com',
      createdAt: date.toISOString(),
      updatedAt: date.toISOString(),
      paidAt: status === 'completed' ? date.toISOString() : undefined
    };
  });
};

export const PaymentGatewayProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [providers, setProviders] = useState<PaymentProviderConfig[]>(PAYMENT_PROVIDERS);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [settings, setSettings] = useState<PaymentGatewaySettings>(defaultGatewaySettings);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      if (data.providers) setProviders(data.providers);
      if (data.transactions) setTransactions(data.transactions);
      if (data.settings) setSettings(data.settings);
    } else {
      setTransactions(generateMockTransactions());
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ providers, transactions, settings }));
  }, [providers, transactions, settings]);

  const stats: PaymentStats = React.useMemo(() => {
    const successful = transactions.filter(t => t.status === 'completed');
    const failed = transactions.filter(t => t.status === 'failed');
    const totalAmount = successful.reduce((sum, t) => sum + t.amount, 0);
    const totalFees = successful.reduce((sum, t) => sum + t.fee, 0);
    
    return {
      totalTransactions: transactions.length,
      successfulTransactions: successful.length,
      failedTransactions: failed.length,
      totalAmount,
      totalFees,
      averageAmount: successful.length > 0 ? totalAmount / successful.length : 0,
      successRate: transactions.length > 0 ? (successful.length / transactions.length) * 100 : 0
    };
  }, [transactions]);

  const updateProvider = (providerId: PaymentProvider, updates: Partial<PaymentProviderConfig>) => {
    setProviders(prev => prev.map(p => 
      p.id === providerId ? { ...p, ...updates } : p
    ));
  };

  const setDefaultProvider = (providerId: PaymentProvider) => {
    setProviders(prev => prev.map(p => ({
      ...p,
      isDefault: p.id === providerId
    })));
    setSettings(prev => ({ ...prev, defaultProvider: providerId }));
  };

  const toggleProvider = (providerId: PaymentProvider) => {
    setProviders(prev => prev.map(p =>
      p.id === providerId ? { ...p, isActive: !p.isActive } : p
    ));
  };

  const calculateFee = (amount: number, providerId: PaymentProvider): number => {
    const provider = providers.find(p => p.id === providerId);
    if (!provider) return 0;
    
    let fee = (amount * provider.fees.percentage / 100) + provider.fees.fixed;
    if (provider.fees.cap && fee > provider.fees.cap) {
      fee = provider.fees.cap;
    }
    return Math.round(fee);
  };

  const formatCurrency = (amount: number, currency: string = 'NGN'): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0
    }).format(amount);
  };

  const initiatePayment = async (request: PaymentRequest): Promise<PaymentResponse> => {
    setIsProcessing(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const provider = request.provider || settings.defaultProvider;
      const fee = calculateFee(request.amount, provider);
      const reference = `REF${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      
      const transaction: PaymentTransaction = {
        id: `txn_${Date.now()}`,
        reference,
        provider,
        method: request.method,
        type: 'wallet_topup',
        amount: request.amount,
        fee,
        netAmount: request.amount - fee,
        currency: request.currency || settings.defaultCurrency,
        status: 'pending',
        description: request.description,
        metadata: request.metadata || {},
        customerName: request.customerName,
        customerEmail: request.customerEmail,
        customerPhone: request.customerPhone,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      setTransactions(prev => [transaction, ...prev]);
      
      // Simulate successful payment after delay (for demo)
      setTimeout(() => {
        setTransactions(prev => prev.map(t => 
          t.id === transaction.id 
            ? { ...t, status: 'completed', paidAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
            : t
        ));
      }, 3000);
      
      return {
        success: true,
        transaction,
        reference,
        authorizationUrl: `https://checkout.paystack.com/${reference}`
      };
    } catch (error) {
      return {
        success: false,
        error: 'Payment initiation failed'
      };
    } finally {
      setIsProcessing(false);
    }
  };

  const verifyPayment = async (reference: string): Promise<PaymentTransaction | null> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return transactions.find(t => t.reference === reference) || null;
  };

  const refundPayment = async (transactionId: string, amount?: number, reason?: string): Promise<boolean> => {
    setIsProcessing(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const transaction = transactions.find(t => t.id === transactionId);
      if (!transaction || transaction.status !== 'completed') {
        return false;
      }
      
      const refundAmount = amount || transaction.amount;
      const refundTransaction: PaymentTransaction = {
        id: `txn_refund_${Date.now()}`,
        reference: `REF_REFUND_${Date.now()}`,
        provider: transaction.provider,
        method: transaction.method,
        type: 'refund',
        amount: -refundAmount,
        fee: 0,
        netAmount: -refundAmount,
        currency: transaction.currency,
        status: 'completed',
        description: `Refund: ${reason || 'Customer request'}`,
        metadata: { originalTransactionId: transactionId },
        customerName: transaction.customerName,
        customerEmail: transaction.customerEmail,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        paidAt: new Date().toISOString()
      };
      
      setTransactions(prev => {
        const updated = prev.map(t => 
          t.id === transactionId ? { ...t, status: 'refunded' as PaymentStatus } : t
        );
        return [refundTransaction, ...updated];
      });
      
      return true;
    } finally {
      setIsProcessing(false);
    }
  };

  const getTransaction = (id: string) => transactions.find(t => t.id === id);
  
  const getTransactionsByStatus = (status: PaymentStatus) => 
    transactions.filter(t => t.status === status);
  
  const updateTransactionStatus = (id: string, status: PaymentStatus) => {
    setTransactions(prev => prev.map(t =>
      t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t
    ));
  };

  const updateSettings = (updates: Partial<PaymentGatewaySettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  return (
    <PaymentGatewayContext.Provider value={{
      providers,
      transactions,
      settings,
      stats,
      isProcessing,
      updateProvider,
      setDefaultProvider,
      toggleProvider,
      initiatePayment,
      verifyPayment,
      refundPayment,
      getTransaction,
      getTransactionsByStatus,
      updateTransactionStatus,
      updateSettings,
      calculateFee,
      formatCurrency
    }}>
      {children}
    </PaymentGatewayContext.Provider>
  );
};

export const usePaymentGateway = () => {
  const context = useContext(PaymentGatewayContext);
  if (!context) {
    throw new Error('usePaymentGateway must be used within PaymentGatewayProvider');
  }
  return context;
};
