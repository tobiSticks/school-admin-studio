import { createContext, useContext, ReactNode } from 'react';
import { useParentWallet } from '../hooks/useParentWallet';
import { Child } from '@/modules/finance & administration modules/wallet-module/types';
import { WalletContextType } from '@/modules/finance & administration modules/wallet-module/types';

const ParentWalletContext = createContext<WalletContextType | undefined>(undefined);

interface ParentWalletProviderProps {
  children: ReactNode;
  parentId: string;
  walletChildren: Child[];
}

export const ParentWalletProvider = ({ children, parentId, walletChildren }: ParentWalletProviderProps) => {
  const wallet = useParentWallet(parentId, walletChildren);

  return (
    <ParentWalletContext.Provider value={wallet}>
      {children}
    </ParentWalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(ParentWalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a ParentWalletProvider');
  }
  return context;
};
