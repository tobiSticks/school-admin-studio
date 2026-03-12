import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { ClipboardCheck, Download } from 'lucide-react';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';

export function SubmissionsManager() {
  const { db } = useGoogleClassroom();
  const { submissions, students, coursework, courses, gradeSubmission } = db;
  const [filterCourse, setFilterCourse] = useState('all');
  const [filterState, setFilterState] = useState('all');
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [grade, setGrade] = useState('');
  const [feedback, setFeedback] = useState('');

  const enriched = submissions.map(sub => ({
    ...sub,
    student_name: students.find(s => s.id === sub.student_id)?.student_name || 'Unknown',
    coursework_title: coursework.find(cw => cw.id === sub.coursework_id)?.title || 'Unknown',
    course_name: courses.find(c => c.id === sub.course_id)?.name || 'Unknown',
    max_points: coursework.find(cw => cw.id === sub.coursework_id)?.max_points || 100,
  }));

  const filtered = enriched.filter(s => {
    if (filterCourse !== 'all' && s.course_id !== filterCourse) return false;
    if (filterState !== 'all' && s.state !== filterState) return false;
    return true;
  });

  const handleGrade = async () => {
    if (!gradingId || !grade) return;
    await gradeSubmission(gradingId, parseFloat(grade), feedback);
    setGradingId(null);
    setGrade('');
    setFeedback('');
  };

  const exportToExcel = () => {
    const data = filtered.map(s => ({
      Student: s.student_name,
      Assignment: s.coursework_title,
      Class: s.course_name,
      Status: s.state,
      Grade: s.assigned_grade ?? '',
      'Max Points': s.max_points,
      Feedback: s.feedback,
      'Submitted At': s.submitted_at ? format(new Date(s.submitted_at), 'yyyy-MM-dd HH:mm') : '',
      Late: s.is_late ? 'Yes' : 'No',
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Submissions');
    XLSX.writeFile(wb, 'submissions.xlsx');
  };

  const getStateBadge = (state: string) => {
    switch (state) {
      case 'turned_in': return <Badge className="bg-primary/10 text-primary">Turned In</Badge>;
      case 'graded': return <Badge className="bg-green-500/10 text-green-600">Graded</Badge>;
      case 'returned': return <Badge className="bg-secondary text-secondary-foreground">Returned</Badge>;
      default: return <Badge variant="outline">New</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <h3 className="text-lg font-semibold">Submissions</h3>
        <div className="flex gap-2 flex-wrap">
          <Select value={filterCourse} onValueChange={setFilterCourse}>
            <SelectTrigger className="w-[180px]"><SelectValue placeholder="Filter class" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              {courses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterState} onValueChange={setFilterState}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Filter status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="turned_in">Turned In</SelectItem>
              <SelectItem value="graded">Graded</SelectItem>
              <SelectItem value="returned">Returned</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={exportToExcel}>
            <Download className="w-4 h-4 mr-2" />Export
          </Button>
        </div>
      </div>

      <ScrollArea className="h-[500px]">
        <div className="space-y-2">
          {filtered.map((sub) => (
            <Card key={sub.id}>
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-medium">{sub.student_name}</span>
                    {getStateBadge(sub.state)}
                    {sub.is_late && <Badge variant="destructive" className="text-xs">Late</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">{sub.coursework_title} · {sub.course_name}</p>
                  {sub.assigned_grade !== null && (
                    <p className="text-sm font-medium mt-1">{sub.assigned_grade}/{sub.max_points} points</p>
                  )}
                </div>
                {sub.state === 'turned_in' && (
                  <Button size="sm" onClick={() => { setGradingId(sub.id); setGrade(''); setFeedback(''); }}>Grade</Button>
                )}
              </CardContent>
            </Card>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <ClipboardCheck className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No submissions found</p>
            </div>
          )}
        </div>
      </ScrollArea>

      <Dialog open={!!gradingId} onOpenChange={(o) => { if (!o) setGradingId(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Grade Submission</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Grade</Label><Input type="number" value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="Enter grade" /></div>
            <div className="space-y-2"><Label>Feedback</Label><Textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Optional feedback" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGradingId(null)}>Cancel</Button>
            <Button onClick={handleGrade}>Submit Grade</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
