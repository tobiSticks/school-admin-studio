import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Radio } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface RealtimeControlsProps {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  interval: number;
  onIntervalChange: (interval: number) => void;
  lastUpdate: Date;
  isUpdating: boolean;
  onRefresh: () => void;
}

const INTERVAL_OPTIONS = [
  { label: '5 seconds', value: 5000 },
  { label: '10 seconds', value: 10000 },
  { label: '30 seconds', value: 30000 },
  { label: '1 minute', value: 60000 },
  { label: '5 minutes', value: 300000 },
];

export function RealtimeControls({
  enabled,
  onEnabledChange,
  interval,
  onIntervalChange,
  lastUpdate,
  isUpdating,
  onRefresh,
}: RealtimeControlsProps) {
  const [lastUpdateText, setLastUpdateText] = useState('');

  // Update the "last updated" text every second
  useState(() => {
    const intervalId = setInterval(() => {
      setLastUpdateText(formatDistanceToNow(lastUpdate, { addSuffix: true }));
    }, 1000);
    return () => clearInterval(intervalId);
  });

  return (
    <Card className="border-2">
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            {/* Live Status Badge */}
            <div className="flex items-center gap-2">
              {enabled ? (
                <Badge variant="default" className="gap-2">
                  <Radio className="h-3 w-3 animate-pulse" />
                  Live
                </Badge>
              ) : (
                <Badge variant="secondary" className="gap-2">
                  <Radio className="h-3 w-3" />
                  Paused
                </Badge>
              )}
            </div>

            {/* Auto-refresh Toggle */}
            <div className="flex items-center gap-2">
              <Switch
                id="auto-refresh"
                checked={enabled}
                onCheckedChange={onEnabledChange}
              />
              <Label htmlFor="auto-refresh" className="cursor-pointer">
                Auto-refresh
              </Label>
            </div>

            {/* Refresh Interval Selector */}
            {enabled && (
              <div className="flex items-center gap-2">
                <Label htmlFor="interval" className="whitespace-nowrap">
                  Interval:
                </Label>
                <Select
                  value={interval.toString()}
                  onValueChange={(value) => onIntervalChange(parseInt(value))}
                >
                  <SelectTrigger id="interval" className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INTERVAL_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value.toString()}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Last Update Info */}
            <div className="text-sm text-muted-foreground">
              Updated {lastUpdateText || formatDistanceToNow(lastUpdate, { addSuffix: true })}
            </div>
          </div>

          {/* Manual Refresh Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isUpdating}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isUpdating ? 'animate-spin' : ''}`} />
            Refresh Now
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
