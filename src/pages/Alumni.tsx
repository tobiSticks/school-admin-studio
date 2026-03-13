import { Routes, Route, Navigate } from 'react-router-dom';
import { AlumniProvider } from '@/contexts/AlumniContext';
import { AlumniDashboard } from './alumni/Dashboard';
import { AlumniList } from './alumni/AlumniList';
import { ClassSetsPage } from './alumni/ClassSets';
import { EventsPage } from './alumni/Events';
import { DonationsPage } from './alumni/Donations';
import { AnnouncementsPage } from './alumni/Announcements';
import { AlumniReports } from './alumni/Reports';
import { StaffDelegationPage } from './alumni/StaffDelegation';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  Calendar,
  DollarSign, 
  Megaphone,
  BarChart3,
  Shield
} from 'lucide-react';

const AlumniNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const tabs = [
    { value: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/alumni' },
    { value: 'alumni', label: 'Alumni', icon: Users, path: '/alumni/list' },
    { value: 'class-sets', label: 'Class Sets', icon: GraduationCap, path: '/alumni/class-sets' },
    { value: 'events', label: 'Events', icon: Calendar, path: '/alumni/events' },
    { value: 'donations', label: 'Donations', icon: DollarSign, path: '/alumni/donations' },
    { value: 'announcements', label: 'Announcements', icon: Megaphone, path: '/alumni/announcements' },
    { value: 'reports', label: 'Reports', icon: BarChart3, path: '/alumni/reports' },
    { value: 'staff', label: 'Staff', icon: Shield, path: '/alumni/staff' },
  ];

  const currentTab = tabs.find(tab => location.pathname === tab.path)?.value || 'dashboard';

  return (
    <Tabs value={currentTab} className="mb-6">
      <TabsList className="grid w-full grid-cols-4 md:grid-cols-8">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              onClick={() => navigate(tab.path)}
              className="flex items-center gap-1.5 text-xs md:text-sm"
            >
              <Icon className="h-4 w-4" />
              <span className="hidden md:inline">{tab.label}</span>
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
};

const Alumni = () => {
  return (
    <AlumniProvider>
      <div className="space-y-6">
        <AlumniNavigation />
        <Routes>
          <Route path="/" element={<AlumniDashboard />} />
          <Route path="/list" element={<AlumniList />} />
          <Route path="/class-sets" element={<ClassSetsPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/donations" element={<DonationsPage />} />
          <Route path="/announcements" element={<AnnouncementsPage />} />
          <Route path="/reports" element={<AlumniReports />} />
          <Route path="/staff" element={<StaffDelegationPage />} />
          <Route path="*" element={<Navigate to="/alumni" replace />} />
        </Routes>
      </div>
    </AlumniProvider>
  );
};

export default Alumni;
