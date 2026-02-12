import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export function StatCard({ title, value, icon: Icon, description, trend, className }: StatCardProps) {
  return (
    <Card className={cn(
      "group relative overflow-hidden border-border/50 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-[0_8px_30px_hsl(var(--primary)/0.08)] hover:border-primary/20 hover:-translate-y-0.5",
      className
    )}>
      {/* Subtle gradient accent line */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-primary/60 via-accent/40 to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground tracking-wide uppercase">{title}</CardTitle>
        <div className="rounded-lg bg-primary/8 p-2 transition-colors duration-300 group-hover:bg-primary/12">
          <Icon className="h-4 w-4 text-primary/70 transition-colors duration-300 group-hover:text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-xl sm:text-2xl font-bold tracking-tight">{value}</div>
        {description && (
          <p className="text-[11px] sm:text-xs text-muted-foreground mt-1.5 leading-relaxed">{description}</p>
        )}
        {trend && (
          <div className={cn(
            "inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium",
            trend.isPositive
              ? "bg-emerald-500/10 text-emerald-600"
              : "bg-red-500/10 text-red-600"
          )}>
            <span>{trend.isPositive ? '↑' : '↓'}</span>
            <span>{Math.abs(trend.value)}% from last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
