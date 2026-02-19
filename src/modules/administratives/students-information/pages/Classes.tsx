import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, TrendingUp, GraduationCap, Eye, User, ChevronRight } from "lucide-react";
import Layout from "../components/Layout";
import { useStudentInfo } from "../contexts/StudentInfoContext";
import type { ClassInfo } from "../types/student-info";

const Classes = () => {
  const { classes, students, setSelectedStudent } = useStudentInfo();
  const [selectedClass, setSelectedClass] = useState<ClassInfo | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const openClassDetail = (cls: ClassInfo) => {
    setSelectedClass(cls);
    setDetailOpen(true);
  };

  const classStudents = selectedClass
    ? students.filter(s => s.className === selectedClass.className)
    : [];

  const statusCounts = {
    active: classStudents.filter(s => s.status === 'active').length,
    suspended: classStudents.filter(s => s.status === 'suspended').length,
    graduated: classStudents.filter(s => s.status === 'graduated').length,
  };

  return (
    <Layout>
      <div>
        <h1 className="text-3xl font-bold">Class Information</h1>
        <p className="text-muted-foreground mt-1">View class-level statistics, performance, and student rosters</p>
      </div>

      {/* Summary row */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Classes</p>
            <p className="text-2xl font-bold">{classes.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Students</p>
            <p className="text-2xl font-bold">{classes.reduce((sum, c) => sum + c.totalStudents, 0)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Avg Attendance</p>
            <p className="text-2xl font-bold">{Math.round(classes.reduce((sum, c) => sum + c.averageAttendance, 0) / classes.length)}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Avg Score</p>
            <p className="text-2xl font-bold">{Math.round(classes.reduce((sum, c) => sum + c.averageScore, 0) / classes.length)}%</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4">
        {classes.map(c => (
          <Card key={c.id} className="transition-all hover:shadow-lg cursor-pointer group" onClick={() => openClassDetail(c)}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CardTitle className="text-lg">Class {c.className}</CardTitle>
                  <Badge variant="outline">{c.department}</Badge>
                </div>
                <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <Eye className="h-4 w-4 mr-1" /> View Students
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Class Teacher: {c.classTeacher}</p>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary">
                  <div className="p-2 rounded-full bg-primary/10"><Users className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground">Students</p>
                    <p className="text-xl font-bold">{c.totalStudents}</p>
                    <p className="text-xs text-muted-foreground">M: {c.maleCount} / F: {c.femaleCount}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary">
                  <div className="p-2 rounded-full bg-primary/10"><TrendingUp className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground">Attendance</p>
                    <p className="text-xl font-bold">{c.averageAttendance}%</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary">
                  <div className="p-2 rounded-full bg-primary/10"><GraduationCap className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground">Avg Score</p>
                    <p className="text-xl font-bold">{c.averageScore}%</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary">
                  <div className="p-2 rounded-full bg-primary/10"><User className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground">Gender Ratio</p>
                    <div className="flex items-center gap-1 mt-1">
                      <div className="w-full bg-muted rounded-full h-2 max-w-[80px]">
                        <div className="bg-primary h-2 rounded-full" style={{ width: `${(c.maleCount / c.totalStudents) * 100}%` }} />
                      </div>
                      <span className="text-[10px] text-muted-foreground">{Math.round((c.maleCount / c.totalStudents) * 100)}%M</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium">Overall Performance</span>
                  <span className="text-xs font-medium">{c.averageScore}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${c.averageScore}%` }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Class Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] p-0">
          {selectedClass && (
            <>
              <DialogHeader className="p-6 pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <DialogTitle className="text-xl">Class {selectedClass.className} - Student Roster</DialogTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedClass.department} • Teacher: {selectedClass.classTeacher} • {classStudents.length} students enrolled
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-300">
                      Active: {statusCounts.active}
                    </Badge>
                    {statusCounts.suspended > 0 && (
                      <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-300">
                        Suspended: {statusCounts.suspended}
                      </Badge>
                    )}
                  </div>
                </div>
              </DialogHeader>

              <ScrollArea className="h-[60vh] px-6 pb-6">
                {classStudents.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student ID</TableHead>
                        <TableHead>Full Name</TableHead>
                        <TableHead>Gender</TableHead>
                        <TableHead>Attendance</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {classStudents.map(student => (
                        <TableRow key={student.id} className="cursor-pointer hover:bg-muted/50">
                          <TableCell className="font-mono text-xs">{student.studentId}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                <User className="h-3.5 w-3.5 text-primary" />
                              </div>
                              <span className="font-medium text-sm">{student.lastName} {student.firstName} {student.middleName}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">{student.gender}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-12 bg-secondary rounded-full h-1.5">
                                <div
                                  className={`h-1.5 rounded-full ${student.attendancePercentage >= 90 ? 'bg-emerald-500' : student.attendancePercentage >= 75 ? 'bg-amber-500' : 'bg-red-500'}`}
                                  style={{ width: `${student.attendancePercentage}%` }}
                                />
                              </div>
                              <span className="text-xs font-medium">{student.attendancePercentage}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={
                              student.status === 'active' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-300' :
                              student.status === 'suspended' ? 'bg-red-500/10 text-red-600 border-red-300' :
                              'bg-muted text-muted-foreground'
                            }>
                              {student.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>No students found in this class from current records</p>
                    <p className="text-xs mt-1">Students from the directory matching this class name will appear here</p>
                  </div>
                )}
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Classes;
