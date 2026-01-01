import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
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
import { Target, Calendar } from "lucide-react";
import { useWallet } from "../contexts/WalletContext";
import { formatNaira } from "../lib/utils";

interface CreateGoalDialogProps {
  open: boolean;
  onClose: () => void;
}

export const CreateGoalDialog = ({ open, onClose }: CreateGoalDialogProps) => {
  const { children, createSavingsGoal } = useWallet();
  const [formData, setFormData] = useState({
    name: "",
    childId: "",
    targetAmount: "",
    deadline: "",
    autoDebit: false,
    autoDebitAmount: "",
    autoDebitFrequency: "weekly" as 'daily' | 'weekly' | 'monthly',
  });

  const selectedChild = children.find(c => c.id === formData.childId);

  const handleSubmit = () => {
    if (!formData.name || !formData.childId || !formData.targetAmount || !formData.deadline) {
      return;
    }

    const child = children.find(c => c.id === formData.childId);
    if (!child) return;

    createSavingsGoal({
      name: formData.name,
      childName: child.name,
      childClass: child.class,
      targetAmount: parseFloat(formData.targetAmount),
      deadline: new Date(formData.deadline),
      autoDebit: formData.autoDebit,
      autoDebitAmount: formData.autoDebit ? parseFloat(formData.autoDebitAmount) : undefined,
      autoDebitFrequency: formData.autoDebit ? formData.autoDebitFrequency : undefined,
    });

    setFormData({
      name: "",
      childId: "",
      targetAmount: "",
      deadline: "",
      autoDebit: false,
      autoDebitAmount: "",
      autoDebitFrequency: "weekly",
    });
    onClose();
  };

  const suggestGoalName = (childId: string) => {
    const child = children.find(c => c.id === childId);
    if (child) {
      const term = "Second Term";
      setFormData(prev => ({
        ...prev,
        childId,
        name: `${term} Fees - ${child.name}`,
        targetAmount: child.termFee.toString(),
      }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-4 pt-6 pb-2 sm:px-6">
          <DialogTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Create Savings Goal
          </DialogTitle>
          <DialogDescription>
            Set up a savings goal to save towards your child's school fees.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 px-4 sm:px-6">
          <div className="space-y-4 pb-6">
            <div className="space-y-2">
              <Label>Select Child</Label>
              <Select
                value={formData.childId}
                onValueChange={(value) => suggestGoalName(value)}
              >
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select a child" />
                </SelectTrigger>
                <SelectContent>
                  {children.map((child) => (
                    <SelectItem key={child.id} value={child.id}>
                      {child.name} ({child.class})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedChild && (
              <div className="p-3 bg-muted/50 rounded-lg text-sm">
                <p className="text-muted-foreground">Term Fee: <span className="font-medium text-foreground">{formatNaira(selectedChild.termFee)}</span></p>
                {selectedChild.outstandingBalance > 0 && (
                  <p className="text-destructive">Outstanding: {formatNaira(selectedChild.outstandingBalance)}</p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label>Goal Name</Label>
              <Input
                placeholder="e.g., Second Term Fees - Adaeze"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label>Target Amount (₦)</Label>
              <Input
                type="number"
                placeholder="Enter target amount"
                value={formData.targetAmount}
                onChange={(e) => setFormData(prev => ({ ...prev, targetAmount: e.target.value }))}
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Deadline
              </Label>
              <Input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                min={new Date().toISOString().split('T')[0]}
                className="h-11"
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="pr-3">
                <p className="font-medium">Enable Auto-Save</p>
                <p className="text-xs text-muted-foreground">Automatically save towards this goal</p>
              </div>
              <Switch
                checked={formData.autoDebit}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, autoDebit: checked }))}
              />
            </div>

            {formData.autoDebit && (
              <div className="space-y-4 p-3 bg-muted/30 rounded-lg">
                <div className="space-y-2">
                  <Label>Auto-Save Amount (₦)</Label>
                  <Input
                    type="number"
                    placeholder="Amount to save automatically"
                    value={formData.autoDebitAmount}
                    onChange={(e) => setFormData(prev => ({ ...prev, autoDebitAmount: e.target.value }))}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Frequency</Label>
                  <Select
                    value={formData.autoDebitFrequency}
                    onValueChange={(value: 'daily' | 'weekly' | 'monthly') => 
                      setFormData(prev => ({ ...prev, autoDebitFrequency: value }))
                    }
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            <Button onClick={handleSubmit} className="w-full h-11">
              Create Savings Goal
            </Button>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
