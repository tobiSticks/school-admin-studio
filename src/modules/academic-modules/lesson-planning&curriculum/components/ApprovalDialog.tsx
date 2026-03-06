import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle, XCircle } from "lucide-react";

interface ApprovalDialogProps {
  open: boolean;
  onClose: () => void;
  onApprove: () => Promise<boolean>;
  onReject: (reason: string) => Promise<boolean>;
  planTitle: string;
}

export function ApprovalDialog({ open, onClose, onApprove, onReject, planTitle }: ApprovalDialogProps) {
  const [mode, setMode] = useState<"choose" | "reject">("choose");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const handleApprove = async () => {
    setLoading(true);
    await onApprove();
    setLoading(false);
    onClose();
  };

  const handleReject = async () => {
    if (!reason.trim()) return;
    setLoading(true);
    await onReject(reason);
    setLoading(false);
    setReason("");
    setMode("choose");
    onClose();
  };

  const handleClose = () => {
    setMode("choose");
    setReason("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Review Lesson Plan</DialogTitle>
        </DialogHeader>

        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{planTitle}</span>
        </p>

        {mode === "choose" ? (
          <div className="flex gap-3 mt-4">
            <Button className="flex-1" onClick={handleApprove} disabled={loading}>
              <CheckCircle className="h-4 w-4 mr-2" /> Approve
            </Button>
            <Button variant="destructive" className="flex-1" onClick={() => setMode("reject")} disabled={loading}>
              <XCircle className="h-4 w-4 mr-2" /> Reject
            </Button>
          </div>
        ) : (
          <div className="space-y-3 mt-4">
            <div className="space-y-2">
              <Label>Reason for Rejection *</Label>
              <Textarea value={reason} onChange={e => setReason(e.target.value)} rows={3} placeholder="Provide feedback for the teacher..." />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setMode("choose")}>Back</Button>
              <Button variant="destructive" onClick={handleReject} disabled={loading || !reason.trim()}>
                Confirm Rejection
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
