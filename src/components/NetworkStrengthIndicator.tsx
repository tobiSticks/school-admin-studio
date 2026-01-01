import { useNetworkStrength, NetworkStrength } from '@/hooks/useNetworkStrength';
import { Wifi, WifiOff, WifiLow, WifiHigh, RefreshCw, Download, Upload, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';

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
  const { 
    strength, 
    downloadSpeed, 
    uploadSpeed, 
    latency, 
    isTesting,
    lastTestedAt,
    refreshSpeedTest 
  } = useNetworkStrength();
  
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

  const formatSpeed = (speed: number): string => {
    if (speed === 0) return '—';
    if (speed >= 100) return `${Math.round(speed)} Mbps`;
    if (speed >= 10) return `${speed.toFixed(1)} Mbps`;
    return `${speed.toFixed(2)} Mbps`;
  };

  const formatTime = (date: Date | null): string => {
    if (!date) return 'Never';
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    
    if (diffSec < 5) return 'Just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    return `${diffMin}m ago`;
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div 
            className={cn(
              'flex items-center rounded-full border transition-all duration-300 cursor-pointer',
              config.bgColor,
              containerSizeClasses[size],
              className
            )}
          >
            <div className="relative">
              {isTesting ? (
                <RefreshCw className={cn(sizeClasses[size], config.color, 'animate-spin')} />
              ) : (
                <Icon className={cn(sizeClasses[size], config.color)} />
              )}
              {strength !== 'offline' && !isTesting && (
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
                {isTesting ? 'Testing...' : config.label}
              </span>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="w-64 p-0" sideOffset={8}>
          <div className="p-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold">{config.description}</span>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-7 px-2"
                onClick={(e) => {
                  e.stopPropagation();
                  refreshSpeedTest();
                }}
                disabled={isTesting}
              >
                <RefreshCw className={cn('h-3.5 w-3.5 mr-1', isTesting && 'animate-spin')} />
                Test
              </Button>
            </div>
            
            {strength !== 'offline' && (
              <div className="space-y-2">
                {/* Download Speed */}
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Download className="h-4 w-4 text-green-500" />
                    <span>Download</span>
                  </div>
                  <span className="font-mono font-medium">
                    {isTesting ? '...' : formatSpeed(downloadSpeed)}
                  </span>
                </div>

                {/* Upload Speed */}
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Upload className="h-4 w-4 text-blue-500" />
                    <span>Upload</span>
                  </div>
                  <span className="font-mono font-medium">
                    {isTesting ? '...' : formatSpeed(uploadSpeed)}
                  </span>
                </div>

                {/* Latency */}
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4 text-yellow-500" />
                    <span>Latency</span>
                  </div>
                  <span className="font-mono font-medium">
                    {isTesting ? '...' : latency > 0 ? `${latency}ms` : '—'}
                  </span>
                </div>

                {/* Last tested */}
                <div className="pt-2 border-t text-xs text-muted-foreground text-center">
                  Last tested: {formatTime(lastTestedAt)}
                </div>
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
