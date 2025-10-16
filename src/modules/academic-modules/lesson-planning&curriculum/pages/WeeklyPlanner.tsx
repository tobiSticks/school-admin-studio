import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface LessonSlot {
  id: string;
  title: string;
  subject: string;
  time: string;
  duration: number;
}

const WeeklyPlanner = () => {
  const [currentWeek, setCurrentWeek] = useState(new Date());

  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  
  const [weeklySchedule, setWeeklySchedule] = useState<Record<string, LessonSlot[]>>({
    Monday: [
      { id: "1", title: "Introduction to Fractions", subject: "Mathematics", time: "09:00", duration: 45 },
      { id: "2", title: "Shakespeare's Sonnets", subject: "English", time: "10:00", duration: 60 },
    ],
    Tuesday: [
      { id: "3", title: "Ecosystems", subject: "Science", time: "09:00", duration: 45 },
    ],
    Wednesday: [],
    Thursday: [
      { id: "4", title: "World War II", subject: "History", time: "11:00", duration: 45 },
    ],
    Friday: [],
  });

  const getWeekDates = () => {
    const startOfWeek = new Date(currentWeek);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);

    return daysOfWeek.map((_, index) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + index);
      return date;
    });
  };

  const weekDates = getWeekDates();

  const previousWeek = () => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentWeek(newDate);
  };

  const nextWeek = () => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentWeek(newDate);
  };

  const subjectColors: Record<string, string> = {
    Mathematics: "bg-primary",
    English: "bg-secondary",
    Science: "bg-accent",
    History: "bg-primary",
  };

  return (
    <div className="space-y-6">
      {/* Week Navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Weekly Planner</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Week of {weekDates[0].toLocaleDateString()} - {weekDates[4].toLocaleDateString()}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={previousWeek}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={() => setCurrentWeek(new Date())}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={nextWeek}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Weekly Grid */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {daysOfWeek.map((day, index) => (
          <Card key={day} className="p-4">
            <div className="mb-4">
              <h3 className="font-semibold text-foreground">{day}</h3>
              <p className="text-xs text-muted-foreground">
                {weekDates[index].toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </p>
            </div>

            <div className="space-y-3">
              {weeklySchedule[day]?.map((lesson) => (
                <div
                  key={lesson.id}
                  className={`p-3 rounded-lg ${subjectColors[lesson.subject] || "bg-muted"} text-white`}
                >
                  <p className="font-medium text-sm mb-1">{lesson.title}</p>
                  <div className="flex items-center justify-between text-xs opacity-90">
                    <span>{lesson.time}</span>
                    <span>{lesson.duration}min</span>
                  </div>
                </div>
              ))}

              <Button
                variant="outline"
                size="sm"
                className="w-full border-dashed"
              >
                <Plus className="h-3 w-3 mr-1" />
                Add Lesson
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Week Summary */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Week Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Total Lessons</p>
            <p className="text-2xl font-bold text-foreground">
              {Object.values(weeklySchedule).flat().length}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Hours</p>
            <p className="text-2xl font-bold text-foreground">
              {(Object.values(weeklySchedule).flat().reduce((acc, lesson) => acc + lesson.duration, 0) / 60).toFixed(1)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Subjects</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {Array.from(new Set(Object.values(weeklySchedule).flat().map(l => l.subject))).map(subject => (
                <Badge key={subject} variant="secondary" className="text-xs">
                  {subject}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Completion</p>
            <p className="text-2xl font-bold text-accent">92%</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default WeeklyPlanner;
