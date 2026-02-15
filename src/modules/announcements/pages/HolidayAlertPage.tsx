import { HolidayAlertBar } from "../components/HolidayAlertBar";
import { useHolidays } from "../hooks/useHolidays";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarHeart, PartyPopper, TreePalm, Star, Calendar } from "lucide-react";

const typeConfig: Record<string, { icon: typeof Star; label: string; color: string }> = {
  public: { icon: Star, label: "Public Holiday", color: "bg-amber-100 text-amber-800 border-amber-300" },
  religious: { icon: PartyPopper, label: "Religious Holiday", color: "bg-violet-100 text-violet-800 border-violet-300" },
  school: { icon: CalendarHeart, label: "School Holiday", color: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  cultural: { icon: TreePalm, label: "Cultural Holiday", color: "bg-rose-100 text-rose-800 border-rose-300" },
};

export default function HolidayAlertPage() {
  const { holidays, loading, getUpcomingHolidays } = useHolidays();
  const upcoming = getUpcomingHolidays(365);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-NG", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const getDaysUntil = (dateStr: string) => {
    const diff = Math.ceil(
      (new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    if (diff === 0) return "Today";
    if (diff === 1) return "Tomorrow";
    return `In ${diff} days`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Holiday Alert System</h1>
        <p className="text-muted-foreground mt-1">
          View all upcoming holidays and school breaks
        </p>
      </div>

      {/* Live scrolling preview */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Live Alert Preview</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-hidden rounded-b-lg">
          <HolidayAlertBar />
        </CardContent>
      </Card>

      {/* Holiday list */}
      {loading ? (
        <p className="text-muted-foreground">Loading holidays...</p>
      ) : upcoming.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No upcoming holidays</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {upcoming.map((holiday) => {
            const cfg = typeConfig[holiday.type] || typeConfig.public;
            const Icon = cfg.icon;
            return (
              <Card key={holiday.id} className="hover:shadow-md transition-shadow">
                <CardContent className="flex items-center gap-4 py-4">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold">{holiday.name}</h3>
                      <Badge variant="outline" className={cfg.color}>
                        {cfg.label}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {formatDate(holiday.date)}
                      {holiday.end_date && ` — ${formatDate(holiday.end_date)}`}
                    </p>
                    {holiday.description && (
                      <p className="text-sm mt-1">{holiday.description}</p>
                    )}
                  </div>
                  <Badge variant="secondary" className="flex-shrink-0">
                    {getDaysUntil(holiday.date)}
                  </Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
