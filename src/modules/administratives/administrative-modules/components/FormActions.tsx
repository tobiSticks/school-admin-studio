import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eye, Save, History } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface HistoryItem {
  timestamp: string;
  staffName: string;
  action: string;
}

const FormActions = () => {
  const [updateHistory] = useState<HistoryItem[]>([
    {
      timestamp: "2025-10-13 10:00",
      staffName: "Admin",
      action: "Initial Form Submission",
    },
    {
      timestamp: "2025-10-14 14:30",
      staffName: "Admin",
      action: "Updated Picture Added",
    },
  ]);

  const handleUpdate = () => {
    toast.success("Form updated successfully");
  };

  const handlePreview = () => {
    toast.info("Opening form preview...");
  };

  return (
    <Card className="p-6">
      <div className="flex flex-wrap gap-4">
        <Button onClick={handleUpdate} className="flex-1 md:flex-none">
          <Save className="mr-2 h-4 w-4" />
          Update Form
        </Button>
        <Button onClick={handlePreview} variant="outline" className="flex-1 md:flex-none">
          <Eye className="mr-2 h-4 w-4" />
          Preview Form
        </Button>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="flex-1 md:flex-none">
              <History className="mr-2 h-4 w-4" />
              Update History
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Form Update History</DialogTitle>
            </DialogHeader>
            <ScrollArea className="max-h-[400px] pr-4">
              <div className="space-y-4">
                {updateHistory.map((item, index) => (
                  <div
                    key={index}
                    className="border-l-2 border-primary pl-4 py-2"
                  >
                    <p className="font-medium text-card-foreground">{item.action}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.staffName} • {item.timestamp}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>
    </Card>
  );
};

export default FormActions;
