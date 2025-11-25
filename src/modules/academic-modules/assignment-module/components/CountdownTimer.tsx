import { useState, useEffect, useCallback } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CountdownTimerProps {
  durationMinutes: number;
  startTime: string;
  onTimeUp: () => void;
  className?: string;
}

export function CountdownTimer({ durationMinutes, startTime, onTimeUp, className }: CountdownTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [isWarning, setIsWarning] = useState(false);
  const [isCritical, setIsCritical] = useState(false);

  const calculateTimeRemaining = useCallback(() => {
    const start = new Date(startTime).getTime();
    const now = Date.now();
    const elapsed = Math.floor((now - start) / 1000);
    const totalSeconds = durationMinutes * 60;
    const remaining = Math.max(0, totalSeconds - elapsed);
    return remaining;
  }, [durationMinutes, startTime]);

  useEffect(() => {
    const remaining = calculateTimeRemaining();
    setTimeRemaining(remaining);

    if (remaining === 0) {
      onTimeUp();
      return;
    }

    const interval = setInterval(() => {
      const newRemaining = calculateTimeRemaining();
      setTimeRemaining(newRemaining);

      // Warning at 5 minutes
      if (newRemaining <= 300 && newRemaining > 60) {
        setIsWarning(true);
        setIsCritical(false);
      }
      // Critical at 1 minute
      else if (newRemaining <= 60 && newRemaining > 0) {
        setIsWarning(false);
        setIsCritical(true);
      }

      if (newRemaining === 0) {
        clearInterval(interval);
        onTimeUp();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [calculateTimeRemaining, onTimeUp]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={cn(
        'flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg font-bold transition-all duration-300',
        !isWarning && !isCritical && 'bg-primary/10 text-primary',
        isWarning && 'bg-yellow-100 text-yellow-700 animate-pulse',
        isCritical && 'bg-destructive/10 text-destructive animate-pulse',
        className
      )}
    >
      {isCritical ? (
        <AlertTriangle className="h-5 w-5" />
      ) : (
        <Clock className="h-5 w-5" />
      )}
      <span>{formatTime(timeRemaining)}</span>
      {isCritical && <span className="text-sm font-normal ml-2">Time almost up!</span>}
    </div>
  );
}
