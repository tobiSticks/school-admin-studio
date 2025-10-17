import AssignmentHeader from "../components/AssignmentHeader";
import { AssignmentCard } from "../components/AssignmentCard";
import { Plus, Clipboard, Calendar } from "lucide-react";
import { RecentAssignments } from "../components/RecentAssignments";
import { RecentSubmissions } from "../components/RecentSubmissions";

export default function AssignmentDashboard() {
  return (
    <div className="bg-gray-50 min-h-screen">
      <AssignmentHeader />
      <div className="container mx-auto px-4 py-8">
        <div className="bg-gradient-to-r from-primary to-secondary text-white rounded-xl p-6 mb-8 shadow-lg">
          <h2 className="text-2xl font-bold mb-2">Welcome back, Professor! 👋</h2>
          <p className="opacity-90">You have 3 assignments to grade and 2 new submissions.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <AssignmentCard icon={Plus} color="primary" title="Create Assignment" subtitle="Start a new assignment" />
          <AssignmentCard icon={Clipboard} color="secondary" title="View Submissions" subtitle="Check student work" />
          <AssignmentCard icon={Calendar} color="yellow" title="Due Dates" subtitle="Manage deadlines" />
        </div>

        <RecentAssignments />
        <RecentSubmissions />
      </div>
    </div>
  );
}
