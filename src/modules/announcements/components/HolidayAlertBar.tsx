import { useHolidays } from "../hooks/useHolidays";
import { CalendarHeart, PartyPopper, TreePalm, Star } from "lucide-react";

const typeConfig: Record<string, { icon: typeof Star; gradient: string; emoji: string }> = {
  public: { icon: Star, gradient: "from-amber-600 via-amber-500 to-yellow-500", emoji: "🏛️" },
  religious: { icon: PartyPopper, gradient: "from-violet-600 via-purple-500 to-fuchsia-500", emoji: "🕌" },
  school: { icon: CalendarHeart, gradient: "from-emerald-600 via-green-500 to-teal-500", emoji: "🏫" },
  cultural: { icon: TreePalm, gradient: "from-rose-600 via-pink-500 to-orange-500", emoji: "🎭" },
};

export function HolidayAlertBar() {
  const { getUpcomingHolidays, loading } = useHolidays();
  const upcoming = getUpcomingHolidays(60);

  if (loading || upcoming.length === 0) return null;

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-NG", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });

  const getDaysUntil = (dateStr: string) => {
    const diff = Math.ceil(
      (new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    if (diff === 0) return "TODAY";
    if (diff === 1) return "TOMORROW";
    return `${diff} days`;
  };

  const scrollContent = upcoming
    .map((h) => {
      const cfg = typeConfig[h.type] || typeConfig.public;
      const daysLabel = getDaysUntil(h.date);
      return `${cfg.emoji} ${h.name} — ${formatDate(h.date)} (${daysLabel})${h.description ? ` • ${h.description}` : ""}`;
    })
    .join("     ⬥     ");

  const nextHoliday = upcoming[0];
  const nextCfg = typeConfig[nextHoliday.type] || typeConfig.public;
  const NextIcon = nextCfg.icon;
  const isToday = getDaysUntil(nextHoliday.date) === "TODAY";

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-r ${nextCfg.gradient} text-white shadow-lg`}
    >
      {/* Shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse" />

      <div className="relative z-10 flex items-center gap-2 px-3 py-2.5 sm:px-4">
        {/* Badge */}
        <div
          className={`flex items-center gap-1.5 flex-shrink-0 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 ${
            isToday ? "animate-pulse" : ""
          }`}
        >
          <NextIcon className="h-3.5 w-3.5" />
          <span className="text-[10px] sm:text-xs font-bold tracking-wider uppercase hidden sm:inline">
            {isToday ? "🎉 Holiday Today!" : "Holiday Alert"}
          </span>
          <span className="text-[10px] font-bold tracking-wider uppercase sm:hidden">
            {isToday ? "🎉" : "Alert"}
          </span>
        </div>

        {/* Scrolling content */}
        <div className="flex-1 overflow-hidden">
          <div className="holiday-scroll whitespace-nowrap">
            <span className="inline-block px-4 text-sm font-medium">
              {scrollContent}
            </span>
            <span className="inline-block px-4 text-sm font-medium">
              {scrollContent}
            </span>
          </div>
        </div>

        {/* Count badge */}
        {upcoming.length > 1 && (
          <div className="flex-shrink-0 px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold backdrop-blur-sm">
            {upcoming.length} upcoming
          </div>
        )}
      </div>

      <style>{`
        @keyframes holidayScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .holiday-scroll {
          display: inline-block;
          animation: holidayScroll 40s linear infinite;
        }
        .holiday-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}
