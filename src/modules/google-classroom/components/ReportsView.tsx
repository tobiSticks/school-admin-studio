import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, BarChart3 } from 'lucide-react';
import * as XLSX from 'xlsx';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(var(--secondary))', 'hsl(var(--destructive))', '#8b5cf6'];

export function ReportsView() {
  const { db } = useGoogleClassroom();
  const { courses, coursework, submissions, students } = db;
  const [selectedCourse, setSelectedCourse] = useState('all');

  const filteredSubmissions = selectedCourse === 'all' ? submissions : submissions.filter(s => s.course_id === selectedCourse);
  const filteredCoursework = selectedCourse === 'all' ? coursework : coursework.filter(cw => cw.course_id === selectedCourse);

  // Submission status distribution
  const statusData = [
    { name: 'New', value: filteredSubmissions.filter(s => s.state === 'new').length },
    { name: 'Turned In', value: filteredSubmissions.filter(s => s.state === 'turned_in').length },
    { name: 'Graded', value: filteredSubmissions.filter(s => s.state === 'graded').length },
    { name: 'Returned', value: filteredSubmissions.filter(s => s.state === 'returned').length },
  ].filter(d => d.value > 0);

  // Grade distribution per assignment
  const gradeData = filteredCoursework.filter(cw => cw.state !== 'deleted').map(cw => {
    const subs = filteredSubmissions.filter(s => s.coursework_id === cw.id && s.assigned_grade !== null);
    const avg = subs.length > 0 ? subs.reduce((sum, s) => sum + (s.assigned_grade || 0), 0) / subs.length : 0;
    return {
      name: cw.title.length > 15 ? cw.title.slice(0, 15) + '...' : cw.title,
      average: Math.round(avg * 10) / 10,
      max: cw.max_points,
      submissions: subs.length,
    };
  });

  // Course stats
  const courseStats = courses.filter(c => c.course_state === 'active').map(c => ({
    name: c.name.length > 15 ? c.name.slice(0, 15) + '...' : c.name,
    students: students.filter(s => s.course_id === c.id).length,
    assignments: coursework.filter(cw => cw.course_id === c.id && cw.state !== 'deleted').length,
  }));

  const exportReport = () => {
    const wb = XLSX.utils.book_new();
    if (gradeData.length > 0) {
      const ws1 = XLSX.utils.json_to_sheet(gradeData);
      XLSX.utils.book_append_sheet(wb, ws1, 'Grade Averages');
    }
    if (courseStats.length > 0) {
      const ws2 = XLSX.utils.json_to_sheet(courseStats);
      XLSX.utils.book_append_sheet(wb, ws2, 'Course Stats');
    }
    XLSX.writeFile(wb, 'classroom-reports.xlsx');
  };

  const hasData = courses.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <h3 className="text-lg font-semibold">Reports & Analytics</h3>
        <div className="flex gap-2">
          <Select value={selectedCourse} onValueChange={setSelectedCourse}>
            <SelectTrigger className="w-[200px]"><SelectValue placeholder="Filter class" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              {courses.filter(c => c.course_state === 'active').map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={exportReport} disabled={!hasData}>
            <Download className="w-4 h-4 mr-2" />Export
          </Button>
        </div>
      </div>

      {!hasData ? (
        <div className="text-center py-12">
          <BarChart3 className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">Create classes and assignments to see analytics</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Course Overview</CardTitle>
              <CardDescription>Students & assignments per class</CardDescription>
            </CardHeader>
            <CardContent>
              {courseStats.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={courseStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="students" fill="hsl(var(--primary))" name="Students" />
                    <Bar dataKey="assignments" fill="hsl(var(--accent))" name="Assignments" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground py-8">No data</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Submission Status</CardTitle>
              <CardDescription>Distribution of submission states</CardDescription>
            </CardHeader>
            <CardContent>
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                      {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground py-8">No submissions yet</p>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Average Grades by Assignment</CardTitle>
              <CardDescription>Graded assignments average scores</CardDescription>
            </CardHeader>
            <CardContent>
              {gradeData.filter(g => g.submissions > 0).length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={gradeData.filter(g => g.submissions > 0)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="average" fill="hsl(var(--primary))" name="Average Grade" />
                    <Bar dataKey="max" fill="hsl(var(--muted))" name="Max Points" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground py-8">No graded assignments yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
