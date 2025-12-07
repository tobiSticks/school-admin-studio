import { useSettings } from '../contexts/SettingsContext';

export const useCurrency = () => {
  const { settings } = useSettings();
  const { currency, currencySymbol } = settings.finance;

  const formatCurrency = (amount: number): string => {
    return `${currencySymbol}${amount.toLocaleString()}`;
  };

  const formatCurrencyWithCode = (amount: number): string => {
    return `${currencySymbol}${amount.toLocaleString()} ${currency}`;
  };

  return {
    currency,
    currencySymbol,
    formatCurrency,
    formatCurrencyWithCode,
  };
};
