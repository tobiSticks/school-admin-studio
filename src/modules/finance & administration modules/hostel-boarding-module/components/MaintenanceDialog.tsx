import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MaintenanceRequest, MaintenanceStatus, HostelBlock } from "../types";

interface MaintenanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request?: MaintenanceRequest | null;
  blocks: HostelBlock[];
  onSave: (request: any) => void;
  mode?: "create" | "update";
}

export const MaintenanceDialog = ({ open, onOpenChange, request, blocks, onSave, mode = "create" }: MaintenanceDialogProps) => {
  const [form, setForm] = useState<any>({
    blockId: "", blockName: "", roomNumber: "",
    category: "plumbing", title: "", description: "",
    priority: "medium", status: "pending",
    reportedBy: "", reportedDate: new Date().toISOString().split("T")[0],
    assignedTo: "", estimatedCost: 0, actualCost: 0, notes: "",
  });

  useEffect(() => {
    if (request) {
      setForm({ ...request });
    } else {
      setForm({
        blockId: blocks[0]?.id || "", blockName: blocks[0]?.name || "", roomNumber: "",
        category: "plumbing", title: "", description: "",
        priority: "medium", status: "pending",
        reportedBy: "", reportedDate: new Date().toISOString().split("T")[0],
        assignedTo: "", estimatedCost: 0, notes: "",
      });
    }
  }, [request, open, blocks]);

  const handleBlockChange = (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    setForm({ ...form, blockId, blockName: block?.name || "" });
  };

  const handleSave = () => {
    const data = { ...form, ...(request ? { id: request.id } : {}) };
    if (form.status === "completed" && !form.completedDate) {
      data.completedDate = new Date().toISOString().split("T")[0];
    }
    onSave(data);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{mode === "update" ? "Update Request" : "New Maintenance Request"}</DialogTitle>
          <DialogDescription>{mode === "update" ? "Update maintenance status and details" : "Submit a new maintenance request"}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {mode === "update" && (
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v: MaintenanceStatus) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Block</Label>
              <Select value={form.blockId} onValueChange={handleBlockChange}>
                <SelectTrigger><SelectValue placeholder="Select block" /></SelectTrigger>
                <SelectContent>{blocks.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Room (optional)</Label>
              <Input value={form.roomNumber || ""} onChange={e => setForm({ ...form, roomNumber: e.target.value })} placeholder="e.g. UNT-101" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="plumbing">Plumbing</SelectItem>
                  <SelectItem value="electrical">Electrical</SelectItem>
                  <SelectItem value="furniture">Furniture</SelectItem>
                  <SelectItem value="cleaning">Cleaning</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={v => setForm({ ...form, priority: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Brief title" /></div>
          <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Reported By</Label><Input value={form.reportedBy} onChange={e => setForm({ ...form, reportedBy: e.target.value })} /></div>
            <div className="space-y-2"><Label>Assigned To</Label><Input value={form.assignedTo || ""} onChange={e => setForm({ ...form, assignedTo: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Estimated Cost (₦)</Label><Input type="number" min={0} value={form.estimatedCost || 0} onChange={e => setForm({ ...form, estimatedCost: parseFloat(e.target.value) || 0 })} /></div>
            {mode === "update" && (
              <div className="space-y-2"><Label>Actual Cost (₦)</Label><Input type="number" min={0} value={form.actualCost || 0} onChange={e => setForm({ ...form, actualCost: parseFloat(e.target.value) || 0 })} /></div>
            )}
          </div>
          <div className="space-y-2"><Label>Notes</Label><Textarea value={form.notes || ""} onChange={e => setForm({ ...form, notes: e.target.value })} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={!form.title}>{mode === "update" ? "Update" : "Submit"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
