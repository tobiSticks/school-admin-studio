import { Card, CardContent } from '@/components/ui/card';
import { Monitor, Users, CheckCircle, Clock, FileText, Award } from 'lucide-react';
import { useCBT } from '../contexts/CBTContext';

export function CBTStats() {
  const { exams, submissions, currentUserRole } = useCBT();
  
  const activeExams = exams.filter(e => e.status === 'active').length;
  const scheduledExams = exams.filter(e => e.status === 'scheduled').length;
  const completedExams = exams.filter(e => e.status === 'completed').length;
  const totalSubmissions = submissions.length;
  const gradedSubmissions = submissions.filter(s => s.status === 'graded').length;
  const averageScore = submissions.length > 0 
    ? Math.round(submissions.filter(s => s.percentage).reduce((acc, s) => acc + (s.percentage || 0), 0) / submissions.filter(s => s.percentage).length)
    : 0;

  const teacherStats = [
    { label: 'Active Exams', value: activeExams, icon: Monitor, color: 'text-green-500', bg: 'bg-green-500/10' },
    { label: 'Scheduled', value: scheduledExams, icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Total Submissions', value: totalSubmissions, icon: FileText, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'Graded', value: gradedSubmissions, icon: CheckCircle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { label: 'Avg. Score', value: `${averageScore}%`, icon: Award, color: 'text-pink-500', bg: 'bg-pink-500/10' },
  ];

  const studentStats = [
    { label: 'Available Exams', value: activeExams, icon: Monitor, color: 'text-green-500', bg: 'bg-green-500/10' },
    { label: 'Upcoming', value: scheduledExams, icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Completed', value: completedExams, icon: CheckCircle, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  const stats = currentUserRole === 'student' ? studentStats : teacherStats;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${stat.bg}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
