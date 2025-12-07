export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  flag: string;
  region: string;
}

export const currencies: CurrencyInfo[] = [
  // Africa
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', flag: '🇳🇬', region: 'Africa' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand', flag: '🇿🇦', region: 'Africa' },
  { code: 'EGP', symbol: 'E£', name: 'Egyptian Pound', flag: '🇪🇬', region: 'Africa' },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling', flag: '🇰🇪', region: 'Africa' },
  { code: 'GHS', symbol: 'GH₵', name: 'Ghanaian Cedi', flag: '🇬🇭', region: 'Africa' },
  { code: 'TZS', symbol: 'TSh', name: 'Tanzanian Shilling', flag: '🇹🇿', region: 'Africa' },
  { code: 'UGX', symbol: 'USh', name: 'Ugandan Shilling', flag: '🇺🇬', region: 'Africa' },
  { code: 'MAD', symbol: 'MAD', name: 'Moroccan Dirham', flag: '🇲🇦', region: 'Africa' },
  { code: 'XOF', symbol: 'CFA', name: 'West African CFA Franc', flag: '🌍', region: 'Africa' },
  { code: 'XAF', symbol: 'FCFA', name: 'Central African CFA Franc', flag: '🌍', region: 'Africa' },
  { code: 'ETB', symbol: 'Br', name: 'Ethiopian Birr', flag: '🇪🇹', region: 'Africa' },
  { code: 'RWF', symbol: 'FRw', name: 'Rwandan Franc', flag: '🇷🇼', region: 'Africa' },
  { code: 'ZMW', symbol: 'ZK', name: 'Zambian Kwacha', flag: '🇿🇲', region: 'Africa' },
  { code: 'BWP', symbol: 'P', name: 'Botswana Pula', flag: '🇧🇼', region: 'Africa' },
  { code: 'MUR', symbol: '₨', name: 'Mauritian Rupee', flag: '🇲🇺', region: 'Africa' },
  // Americas
  { code: 'USD', symbol: '$', name: 'US Dollar', flag: '🇺🇸', region: 'Americas' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', flag: '🇨🇦', region: 'Americas' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', flag: '🇧🇷', region: 'Americas' },
  { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso', flag: '🇲🇽', region: 'Americas' },
  { code: 'ARS', symbol: 'AR$', name: 'Argentine Peso', flag: '🇦🇷', region: 'Americas' },
  { code: 'COP', symbol: 'CO$', name: 'Colombian Peso', flag: '🇨🇴', region: 'Americas' },
  { code: 'CLP', symbol: 'CL$', name: 'Chilean Peso', flag: '🇨🇱', region: 'Americas' },
  { code: 'PEN', symbol: 'S/', name: 'Peruvian Sol', flag: '🇵🇪', region: 'Americas' },
  { code: 'UYU', symbol: '$U', name: 'Uruguayan Peso', flag: '🇺🇾', region: 'Americas' },
  { code: 'VES', symbol: 'Bs.', name: 'Venezuelan Bolivar', flag: '🇻🇪', region: 'Americas' },
  { code: 'JMD', symbol: 'J$', name: 'Jamaican Dollar', flag: '🇯🇲', region: 'Americas' },
  { code: 'TTD', symbol: 'TT$', name: 'Trinidad Dollar', flag: '🇹🇹', region: 'Americas' },
  // Europe
  { code: 'EUR', symbol: '€', name: 'Euro', flag: '🇪🇺', region: 'Europe' },
  { code: 'GBP', symbol: '£', name: 'British Pound', flag: '🇬🇧', region: 'Europe' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', flag: '🇨🇭', region: 'Europe' },
  { code: 'SEK', symbol: 'kr', name: 'Swedish Krona', flag: '🇸🇪', region: 'Europe' },
  { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone', flag: '🇳🇴', region: 'Europe' },
  { code: 'DKK', symbol: 'kr', name: 'Danish Krone', flag: '🇩🇰', region: 'Europe' },
  { code: 'PLN', symbol: 'zł', name: 'Polish Zloty', flag: '🇵🇱', region: 'Europe' },
  { code: 'RUB', symbol: '₽', name: 'Russian Ruble', flag: '🇷🇺', region: 'Europe' },
  { code: 'TRY', symbol: '₺', name: 'Turkish Lira', flag: '🇹🇷', region: 'Europe' },
  { code: 'UAH', symbol: '₴', name: 'Ukrainian Hryvnia', flag: '🇺🇦', region: 'Europe' },
  { code: 'CZK', symbol: 'Kč', name: 'Czech Koruna', flag: '🇨🇿', region: 'Europe' },
  { code: 'HUF', symbol: 'Ft', name: 'Hungarian Forint', flag: '🇭🇺', region: 'Europe' },
  { code: 'RON', symbol: 'lei', name: 'Romanian Leu', flag: '🇷🇴', region: 'Europe' },
  { code: 'BGN', symbol: 'лв', name: 'Bulgarian Lev', flag: '🇧🇬', region: 'Europe' },
  { code: 'HRK', symbol: 'kn', name: 'Croatian Kuna', flag: '🇭🇷', region: 'Europe' },
  { code: 'ISK', symbol: 'kr', name: 'Icelandic Krona', flag: '🇮🇸', region: 'Europe' },
  // Asia
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', flag: '🇨🇳', region: 'Asia' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', flag: '🇯🇵', region: 'Asia' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', flag: '🇮🇳', region: 'Asia' },
  { code: 'KRW', symbol: '₩', name: 'South Korean Won', flag: '🇰🇷', region: 'Asia' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', flag: '🇸🇬', region: 'Asia' },
  { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar', flag: '🇭🇰', region: 'Asia' },
  { code: 'TWD', symbol: 'NT$', name: 'Taiwan Dollar', flag: '🇹🇼', region: 'Asia' },
  { code: 'THB', symbol: '฿', name: 'Thai Baht', flag: '🇹🇭', region: 'Asia' },
  { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit', flag: '🇲🇾', region: 'Asia' },
  { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah', flag: '🇮🇩', region: 'Asia' },
  { code: 'PHP', symbol: '₱', name: 'Philippine Peso', flag: '🇵🇭', region: 'Asia' },
  { code: 'VND', symbol: '₫', name: 'Vietnamese Dong', flag: '🇻🇳', region: 'Asia' },
  { code: 'PKR', symbol: '₨', name: 'Pakistani Rupee', flag: '🇵🇰', region: 'Asia' },
  { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka', flag: '🇧🇩', region: 'Asia' },
  { code: 'LKR', symbol: 'Rs', name: 'Sri Lankan Rupee', flag: '🇱🇰', region: 'Asia' },
  { code: 'NPR', symbol: 'रू', name: 'Nepalese Rupee', flag: '🇳🇵', region: 'Asia' },
  { code: 'MMK', symbol: 'K', name: 'Myanmar Kyat', flag: '🇲🇲', region: 'Asia' },
  { code: 'KHR', symbol: '៛', name: 'Cambodian Riel', flag: '🇰🇭', region: 'Asia' },
  { code: 'LAK', symbol: '₭', name: 'Lao Kip', flag: '🇱🇦', region: 'Asia' },
  { code: 'MNT', symbol: '₮', name: 'Mongolian Tugrik', flag: '🇲🇳', region: 'Asia' },
  // Middle East
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', flag: '🇦🇪', region: 'Middle East' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal', flag: '🇸🇦', region: 'Middle East' },
  { code: 'QAR', symbol: 'QR', name: 'Qatari Riyal', flag: '🇶🇦', region: 'Middle East' },
  { code: 'KWD', symbol: 'KD', name: 'Kuwaiti Dinar', flag: '🇰🇼', region: 'Middle East' },
  { code: 'BHD', symbol: 'BD', name: 'Bahraini Dinar', flag: '🇧🇭', region: 'Middle East' },
  { code: 'OMR', symbol: 'OMR', name: 'Omani Rial', flag: '🇴🇲', region: 'Middle East' },
  { code: 'JOD', symbol: 'JD', name: 'Jordanian Dinar', flag: '🇯🇴', region: 'Middle East' },
  { code: 'ILS', symbol: '₪', name: 'Israeli Shekel', flag: '🇮🇱', region: 'Middle East' },
  { code: 'LBP', symbol: 'L£', name: 'Lebanese Pound', flag: '🇱🇧', region: 'Middle East' },
  { code: 'IRR', symbol: '﷼', name: 'Iranian Rial', flag: '🇮🇷', region: 'Middle East' },
  { code: 'IQD', symbol: 'ع.د', name: 'Iraqi Dinar', flag: '🇮🇶', region: 'Middle East' },
  // Oceania
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', flag: '🇦🇺', region: 'Oceania' },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', flag: '🇳🇿', region: 'Oceania' },
  { code: 'FJD', symbol: 'FJ$', name: 'Fijian Dollar', flag: '🇫🇯', region: 'Oceania' },
  { code: 'PGK', symbol: 'K', name: 'Papua New Guinea Kina', flag: '🇵🇬', region: 'Oceania' },
  { code: 'WST', symbol: 'WS$', name: 'Samoan Tala', flag: '🇼🇸', region: 'Oceania' },
];

export const getCurrencyByCode = (code: string): CurrencyInfo | undefined => {
  return currencies.find(c => c.code === code);
};

export const getRegions = (): string[] => {
  return [...new Set(currencies.map(c => c.region))];
};
