import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Room, HostelBlock, RoomStatus } from "../types";

interface RoomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room?: Room | null;
  blocks: HostelBlock[];
  onSave: (room: any) => void;
}

export const RoomDialog = ({ open, onOpenChange, room, blocks, onSave }: RoomDialogProps) => {
  const [form, setForm] = useState({
    blockId: "",
    blockName: "",
    roomNumber: "",
    floor: 1,
    capacity: 4,
    occupancy: 0,
    status: "available" as RoomStatus,
    type: "standard" as "standard" | "deluxe" | "suite",
    feePerTerm: 0,
    facilities: [] as string[],
    beds: [] as any[],
  });
  const [facilitiesInput, setFacilitiesInput] = useState("");
  const isEdit = !!room;

  useEffect(() => {
    if (room) {
      setForm({ ...room });
      setFacilitiesInput(room.facilities.join(", "));
    } else {
      setForm({
        blockId: blocks[0]?.id || "",
        blockName: blocks[0]?.name || "",
        roomNumber: "",
        floor: 1,
        capacity: 4,
        occupancy: 0,
        status: "available",
        type: "standard",
        feePerTerm: 0,
        facilities: [],
        beds: [],
      });
      setFacilitiesInput("");
    }
  }, [room, open, blocks]);

  const handleBlockChange = (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    setForm({ ...form, blockId, blockName: block?.name || "" });
  };

  const handleSave = () => {
    const facilities = facilitiesInput.split(",").map(f => f.trim()).filter(Boolean);
    onSave({ ...form, facilities, ...(isEdit && room ? { id: room.id } : {}) });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Room" : "Add New Room"}</DialogTitle>
          <DialogDescription>{isEdit ? "Update room details" : "Create a new room"}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Block</Label>
              <Select value={form.blockId} onValueChange={handleBlockChange}>
                <SelectTrigger><SelectValue placeholder="Select block" /></SelectTrigger>
                <SelectContent>
                  {blocks.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Room Number</Label>
              <Input value={form.roomNumber} onChange={e => setForm({ ...form, roomNumber: e.target.value })} placeholder="e.g. UNT-101" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Floor</Label>
              <Input type="number" min={1} value={form.floor} onChange={e => setForm({ ...form, floor: parseInt(e.target.value) || 1 })} />
            </div>
            <div className="space-y-2">
              <Label>Capacity</Label>
              <Input type="number" min={1} value={form.capacity} onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) || 1 })} />
            </div>
            <div className="space-y-2">
              <Label>Fee/Term (₦)</Label>
              <Input type="number" min={0} value={form.feePerTerm} onChange={e => setForm({ ...form, feePerTerm: parseFloat(e.target.value) || 0 })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v: "standard" | "deluxe" | "suite") => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="deluxe">Deluxe</SelectItem>
                  <SelectItem value="suite">Suite</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v: RoomStatus) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="occupied">Occupied</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="reserved">Reserved</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Facilities (comma-separated)</Label>
            <Input value={facilitiesInput} onChange={e => setFacilitiesInput(e.target.value)} placeholder="Wardrobe, Study Desk, Fan" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={!form.roomNumber || !form.blockId}>{isEdit ? "Update" : "Add Room"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
