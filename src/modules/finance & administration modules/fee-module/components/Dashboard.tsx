import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Calendar, Clock, DollarSign, TrendingUp } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

/**
 * Dashboard Component
 * Displays fee collection metrics for different time periods
 * Shows breakdowns by term and academic year when clicked
 */
const Dashboard = () => {
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string>("2025/2026");
  const [selectedTerm, setSelectedTerm] = useState<string>("First Term");
  
  // Filters for monthly/weekly/daily breakdowns
  const [monthlyYear, setMonthlyYear] = useState<string>("2025/2026");
  const [monthlyTerm, setMonthlyTerm] = useState<string>("First Term");
  const [weeklyYear, setWeeklyYear] = useState<string>("2025/2026");
  const [weeklyTerm, setWeeklyTerm] = useState<string>("First Term");
  const [dailyYear, setDailyYear] = useState<string>("2025/2026");
  const [dailyTerm, setDailyTerm] = useState<string>("First Term");

  // Mock data - in production, this would come from an API
  const metrics = [
    {
      id: "term",
      title: "Fee Collected (Term)",
      subtitle: "Current Term",
      amount: 4500000,
      icon: Calendar,
      trend: "+15%",
      isPositive: true,
      bgGradient: "bg-gradient-to-br from-primary/10 to-primary/5",
    },
    {
      id: "month",
      title: "Fee Collected (Month)",
      subtitle: "Current Month",
      amount: 2800000,
      icon: TrendingUp,
      trend: "+12%",
      isPositive: true,
      bgGradient: "bg-gradient-to-br from-success/10 to-success/5",
    },
    {
      id: "week",
      title: "Fee Collected (Week)",
      subtitle: "Current Week",
      amount: 850000,
      icon: DollarSign,
      trend: "+8%",
      isPositive: true,
      bgGradient: "bg-gradient-to-br from-secondary/10 to-secondary/5",
    },
    {
      id: "day",
      title: "Fee Collected (Day)",
      subtitle: "Today",
      amount: 175000,
      icon: Clock,
      trend: "+5%",
      isPositive: true,
      bgGradient: "bg-gradient-to-br from-accent/10 to-accent/5",
    },
  ];

  // Mock breakdown data by academic year and term
  const breakdownData: Record<string, Record<string, { collected: number; pending: number; students: number; classes: number }>> = {
    "2025/2026": {
      "First Term": { collected: 8500000, pending: 1500000, students: 450, classes: 15 },
      "Second Term": { collected: 7800000, pending: 2200000, students: 445, classes: 15 },
      "Third Term": { collected: 9200000, pending: 800000, students: 448, classes: 15 },
    },
    "2024/2025": {
      "First Term": { collected: 7500000, pending: 2500000, students: 420, classes: 14 },
      "Second Term": { collected: 6900000, pending: 3100000, students: 418, classes: 14 },
      "Third Term": { collected: 8100000, pending: 1900000, students: 422, classes: 14 },
    },
    "2023/2024": {
      "First Term": { collected: 6800000, pending: 2200000, students: 400, classes: 13 },
      "Second Term": { collected: 6200000, pending: 2800000, students: 398, classes: 13 },
      "Third Term": { collected: 7400000, pending: 1600000, students: 402, classes: 13 },
    },
  };

  const academicYears = Object.keys(breakdownData);
  const terms = ["First Term", "Second Term", "Third Term"];

  // Mock breakdown data for month - organized by year and term
  const monthlyBreakdownByTerm: Record<string, Record<string, Record<string, { collected: number; pending: number; students: number; classes: number }>>> = {
    "2025/2026": {
      "First Term": {
        "November 2025": { collected: 2800000, pending: 400000, students: 450, classes: 15 },
        "October 2025": { collected: 2600000, pending: 500000, students: 448, classes: 15 },
        "September 2025": { collected: 2400000, pending: 600000, students: 445, classes: 15 },
      },
      "Second Term": {
        "February 2026": { collected: 2500000, pending: 450000, students: 445, classes: 15 },
        "January 2026": { collected: 2700000, pending: 550000, students: 445, classes: 15 },
        "December 2025": { collected: 2600000, pending: 650000, students: 445, classes: 15 },
      },
      "Third Term": {
        "May 2026": { collected: 3000000, pending: 200000, students: 448, classes: 15 },
        "April 2026": { collected: 3100000, pending: 300000, students: 448, classes: 15 },
        "March 2026": { collected: 3100000, pending: 300000, students: 448, classes: 15 },
      },
    },
    "2024/2025": {
      "First Term": {
        "November 2024": { collected: 2400000, pending: 600000, students: 420, classes: 14 },
        "October 2024": { collected: 2300000, pending: 700000, students: 418, classes: 14 },
        "September 2024": { collected: 2800000, pending: 1200000, students: 420, classes: 14 },
      },
      "Second Term": {
        "February 2025": { collected: 2200000, pending: 900000, students: 418, classes: 14 },
        "January 2025": { collected: 2300000, pending: 1000000, students: 418, classes: 14 },
        "December 2024": { collected: 2400000, pending: 1200000, students: 418, classes: 14 },
      },
      "Third Term": {
        "May 2025": { collected: 2600000, pending: 600000, students: 422, classes: 14 },
        "April 2025": { collected: 2700000, pending: 650000, students: 422, classes: 14 },
        "March 2025": { collected: 2800000, pending: 650000, students: 422, classes: 14 },
      },
    },
  };

  // Mock breakdown data for week - organized by year and term
  const weeklyBreakdownByTerm: Record<string, Record<string, Record<string, { collected: number; pending: number; students: number; classes: number }>>> = {
    "2025/2026": {
      "First Term": {
        "Week of Nov 18-24": { collected: 850000, pending: 100000, students: 280, classes: 12 },
        "Week of Nov 11-17": { collected: 780000, pending: 120000, students: 265, classes: 11 },
        "Week of Nov 4-10": { collected: 720000, pending: 150000, students: 250, classes: 10 },
        "Week of Oct 28-Nov 3": { collected: 680000, pending: 170000, students: 240, classes: 10 },
      },
      "Second Term": {
        "Week of Feb 17-23, 2026": { collected: 750000, pending: 140000, students: 260, classes: 11 },
        "Week of Feb 10-16, 2026": { collected: 720000, pending: 160000, students: 250, classes: 10 },
        "Week of Feb 3-9, 2026": { collected: 690000, pending: 180000, students: 245, classes: 10 },
      },
      "Third Term": {
        "Week of May 19-25, 2026": { collected: 900000, pending: 80000, students: 290, classes: 13 },
        "Week of May 12-18, 2026": { collected: 880000, pending: 90000, students: 285, classes: 12 },
        "Week of May 5-11, 2026": { collected: 850000, pending: 100000, students: 280, classes: 12 },
      },
    },
    "2024/2025": {
      "First Term": {
        "Week of Nov 20-26, 2024": { collected: 700000, pending: 150000, students: 250, classes: 11 },
        "Week of Nov 13-19, 2024": { collected: 680000, pending: 170000, students: 245, classes: 10 },
        "Week of Nov 6-12, 2024": { collected: 650000, pending: 190000, students: 240, classes: 10 },
      },
      "Second Term": {
        "Week of Feb 18-24, 2025": { collected: 650000, pending: 180000, students: 240, classes: 10 },
        "Week of Feb 11-17, 2025": { collected: 630000, pending: 200000, students: 235, classes: 10 },
        "Week of Feb 4-10, 2025": { collected: 620000, pending: 210000, students: 230, classes: 9 },
      },
      "Third Term": {
        "Week of May 20-26, 2025": { collected: 750000, pending: 120000, students: 270, classes: 11 },
        "Week of May 13-19, 2025": { collected: 740000, pending: 130000, students: 265, classes: 11 },
        "Week of May 6-12, 2025": { collected: 730000, pending: 140000, students: 260, classes: 11 },
      },
    },
  };

  // Mock breakdown data for day - organized by year and term
  const dailyBreakdownByTerm: Record<string, Record<string, Record<string, { collected: number; pending: number; students: number; classes: number }>>> = {
    "2025/2026": {
      "First Term": {
        "Monday, Nov 24": { collected: 175000, pending: 25000, students: 120, classes: 8 },
        "Friday, Nov 23": { collected: 165000, pending: 30000, students: 115, classes: 7 },
        "Thursday, Nov 22": { collected: 160000, pending: 35000, students: 110, classes: 7 },
        "Wednesday, Nov 21": { collected: 155000, pending: 40000, students: 105, classes: 6 },
        "Tuesday, Nov 20": { collected: 150000, pending: 45000, students: 100, classes: 6 },
      },
      "Second Term": {
        "Monday, Feb 23, 2026": { collected: 165000, pending: 28000, students: 115, classes: 7 },
        "Friday, Feb 22, 2026": { collected: 160000, pending: 32000, students: 110, classes: 7 },
        "Thursday, Feb 21, 2026": { collected: 155000, pending: 36000, students: 105, classes: 6 },
      },
      "Third Term": {
        "Monday, May 25, 2026": { collected: 185000, pending: 20000, students: 125, classes: 8 },
        "Friday, May 24, 2026": { collected: 180000, pending: 22000, students: 122, classes: 8 },
        "Thursday, May 23, 2026": { collected: 175000, pending: 25000, students: 120, classes: 8 },
      },
    },
    "2024/2025": {
      "First Term": {
        "Monday, Nov 26, 2024": { collected: 150000, pending: 35000, students: 105, classes: 7 },
        "Friday, Nov 25, 2024": { collected: 145000, pending: 38000, students: 102, classes: 6 },
        "Thursday, Nov 24, 2024": { collected: 140000, pending: 42000, students: 100, classes: 6 },
      },
      "Second Term": {
        "Monday, Feb 24, 2025": { collected: 145000, pending: 36000, students: 100, classes: 6 },
        "Friday, Feb 23, 2025": { collected: 140000, pending: 40000, students: 98, classes: 6 },
        "Thursday, Feb 22, 2025": { collected: 138000, pending: 43000, students: 95, classes: 6 },
      },
      "Third Term": {
        "Monday, May 26, 2025": { collected: 160000, pending: 28000, students: 110, classes: 7 },
        "Friday, May 25, 2025": { collected: 158000, pending: 30000, students: 108, classes: 7 },
        "Thursday, May 24, 2025": { collected: 155000, pending: 32000, students: 105, classes: 7 },
      },
    },
  };

  const monthlyBreakdown = monthlyBreakdownByTerm[monthlyYear]?.[monthlyTerm] || {};
  const weeklyBreakdown = weeklyBreakdownByTerm[weeklyYear]?.[weeklyTerm] || {};
  const dailyBreakdown = dailyBreakdownByTerm[dailyYear]?.[dailyTerm] || {
    "November 19, 2025": { collected: 175000, pending: 25000, students: 85, classes: 8 },
    "November 18, 2025": { collected: 165000, pending: 30000, students: 78, classes: 7 },
    "November 17, 2025": { collected: 155000, pending: 35000, students: 72, classes: 6 },
  };

  /**
   * Formats currency in Nigerian Naira
   * @param amount - The amount to format
   * @returns Formatted string with ₦ symbol
   */
  const formatCurrency = (amount: number) => {
    return `₦${amount.toLocaleString("en-NG")}`;
  };

  return (
    <div className="mb-6 sm:mb-8 px-2 sm:px-0">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">Fee Management Dashboard</h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-1">Track fee collections across different periods</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card
              key={metric.id}
              className={`p-4 sm:p-5 lg:p-6 ${metric.bgGradient} border-none shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer`}
              onClick={() => setSelectedMetric(metric.id)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground mb-1">
                    {metric.title}
                  </p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground/70 mb-1 sm:mb-2">
                    {metric.subtitle}
                  </p>
                  <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mb-1 truncate">
                    {formatCurrency(metric.amount)}
                  </h3>
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="text-xs sm:text-sm font-semibold text-success">
                      {metric.trend}
                    </span>
                    <span className="text-xs text-muted-foreground hidden sm:inline">vs previous</span>
                  </div>
                </div>
                <div className="p-2 sm:p-3 rounded-lg flex-shrink-0 bg-success/10">
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-success" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!selectedMetric} onOpenChange={() => setSelectedMetric(null)}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl sm:text-2xl">
              {selectedMetric === "term" && "Term Fee Collection Breakdown"}
              {selectedMetric === "month" && "Monthly Fee Collection Breakdown"}
              {selectedMetric === "week" && "Weekly Fee Collection Breakdown"}
              {selectedMetric === "day" && "Daily Fee Collection Breakdown"}
            </DialogTitle>
            <DialogDescription className="text-sm sm:text-base">
              {selectedMetric === "term" && "Detailed view of collections by academic year and term"}
              {selectedMetric === "month" && "Detailed view of collections by month"}
              {selectedMetric === "week" && "Detailed view of collections by week"}
              {selectedMetric === "day" && "Detailed view of collections by day"}
            </DialogDescription>
          </DialogHeader>

          {selectedMetric === "term" && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label htmlFor="year-select" className="text-sm font-medium">
                    Academic Year
                  </Label>
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger id="year-select" className="w-full">
                      <SelectValue placeholder="Select academic year" />
                    </SelectTrigger>
                    <SelectContent>
                      {academicYears.map((year) => (
                        <SelectItem key={year} value={year}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="term-select" className="text-sm font-medium">
                    Term
                  </Label>
                  <Select value={selectedTerm} onValueChange={setSelectedTerm}>
                    <SelectTrigger id="term-select" className="w-full">
                      <SelectValue placeholder="Select term" />
                    </SelectTrigger>
                    <SelectContent>
                      {terms.map((term) => (
                        <SelectItem key={term} value={term}>
                          {term}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {breakdownData[selectedYear]?.[selectedTerm] && (
                <Card className="p-4 sm:p-6">
                  <div className="mb-4 pb-4 border-b border-border">
                    <h4 className="font-bold text-lg sm:text-xl text-foreground">
                      {selectedTerm} - {selectedYear}
                    </h4>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                      Fee collection breakdown for the selected term
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    <div className="space-y-2">
                      <p className="text-xs sm:text-sm text-muted-foreground">Collected Amount</p>
                      <p className="text-xl sm:text-2xl font-bold text-success">
                        {formatCurrency(breakdownData[selectedYear][selectedTerm].collected)}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs sm:text-sm text-muted-foreground">Pending Amount</p>
                      <p className="text-xl sm:text-2xl font-bold text-warning">
                        {formatCurrency(breakdownData[selectedYear][selectedTerm].pending)}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs sm:text-sm text-muted-foreground">Total Students</p>
                      <p className="text-xl sm:text-2xl font-bold text-foreground">
                        {breakdownData[selectedYear][selectedTerm].students}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs sm:text-sm text-muted-foreground">Total Classes</p>
                      <p className="text-xl sm:text-2xl font-bold text-foreground">
                        {breakdownData[selectedYear][selectedTerm].classes}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-border">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <p className="text-xs sm:text-sm text-muted-foreground">Total Expected</p>
                        <p className="text-2xl sm:text-3xl font-bold text-primary">
                          {formatCurrency(
                            breakdownData[selectedYear][selectedTerm].collected +
                              breakdownData[selectedYear][selectedTerm].pending
                          )}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs sm:text-sm text-muted-foreground">Collection Rate</p>
                        <p className="text-2xl sm:text-3xl font-bold text-primary">
                          {(
                            (breakdownData[selectedYear][selectedTerm].collected /
                              (breakdownData[selectedYear][selectedTerm].collected +
                                breakdownData[selectedYear][selectedTerm].pending)) *
                            100
                          ).toFixed(1)}
                          %
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              )}
            </div>
          )}

          {selectedMetric === "month" && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
                <div className="space-y-2">
                  <Label htmlFor="monthly-year-select" className="text-sm font-medium">
                    Academic Year
                  </Label>
                  <Select value={monthlyYear} onValueChange={setMonthlyYear}>
                    <SelectTrigger id="monthly-year-select" className="w-full">
                      <SelectValue placeholder="Select academic year" />
                    </SelectTrigger>
                    <SelectContent>
                      {academicYears.map((year) => (
                        <SelectItem key={year} value={year}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="monthly-term-select" className="text-sm font-medium">
                    Term
                  </Label>
                  <Select value={monthlyTerm} onValueChange={setMonthlyTerm}>
                    <SelectTrigger id="monthly-term-select" className="w-full">
                      <SelectValue placeholder="Select term" />
                    </SelectTrigger>
                    <SelectContent>
                      {terms.map((term) => (
                        <SelectItem key={term} value={term}>
                          {term}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-3 sm:gap-4">
                {Object.entries(monthlyBreakdown).map(([month, data]) => (
                  <Card key={month} className="p-4 sm:p-5">
                    <h4 className="font-semibold text-base sm:text-lg text-foreground mb-3">{month}</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                      <div>
                        <span className="text-xs sm:text-sm text-muted-foreground block mb-1">Collected:</span>
                        <span className="font-semibold text-success text-sm sm:text-base">
                          {formatCurrency(data.collected)}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm text-muted-foreground block mb-1">Pending:</span>
                        <span className="font-semibold text-warning text-sm sm:text-base">
                          {formatCurrency(data.pending)}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm text-muted-foreground block mb-1">Students:</span>
                        <span className="font-semibold text-foreground text-sm sm:text-base">
                          {data.students}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm text-muted-foreground block mb-1">Classes:</span>
                        <span className="font-semibold text-foreground text-sm sm:text-base">
                          {data.classes}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {selectedMetric === "week" && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
                <div className="space-y-2">
                  <Label htmlFor="weekly-year-select" className="text-sm font-medium">
                    Academic Year
                  </Label>
                  <Select value={weeklyYear} onValueChange={setWeeklyYear}>
                    <SelectTrigger id="weekly-year-select" className="w-full">
                      <SelectValue placeholder="Select academic year" />
                    </SelectTrigger>
                    <SelectContent>
                      {academicYears.map((year) => (
                        <SelectItem key={year} value={year}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="weekly-term-select" className="text-sm font-medium">
                    Term
                  </Label>
                  <Select value={weeklyTerm} onValueChange={setWeeklyTerm}>
                    <SelectTrigger id="weekly-term-select" className="w-full">
                      <SelectValue placeholder="Select term" />
                    </SelectTrigger>
                    <SelectContent>
                      {terms.map((term) => (
                        <SelectItem key={term} value={term}>
                          {term}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-3 sm:gap-4">
                {Object.entries(weeklyBreakdown).map(([week, data]) => (
                  <Card key={week} className="p-4 sm:p-5">
                    <h4 className="font-semibold text-base sm:text-lg text-foreground mb-3">{week}</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                      <div>
                        <span className="text-xs sm:text-sm text-muted-foreground block mb-1">Collected:</span>
                        <span className="font-semibold text-success text-sm sm:text-base">
                          {formatCurrency(data.collected)}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm text-muted-foreground block mb-1">Pending:</span>
                        <span className="font-semibold text-warning text-sm sm:text-base">
                          {formatCurrency(data.pending)}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm text-muted-foreground block mb-1">Students:</span>
                        <span className="font-semibold text-foreground text-sm sm:text-base">
                          {data.students}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm text-muted-foreground block mb-1">Classes:</span>
                        <span className="font-semibold text-foreground text-sm sm:text-base">
                          {data.classes}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {selectedMetric === "day" && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
                <div className="space-y-2">
                  <Label htmlFor="daily-year-select" className="text-sm font-medium">
                    Academic Year
                  </Label>
                  <Select value={dailyYear} onValueChange={setDailyYear}>
                    <SelectTrigger id="daily-year-select" className="w-full">
                      <SelectValue placeholder="Select academic year" />
                    </SelectTrigger>
                    <SelectContent>
                      {academicYears.map((year) => (
                        <SelectItem key={year} value={year}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="daily-term-select" className="text-sm font-medium">
                    Term
                  </Label>
                  <Select value={dailyTerm} onValueChange={setDailyTerm}>
                    <SelectTrigger id="daily-term-select" className="w-full">
                      <SelectValue placeholder="Select term" />
                    </SelectTrigger>
                    <SelectContent>
                      {terms.map((term) => (
                        <SelectItem key={term} value={term}>
                          {term}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-3 sm:gap-4">
                {Object.entries(dailyBreakdown).map(([day, data]) => (
                  <Card key={day} className="p-4 sm:p-5">
                    <h4 className="font-semibold text-base sm:text-lg text-foreground mb-3">{day}</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                      <div>
                        <span className="text-xs sm:text-sm text-muted-foreground block mb-1">Collected:</span>
                        <span className="font-semibold text-success text-sm sm:text-base">
                          {formatCurrency(data.collected)}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm text-muted-foreground block mb-1">Pending:</span>
                        <span className="font-semibold text-warning text-sm sm:text-base">
                          {formatCurrency(data.pending)}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm text-muted-foreground block mb-1">Students Paid:</span>
                        <span className="font-semibold text-foreground text-sm sm:text-base">
                          {data.students}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm text-muted-foreground block mb-1">Classes:</span>
                        <span className="font-semibold text-foreground text-sm sm:text-base">
                          {data.classes}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
