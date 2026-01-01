// Dashboard component - displays promotion statistics at the top of the page
import { Card } from '@/components/ui/card';
import { Users, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { Student } from '../types/student';
import { BulkActions } from './BulkActions';
import { ClassComparisonChart } from './ClassComparisonChart';

interface DashboardProps {
  students: Student[];
}

export const Dashboard = ({ students }: DashboardProps) => {
  // Calculate statistics from student data
  const totalStudents = students.length;
  const promotedCount = students.filter(s => s.promotion_status === 'promoted').length;
  const conditionalCount = students.filter(s => s.promotion_status === 'conditional').length;
  const notPromotedCount = students.filter(s => s.promotion_status === 'not_promoted').length;
  
  const promotionRate = totalStudents > 0 ? Math.round((promotedCount / totalStudents) * 100) : 0;

  const stats = [
    {
      title: 'Total Students',
      value: totalStudents,
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary/10'
    },
    {
      title: 'Promoted',
      value: promotedCount,
      icon: CheckCircle,
      color: 'text-success',
      bgColor: 'bg-success-light'
    },
    {
      title: 'Conditional',
      value: conditionalCount,
      icon: AlertCircle,
      color: 'text-warning',
      bgColor: 'bg-warning-light'
    },
    {
      title: 'Promotion Rate',
      value: `${promotionRate}%`,
      icon: TrendingUp,
      color: 'text-primary',
      bgColor: 'bg-primary/10'
    }
  ];

  return (
    <div className="mb-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-foreground mb-2 bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
          Student Promotion Module
        </h1>
        <p className="text-muted-foreground text-lg">Manage student promotions for the current academic term</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card 
              key={stat.title} 
              className="p-6 shadow-card hover:shadow-card-hover hover-lift transition-smooth gradient-card border-0 animate-scale-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground mb-2">{stat.title}</p>
                  <p className="text-4xl font-bold text-foreground">{stat.value}</p>
                </div>
                <div className={`p-4 rounded-xl ${stat.bgColor} transition-bounce hover:scale-110`}>
                  <Icon className={`w-7 h-7 ${stat.color}`} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
