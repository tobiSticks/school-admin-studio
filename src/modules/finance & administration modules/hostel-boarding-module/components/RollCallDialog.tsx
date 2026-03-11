import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RollCall, HostelBlock, HostelStudent, RollCallType } from "../types";

interface RollCallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  blocks: HostelBlock[];
  students: HostelStudent[];
  onSave: (rc: Omit<RollCall, "id">) => void;
}

export const RollCallDialog = ({ open, onOpenChange, blocks, students, onSave }: RollCallDialogProps) => {
  const [blockId, setBlockId] = useState("");
  const [rollCallType, setRollCallType] = useState<RollCallType>("morning");
  const [conductedBy, setConductedBy] = useState("");
  const [notes, setNotes] = useState("");
  const [absentIds, setAbsentIds] = useState<Set<string>>(new Set());

  const selectedBlock = blocks.find(b => b.id === blockId);
  const blockStudents = students.filter(s => s.blockId === blockId);

  const toggleAbsent = (id: string) => {
    setAbsentIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleSubmit = () => {
    if (!blockId || !conductedBy) return;
    const absentees = blockStudents.filter(s => absentIds.has(s.id)).map(s => ({ name: s.name, studentId: s.studentId }));
    onSave({
      blockId, blockName: selectedBlock?.name || "",
      rollCallType, date: new Date().toISOString().split('T')[0],
      conductedBy, totalExpected: blockStudents.length,
      totalPresent: blockStudents.length - absentees.length,
      totalAbsent: absentees.length, absentees, notes,
    });
    onOpenChange(false);
    setBlockId(""); setAbsentIds(new Set()); setNotes(""); setConductedBy("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Conduct Roll Call</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Block</Label>
            <Select value={blockId} onValueChange={v => { setBlockId(v); setAbsentIds(new Set()); }}>
              <SelectTrigger><SelectValue placeholder="Select block" /></SelectTrigger>
              <SelectContent>{blocks.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Type</Label>
              <Select value={rollCallType} onValueChange={v => setRollCallType(v as RollCallType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="morning">Morning</SelectItem>
                  <SelectItem value="night">Night</SelectItem>
                  <SelectItem value="special">Special</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Conducted By</Label><Input value={conductedBy} onChange={e => setConductedBy(e.target.value)} /></div>
          </div>

          {blockStudents.length > 0 && (
            <div className="border rounded-lg p-3 space-y-2 max-h-60 overflow-y-auto">
              <p className="text-sm font-medium text-muted-foreground">Mark absent students ({absentIds.size} absent of {blockStudents.length})</p>
              {blockStudents.map(s => (
                <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer py-1">
                  <Checkbox checked={absentIds.has(s.id)} onCheckedChange={() => toggleAbsent(s.id)} />
                  <span className={absentIds.has(s.id) ? "text-destructive line-through" : ""}>{s.name}</span>
                  <span className="text-muted-foreground ml-auto text-xs">{s.roomNumber}</span>
                </label>
              ))}
            </div>
          )}
          {blockId && blockStudents.length === 0 && <p className="text-sm text-muted-foreground">No students in this block.</p>}
          <div><Label>Notes</Label><Textarea value={notes} onChange={e => setNotes(e.target.value)} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!blockId || !conductedBy}>Submit Roll Call</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
