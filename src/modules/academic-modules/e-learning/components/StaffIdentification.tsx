import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User } from "lucide-react";
import { useState } from "react";

interface StaffIdentificationProps {
  staffName: string;
  onUpdate: (name: string) => void;
}

export const StaffIdentification = ({ staffName, onUpdate }: StaffIdentificationProps) => {
  const [tempName, setTempName] = useState(staffName);
  const [open, setOpen] = useState(false);

  const handleSave = () => {
    if (tempName.trim()) {
      onUpdate(tempName.trim());
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <User className="h-4 w-4" />
          {staffName || "Set Staff Name"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Staff Identification</DialogTitle>
          <DialogDescription>
            Set your name to track who performs actions in the system
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="staff-name">Your Name</Label>
            <Input
              id="staff-name"
              placeholder="Enter your full name"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
            />
          </div>
          <Button onClick={handleSave} className="w-full">
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
