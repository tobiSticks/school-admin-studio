/**
 * Portal Header Component
 * Shared header for all user portals with user info and logout
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserPortalAuth, PortalRole } from '../contexts/UserPortalAuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, User, Settings, ChevronDown, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';

interface PortalHeaderProps {
  portalName: string;
  portalRole: PortalRole;
  className?: string;
}

const getInitials = (name: string | null | undefined): string => {
  if (!name) return 'U';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const PortalHeader = ({ portalName, portalRole, className = '' }: PortalHeaderProps) => {
  const navigate = useNavigate();
  const { portalUser, logout, user } = useUserPortalAuth();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate(`/portal/${portalRole}/login`);
  };

  const displayName = portalUser?.full_name || user?.email || 'User';
  const displayEmail = portalUser?.email || user?.email || '';

  return (
    <div className={`flex items-center justify-between px-4 py-3 border-b bg-card ${className}`}>
      <div className="flex items-center gap-3">
        <div className="bg-primary p-2 rounded-lg">
          <GraduationCap className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h2 className="font-semibold text-foreground">{portalName}</h2>
          <p className="text-xs text-muted-foreground">Nigerian School Management System</p>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="flex items-center gap-2 px-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={portalUser?.avatar_url || ''} alt={displayName} />
              <AvatarFallback className="bg-primary/10 text-primary text-sm">
                {getInitials(displayName)}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate max-w-[150px]">{displayEmail}</p>
            </div>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium">{displayName}</p>
              <p className="text-xs text-muted-foreground">{displayEmail}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="cursor-pointer">
            <User className="mr-2 h-4 w-4" />
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            className="cursor-pointer text-destructive focus:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
