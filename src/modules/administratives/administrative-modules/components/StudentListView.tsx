import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, Pencil, Search, User } from 'lucide-react';
import { useEnrollment } from '../context/EnrollmentContext';
import { Badge } from '@/components/ui/badge';
import { ViewStudentDialog } from './ViewStudentDialog';
import { UpdateStudentDialog } from './UpdateStudentDialog';

export const StudentListView = () => {
  const { students, isLoading } = useEnrollment();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);

  const filteredStudents = students.filter(
    (student) =>
      student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.surname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.classSought.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleView = (id: string) => {
    setSelectedStudentId(id);
    setViewDialogOpen(true);
  };

  const handleUpdate = (id: string) => {
    setSelectedStudentId(id);
    setUpdateDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Enrolled Students List</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, ID, or class..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground">Loading students...</p>
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-12">
              <User className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
              <p className="text-lg text-muted-foreground">No students enrolled yet</p>
              <p className="text-sm text-muted-foreground mt-2">
                Students will appear here after enrollment
              </p>
            </div>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="py-2 px-2 text-left font-medium text-muted-foreground w-10">S/N</th>
                    <th className="py-2 px-2 text-left font-medium text-muted-foreground">Student ID</th>
                    <th className="py-2 px-2 text-left font-medium text-muted-foreground">Full Name</th>
                    <th className="py-2 px-2 text-left font-medium text-muted-foreground w-14">Sex</th>
                    <th className="py-2 px-2 text-left font-medium text-muted-foreground">Class</th>
                    <th className="py-2 px-2 text-right font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student, index) => (
                    <tr key={student.id} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="py-1.5 px-2">{index + 1}</td>
                      <td className="py-1.5 px-2 font-medium">{student.manualAdmissionNumber || student.autoAdmissionNumber || student.id}</td>
                      <td className="py-1.5 px-2">{student.surname} {student.firstName}</td>
                      <td className="py-1.5 px-2">
                        <Badge variant="outline" className="text-xs">{student.sex}</Badge>
                      </td>
                      <td className="py-1.5 px-2">{student.classSought}</td>
                      <td className="py-1.5 px-2 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="outline" size="sm" onClick={() => handleView(student.id)} className="h-7 px-2 text-xs">
                            <Eye className="h-3.5 w-3.5 mr-1" />
                            View
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleUpdate(student.id)} className="h-7 px-2 text-xs">
                            <Pencil className="h-3.5 w-3.5 mr-1" />
                            Update
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedStudentId && (
        <>
          <ViewStudentDialog
            studentId={selectedStudentId}
            open={viewDialogOpen}
            onOpenChange={setViewDialogOpen}
          />
          <UpdateStudentDialog
            studentId={selectedStudentId}
            open={updateDialogOpen}
            onOpenChange={setUpdateDialogOpen}
          />
        </>
      )}
    </div>
  );
};
