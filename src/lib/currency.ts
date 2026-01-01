// Global currency formatting utility
// This reads from localStorage to get the current currency settings

const STORAGE_KEY = 'app_settings';

interface FinanceSettings {
  currency: string;
  currencySymbol: string;
}

const getFinanceSettings = (): FinanceSettings => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const settings = JSON.parse(stored);
      return {
        currency: settings.finance?.currency || 'NGN',
        currencySymbol: settings.finance?.currencySymbol || '₦',
      };
    }
  } catch {
    // Fall back to defaults
  }
  return { currency: 'NGN', currencySymbol: '₦' };
};

export const formatCurrency = (amount: number): string => {
  const { currencySymbol } = getFinanceSettings();
  return `${currencySymbol}${amount.toLocaleString()}`;
};

export const formatCurrencyWithCode = (amount: number): string => {
  const { currency, currencySymbol } = getFinanceSettings();
  return `${currencySymbol}${amount.toLocaleString()} ${currency}`;
};

export const getCurrencySymbol = (): string => {
  const { currencySymbol } = getFinanceSettings();
  return currencySymbol;
};

export const getCurrencyCode = (): string => {
  const { currency } = getFinanceSettings();
  return currency;
};
