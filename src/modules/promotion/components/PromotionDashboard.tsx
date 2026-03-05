import { Card } from '@/components/ui/card';
import { Users, TrendingUp, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { PromotionRecord } from '../types/student';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  records: PromotionRecord[];
}

export const PromotionDashboard = ({ records }: Props) => {
  const total = records.length;
  const promoted = records.filter(r => r.promotion_status === 'promoted').length;
  const conditional = records.filter(r => r.promotion_status === 'conditional').length;
  const notPromoted = records.filter(r => r.promotion_status === 'not_promoted').length;
  const rate = total > 0 ? Math.round((promoted / total) * 100) : 0;

  const stats = [
    { title: 'Total Students', value: total, icon: Users, color: 'text-primary', bg: 'bg-primary/10' },
    { title: 'Promoted', value: promoted, icon: CheckCircle, color: 'text-success', bg: 'bg-success/10' },
    { title: 'Conditional', value: conditional, icon: AlertCircle, color: 'text-warning', bg: 'bg-warning/10' },
    { title: 'Not Promoted', value: notPromoted, icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
    { title: 'Promotion Rate', value: `${rate}%`, icon: TrendingUp, color: 'text-primary', bg: 'bg-primary/10' },
  ];

  // Class-by-class breakdown
  const classes = [...new Set(records.map(r => r.current_class))].sort();
  const chartData = classes.map(cls => {
    const classRecords = records.filter(r => r.current_class === cls);
    return {
      class: cls,
      Promoted: classRecords.filter(r => r.promotion_status === 'promoted').length,
      Conditional: classRecords.filter(r => r.promotion_status === 'conditional').length,
      'Not Promoted': classRecords.filter(r => r.promotion_status === 'not_promoted').length,
    };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.title} className="p-5 border-0 shadow-card">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-xl ${s.bg}`}>
                  <Icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{s.title}</p>
                  <p className="text-2xl font-bold text-foreground">{s.value}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {chartData.length > 0 && (
        <Card className="p-6 shadow-card">
          <h3 className="text-lg font-semibold mb-4">Promotion by Class</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="class" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--card-foreground))' }} />
              <Bar dataKey="Promoted" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Conditional" fill="hsl(var(--warning))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Not Promoted" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  );
};
