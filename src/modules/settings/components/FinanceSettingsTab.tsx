import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "../contexts/SettingsContext";
import { Wallet, Receipt, CreditCard, Percent } from "lucide-react";

export const FinanceSettingsTab = () => {
  const { settings, updateSettings } = useSettings();
  const { finance } = settings;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Currency & Payment
          </CardTitle>
          <CardDescription>Configure currency and payment settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                value={finance.currency}
                onValueChange={(value) => {
                  const currencies: Record<string, { symbol: string; name: string }> = {
                    // Africa
                    NGN: { symbol: '₦', name: 'Nigerian Naira' },
                    ZAR: { symbol: 'R', name: 'South African Rand' },
                    EGP: { symbol: 'E£', name: 'Egyptian Pound' },
                    KES: { symbol: 'KSh', name: 'Kenyan Shilling' },
                    GHS: { symbol: 'GH₵', name: 'Ghanaian Cedi' },
                    TZS: { symbol: 'TSh', name: 'Tanzanian Shilling' },
                    UGX: { symbol: 'USh', name: 'Ugandan Shilling' },
                    MAD: { symbol: 'MAD', name: 'Moroccan Dirham' },
                    XOF: { symbol: 'CFA', name: 'West African CFA Franc' },
                    XAF: { symbol: 'FCFA', name: 'Central African CFA Franc' },
                    // Americas
                    USD: { symbol: '$', name: 'US Dollar' },
                    CAD: { symbol: 'C$', name: 'Canadian Dollar' },
                    BRL: { symbol: 'R$', name: 'Brazilian Real' },
                    MXN: { symbol: 'MX$', name: 'Mexican Peso' },
                    ARS: { symbol: 'AR$', name: 'Argentine Peso' },
                    COP: { symbol: 'CO$', name: 'Colombian Peso' },
                    CLP: { symbol: 'CL$', name: 'Chilean Peso' },
                    PEN: { symbol: 'S/', name: 'Peruvian Sol' },
                    // Europe
                    EUR: { symbol: '€', name: 'Euro' },
                    GBP: { symbol: '£', name: 'British Pound' },
                    CHF: { symbol: 'CHF', name: 'Swiss Franc' },
                    SEK: { symbol: 'kr', name: 'Swedish Krona' },
                    NOK: { symbol: 'kr', name: 'Norwegian Krone' },
                    DKK: { symbol: 'kr', name: 'Danish Krone' },
                    PLN: { symbol: 'zł', name: 'Polish Zloty' },
                    RUB: { symbol: '₽', name: 'Russian Ruble' },
                    TRY: { symbol: '₺', name: 'Turkish Lira' },
                    UAH: { symbol: '₴', name: 'Ukrainian Hryvnia' },
                    CZK: { symbol: 'Kč', name: 'Czech Koruna' },
                    HUF: { symbol: 'Ft', name: 'Hungarian Forint' },
                    RON: { symbol: 'lei', name: 'Romanian Leu' },
                    // Asia
                    CNY: { symbol: '¥', name: 'Chinese Yuan' },
                    JPY: { symbol: '¥', name: 'Japanese Yen' },
                    INR: { symbol: '₹', name: 'Indian Rupee' },
                    KRW: { symbol: '₩', name: 'South Korean Won' },
                    SGD: { symbol: 'S$', name: 'Singapore Dollar' },
                    HKD: { symbol: 'HK$', name: 'Hong Kong Dollar' },
                    TWD: { symbol: 'NT$', name: 'Taiwan Dollar' },
                    THB: { symbol: '฿', name: 'Thai Baht' },
                    MYR: { symbol: 'RM', name: 'Malaysian Ringgit' },
                    IDR: { symbol: 'Rp', name: 'Indonesian Rupiah' },
                    PHP: { symbol: '₱', name: 'Philippine Peso' },
                    VND: { symbol: '₫', name: 'Vietnamese Dong' },
                    PKR: { symbol: '₨', name: 'Pakistani Rupee' },
                    BDT: { symbol: '৳', name: 'Bangladeshi Taka' },
                    LKR: { symbol: 'Rs', name: 'Sri Lankan Rupee' },
                    NPR: { symbol: 'रू', name: 'Nepalese Rupee' },
                    // Middle East
                    AED: { symbol: 'د.إ', name: 'UAE Dirham' },
                    SAR: { symbol: '﷼', name: 'Saudi Riyal' },
                    QAR: { symbol: 'QR', name: 'Qatari Riyal' },
                    KWD: { symbol: 'KD', name: 'Kuwaiti Dinar' },
                    BHD: { symbol: 'BD', name: 'Bahraini Dinar' },
                    OMR: { symbol: 'OMR', name: 'Omani Rial' },
                    JOD: { symbol: 'JD', name: 'Jordanian Dinar' },
                    ILS: { symbol: '₪', name: 'Israeli Shekel' },
                    // Oceania
                    AUD: { symbol: 'A$', name: 'Australian Dollar' },
                    NZD: { symbol: 'NZ$', name: 'New Zealand Dollar' },
                    FJD: { symbol: 'FJ$', name: 'Fijian Dollar' },
                  };
                  updateSettings('finance', { 
                    currency: value, 
                    currencySymbol: currencies[value]?.symbol || value 
                  });
                }}
              >
                <SelectTrigger id="currency">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {/* Africa */}
                  <SelectItem value="NGN">🇳🇬 Nigerian Naira (₦)</SelectItem>
                  <SelectItem value="ZAR">🇿🇦 South African Rand (R)</SelectItem>
                  <SelectItem value="EGP">🇪🇬 Egyptian Pound (E£)</SelectItem>
                  <SelectItem value="KES">🇰🇪 Kenyan Shilling (KSh)</SelectItem>
                  <SelectItem value="GHS">🇬🇭 Ghanaian Cedi (GH₵)</SelectItem>
                  <SelectItem value="TZS">🇹🇿 Tanzanian Shilling (TSh)</SelectItem>
                  <SelectItem value="UGX">🇺🇬 Ugandan Shilling (USh)</SelectItem>
                  <SelectItem value="MAD">🇲🇦 Moroccan Dirham (MAD)</SelectItem>
                  <SelectItem value="XOF">🌍 West African CFA (CFA)</SelectItem>
                  <SelectItem value="XAF">🌍 Central African CFA (FCFA)</SelectItem>
                  {/* Americas */}
                  <SelectItem value="USD">🇺🇸 US Dollar ($)</SelectItem>
                  <SelectItem value="CAD">🇨🇦 Canadian Dollar (C$)</SelectItem>
                  <SelectItem value="BRL">🇧🇷 Brazilian Real (R$)</SelectItem>
                  <SelectItem value="MXN">🇲🇽 Mexican Peso (MX$)</SelectItem>
                  <SelectItem value="ARS">🇦🇷 Argentine Peso (AR$)</SelectItem>
                  <SelectItem value="COP">🇨🇴 Colombian Peso (CO$)</SelectItem>
                  <SelectItem value="CLP">🇨🇱 Chilean Peso (CL$)</SelectItem>
                  <SelectItem value="PEN">🇵🇪 Peruvian Sol (S/)</SelectItem>
                  {/* Europe */}
                  <SelectItem value="EUR">🇪🇺 Euro (€)</SelectItem>
                  <SelectItem value="GBP">🇬🇧 British Pound (£)</SelectItem>
                  <SelectItem value="CHF">🇨🇭 Swiss Franc (CHF)</SelectItem>
                  <SelectItem value="SEK">🇸🇪 Swedish Krona (kr)</SelectItem>
                  <SelectItem value="NOK">🇳🇴 Norwegian Krone (kr)</SelectItem>
                  <SelectItem value="DKK">🇩🇰 Danish Krone (kr)</SelectItem>
                  <SelectItem value="PLN">🇵🇱 Polish Zloty (zł)</SelectItem>
                  <SelectItem value="RUB">🇷🇺 Russian Ruble (₽)</SelectItem>
                  <SelectItem value="TRY">🇹🇷 Turkish Lira (₺)</SelectItem>
                  <SelectItem value="UAH">🇺🇦 Ukrainian Hryvnia (₴)</SelectItem>
                  <SelectItem value="CZK">🇨🇿 Czech Koruna (Kč)</SelectItem>
                  <SelectItem value="HUF">🇭🇺 Hungarian Forint (Ft)</SelectItem>
                  <SelectItem value="RON">🇷🇴 Romanian Leu (lei)</SelectItem>
                  {/* Asia */}
                  <SelectItem value="CNY">🇨🇳 Chinese Yuan (¥)</SelectItem>
                  <SelectItem value="JPY">🇯🇵 Japanese Yen (¥)</SelectItem>
                  <SelectItem value="INR">🇮🇳 Indian Rupee (₹)</SelectItem>
                  <SelectItem value="KRW">🇰🇷 South Korean Won (₩)</SelectItem>
                  <SelectItem value="SGD">🇸🇬 Singapore Dollar (S$)</SelectItem>
                  <SelectItem value="HKD">🇭🇰 Hong Kong Dollar (HK$)</SelectItem>
                  <SelectItem value="TWD">🇹🇼 Taiwan Dollar (NT$)</SelectItem>
                  <SelectItem value="THB">🇹🇭 Thai Baht (฿)</SelectItem>
                  <SelectItem value="MYR">🇲🇾 Malaysian Ringgit (RM)</SelectItem>
                  <SelectItem value="IDR">🇮🇩 Indonesian Rupiah (Rp)</SelectItem>
                  <SelectItem value="PHP">🇵🇭 Philippine Peso (₱)</SelectItem>
                  <SelectItem value="VND">🇻🇳 Vietnamese Dong (₫)</SelectItem>
                  <SelectItem value="PKR">🇵🇰 Pakistani Rupee (₨)</SelectItem>
                  <SelectItem value="BDT">🇧🇩 Bangladeshi Taka (৳)</SelectItem>
                  <SelectItem value="LKR">🇱🇰 Sri Lankan Rupee (Rs)</SelectItem>
                  <SelectItem value="NPR">🇳🇵 Nepalese Rupee (रू)</SelectItem>
                  {/* Middle East */}
                  <SelectItem value="AED">🇦🇪 UAE Dirham (د.إ)</SelectItem>
                  <SelectItem value="SAR">🇸🇦 Saudi Riyal (﷼)</SelectItem>
                  <SelectItem value="QAR">🇶🇦 Qatari Riyal (QR)</SelectItem>
                  <SelectItem value="KWD">🇰🇼 Kuwaiti Dinar (KD)</SelectItem>
                  <SelectItem value="BHD">🇧🇭 Bahraini Dinar (BD)</SelectItem>
                  <SelectItem value="OMR">🇴🇲 Omani Rial (OMR)</SelectItem>
                  <SelectItem value="JOD">🇯🇴 Jordanian Dinar (JD)</SelectItem>
                  <SelectItem value="ILS">🇮🇱 Israeli Shekel (₪)</SelectItem>
                  {/* Oceania */}
                  <SelectItem value="AUD">🇦🇺 Australian Dollar (A$)</SelectItem>
                  <SelectItem value="NZD">🇳🇿 New Zealand Dollar (NZ$)</SelectItem>
                  <SelectItem value="FJD">🇫🇯 Fijian Dollar (FJ$)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="gracePeriod">Payment Grace Period (days)</Label>
              <Input
                id="gracePeriod"
                type="number"
                min={0}
                value={finance.paymentGracePeriod}
                onChange={(e) => updateSettings('finance', { paymentGracePeriod: Number(e.target.value) })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Percent className="h-5 w-5" />
            Fee Policies
          </CardTitle>
          <CardDescription>Configure late fees and partial payments</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="lateFee">Late Fee Percentage (%)</Label>
              <Input
                id="lateFee"
                type="number"
                min={0}
                max={100}
                value={finance.lateFeePercentage}
                onChange={(e) => updateSettings('finance', { lateFeePercentage: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minPartial">Minimum Partial Payment ({finance.currencySymbol})</Label>
              <Input
                id="minPartial"
                type="number"
                min={0}
                value={finance.minimumPartialPayment}
                onChange={(e) => updateSettings('finance', { minimumPartialPayment: Number(e.target.value) })}
                disabled={!finance.partialPaymentAllowed}
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Allow Partial Payments</Label>
              <p className="text-sm text-muted-foreground">
                Enable students to pay fees in installments
              </p>
            </div>
            <Switch
              checked={finance.partialPaymentAllowed}
              onCheckedChange={(checked) => updateSettings('finance', { partialPaymentAllowed: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Document Prefixes
          </CardTitle>
          <CardDescription>Configure receipt and invoice numbering</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="receiptPrefix">Receipt Prefix</Label>
              <Input
                id="receiptPrefix"
                value={finance.receiptPrefix}
                onChange={(e) => updateSettings('finance', { receiptPrefix: e.target.value.toUpperCase() })}
                placeholder="RCP"
                maxLength={5}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoicePrefix">Invoice Prefix</Label>
              <Input
                id="invoicePrefix"
                value={finance.invoicePrefix}
                onChange={(e) => updateSettings('finance', { invoicePrefix: e.target.value.toUpperCase() })}
                placeholder="INV"
                maxLength={5}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Wallet Settings
          </CardTitle>
          <CardDescription>Configure parent wallet functionality</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Wallet System</Label>
              <p className="text-sm text-muted-foreground">
                Allow parents to use wallet for payments
              </p>
            </div>
            <Switch
              checked={finance.walletEnabled}
              onCheckedChange={(checked) => updateSettings('finance', { walletEnabled: checked })}
            />
          </div>
          
          {finance.walletEnabled && (
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Auto-Deduct from Wallet</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically deduct fees from wallet balance
                </p>
              </div>
              <Switch
                checked={finance.autoDeductFromWallet}
                onCheckedChange={(checked) => updateSettings('finance', { autoDeductFromWallet: checked })}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
