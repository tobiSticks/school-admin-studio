import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from '@/hooks/use-toast';

export type NetworkStrength = 'offline' | 'slow' | 'medium' | 'fast';

interface NetworkInfo {
  strength: NetworkStrength;
  effectiveType: string;
  downlink: number;
  rtt: number;
  isOnline: boolean;
}

interface NavigatorConnection {
  effectiveType: '2g' | '3g' | '4g' | 'slow-2g';
  downlink: number;
  rtt: number;
  saveData: boolean;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
}

declare global {
  interface Navigator {
    connection?: NavigatorConnection;
    mozConnection?: NavigatorConnection;
    webkitConnection?: NavigatorConnection;
  }
}

const getConnection = (): NavigatorConnection | null => {
  return navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
};

const determineStrength = (connection: NavigatorConnection | null, isOnline: boolean): NetworkStrength => {
  if (!isOnline) return 'offline';
  
  if (!connection) {
    // Fallback: use a speed test
    return 'medium';
  }

  const { effectiveType, downlink, rtt } = connection;

  // Based on effective connection type
  if (effectiveType === 'slow-2g' || effectiveType === '2g') {
    return 'slow';
  }
  
  if (effectiveType === '3g') {
    // Further check with RTT and downlink
    if (rtt > 500 || downlink < 1) {
      return 'slow';
    }
    return 'medium';
  }

  // 4g connection
  if (downlink >= 5 && rtt < 100) {
    return 'fast';
  }
  
  if (downlink >= 2 && rtt < 300) {
    return 'medium';
  }

  return 'slow';
};

const showNetworkToast = (newStrength: NetworkStrength, prevStrength: NetworkStrength) => {
  // Don't show toast on initial load or if strength improved
  if (prevStrength === newStrength) return;

  if (newStrength === 'offline') {
    toast({
      title: "You're offline",
      description: "Check your internet connection. Changes will sync when you're back online.",
      variant: "destructive",
    });
  } else if (newStrength === 'slow') {
    toast({
      title: "Slow connection detected",
      description: "Your internet connection is slow. Some features may take longer to load.",
      variant: "destructive",
    });
  } else if (prevStrength === 'offline') {
    toast({
      title: "You're back online",
      description: "Your internet connection has been restored.",
    });
  } else if (prevStrength === 'slow' && (newStrength === 'medium' || newStrength === 'fast')) {
    toast({
      title: "Connection improved",
      description: "Your internet connection is now stable.",
    });
  }
};

export const useNetworkStrength = () => {
  const prevStrengthRef = useRef<NetworkStrength | null>(null);
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo>(() => {
    const connection = getConnection();
    const isOnline = navigator.onLine;
    return {
      strength: determineStrength(connection, isOnline),
      effectiveType: connection?.effectiveType || 'unknown',
      downlink: connection?.downlink || 0,
      rtt: connection?.rtt || 0,
      isOnline,
    };
  });

  const updateNetworkInfo = useCallback(() => {
    const connection = getConnection();
    const isOnline = navigator.onLine;
    const newStrength = determineStrength(connection, isOnline);
    
    setNetworkInfo(prev => {
      if (prevStrengthRef.current !== null && prevStrengthRef.current !== newStrength) {
        showNetworkToast(newStrength, prevStrengthRef.current);
      }
      prevStrengthRef.current = newStrength;
      return {
        strength: newStrength,
        effectiveType: connection?.effectiveType || 'unknown',
        downlink: connection?.downlink || 0,
        rtt: connection?.rtt || 0,
        isOnline,
      };
    });
  }, []);

  // Perform a simple speed test as fallback
  const performSpeedTest = useCallback(async () => {
    if (!navigator.onLine) {
      setNetworkInfo(prev => ({ ...prev, strength: 'offline', isOnline: false }));
      return;
    }

    try {
      const startTime = performance.now();
      // Fetch a small resource to measure latency
      await fetch('https://www.google.com/favicon.ico', { 
        mode: 'no-cors',
        cache: 'no-store' 
      });
      const endTime = performance.now();
      const latency = endTime - startTime;

      let strength: NetworkStrength = 'medium';
      if (latency < 100) {
        strength = 'fast';
      } else if (latency < 500) {
        strength = 'medium';
      } else {
        strength = 'slow';
      }

      setNetworkInfo(prev => {
        if (prevStrengthRef.current !== null) {
          showNetworkToast(strength, prevStrengthRef.current);
        }
        prevStrengthRef.current = strength;
        return {
          ...prev,
          strength,
          rtt: Math.round(latency),
          isOnline: true,
        };
      });
    } catch {
      const strength = navigator.onLine ? 'slow' : 'offline';
      setNetworkInfo(prev => {
        if (prevStrengthRef.current !== null) {
          showNetworkToast(strength, prevStrengthRef.current);
        }
        prevStrengthRef.current = strength;
        return {
          ...prev,
          strength,
          isOnline: navigator.onLine,
        };
      });
    }
  }, []);

  useEffect(() => {
    const connection = getConnection();

    // Listen for online/offline events
    const handleOnline = () => {
      updateNetworkInfo();
      performSpeedTest();
    };
    const handleOffline = () => {
      setNetworkInfo(prev => ({ ...prev, strength: 'offline', isOnline: false }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Listen for connection changes if available
    if (connection) {
      connection.addEventListener('change', updateNetworkInfo);
    }

    // Initial speed test if no connection API
    if (!connection && navigator.onLine) {
      performSpeedTest();
    }

    // Periodic speed check every 30 seconds
    const interval = setInterval(() => {
      if (navigator.onLine) {
        if (connection) {
          updateNetworkInfo();
        } else {
          performSpeedTest();
        }
      }
    }, 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (connection) {
        connection.removeEventListener('change', updateNetworkInfo);
      }
      clearInterval(interval);
    };
  }, [updateNetworkInfo, performSpeedTest]);

  return networkInfo;
};
