import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Users, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { EnrolledStudent } from '../types/student';

const GradesView = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<EnrolledStudent[]>([]);
  const [viewMode, setViewMode] = useState<'class' | 'individual' | null>(null);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');

  useEffect(() => {
    const load = async () => {
      const stored = localStorage.getItem('isos_active_school_id');
      if (!stored) return;
      const { data } = await supabase
        .from('enrolled_students')
        .select('id, school_id, first_name, surname, middle_name, class_sought, sex, auto_admission_number, manual_admission_number')
        .eq('school_id', stored);
      if (data) {
        setStudents(data as unknown as EnrolledStudent[]);
        const classes = [...new Set(data.map((s: any) => s.class_sought))].sort();
        if (classes.length > 0) setSelectedClass(classes[0]);
      }
    };
    load();
  }, []);

  const classes = [...new Set(students.map(s => s.class_sought))].sort();
  const classStudents = students.filter(s => s.class_sought === selectedClass);
  const individual = students.find(s => s.id === selectedStudent);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => navigate('/promotion')} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Promotion
          </Button>
          <h1 className="text-3xl font-bold text-foreground">Student Grades View</h1>
          <p className="text-muted-foreground mt-2">View students by class or individually</p>
        </div>

        {!viewMode && (
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mt-12">
            <Card className="p-8 cursor-pointer hover:shadow-card-hover transition-all" onClick={() => setViewMode('class')}>
              <div className="text-center">
                <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-semibold mb-2">View by Class</h2>
                <p className="text-muted-foreground">See all students in a class</p>
              </div>
            </Card>
            <Card className="p-8 cursor-pointer hover:shadow-card-hover transition-all" onClick={() => setViewMode('individual')}>
              <div className="text-center">
                <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-semibold mb-2">View Individual Student</h2>
                <p className="text-muted-foreground">See details for one student</p>
              </div>
            </Card>
          </div>
        )}

        {viewMode === 'class' && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {classes.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => setViewMode(null)}>Change View</Button>
            </div>
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">{selectedClass} — {classStudents.length} Students</h2>
              <ScrollArea className="h-[calc(100vh-300px)]">
                <div className="space-y-3">
                  {classStudents.map(s => (
                    <Card key={s.id} className="p-4 hover:shadow-md transition-all">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{s.surname} {s.first_name} {s.middle_name}</p>
                          <p className="text-sm text-muted-foreground font-mono">{s.auto_admission_number || s.manual_admission_number}</p>
                        </div>
                        <Badge variant="outline">{s.class_sought}</Badge>
                      </div>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </Card>
          </div>
        )}

        {viewMode === 'individual' && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger className="w-72"><SelectValue placeholder="Select a student" /></SelectTrigger>
                <SelectContent>
                  {students.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.surname} {s.first_name} ({s.class_sought})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => setViewMode(null)}>Change View</Button>
            </div>
            {individual ? (
              <Card className="p-6">
                <h2 className="text-2xl font-semibold mb-2">{individual.surname} {individual.first_name} {individual.middle_name}</h2>
                <p className="text-muted-foreground">Class: {individual.class_sought} &middot; Admission: {individual.auto_admission_number || individual.manual_admission_number}</p>
              </Card>
            ) : (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">Select a student to view details</p>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GradesView;
