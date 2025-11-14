/**
 * Role Badge Component
 * Visual indicator for user roles with color coding
 */

import { RoleType } from '../types/roles';
import { roleMetadata } from '../data/roleMetadata';
import { Badge } from '@/components/ui/badge';

interface RoleBadgeProps {
  role: RoleType;
  variant?: 'default' | 'outline';
}

export const RoleBadge = ({ role, variant = 'default' }: RoleBadgeProps) => {
  const metadata = roleMetadata[role];
  
  return (
    <Badge 
      variant={variant}
      style={{ 
        backgroundColor: variant === 'default' ? metadata.color : 'transparent',
        borderColor: metadata.color,
        color: variant === 'default' ? 'white' : metadata.color,
      }}
      className="font-medium"
    >
      {metadata.name}
    </Badge>
  );
};
