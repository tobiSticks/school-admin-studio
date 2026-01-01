/**
 * Index Page - Main Dashboard
 * 
 * Entry point for the Section Management System
 * Displays dashboard overview with key metrics and recent activities
 * 
 * Created: 2025-10-18 12:00 PM
 * Author: John Doe
 */

import { DashboardOverview } from "../components/dashboard/DashboardOverview";

const Index = () => {
  return (
    <div className="p-6">
      <DashboardOverview />
    </div>
  );
};

export default Index;
