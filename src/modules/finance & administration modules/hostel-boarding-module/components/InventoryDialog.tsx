import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { HostelInventory, HostelBlock } from "../types";

interface InventoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: HostelInventory | null;
  blocks: HostelBlock[];
  onSave: (item: any) => void;
}

export const InventoryDialog = ({ open, onOpenChange, item, blocks, onSave }: InventoryDialogProps) => {
  const [form, setForm] = useState<any>({
    itemName: "", category: "furniture", quantity: 0, minQuantity: 0,
    blockId: "", location: "", condition: "new",
    lastUpdated: new Date().toISOString().split("T")[0],
  });
  const isEdit = !!item;

  useEffect(() => {
    if (item) {
      setForm({ ...item });
    } else {
      setForm({
        itemName: "", category: "furniture", quantity: 0, minQuantity: 0,
        blockId: "", location: "", condition: "new",
        lastUpdated: new Date().toISOString().split("T")[0],
      });
    }
  }, [item, open]);

  const handleSave = () => {
    onSave({ ...form, lastUpdated: new Date().toISOString().split("T")[0], ...(isEdit && item ? { id: item.id } : {}) });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Update Item" : "Add Inventory Item"}</DialogTitle>
          <DialogDescription>{isEdit ? "Update inventory details" : "Add a new item to inventory"}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Item Name</Label><Input value={form.itemName} onChange={e => setForm({ ...form, itemName: e.target.value })} /></div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="furniture">Furniture</SelectItem>
                  <SelectItem value="bedding">Bedding</SelectItem>
                  <SelectItem value="electronics">Electronics</SelectItem>
                  <SelectItem value="cleaning">Cleaning</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Quantity</Label><Input type="number" min={0} value={form.quantity} onChange={e => setForm({ ...form, quantity: parseInt(e.target.value) || 0 })} /></div>
            <div className="space-y-2"><Label>Min Quantity</Label><Input type="number" min={0} value={form.minQuantity} onChange={e => setForm({ ...form, minQuantity: parseInt(e.target.value) || 0 })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Location</Label><Input value={form.location || ""} onChange={e => setForm({ ...form, location: e.target.value })} /></div>
            <div className="space-y-2">
              <Label>Condition</Label>
              <Select value={form.condition} onValueChange={v => setForm({ ...form, condition: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="fair">Fair</SelectItem>
                  <SelectItem value="poor">Poor</SelectItem>
                  <SelectItem value="damaged">Damaged</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={!form.itemName}>{isEdit ? "Update" : "Add Item"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
