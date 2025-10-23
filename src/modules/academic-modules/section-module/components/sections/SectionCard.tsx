/**
 * SectionCard Component
 * 
 * Display card for individual section with key metrics and status
 * Shows section name, capacity, teacher, and performance indicators
 * 
 * Created: 2025-10-18 12:00 PM
 * Author: John Doe
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, UserCheck, TrendingUp, Pencil } from "lucide-react";

interface SectionCardProps {
  section: {
    id: string;
    name: string;
    type: string;
    capacity: number;
    enrolled: number;
    teacher: string;
    performance: number;
    status: "active" | "full" | "inactive";
  };
  onClick?: () => void;
  onEdit?: () => void;
}

export function SectionCard({ section, onClick, onEdit }: SectionCardProps) {
  // Calculate capacity percentage for visual indicator
  const capacityPercentage = (section.enrolled / section.capacity) * 100;

  // Determine status badge variant based on section status
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "active":
        return "default";
      case "full":
        return "secondary";
      case "inactive":
        return "outline";
      default:
        return "default";
    }
  };

  // Get capacity status color for progress bar
  const getCapacityColor = (percentage: number) => {
    if (percentage >= 90) return "bg-destructive";
    if (percentage >= 70) return "bg-warning";
    return "bg-success";
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 cursor-pointer" onClick={onClick}>
            <CardTitle className="text-lg">{section.name}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{section.type}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={getStatusVariant(section.status)}>
              {section.status}
            </Badge>
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
              >
                <Pencil className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Teacher assignment indicator */}
        <div className="flex items-center gap-2 text-sm">
          <UserCheck className="w-4 h-4 text-primary" />
          <span className="text-muted-foreground">Teacher:</span>
          <span className="font-medium">{section.teacher}</span>
        </div>

        {/* Capacity meter with visual progress bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-muted-foreground">Capacity:</span>
            </div>
            <span className="font-medium">
              {section.enrolled}/{section.capacity}
            </span>
          </div>
          {/* Visual capacity progress bar */}
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${getCapacityColor(capacityPercentage)}`}
              style={{ width: `${capacityPercentage}%` }}
            />
          </div>
        </div>

        {/* Performance indicator */}
        <div className="flex items-center justify-between text-sm pt-2 border-t border-border">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-success" />
            <span className="text-muted-foreground">Performance:</span>
          </div>
          <span className="font-medium text-success">{section.performance}%</span>
        </div>
      </CardContent>
    </Card>
  );
}
