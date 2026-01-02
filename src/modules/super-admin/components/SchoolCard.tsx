/**
 * School Card Component
 */

import { School } from '../types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MoreHorizontal, 
  Users, 
  GraduationCap, 
  ExternalLink,
  Settings,
  Eye
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface SchoolCardProps {
  school: School;
  onView?: (school: School) => void;
  onManage?: (school: School) => void;
  onAccessAdmin?: (school: School) => void;
}

const statusColors = {
  active: 'bg-green-500/10 text-green-500 border-green-500/20',
  inactive: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
  suspended: 'bg-destructive/10 text-destructive border-destructive/20',
};

const planColors = {
  basic: 'bg-gray-500/10 text-gray-500',
  standard: 'bg-blue-500/10 text-blue-500',
  premium: 'bg-purple-500/10 text-purple-500',
  enterprise: 'bg-amber-500/10 text-amber-500',
};

export function SchoolCard({ school, onView, onManage, onAccessAdmin }: SchoolCardProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <Card className="overflow-hidden transition-all hover:shadow-lg">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src={school.logo} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {getInitials(school.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold text-foreground leading-tight">{school.name}</h3>
            <p className="text-xs text-muted-foreground">{school.code}</p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onView?.(school)}>
              <Eye className="mr-2 h-4 w-4" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onManage?.(school)}>
              <Settings className="mr-2 h-4 w-4" />
              Manage School
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAccessAdmin?.(school)}>
              <ExternalLink className="mr-2 h-4 w-4" />
              Access Admin Panel
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={cn(statusColors[school.status])}>
            {school.status.charAt(0).toUpperCase() + school.status.slice(1)}
          </Badge>
          <Badge variant="secondary" className={cn(planColors[school.subscriptionPlan])}>
            {school.subscriptionPlan.charAt(0).toUpperCase() + school.subscriptionPlan.slice(1)}
          </Badge>
        </div>

        <div className="text-sm text-muted-foreground">
          <p>{school.city}, {school.state}</p>
          <p>{school.email}</p>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-4">
          <div className="flex items-center gap-1.5 text-sm">
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{school.studentCount.toLocaleString()}</span>
            <span className="text-muted-foreground">Students</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{school.staffCount}</span>
            <span className="text-muted-foreground">Staff</span>
          </div>
        </div>

        <Button 
          variant="outline" 
          className="w-full"
          onClick={() => onAccessAdmin?.(school)}
        >
          <ExternalLink className="mr-2 h-4 w-4" />
          Access Admin Dashboard
        </Button>
      </CardContent>
    </Card>
  );
}
