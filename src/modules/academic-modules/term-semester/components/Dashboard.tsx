/**
 * Dashboard Component
 * 
 * Purpose: Fixed header dashboard that remains at the top of the page
 * Displays the main navigation and title for the Term/Semester Module
 * Uses gradient background from design system for professional academic look
 */

import { Calendar, GraduationCap } from "lucide-react";

const Dashboard = () => {
  return (
    // Fixed header with gradient background and shadow
    <header 
      className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-[var(--shadow-header)]"
      style={{ background: 'var(--gradient-dashboard)' }}
    >
      <div className="container mx-auto px-4 py-4">
        
      </div>
    </header>
  );
};

export default Dashboard;

// {/* <div className="flex items-center justify-between">
//           {/* Logo and Title Section */}
//           <div className="flex items-center gap-3">
//             <GraduationCap className="h-8 w-8" />
//             <div>
//               <h1 className="text-2xl font-bold">Academic Calendar Dashboard</h1>
//               <p className="text-sm opacity-90">Nigerian University Term/Semester Module</p>
//             </div>
//           </div>
          
//           {/* Navigation Icons */}
//           <div className="flex items-center gap-4">
//             <Calendar className="h-6 w-6 opacity-90 hover:opacity-100 transition-opacity cursor-pointer" />
//           </div>
//         </div> */}