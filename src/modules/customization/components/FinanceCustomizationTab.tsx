import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomization } from "../contexts/CustomizationContext";
import { Receipt, Wallet, BarChart3, Package } from "lucide-react";

export const FinanceCustomizationTab = () => {
  const { customization, updateCustomization } = useCustomization();
  const { finance } = customization;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Fees & Invoicing
          </CardTitle>
          <CardDescription>Configure fee management preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Invoice Template</Label>
              <Select
                value={finance.fees.invoiceTemplate}
                onValueChange={(v: 'standard' | 'detailed' | 'minimal') => 
                  updateCustomization('finance', { fees: { invoiceTemplate: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="detailed">Detailed</SelectItem>
                  <SelectItem value="minimal">Minimal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Receipt Template</Label>
              <Select
                value={finance.fees.receiptTemplate}
                onValueChange={(v: 'standard' | 'thermal' | 'a4') => 
                  updateCustomization('finance', { fees: { receiptTemplate: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="thermal">Thermal Printer</SelectItem>
                  <SelectItem value="a4">A4 Format</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Show Fee Breakdown</Label>
              <p className="text-sm text-muted-foreground">Display itemized breakdown on invoices</p>
            </div>
            <Switch
              checked={finance.fees.showBreakdown}
              onCheckedChange={(checked) => updateCustomization('finance', { fees: { showBreakdown: checked } })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Online Payment</Label>
              <p className="text-sm text-muted-foreground">Allow payments via payment gateway</p>
            </div>
            <Switch
              checked={finance.fees.enableOnlinePayment}
              onCheckedChange={(checked) => updateCustomization('finance', { fees: { enableOnlinePayment: checked } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Wallet Settings
          </CardTitle>
          <CardDescription>Configure wallet module preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Minimum Balance</Label>
              <Input
                type="number"
                min={0}
                value={finance.wallet.minBalance}
                onChange={(e) => updateCustomization('finance', { wallet: { minBalance: Number(e.target.value) } })}
              />
            </div>
            <div className="space-y-2">
              <Label>Maximum Balance</Label>
              <Input
                type="number"
                min={0}
                value={finance.wallet.maxBalance}
                onChange={(e) => updateCustomization('finance', { wallet: { maxBalance: Number(e.target.value) } })}
              />
            </div>
            <div className="space-y-2">
              <Label>Low Balance Alert</Label>
              <Input
                type="number"
                min={0}
                value={finance.wallet.lowBalanceAlert}
                onChange={(e) => updateCustomization('finance', { wallet: { lowBalanceAlert: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Auto Top-up</Label>
              <Switch
                checked={finance.wallet.autoTopupEnabled}
                onCheckedChange={(checked) => updateCustomization('finance', { wallet: { autoTopupEnabled: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Transaction History</Label>
              <Switch
                checked={finance.wallet.showTransactionHistory}
                onCheckedChange={(checked) => updateCustomization('finance', { wallet: { showTransactionHistory: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Reports Settings
          </CardTitle>
          <CardDescription>Configure financial reporting preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Default Period</Label>
              <Select
                value={finance.reports.defaultPeriod}
                onValueChange={(v: 'daily' | 'weekly' | 'monthly' | 'yearly') => 
                  updateCustomization('finance', { reports: { defaultPeriod: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Export Format</Label>
              <Select
                value={finance.reports.exportFormat}
                onValueChange={(v: 'pdf' | 'excel') => 
                  updateCustomization('finance', { reports: { exportFormat: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="excel">Excel</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Charts</Label>
              <Switch
                checked={finance.reports.showCharts}
                onCheckedChange={(checked) => updateCustomization('finance', { reports: { showCharts: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Include Projections</Label>
              <Switch
                checked={finance.reports.includeProjections}
                onCheckedChange={(checked) => updateCustomization('finance', { reports: { includeProjections: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Inventory Settings
          </CardTitle>
          <CardDescription>Configure inventory tracking preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Low Stock Threshold</Label>
              <Input
                type="number"
                min={1}
                value={finance.inventory.lowStockThreshold}
                onChange={(e) => updateCustomization('finance', { inventory: { lowStockThreshold: Number(e.target.value) } })}
              />
            </div>
            <div className="space-y-2">
              <Label>Audit Frequency</Label>
              <Select
                value={finance.inventory.auditFrequency}
                onValueChange={(v: 'monthly' | 'quarterly' | 'yearly') => 
                  updateCustomization('finance', { inventory: { auditFrequency: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Track Depreciation</Label>
              <p className="text-sm text-muted-foreground">Calculate asset depreciation over time</p>
            </div>
            <Switch
              checked={finance.inventory.trackDepreciation}
              onCheckedChange={(checked) => updateCustomization('finance', { inventory: { trackDepreciation: checked } })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
