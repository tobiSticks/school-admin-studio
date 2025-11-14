/**
 * Role Switcher Component
 * Allows users with multiple roles to switch between dashboards
 */

import { useAuth } from '../contexts/AuthContext';
import { RoleType } from '../types/roles';
import { roleMetadata } from '../data/roleMetadata';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RoleBadge } from './RoleBadge';

export const RoleSwitcher = () => {
  const { currentUser, activeRole, setActiveRole } = useAuth();

  // Only show switcher if user has multiple roles
  if (!currentUser || currentUser.assignedRoles.length <= 1) {
    return null;
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-muted-foreground">Active Role:</span>
      <Select value={activeRole} onValueChange={(value) => setActiveRole(value as RoleType)}>
        <SelectTrigger className="w-[200px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {currentUser.assignedRoles.map((role) => (
            <SelectItem key={role} value={role}>
              <div className="flex items-center gap-2">
                <span>{roleMetadata[role].name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
