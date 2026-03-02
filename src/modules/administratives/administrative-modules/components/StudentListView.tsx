import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, Pencil, Search, User } from 'lucide-react';
import { useEnrollment } from '../context/EnrollmentContext';
import { Badge } from '@/components/ui/badge';
import { ViewStudentDialog } from './ViewStudentDialog';
import { UpdateStudentDialog } from './UpdateStudentDialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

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
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Picture</TableHead>
                    <TableHead>Student ID</TableHead>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Sex</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Guardian Phone</TableHead>
                    <TableHead>Enrollment Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                          {student.picture ? (
                            <img
                              src={student.picture}
                              alt={`${student.firstName} ${student.surname}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{student.manualAdmissionNumber || student.autoAdmissionNumber || student.id}</TableCell>
                      <TableCell>
                        {student.surname} {student.firstName} {student.middleName}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{student.sex}</Badge>
                      </TableCell>
                      <TableCell>{student.age}</TableCell>
                      <TableCell>{student.classSought}</TableCell>
                      <TableCell>{student.fatherPhone}</TableCell>
                      <TableCell>
                        {new Date(student.enrollmentDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleView(student.id)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpdate(student.id)}
                          >
                            <Pencil className="h-4 w-4 mr-1" />
                            Update
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
