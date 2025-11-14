import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Student } from '../types/student';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
// import { Student } from '../../data/mockStudents';
interface ClassComparisonChartProps {
  students: Student[];
}

export const ClassComparisonChart = ({ students }: ClassComparisonChartProps) => {
  // Calculate averages for each class
  const classes = ['JSS 3A', 'JSS 3B', 'JSS 3C'];
  
  const chartData = classes.map(className => {
    const classStudents = students.filter(s => s.class_name === className);
    
    if (classStudents.length === 0) {
      return {
        class: className,
        'Academic Score': 0,
        'Attendance': 0,
        'Behavior': 0,
        'Promotion Rate': 0
      };
    }
    
    const avgAcademic = Math.round(
      classStudents.reduce((sum, s) => sum + s.academic_score, 0) / classStudents.length
    );
    
    const avgAttendance = Math.round(
      classStudents.reduce((sum, s) => sum + s.attendance_percentage, 0) / classStudents.length
    );
    
    const avgBehavior = Math.round(
      classStudents.reduce((sum, s) => sum + s.behavioral_score, 0) / classStudents.length
    );
    
    const promotionRate = Math.round(
      (classStudents.filter(s => s.promotion_status === 'promoted').length / classStudents.length) * 100
    );
    
    return {
      class: className,
      'Academic Score': avgAcademic,
      'Attendance': avgAttendance,
      'Behavior': avgBehavior,
      'Promotion Rate': promotionRate
    };
  });

  return (
    <Card className="shadow-card hover:shadow-card-hover transition-smooth gradient-card animate-fade-in">
      <CardHeader>
        <CardTitle className="text-2xl">Class Performance Comparison</CardTitle>
        <CardDescription>
          Average scores across academic performance, attendance, and behavior by class
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="class" 
              className="text-sm"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
            />
            <YAxis 
              className="text-sm"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
              domain={[0, 100]}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                color: 'hsl(var(--card-foreground))'
              }}
            />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="circle"
            />
            <Bar 
              dataKey="Academic Score" 
              fill="hsl(var(--primary))" 
              radius={[8, 8, 0, 0]}
            />
            <Bar 
              dataKey="Attendance" 
              fill="hsl(var(--success))" 
              radius={[8, 8, 0, 0]}
            />
            <Bar 
              dataKey="Behavior" 
              fill="hsl(var(--warning))" 
              radius={[8, 8, 0, 0]}
            />
            <Bar 
              dataKey="Promotion Rate" 
              fill="hsl(var(--accent))" 
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
