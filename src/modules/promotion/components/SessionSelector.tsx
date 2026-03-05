import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, CalendarDays } from 'lucide-react';
import { PromotionSession } from '../types/student';

interface Props {
  sessions: PromotionSession[];
  activeSession: PromotionSession | null;
  onSelectSession: (session: PromotionSession) => void;
  onCreateSession: (academicYear: string, term: string, criteria: { min_academic_score: number; min_attendance_percentage: number; min_behavioral_score: number }) => void;
}

export const SessionSelector = ({ sessions, activeSession, onSelectSession, onCreateSession }: Props) => {
  const [open, setOpen] = useState(false);
  const [academicYear, setAcademicYear] = useState('');
  const [term, setTerm] = useState('3rd Term');
  const [minAcademic, setMinAcademic] = useState(50);
  const [minAttendance, setMinAttendance] = useState(75);
  const [minBehavioral, setMinBehavioral] = useState(50);

  const handleCreate = () => {
    if (!academicYear.trim()) return;
    onCreateSession(academicYear.trim(), term, {
      min_academic_score: minAcademic,
      min_attendance_percentage: minAttendance,
      min_behavioral_score: minBehavioral,
    });
    setOpen(false);
    setAcademicYear('');
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="flex items-center gap-2">
        <CalendarDays className="w-5 h-5 text-muted-foreground" />
        <span className="text-sm font-medium text-muted-foreground">Session:</span>
      </div>

      {sessions.length > 0 ? (
        <Select value={activeSession?.id || ''} onValueChange={id => {
          const s = sessions.find(s => s.id === id);
          if (s) onSelectSession(s);
        }}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Select session" />
          </SelectTrigger>
          <SelectContent>
            {sessions.map(s => (
              <SelectItem key={s.id} value={s.id}>
                {s.academic_year} — {s.term} ({s.status})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <span className="text-sm text-muted-foreground">No sessions yet</span>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="sm" variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            New Session
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Promotion Session</DialogTitle>
            <DialogDescription>Set up a new promotion cycle with criteria for student advancement.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Academic Year</Label>
              <Input placeholder="e.g. 2025/2026" value={academicYear} onChange={e => setAcademicYear(e.target.value)} />
            </div>
            <div>
              <Label>Term</Label>
              <Select value={term} onValueChange={setTerm}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1st Term">1st Term</SelectItem>
                  <SelectItem value="2nd Term">2nd Term</SelectItem>
                  <SelectItem value="3rd Term">3rd Term</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Min Academic (%)</Label>
                <Input type="number" value={minAcademic} onChange={e => setMinAcademic(Number(e.target.value))} min={0} max={100} />
              </div>
              <div>
                <Label className="text-xs">Min Attendance (%)</Label>
                <Input type="number" value={minAttendance} onChange={e => setMinAttendance(Number(e.target.value))} min={0} max={100} />
              </div>
              <div>
                <Label className="text-xs">Min Behavior (%)</Label>
                <Input type="number" value={minBehavioral} onChange={e => setMinBehavioral(Number(e.target.value))} min={0} max={100} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!academicYear.trim()}>Create Session</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
