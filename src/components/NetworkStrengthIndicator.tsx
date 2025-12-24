import { useNetworkStrength, NetworkStrength } from '@/hooks/useNetworkStrength';
import { Wifi, WifiOff, WifiLow, WifiHigh } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const strengthConfig: Record<NetworkStrength, {
  icon: typeof Wifi;
  label: string;
  description: string;
  color: string;
  bgColor: string;
  pulseColor: string;
}> = {
  offline: {
    icon: WifiOff,
    label: 'Offline',
    description: 'No internet connection',
    color: 'text-destructive',
    bgColor: 'bg-destructive/10',
    pulseColor: 'bg-destructive',
  },
  slow: {
    icon: WifiLow,
    label: 'Slow',
    description: 'Poor connection speed',
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
    pulseColor: 'bg-orange-500',
  },
  medium: {
    icon: Wifi,
    label: 'Good',
    description: 'Stable connection',
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
    pulseColor: 'bg-yellow-500',
  },
  fast: {
    icon: WifiHigh,
    label: 'Excellent',
    description: 'Fast connection speed',
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
    pulseColor: 'bg-green-500',
  },
};

interface NetworkStrengthIndicatorProps {
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const NetworkStrengthIndicator = ({ 
  showLabel = true, 
  size = 'md',
  className 
}: NetworkStrengthIndicatorProps) => {
  const { strength, effectiveType, downlink, rtt } = useNetworkStrength();
  const config = strengthConfig[strength];
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  const containerSizeClasses = {
    sm: 'px-2 py-1 text-xs gap-1.5',
    md: 'px-3 py-1.5 text-sm gap-2',
    lg: 'px-4 py-2 text-base gap-2.5',
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div 
            className={cn(
              'flex items-center rounded-full border transition-all duration-300',
              config.bgColor,
              containerSizeClasses[size],
              className
            )}
          >
            <div className="relative">
              <Icon className={cn(sizeClasses[size], config.color)} />
              {strength !== 'offline' && (
                <span 
                  className={cn(
                    'absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full animate-pulse',
                    config.pulseColor
                  )} 
                />
              )}
            </div>
            {showLabel && (
              <span className={cn('font-medium', config.color)}>
                {config.label}
              </span>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold">{config.description}</p>
            {strength !== 'offline' && (
              <div className="text-xs text-muted-foreground space-y-0.5">
                {effectiveType !== 'unknown' && (
                  <p>Network type: {effectiveType.toUpperCase()}</p>
                )}
                {downlink > 0 && (
                  <p>Download speed: ~{downlink} Mbps</p>
                )}
                {rtt > 0 && (
                  <p>Latency: {rtt}ms</p>
                )}
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
