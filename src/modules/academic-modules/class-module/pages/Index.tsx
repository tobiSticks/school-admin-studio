/**
 * Class Management Module
 * Advanced class management system for Nigerian schools
 */

import React, { useState } from 'react';
import { ClassProvider, useClass } from '../contexts/ClassContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  GraduationCap,
  UserCheck,
  TrendingUp,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  BookOpen,
  Calendar,
  BarChart3,
} from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { ClassCard } from '../components/ClassCard';
import { AddClassDialog } from '../components/AddClassDialog';
import { Class } from '../types';
import { formatDate } from '../lib/utils';

const ClassManagementContent: React.FC = () => {
  const { classes, students, teachers, statistics, activities, addClass } = useClass();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState('overview');
  const [showAddDialog, setShowAddDialog] = useState(false);

  const filteredClasses = classes.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.classTeacherName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleViewClass = (classData: Class) => {
    console.log('View class:', classData);
  };

  const handleEditClass = (classData: Class) => {
    console.log('Edit class:', classData);
  };

  const handleAddClass = (classData: Class) => {
    addClass(classData);
  };

  return (
    <div className="min-h-screen bg-background p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-3 rounded-lg">
            <GraduationCap className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Class Management</h1>
            <p className="text-muted-foreground">Comprehensive class management system</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Class
          </Button>
        </div>
      </div>

      {/* Add Class Dialog */}
      <AddClassDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onAdd={handleAddClass}
      />

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Classes"
          value={statistics.totalClasses}
          subtitle="Active classes"
          icon={BookOpen}
          color="primary"
          trend={{ value: 5.2, isPositive: true }}
        />
        <StatCard
          title="Total Students"
          value={statistics.totalStudents}
          subtitle="Enrolled students"
          icon={Users}
          color="primary"
          trend={{ value: 8.1, isPositive: true }}
        />
        <StatCard
          title="Total Teachers"
          value={statistics.totalTeachers}
          subtitle="Active teachers"
          icon={UserCheck}
          color="primary"
        />
        <StatCard
          title="Avg. Class Size"
          value={statistics.averageClassSize}
          subtitle={`Attendance: ${statistics.averageAttendance}%`}
          icon={TrendingUp}
          color="primary"
        />
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="classes">Classes</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="teachers">Teachers</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Class Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Class Distribution</CardTitle>
                <CardDescription>Students per level</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {statistics.classDistribution.map((dist) => (
                    <div key={dist.level} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{dist.level}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${(dist.count / statistics.totalClasses) * 100}%` }}
                          />
                        </div>
                        <Badge variant="secondary">{dist.count}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activities */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activities</CardTitle>
                <CardDescription>Latest class activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {activities.slice(0, 5).map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                      <div className="p-2 rounded-full bg-primary/10">
                        <Calendar className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{activity.className}</p>
                        <p className="text-xs text-muted-foreground">{activity.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDate(activity.timestamp)} • {activity.performedBy}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Summary</CardTitle>
              <CardDescription>Student performance distribution</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center p-4 rounded-lg bg-green-500/10">
                  <p className="text-3xl font-bold text-green-600">
                    {statistics.performanceSummary.excellent}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">Excellent</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-blue-500/10">
                  <p className="text-3xl font-bold text-blue-600">
                    {statistics.performanceSummary.good}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">Good</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-yellow-500/10">
                  <p className="text-3xl font-bold text-yellow-600">
                    {statistics.performanceSummary.average}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">Average</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-red-500/10">
                  <p className="text-3xl font-bold text-red-600">
                    {statistics.performanceSummary.belowAverage}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">Below Average</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Classes Tab */}
        <TabsContent value="classes" className="space-y-4">
          {/* Search and Filter */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search classes by name or teacher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Classes Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredClasses.map((classData) => (
              <ClassCard
                key={classData.id}
                classData={classData}
                onView={handleViewClass}
                onEdit={handleEditClass}
              />
            ))}
          </div>
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Student List</CardTitle>
              <CardDescription>All students by class</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 text-sm font-medium">Admission No.</th>
                      <th className="text-left p-3 text-sm font-medium">Name</th>
                      <th className="text-left p-3 text-sm font-medium">Class</th>
                      <th className="text-left p-3 text-sm font-medium">Roll No.</th>
                      <th className="text-left p-3 text-sm font-medium">Avg. Score</th>
                      <th className="text-left p-3 text-sm font-medium">Attendance</th>
                      <th className="text-left p-3 text-sm font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id} className="border-b hover:bg-secondary/30">
                        <td className="p-3 text-sm">{student.admissionNumber}</td>
                        <td className="p-3 text-sm font-medium">{student.studentName}</td>
                        <td className="p-3 text-sm">{student.className}</td>
                        <td className="p-3 text-sm">{student.rollNumber}</td>
                        <td className="p-3 text-sm">
                          {student.averageScore ? `${student.averageScore}%` : 'N/A'}
                        </td>
                        <td className="p-3 text-sm">
                          {student.attendance ? `${student.attendance}%` : 'N/A'}
                        </td>
                        <td className="p-3">
                          <Badge
                            variant={student.status === 'active' ? 'default' : 'secondary'}
                          >
                            {student.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Teachers Tab */}
        <TabsContent value="teachers" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {teachers.map((teacher) => (
              <Card key={teacher.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{teacher.name}</CardTitle>
                  <CardDescription>{teacher.specialization}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-muted-foreground">{teacher.email}</p>
                  <p className="text-sm text-muted-foreground">{teacher.phone}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {teacher.assignedClasses.map((className) => (
                      <Badge key={className} variant="secondary" className="text-xs">
                        {className}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {teacher.yearsOfExperience} years experience
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Analytics & Reports
              </CardTitle>
              <CardDescription>Detailed class performance and statistics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <BarChart3 className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p>Analytics and reporting features coming soon</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

const ClassManagement: React.FC = () => {
  return (
    <ClassProvider>
      <ClassManagementContent />
    </ClassProvider>
  );
};

export default ClassManagement;
