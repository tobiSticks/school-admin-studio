import { useAlumni } from '@/contexts/AlumniContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { Download } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/currency';
import * as XLSX from 'xlsx';

const CHART_COLORS = [
  'hsl(var(--primary))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))',
  'hsl(var(--chart-4))', 'hsl(var(--chart-5))',
];

export const AlumniReports = () => {
  const { alumni, donations, pledges, events, graduationDistribution, isLoading } = useAlumni();

  if (isLoading) return <div className="space-y-6"><Skeleton className="h-10 w-64" /><div className="grid grid-cols-1 lg:grid-cols-2 gap-6">{[1,2,3,4].map(i => <Skeleton key={i} className="h-64" />)}</div></div>;

  const yearData = Object.entries(graduationDistribution).map(([year, count]) => ({ year, count })).sort((a, b) => a.year.localeCompare(b.year));

  // State distribution
  const stateDistribution = alumni.reduce<Record<string, number>>((acc, a) => {
    const state = a.location_state || 'Not specified';
    acc[state] = (acc[state] || 0) + 1;
    return acc;
  }, {});
  const stateData = Object.entries(stateDistribution).map(([state, count]) => ({ name: state, value: count })).sort((a, b) => b.value - a.value).slice(0, 10);

  // Occupation distribution
  const occDistribution = alumni.reduce<Record<string, number>>((acc, a) => {
    const occ = a.occupation || 'Not specified';
    acc[occ] = (acc[occ] || 0) + 1;
    return acc;
  }, {});
  const occData = Object.entries(occDistribution).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 10);

  // Donation category breakdown
  const catData = donations.map(d => ({ name: d.project_name, raised: d.current_amount, target: d.target_amount }));

  const exportReport = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(alumni.map(a => ({
      Name: a.name, Email: a.email, Phone: a.phone, 'Graduation Year': a.year_of_graduation,
      'Class Set': a.class_set, Gender: a.gender, Status: a.status, Occupation: a.occupation || '',
      Company: a.company || '', State: a.location_state || '', City: a.location_city || '',
    }))), 'Alumni');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(donations.map(d => ({
      Project: d.project_name, Category: d.category, Target: d.target_amount,
      Raised: d.current_amount, Status: d.status,
    }))), 'Donations');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(pledges.map(p => ({
      Donor: p.alumni_name, Amount: p.amount, Status: p.payment_status,
      Reference: p.payment_reference || '', Date: p.date,
    }))), 'Pledges');
    XLSX.writeFile(wb, 'alumni-report.xlsx');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Alumni Reports</h1>
          <p className="text-muted-foreground mt-2">Analytics and insights</p>
        </div>
        <Button onClick={exportReport}><Download className="h-4 w-4 mr-2" />Export Full Report</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {yearData.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Alumni by Graduation Year</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={yearData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="year" className="text-xs fill-muted-foreground" />
                  <YAxis allowDecimals={false} className="text-xs fill-muted-foreground" />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {stateData.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Top States of Residence</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stateData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis type="number" allowDecimals={false} className="text-xs fill-muted-foreground" />
                  <YAxis dataKey="name" type="category" width={100} className="text-xs fill-muted-foreground" />
                  <Tooltip />
                  <Bar dataKey="value" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {occData.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Top Occupations</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={occData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, value }) => `${name}: ${value}`}>
                    {occData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {catData.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Donation Projects Progress</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={catData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" className="text-xs fill-muted-foreground" />
                  <YAxis className="text-xs fill-muted-foreground" />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Bar dataKey="raised" fill="hsl(var(--primary))" name="Raised" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="target" fill="hsl(var(--muted-foreground))" name="Target" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {alumni.length === 0 && <div className="text-center py-12"><p className="text-muted-foreground">No data available for reports. Add alumni records to see analytics.</p></div>}
    </div>
  );
};
