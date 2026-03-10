import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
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

interface CreateGoalDialogProps {
  open: boolean;
  onClose: () => void;
}

export const CreateGoalDialog = ({ open, onClose }: CreateGoalDialogProps) => {
  const { createSavingsGoal } = useWallet();
  const [formData, setFormData] = useState({
    name: "",
    childName: "",
    childClass: "",
    targetAmount: "",
    deadline: "",
    autoDebit: false,
    autoDebitAmount: "",
    autoDebitFrequency: "weekly" as string,
  });

  const handleSubmit = async () => {
    if (!formData.name || !formData.targetAmount || !formData.childName) {
      return;
    }

    await createSavingsGoal({
      name: formData.name,
      childName: formData.childName,
      childClass: formData.childClass,
      targetAmount: parseFloat(formData.targetAmount),
      deadline: formData.deadline,
      autoDebit: formData.autoDebit,
      autoDebitAmount: formData.autoDebit ? parseFloat(formData.autoDebitAmount) : undefined,
      autoDebitFrequency: formData.autoDebit ? formData.autoDebitFrequency : undefined,
    });

    setFormData({
      name: "", childName: "", childClass: "", targetAmount: "",
      deadline: "", autoDebit: false, autoDebitAmount: "", autoDebitFrequency: "weekly",
    });
    onClose();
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
              <Label>Child's Name</Label>
              <Input
                placeholder="e.g., Adaeze Okonkwo"
                value={formData.childName}
                onChange={(e) => setFormData(prev => ({ ...prev, childName: e.target.value }))}
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label>Child's Class</Label>
              <Input
                placeholder="e.g., JSS 2A"
                value={formData.childClass}
                onChange={(e) => setFormData(prev => ({ ...prev, childClass: e.target.value }))}
                className="h-11"
              />
            </div>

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
                    onValueChange={(value) => setFormData(prev => ({ ...prev, autoDebitFrequency: value }))}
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
