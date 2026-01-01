/**
 * Index Page - Main Application Page
 * 
 * Purpose: Main entry point for the Term/Semester Module
 * Renders the complete academic calendar with:
 * - Fixed Dashboard header at top
 * - First Semester information
 * - Second Semester information
 * - Holiday period details
 * - Staff and developer information footer
 * 
 * Data Structure follows Nigerian academic calendar (September-June cycle)
 */

import Dashboard from "../components/Dashboard";
import SemesterCard from "../components/SemesterCard";
import HolidayPeriod from "../components/HolidayPeriod";
import StaffFooter from "../components/StaffFooter";
import SemesterModule from "../components/SemesterModule";
import { useState, useEffect } from "react";

const Index = () => {
  // Semester data matching SemesterModule initial state
  const [currentSemester] = useState({
    id: 2,
    name: "Second Semester",
    academicYear: "2024/2025",
    startDate: new Date(2025, 6, 1), // July 1, 2025
    endDate: new Date(2025, 11, 31), // December 31, 2025
    isCurrent: true
  });

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  // Calculate countdown to end of current semester
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const endDate = currentSemester.endDate;
      const difference = endDate.getTime() - now.getTime();

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [currentSemester.endDate]);

  /**
   * Academic Calendar Data
   * Based on Nigerian university academic calendar structure
   * First Semester: September - December
   * Second Semester: January - June
   * Holiday Period: July - August (6-8 weeks)
   */
  const academicData = {
    // First Semester Details
    firstSemester: {
      name: "First Semester",
      start_date: "2025-09-01",
      mid_break: "2025-11-01",
      end_date: "2025-12-20",
      exams: [
        {
          name: "First Semester Examinations",
          exam_date: "2025-12-10"
        }
      ]
    },
    
    // Second Semester Details
    secondSemester: {
      name: "Second Semester",
      start_date: "2026-01-15",
      mid_break: "2026-03-15",
      end_date: "2026-06-15",
      exams: [
        {
          name: "Second Semester Examinations",
          exam_date: "2026-06-05"
        }
      ]
    },
    
    // Holiday Period Details (Between semesters)
    holidayPeriod: {
      start_date: "2026-07-01",
      end_date: "2026-08-15"
    },
    
    // Staff members working on this module
    staff: [
      {
        staff_name: "John Doe",
        role: "Lead Developer",
        timestamp: "2025-10-19 15:30"
      },
      {
        staff_name: "Jane Smith",
        role: "UI/UX Designer",
        timestamp: "2025-10-19 16:00"
      }
    ],
    
    // Developer comments for code documentation
    devComments: [
      {
        comment: "This section handles the rendering of semester details with exam schedules and break periods. Uses SemesterCard component for consistent display.",
        section: "Semester Details Component"
      },
      {
        comment: "Dashboard component is fixed at the top using Tailwind's 'fixed' positioning and z-50 to ensure it stays above all content during scroll.",
        section: "Header/Dashboard Component"
      },
      {
        comment: "Holiday period includes integration points for public holidays and religious observances. Data can be extended to include specific Nigerian holidays.",
        section: "Holiday Period Component"
      },
      {
        comment: "Staff footer displays team members with timestamps and roles. All timestamps use WAT (West Africa Time) timezone.",
        section: "Staff Footer Component"
      },
      {
        comment: "Design system uses HSL color tokens defined in index.css. All colors are semantic and theme-aware for consistency.",
        section: "Design System & Styling"
      }
    ]
  };

  return (
    <>
      {/* Fixed Dashboard Header - Always visible at top */}
      <Dashboard />
      
      {/* Main Content Area - Padded to account for fixed header */}
      <main className="pt-0 px-4 container mx-auto">
        {/* Page Title Section with Countdown */}
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Academic Year {currentSemester.academicYear}
          </h2>
          
          {/* Countdown Timer */}
          <div className="inline-flex items-center justify-center gap-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-4 border border-primary/20">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">{timeLeft.days}</div>
              <div className="text-xs text-muted-foreground uppercase">Days</div>
            </div>
            <div className="text-2xl text-muted-foreground">:</div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">{timeLeft.hours}</div>
              <div className="text-xs text-muted-foreground uppercase">Hours</div>
            </div>
            <div className="text-2xl text-muted-foreground">:</div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">{timeLeft.minutes}</div>
              <div className="text-xs text-muted-foreground uppercase">Minutes</div>
            </div>
            <div className="text-2xl text-muted-foreground">:</div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">{timeLeft.seconds}</div>
              <div className="text-xs text-muted-foreground uppercase">Seconds</div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-2">Time remaining until end of {currentSemester.name}</p>
        </div>

        {/* Semester Management Module */}
        <div className="mb-8">
          <SemesterModule />
        </div>

        {/* Semesters Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* First Semester Card */}
          <SemesterCard
            name={academicData.firstSemester.name}
            startDate={academicData.firstSemester.start_date}
            midBreak={academicData.firstSemester.mid_break}
            endDate={academicData.firstSemester.end_date}
            exams={academicData.firstSemester.exams}
            variant="first"
          />
          
          {/* Second Semester Card */}
          <SemesterCard
            name={academicData.secondSemester.name}
            startDate={academicData.secondSemester.start_date}
            midBreak={academicData.secondSemester.mid_break}
            endDate={academicData.secondSemester.end_date}
            exams={academicData.secondSemester.exams}
            variant="second"
          />
        </div>

        {/* Holiday Period Section */}
        <div className="mb-8">
          <HolidayPeriod
            startDate={academicData.holidayPeriod.start_date}
            endDate={academicData.holidayPeriod.end_date}
          />
        </div>

        {/* Staff and Developer Information Footer */}
        <StaffFooter
          staff={academicData.staff}
          comments={academicData.devComments}
        />
      </main>
    </>
  );
};

export default Index;
