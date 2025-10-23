import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { StaffActivity } from "@/types/subject";
import { Clock, User } from "lucide-react";

// Staff Activity Log Component
// Displays a chronological log of all staff activities
// Shows date, time, staff name, and action performed

interface StaffActivityLogProps {
  activities: StaffActivity[];
}

export const StaffActivityLog = ({ activities }: StaffActivityLogProps) => {
  return (
    <Card className="border-border shadow-sm">
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
          Staff Activity Log
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">Recent modifications and actions performed by staff members</CardDescription>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        <ScrollArea className="h-[300px] sm:h-[400px] pr-2 sm:pr-4">
          {activities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No activities recorded yet
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border border-border bg-card hover:bg-muted/30 transition-colors"
                >
                  <div className="bg-primary/10 p-1.5 sm:p-2 rounded-full flex-shrink-0">
                    <User className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-foreground break-words">{activity.action}</p>
                    {activity.subjectName && (
                      <p className="text-xs sm:text-sm text-muted-foreground break-words">
                        Subject: <span className="font-medium text-foreground">{activity.subjectName}</span>
                      </p>
                    )}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        <span className="truncate">{activity.staffName}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {activity.date} at {activity.time}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
