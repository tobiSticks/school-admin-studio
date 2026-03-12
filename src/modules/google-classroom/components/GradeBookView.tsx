import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { Download } from 'lucide-react';
import * as XLSX from 'xlsx';

interface Props { courseId: string; }

export function GradeBookView({ courseId }: Props) {
  const { db } = useGoogleClassroom();
  const { students, coursework, submissions } = db;

  const courseStudents = students.filter(s => s.course_id === courseId);
  const courseCoursework = coursework.filter(cw => cw.course_id === courseId && cw.state !== 'deleted');

  const getGrade = (studentId: string, cwId: string) => {
    const sub = submissions.find(s => s.student_id === studentId && s.coursework_id === cwId);
    if (!sub) return { grade: null, state: 'none' };
    return { grade: sub.assigned_grade, state: sub.state };
  };

  const exportGradeBook = () => {
    const data = courseStudents.map(student => {
      const row: Record<string, any> = { Student: student.student_name, Email: student.student_email };
      courseCoursework.forEach(cw => {
        const { grade } = getGrade(student.id, cw.id);
        row[cw.title] = grade !== null ? `${grade}/${cw.max_points}` : '-';
      });
      // Average
      const grades = courseCoursework.map(cw => getGrade(student.id, cw.id)).filter(g => g.grade !== null);
      const totalMax = courseCoursework.filter((_, i) => grades[i]?.grade !== null).reduce((sum, cw) => sum + (cw.max_points || 0), 0);
      const totalGrade = grades.reduce((sum, g) => sum + (g.grade || 0), 0);
      row['Average'] = totalMax > 0 ? `${((totalGrade / totalMax) * 100).toFixed(1)}%` : '-';
      return row;
    });
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Grade Book');
    XLSX.writeFile(wb, 'gradebook.xlsx');
  };

  if (courseStudents.length === 0 || courseCoursework.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        {courseStudents.length === 0 ? 'Add students to see the grade book.' : 'Create assignments to see the grade book.'}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Grade Book</h3>
        <Button variant="outline" size="sm" onClick={exportGradeBook}>
          <Download className="w-4 h-4 mr-2" />Export Excel
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <ScrollArea className="w-full">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium sticky left-0 bg-muted/50 z-10 min-w-[160px]">Student</th>
                    {courseCoursework.map(cw => (
                      <th key={cw.id} className="text-center p-3 font-medium min-w-[100px]">
                        <div className="truncate max-w-[100px]" title={cw.title}>{cw.title}</div>
                        <div className="text-xs text-muted-foreground font-normal">{cw.max_points} pts</div>
                      </th>
                    ))}
                    <th className="text-center p-3 font-medium min-w-[80px]">Average</th>
                  </tr>
                </thead>
                <tbody>
                  {courseStudents.map(student => {
                    const grades = courseCoursework.map(cw => getGrade(student.id, cw.id));
                    const scored = grades.filter(g => g.grade !== null);
                    const totalGrade = scored.reduce((sum, g) => sum + (g.grade || 0), 0);
                    const totalMax = courseCoursework.filter((_, i) => grades[i].grade !== null).reduce((s, cw) => s + (cw.max_points || 0), 0);
                    const avg = totalMax > 0 ? (totalGrade / totalMax) * 100 : null;

                    return (
                      <tr key={student.id} className="border-b hover:bg-muted/30">
                        <td className="p-3 sticky left-0 bg-background z-10 font-medium">{student.student_name}</td>
                        {courseCoursework.map((cw, i) => {
                          const { grade, state } = grades[i];
                          return (
                            <td key={cw.id} className="p-3 text-center">
                              {grade !== null ? (
                                <span className="font-medium">{grade}</span>
                              ) : state === 'turned_in' ? (
                                <Badge variant="outline" className="text-xs">Pending</Badge>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="p-3 text-center font-bold">
                          {avg !== null ? `${avg.toFixed(0)}%` : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
