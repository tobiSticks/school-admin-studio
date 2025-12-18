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

  const getProgressPercentage = () => {
    const totalSeconds = durationMinutes * 60;
    return (timeRemaining / totalSeconds) * 100;
  };

  return (
    <div
      className={cn(
        'relative flex items-center gap-3 px-6 py-3 rounded-xl font-mono text-xl font-bold transition-all duration-300 overflow-hidden',
        !isWarning && !isCritical && 'bg-primary/10 text-primary border border-primary/20',
        isWarning && 'bg-yellow-500/10 text-yellow-600 border border-yellow-500/30 animate-pulse',
        isCritical && 'bg-destructive/10 text-destructive border border-destructive/30 animate-pulse',
        className
      )}
    >
      {/* Progress bar background */}
      <div 
        className={cn(
          'absolute left-0 top-0 h-full transition-all duration-1000 opacity-20',
          !isWarning && !isCritical && 'bg-primary',
          isWarning && 'bg-yellow-500',
          isCritical && 'bg-destructive'
        )}
        style={{ width: `${getProgressPercentage()}%` }}
      />
      
      <div className="relative flex items-center gap-3">
        {isCritical ? (
          <AlertTriangle className="h-6 w-6 animate-bounce" />
        ) : (
          <Clock className="h-6 w-6" />
        )}
        <span className="tabular-nums">{formatTime(timeRemaining)}</span>
        {isCritical && <span className="text-sm font-normal ml-2 animate-pulse">Time almost up!</span>}
        {isWarning && <span className="text-sm font-normal ml-2">5 minutes left</span>}
      </div>
    </div>
  );
}
