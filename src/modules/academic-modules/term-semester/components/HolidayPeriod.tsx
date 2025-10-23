/**
 * HolidayPeriod Component
 * 
 * Purpose: Display the holiday/break period between academic semesters
 * Shows the 6-8 week break period between Second Semester and next First Semester
 * Includes public holidays and religious observances information
 */

import { Palmtree, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface HolidayPeriodProps {
  startDate: string;
  endDate: string;
}

const HolidayPeriod = ({ startDate, endDate }: HolidayPeriodProps) => {
  // Format date to display nicely
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-NG', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Calculate duration in weeks
  const calculateWeeks = () => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffWeeks = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 7));
    return diffWeeks;
  };

  // Nigerian public holidays and religious observances (sample data)
  const holidays = [
    { name: "Independence Day", date: "October 1", type: "Public" },
    { name: "Eid-ul-Fitr", date: "Variable", type: "Religious" },
    { name: "Christmas Day", date: "December 25", type: "Public/Religious" },
    { name: "Eid-ul-Adha", date: "Variable", type: "Religious" },
  ];

  return (
    <Card 
      className="transition-all duration-300 hover:shadow-lg"
      style={{ 
        background: 'var(--gradient-semester)',
        boxShadow: 'var(--shadow-card)'
      }}
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Palmtree className="text-accent" />
            Holiday Period
          </CardTitle>
          <Badge variant="outline" className="bg-accent/10 text-accent border-accent">
            {calculateWeeks()} Weeks
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Holiday Duration Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-accent" />
            <span className="font-medium">Start Date:</span>
            <span className="text-muted-foreground">{formatDate(startDate)}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-accent" />
            <span className="font-medium">End Date:</span>
            <span className="text-muted-foreground">{formatDate(endDate)}</span>
          </div>
        </div>

        {/* Public Holidays & Religious Observances Section */}
        <div className="border-t pt-3">
          <h4 className="font-semibold mb-3">Public Holidays & Religious Observances</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {holidays.map((holiday, index) => (
              <div key={index} className="bg-accent/5 rounded-md p-2 border border-accent/20">
                <p className="font-medium text-sm">{holiday.name}</p>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-xs text-muted-foreground">{holiday.date}</p>
                  <Badge variant="outline" className="text-xs">{holiday.type}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Note Section */}
        <div className="bg-muted/50 rounded-md p-3 text-xs text-muted-foreground">
          <p>* Religious observance dates may vary based on lunar calendar</p>
          <p className="mt-1">* Students are expected to resume on the specified start date</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default HolidayPeriod;
