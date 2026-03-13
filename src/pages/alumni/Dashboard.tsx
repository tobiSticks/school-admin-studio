import { useAlumni } from '@/contexts/AlumniContext';
import { StatsCard } from '@/components/alumni/StatsCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, GraduationCap, Calendar, Megaphone, TrendingUp, DollarSign } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

export const AlumniDashboard = () => {
  const { alumni, classSets, events, announcements, donations, stats, graduationDistribution, isLoading } = useAlumni();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div><h1 className="text-3xl font-bold">Alumni Dashboard</h1></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28" />)}
        </div>
      </div>
    );
  }

  const chartData = Object.entries(graduationDistribution)
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => a.year.localeCompare(b.year));

  const recentAnnouncements = announcements.slice(0, 3);
  const upcomingEvents = events.filter(e => new Date(e.date) > new Date()).slice(0, 3);
  const activeDonations = donations.filter(d => d.status === 'active').slice(0, 3);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Alumni Dashboard</h1>
        <p className="text-muted-foreground mt-2">Overview of alumni activities and statistics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard title="Total Alumni" value={stats.totalAlumni} icon={Users} description={`${stats.activeAlumni} active members`} />
        <StatsCard title="Class Sets" value={stats.totalClassSets} icon={GraduationCap} description="Total graduating classes" />
        <StatsCard title="Upcoming Events" value={stats.upcomingEvents} icon={Calendar} description="Scheduled events" />
        <StatsCard title="Total Donations" value={formatCurrency(stats.totalDonations)} icon={TrendingUp} description={`${stats.activeDonations} active projects`} />
      </div>

      {chartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Alumni by Graduation Year</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5" />
              Recent Announcements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAnnouncements.length > 0 ? recentAnnouncements.map(a => (
                <div key={a.id} className="border-l-4 border-primary pl-4 py-2">
                  <h4 className="font-semibold">{a.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{a.content}</p>
                  <p className="text-xs text-muted-foreground mt-2">{new Date(a.date).toLocaleDateString()} by {a.author}</p>
                </div>
              )) : <p className="text-muted-foreground text-sm">No announcements yet</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingEvents.length > 0 ? upcomingEvents.map(event => (
                <div key={event.id} className="border-l-4 border-primary pl-4 py-2">
                  <h4 className="font-semibold">{event.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>{new Date(event.date).toLocaleDateString()}</span>
                    <span>{event.location}</span>
                  </div>
                </div>
              )) : <p className="text-muted-foreground text-sm">No upcoming events</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Active Donations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeDonations.length > 0 ? activeDonations.map(d => {
                const progress = d.target_amount > 0 ? (d.current_amount / d.target_amount) * 100 : 0;
                return (
                  <div key={d.id} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">{d.project_name}</span>
                      <span className="text-xs text-muted-foreground">{progress.toFixed(0)}%</span>
                    </div>
                    <Progress value={Math.min(progress, 100)} />
                    <p className="text-xs text-muted-foreground">{formatCurrency(d.current_amount)} of {formatCurrency(d.target_amount)}</p>
                  </div>
                );
              }) : <p className="text-muted-foreground text-sm">No active donation projects</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
