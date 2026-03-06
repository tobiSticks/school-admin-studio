import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { CheckCircle, RotateCcw, Wand2, Search, Users, AlertTriangle, FileDown, FileSpreadsheet } from 'lucide-react';
import { PromotionRecord, PromotionSession, EnrolledStudent, ClassPromotionMap } from '../types/student';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

interface Props {
  session: PromotionSession | null;
  records: PromotionRecord[];
  students: EnrolledStudent[];
  classMap: ClassPromotionMap[];
  onAutoPromote: (className: string) => void;
  onPromoteStudent: (studentId: string, status: 'promoted' | 'conditional') => void;
  onReversePromotion: (recordId: string) => void;
  onPromoteSelected: (studentIds: string[], status: 'promoted' | 'conditional') => void;
  onPromoteEntireClass: (className: string) => void;
  isLocked: boolean;
}

export const PromotionTable = ({
  session, records, students, classMap, onAutoPromote, onPromoteStudent, onReversePromotion, onPromoteSelected, onPromoteEntireClass, isLocked
}: Props) => {
  const classes = [...new Set(students.map(s => s.class_sought))].sort();
  const [selectedClass, setSelectedClass] = useState(classes[0] || '');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [reverseTarget, setReverseTarget] = useState<{ id: string; name: string } | null>(null);

  const classStudents = students.filter(s => s.class_sought === selectedClass);
  const classRecords = records.filter(r => r.current_class === selectedClass);

  // Summary counts
  const promotedCount = classRecords.filter(r => r.promotion_status === 'promoted').length;
  const conditionalCount = classRecords.filter(r => r.promotion_status === 'conditional').length;
  const pendingCount = classStudents.length - promotedCount - conditionalCount;

  const mergedData = classStudents.map(s => {
    const record = records.find(r => r.student_id === s.id);
    return { student: s, record };
  }).filter(d => {
    const name = `${d.student.surname} ${d.student.first_name}`.toLowerCase();
    const matchesSearch = !search || name.includes(search.toLowerCase()) || d.student.auto_admission_number.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || (d.record?.promotion_status || 'not_promoted') === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const nextClass = classMap.find(m => m.from_class === selectedClass)?.to_class;

  const toggleSelect = (id: string) => setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  const toggleAll = () => {
    const ids = mergedData.map(d => d.student.id);
    setSelected(prev => prev.length === ids.length ? [] : ids);
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'promoted': return <Badge className="bg-success text-success-foreground">Promoted</Badge>;
      case 'conditional': return <Badge className="bg-warning text-warning-foreground">Conditional</Badge>;
      case 'reversed': return <Badge variant="destructive">Reversed</Badge>;
      default: return <Badge variant="secondary">Pending</Badge>;
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`Promotion Report — ${selectedClass}`, 14, 20);
    doc.setFontSize(10);
    doc.text(`Session: ${session?.academic_year} ${session?.term}`, 14, 28);

    autoTable(doc, {
      startY: 35,
      head: [['Student Name', 'Admission No.', 'Academic', 'Attendance', 'Behavior', 'Status', 'Promoted To']],
      body: mergedData.map(({ student, record }) => [
        `${student.surname} ${student.first_name}`,
        student.auto_admission_number || student.manual_admission_number || '—',
        record ? `${record.academic_score}%` : '—',
        record ? `${record.attendance_percentage}%` : '—',
        record ? `${record.behavioral_score}%` : '—',
        record?.promotion_status || 'pending',
        record?.promoted_to_class || '—',
      ]),
    });

    doc.save(`promotion_${selectedClass}_${session?.academic_year}.pdf`);
  };

  const exportExcel = () => {
    const data = mergedData.map(({ student, record }) => ({
      'Student Name': `${student.surname} ${student.first_name}`,
      'Admission No.': student.auto_admission_number || student.manual_admission_number || '',
      'Academic Score': record?.academic_score ?? '',
      'Attendance %': record?.attendance_percentage ?? '',
      'Behavioral Score': record?.behavioral_score ?? '',
      'Status': record?.promotion_status || 'pending',
      'Promoted To': record?.promoted_to_class || '',
      'Method': record?.promotion_method || '',
      'Promoted By': record?.promoted_by_name || '',
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, selectedClass);
    XLSX.writeFile(wb, `promotion_${selectedClass}_${session?.academic_year}.xlsx`);
  };

  if (!session) {
    return (
      <Card className="p-12 text-center">
        <p className="text-muted-foreground text-lg">Create a promotion session first to start promoting students.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Select value={selectedClass} onValueChange={(v) => { setSelectedClass(v); setSelected([]); }}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent>
              {classes.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="promoted">Promoted</SelectItem>
              <SelectItem value="conditional">Conditional</SelectItem>
              <SelectItem value="not_promoted">Not Promoted</SelectItem>
            </SelectContent>
          </Select>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>

          {/* Export buttons */}
          <Button size="sm" variant="outline" onClick={exportPDF}>
            <FileDown className="w-4 h-4 mr-1" /> PDF
          </Button>
          <Button size="sm" variant="outline" onClick={exportExcel}>
            <FileSpreadsheet className="w-4 h-4 mr-1" /> Excel
          </Button>

          {!isLocked && (
            <div className="flex gap-2 ml-auto">
              {selected.length > 0 && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Promote Selected ({selected.length})
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Promote {selected.length} students?</AlertDialogTitle>
                      <AlertDialogDescription>
                        {nextClass ? `Selected students will be promoted to ${nextClass}.` : 'No class mapping found. Please configure class progression first.'}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => { onPromoteSelected(selected, 'promoted'); setSelected([]); }} className="bg-success hover:bg-success/90">Confirm</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}

              {/* Promote Entire Class */}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" className="bg-success hover:bg-success/90">
                    <Users className="w-4 h-4 mr-2" />
                    Promote Entire Class
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Promote entire {selectedClass}?</AlertDialogTitle>
                    <AlertDialogDescription>
                      {nextClass
                        ? `All ${classStudents.length} students in ${selectedClass} will be promoted to ${nextClass} regardless of scores. This uses manual promotion method.`
                        : `No class mapping found for ${selectedClass}. Please configure class progression in the Class Map tab first.`}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    {nextClass && (
                      <AlertDialogAction onClick={() => onPromoteEntireClass(selectedClass)} className="bg-success hover:bg-success/90">
                        Promote All
                      </AlertDialogAction>
                    )}
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              {/* Auto-Promote Class */}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Wand2 className="w-4 h-4 mr-2" />
                    Auto-Promote Class
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Auto-Promote {selectedClass}?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will evaluate all students in {selectedClass} against the session criteria
                      (Academic ≥ {session.min_academic_score}%, Attendance ≥ {session.min_attendance_percentage}%, Behavior ≥ {session.min_behavioral_score}%)
                      and assign promotion statuses automatically.
                      {nextClass && ` Eligible students will be promoted to ${nextClass}.`}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onAutoPromote(selectedClass)} className="bg-primary hover:bg-primary/90">Run Auto-Promotion</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
      </Card>

      {/* Summary bar */}
      <div className="flex items-center gap-4 text-sm px-1">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Users className="w-4 h-4" />
          <span className="font-medium">{classStudents.length} students</span>
          {nextClass && <span>→ {nextClass}</span>}
        </div>
        <Badge className="bg-success text-success-foreground">{promotedCount} Promoted</Badge>
        <Badge className="bg-warning text-warning-foreground">{conditionalCount} Conditional</Badge>
        <Badge variant="secondary">{pendingCount} Pending</Badge>
      </div>

      {/* Reversal confirmation dialog */}
      <AlertDialog open={!!reverseTarget} onOpenChange={(open) => !open && setReverseTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reverse Promotion?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reverse the promotion for <strong>{reverseTarget?.name}</strong>? This student will be set back to "Not Promoted" status.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => { if (reverseTarget) { onReversePromotion(reverseTarget.id); setReverseTarget(null); } }}
              className="bg-destructive hover:bg-destructive/90"
            >
              Reverse Promotion
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                {!isLocked && (
                  <th className="p-3 w-10">
                    <Checkbox checked={selected.length === mergedData.length && mergedData.length > 0} onCheckedChange={toggleAll} />
                  </th>
                )}
                <th className="p-3 text-left font-medium text-muted-foreground">Student Name</th>
                <th className="p-3 text-left font-medium text-muted-foreground">Admission No.</th>
                <th className="p-3 text-center font-medium text-muted-foreground">Academic</th>
                <th className="p-3 text-center font-medium text-muted-foreground">Attendance</th>
                <th className="p-3 text-center font-medium text-muted-foreground">Behavior</th>
                <th className="p-3 text-center font-medium text-muted-foreground">Status</th>
                <th className="p-3 text-center font-medium text-muted-foreground">Promoted To</th>
                {!isLocked && <th className="p-3 text-right font-medium text-muted-foreground">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {mergedData.length === 0 ? (
                <tr><td colSpan={9} className="p-12 text-center text-muted-foreground">No students found</td></tr>
              ) : mergedData.map(({ student, record }) => (
                <tr key={student.id} className="border-b hover:bg-muted/30 transition-colors">
                  {!isLocked && (
                    <td className="p-3"><Checkbox checked={selected.includes(student.id)} onCheckedChange={() => toggleSelect(student.id)} /></td>
                  )}
                  <td className="p-3 font-medium">{student.surname} {student.first_name}</td>
                  <td className="p-3 text-muted-foreground font-mono text-xs">{student.auto_admission_number || student.manual_admission_number || '—'}</td>
                  <td className="p-3 text-center">{record ? `${record.academic_score}%` : '—'}</td>
                  <td className="p-3 text-center">{record ? `${record.attendance_percentage}%` : '—'}</td>
                  <td className="p-3 text-center">{record ? `${record.behavioral_score}%` : '—'}</td>
                  <td className="p-3 text-center">{getStatusBadge(record?.promotion_status)}</td>
                  <td className="p-3 text-center text-muted-foreground">{record?.promoted_to_class || '—'}</td>
                  {!isLocked && (
                    <td className="p-3 text-right">
                      <div className="flex justify-end gap-1">
                        {(!record || record.promotion_status === 'not_promoted' || record.promotion_status === 'conditional') && (
                          <Button size="sm" variant="ghost" className="text-success hover:text-success" title="Promote" onClick={() => onPromoteStudent(student.id, 'promoted')}>
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        )}
                        {(!record || record.promotion_status === 'not_promoted' || record.promotion_status === 'promoted') && record?.promotion_status !== 'promoted' && (
                          <Button size="sm" variant="ghost" className="text-warning hover:text-warning" title="Conditional" onClick={() => onPromoteStudent(student.id, 'conditional')}>
                            <AlertTriangle className="w-4 h-4" />
                          </Button>
                        )}
                        {record && (record.promotion_status === 'promoted' || record.promotion_status === 'conditional') && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            title="Reverse"
                            onClick={() => setReverseTarget({ id: record.id, name: `${student.surname} ${student.first_name}` })}
                          >
                            <RotateCcw className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
