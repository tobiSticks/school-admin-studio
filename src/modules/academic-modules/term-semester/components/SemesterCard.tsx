/**
 * SemesterCard Component
 * 
 * Purpose: Display individual semester information including dates, breaks, and exams
 * Props:
 * - name: Semester name (e.g., "First Semester")
 * - startDate: Semester start date
 * - midBreak: Mid-semester break date
 * - endDate: Semester end date
 * - exams: Array of exam objects with name and date
 * - variant: Color variant for the card ("first" or "second")
 */

import { Calendar, Clock, BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Exam {
  name: string;
  exam_date: string;
}

interface SemesterCardProps {
  name: string;
  startDate: string;
  midBreak: string;
  endDate: string;
  exams: Exam[];
  variant: "first" | "second";
}

const SemesterCard = ({ name, startDate, midBreak, endDate, exams, variant }: SemesterCardProps) => {
  // Format date to display nicely
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-NG', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Get timestamp for current viewing
  const getCurrentTimestamp = () => {
    return new Date().toLocaleString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    // Card with hover effect using design system gradient
    <Card 
      className="transition-all duration-300 hover:shadow-lg hover:scale-[1.02]"
      style={{ 
        background: 'var(--gradient-semester)',
        boxShadow: 'var(--shadow-card)'
      }}
    >
      <CardHeader>
        {/* Semester Title with Icon */}
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-2xl">
            <BookOpen className={variant === "first" ? "text-primary" : "text-secondary"} />
            {name}
          </CardTitle>
          <Badge variant={variant === "first" ? "default" : "secondary"}>
            {variant === "first" ? "Sep - Dec" : "Jan - Jun"}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Date Information Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-primary" />
            <span className="font-medium">Start Date:</span>
            <span className="text-muted-foreground">{formatDate(startDate)}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-accent" />
            <span className="font-medium">Mid-Semester Break:</span>
            <span className="text-muted-foreground">{formatDate(midBreak)}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-destructive" />
            <span className="font-medium">End Date:</span>
            <span className="text-muted-foreground">{formatDate(endDate)}</span>
          </div>
        </div>

        {/* Exam Schedule Section */}
        <div className="border-t pt-3">
          <h4 className="font-semibold mb-2 flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Examination Schedule
          </h4>
          {exams.map((exam, index) => (
            <div key={index} className="bg-muted/50 rounded-md p-3 mt-2">
              <p className="font-medium text-sm">{exam.name}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Date: {formatDate(exam.exam_date)}
              </p>
              <p className="text-xs text-muted-foreground">
                Last updated: {getCurrentTimestamp()}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default SemesterCard;
