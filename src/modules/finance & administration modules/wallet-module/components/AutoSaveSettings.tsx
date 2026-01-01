import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Settings, Repeat, Calendar } from "lucide-react";
import { useState } from "react";
import { useWallet } from "../contexts/WalletContext";
import { formatNaira, formatDate, getCurrencySymbol } from "../lib/utils";

export const AutoSaveSettings = () => {
  const { autoSaveSettings, bankAccounts, updateAutoSave } = useWallet();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    enabled: autoSaveSettings.enabled,
    amount: autoSaveSettings.amount.toString(),
    frequency: autoSaveSettings.frequency,
    sourceAccount: autoSaveSettings.sourceAccount || "",
  });

  const handleSave = () => {
    updateAutoSave({
      enabled: formData.enabled,
      amount: parseFloat(formData.amount),
      frequency: formData.frequency,
      sourceAccount: formData.sourceAccount,
    });
    setIsEditing(false);
  };

  const sourceAccount = bankAccounts.find(a => a.id === autoSaveSettings.sourceAccount);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Auto-Save Settings
          </CardTitle>
          {!isEditing && (
            <Button size="sm" variant="outline" onClick={() => setIsEditing(true)}>
              Edit
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">Enable Auto-Save</p>
                <p className="text-xs text-muted-foreground">Automatically save to wallet</p>
              </div>
              <Switch
                checked={formData.enabled}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, enabled: checked }))}
              />
            </div>

            {formData.enabled && (
              <>
                <div className="space-y-2">
                  <Label>Amount ({getCurrencySymbol()})</Label>
                  <Input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Frequency</Label>
                  <Select
                    value={formData.frequency}
                    onValueChange={(value: 'daily' | 'weekly' | 'monthly') => 
                      setFormData(prev => ({ ...prev, frequency: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Source Account</Label>
                  <Select
                    value={formData.sourceAccount}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, sourceAccount: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                      {bankAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.bankName} - ****{account.accountNumber.slice(-4)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsEditing(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSave} className="flex-1">
                Save Changes
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Repeat className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Auto-Save</span>
              </div>
              <span className={`text-sm font-medium ${autoSaveSettings.enabled ? 'text-green-600' : 'text-muted-foreground'}`}>
                {autoSaveSettings.enabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>

            {autoSaveSettings.enabled && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Amount</span>
                  <span className="text-sm font-medium">{formatNaira(autoSaveSettings.amount)}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Frequency</span>
                  <span className="text-sm font-medium capitalize">{autoSaveSettings.frequency}</span>
                </div>

                {sourceAccount && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Source</span>
                    <span className="text-sm font-medium">
                      {sourceAccount.bankName} ****{sourceAccount.accountNumber.slice(-4)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Next Debit</span>
                  </div>
                  <span className="text-sm font-medium">{formatDate(autoSaveSettings.nextDebitDate)}</span>
                </div>
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
