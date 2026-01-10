import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  onClick?: () => void;
  variant?: 'default' | 'primary' | 'warning' | 'danger' | 'success';
}

export const StatCard = ({
  title,
  value,
  icon: Icon,
  description,
  trend,
  onClick,
  variant = 'default',
}: StatCardProps) => {
  const variantStyles = {
    default: 'bg-card',
    primary: 'bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20',
    warning: 'bg-gradient-to-br from-yellow-500/5 to-yellow-500/10 border-yellow-500/20',
    danger: 'bg-gradient-to-br from-red-500/5 to-red-500/10 border-red-500/20',
    success: 'bg-gradient-to-br from-green-500/5 to-green-500/10 border-green-500/20',
  };

  const iconStyles = {
    default: 'bg-primary/10 text-primary',
    primary: 'bg-primary/20 text-primary',
    warning: 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400',
    danger: 'bg-red-500/20 text-red-600 dark:text-red-400',
    success: 'bg-green-500/20 text-green-600 dark:text-green-400',
  };

  return (
    <Card
      className={`hover:shadow-lg transition-all duration-200 ${variantStyles[variant]} ${onClick ? 'cursor-pointer hover:scale-[1.02]' : ''}`}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <h3 className="text-2xl font-bold mt-2">{value}</h3>
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
            {trend && (
              <div
                className={`flex items-center gap-1 text-xs mt-2 ${trend.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
              >
                <span>{trend.isPositive ? '↑' : '↓'}</span>
                <span>{Math.abs(trend.value)}% from last month</span>
              </div>
            )}
          </div>
          <div className="ml-4">
            <div className={`p-3 rounded-full ${iconStyles[variant]}`}>
              <Icon className="w-6 h-6" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
