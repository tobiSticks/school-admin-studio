import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { HostelBlock, GenderType } from "../types";

interface BlockDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  block?: HostelBlock | null;
  onSave: (block: Omit<HostelBlock, "id"> | { id: string } & Partial<HostelBlock>) => void;
}

const emptyBlock = {
  name: "",
  code: "",
  gender: "male" as GenderType,
  floors: 1,
  totalRooms: 0,
  occupiedRooms: 0,
  capacity: 0,
  currentOccupancy: 0,
  matron: "",
  description: "",
  facilities: [] as string[],
};

export const BlockDialog = ({ open, onOpenChange, block, onSave }: BlockDialogProps) => {
  const [form, setForm] = useState(emptyBlock);
  const [facilitiesInput, setFacilitiesInput] = useState("");
  const isEdit = !!block;

  useEffect(() => {
    if (block) {
      setForm({ ...emptyBlock, ...block });
      setFacilitiesInput(block.facilities.join(", "));
    } else {
      setForm(emptyBlock);
      setFacilitiesInput("");
    }
  }, [block, open]);

  const handleSave = () => {
    const facilities = facilitiesInput.split(",").map(f => f.trim()).filter(Boolean);
    const data = { ...form, facilities };
    if (isEdit && block) {
      onSave({ ...data, id: block.id });
    } else {
      onSave(data);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Block" : "Add New Block"}</DialogTitle>
          <DialogDescription>{isEdit ? "Update block details" : "Create a new hostel block"}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Block Name</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Unity Block" />
            </div>
            <div className="space-y-2">
              <Label>Block Code</Label>
              <Input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="e.g. UNT" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Gender</Label>
              <Select value={form.gender} onValueChange={(v: GenderType) => setForm({ ...form, gender: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="mixed">Mixed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Floors</Label>
              <Input type="number" min={1} value={form.floors} onChange={e => setForm({ ...form, floors: parseInt(e.target.value) || 1 })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Total Rooms</Label>
              <Input type="number" min={0} value={form.totalRooms} onChange={e => setForm({ ...form, totalRooms: parseInt(e.target.value) || 0 })} />
            </div>
            <div className="space-y-2">
              <Label>Capacity</Label>
              <Input type="number" min={0} value={form.capacity} onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) || 0 })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Matron/Patron</Label>
            <Input value={form.matron || ""} onChange={e => setForm({ ...form, matron: e.target.value })} placeholder="Name of matron or patron" />
          </div>
          <div className="space-y-2">
            <Label>Facilities (comma-separated)</Label>
            <Input value={facilitiesInput} onChange={e => setFacilitiesInput(e.target.value)} placeholder="Common Room, Study Area, Laundry" />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Block description" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={!form.name || !form.code}>{isEdit ? "Update" : "Add Block"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
