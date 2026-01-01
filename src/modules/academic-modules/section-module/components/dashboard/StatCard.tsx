/**
 * StatCard Component
 * 
 * Reusable card component for displaying dashboard statistics
 * Shows metric value with icon, trend, and visual styling
 * 
 * Created: 2025-10-18 12:00 PM
 * Author: John Doe
 */

import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  iconColor?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  iconColor = "bg-primary",
}: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          {/* Left side - text content */}
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground font-medium">
              {title}
            </p>
            <p className="text-3xl font-bold text-foreground">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
            {/* Trend indicator */}
            {trend && (
              <p
                className={`text-sm font-medium ${
                  trend.isPositive ? "text-success" : "text-destructive"
                }`}
              >
                {trend.isPositive ? "+" : ""}
                {trend.value}% from last month
              </p>
            )}
          </div>

          {/* Right side - icon */}
          <div
            className={`w-14 h-14 rounded-lg ${iconColor} bg-opacity-10 flex items-center justify-center`}
          >
            <Icon className={`w-7 h-7 ${iconColor.replace("bg-", "text-")}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
