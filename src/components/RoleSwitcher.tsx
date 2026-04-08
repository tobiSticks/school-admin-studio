/**
 * RoleSwitcher — Dropdown for multi-role users to switch active portal.
 */

import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { getRoleConfig, getRoleDefaultRoute, type PortalRole } from '@/config/roleConfig';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export const RoleSwitcher = () => {
  const { role, allRoles, switchRole } = useAuth();
  const navigate = useNavigate();

  if (allRoles.length <= 1) return null;

  const handleSwitch = (newRole: string) => {
    const r = newRole as PortalRole;
    switchRole(r);
    navigate(getRoleDefaultRoute(r));
  };

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-muted-foreground">Active Role:</span>
      <Select value={role ?? ''} onValueChange={handleSwitch}>
        <SelectTrigger className="w-[200px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {allRoles.map((r) => {
            const cfg = getRoleConfig(r);
            const Icon = cfg.icon;
            return (
              <SelectItem key={r} value={r}>
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${cfg.color}`} />
                  <span>{cfg.label}</span>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
};
