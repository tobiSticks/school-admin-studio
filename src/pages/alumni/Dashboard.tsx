import { useAlumni } from '@/contexts/AlumniContext';
import { StatsCard } from '@/components/alumni/StatsCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, GraduationCap, Calendar, Megaphone, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';

export const AlumniDashboard = () => {
  const { alumni, classSets, events, announcements, donations } = useAlumni();

  const activeAlumni = alumni.filter((a) => a.status === 'active').length;
  const upcomingEvents = events.filter(
    (e) => new Date(e.date) > new Date()
  ).length;

  const totalDonations = donations.reduce((sum, d) => sum + d.currentAmount, 0);

  const recentAnnouncements = announcements.slice(0, 3);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Alumni Dashboard</h1>
        <p className="text-muted-foreground mt-2">Overview of alumni activities and statistics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Alumni"
          value={alumni.length}
          icon={Users}
          description={`${activeAlumni} active members`}
        />
        <StatsCard
          title="Class Sets"
          value={classSets.length}
          icon={GraduationCap}
          description="Total graduating classes"
        />
        <StatsCard
          title="Upcoming Events"
          value={upcomingEvents}
          icon={Calendar}
          description="Scheduled events"
        />
        <StatsCard
          title="Total Donations"
          value={formatCurrency(totalDonations)}
          icon={TrendingUp}
          description="From alumni pledges"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5" />
              Recent Announcements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAnnouncements.length > 0 ? (
                recentAnnouncements.map((announcement) => (
                  <div key={announcement.id} className="border-l-4 border-primary pl-4 py-2">
                    <h4 className="font-semibold">{announcement.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {announcement.content}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(announcement.date).toLocaleDateString()} by {announcement.author}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No announcements yet</p>
              )}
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
              {events
                .filter((e) => new Date(e.date) > new Date())
                .slice(0, 3)
                .map((event) => (
                  <div key={event.id} className="border-l-4 border-primary pl-4 py-2">
                    <h4 className="font-semibold">{event.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span>{new Date(event.date).toLocaleDateString()}</span>
                      <span>{event.location}</span>
                    </div>
                  </div>
                ))}
              {upcomingEvents === 0 && (
                <p className="text-muted-foreground text-sm">No upcoming events</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
