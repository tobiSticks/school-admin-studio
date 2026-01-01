/**
 * Main Header Component
 * Displays school branding, user info, and role switcher
 */

import { useAuth } from '../contexts/AuthContext';
import { RoleSwitcher } from './RoleSwitcher';
import { RoleBadge } from './RoleBadge';
import { GraduationCap, User } from 'lucide-react';
import { Card } from '@/components/ui/card';

export const Header = () => {
  const { currentUser } = useAuth();

  return (
    <header className="border-b bg-card sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* School Branding */}
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-lg">
              <GraduationCap className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Nigerian School Management</h1>
              <p className="text-sm text-muted-foreground">Multi-Role Access System</p>
            </div>
          </div>

          {/* User Info & Role Switcher */}
          <div className="flex items-center gap-6">
            <RoleSwitcher />
            
            {currentUser && (
              <Card className="flex items-center gap-3 px-4 py-2 border-primary/20">
                <div className="bg-primary/10 p-2 rounded-full">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground">{currentUser.name}</p>
                  <p className="text-xs text-muted-foreground">{currentUser.employeeId}</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
