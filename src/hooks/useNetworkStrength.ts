import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from '@/hooks/use-toast';

export type NetworkStrength = 'offline' | 'slow' | 'medium' | 'fast';

interface NetworkInfo {
  strength: NetworkStrength;
  effectiveType: string;
  downloadSpeed: number; // Mbps
  uploadSpeed: number; // Mbps
  latency: number; // ms
  isOnline: boolean;
  isTesting: boolean;
  lastTestedAt: Date | null;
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

const determineStrength = (downloadSpeed: number, uploadSpeed: number, isOnline: boolean): NetworkStrength => {
  if (!isOnline) return 'offline';
  
  const avgSpeed = (downloadSpeed + uploadSpeed) / 2;
  
  if (avgSpeed >= 10) return 'fast';
  if (avgSpeed >= 2) return 'medium';
  return 'slow';
};

const showNetworkToast = (newStrength: NetworkStrength, prevStrength: NetworkStrength) => {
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

// Generate random data for upload test
const generateTestData = (sizeInBytes: number): Blob => {
  const data = new Uint8Array(sizeInBytes);
  for (let i = 0; i < sizeInBytes; i++) {
    data[i] = Math.floor(Math.random() * 256);
  }
  return new Blob([data]);
};

export const useNetworkStrength = () => {
  const prevStrengthRef = useRef<NetworkStrength | null>(null);
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo>({
    strength: navigator.onLine ? 'medium' : 'offline',
    effectiveType: getConnection()?.effectiveType || 'unknown',
    downloadSpeed: 0,
    uploadSpeed: 0,
    latency: 0,
    isOnline: navigator.onLine,
    isTesting: false,
    lastTestedAt: null,
  });

  // Measure download speed by fetching a resource
  const measureDownloadSpeed = useCallback(async (): Promise<{ speed: number; latency: number }> => {
    const testUrls = [
      'https://www.cloudflare.com/cdn-cgi/trace', // ~1KB, fast response
      'https://www.google.com/generate_204', // Zero content, for latency
    ];

    try {
      // First measure latency with a small request
      const latencyStart = performance.now();
      await fetch(testUrls[1], { mode: 'no-cors', cache: 'no-store' });
      const latency = performance.now() - latencyStart;

      // Now measure download speed with multiple requests for accuracy
      const testSizes: number[] = [];
      const testTimes: number[] = [];

      // Perform multiple download tests
      for (let i = 0; i < 3; i++) {
        const startTime = performance.now();
        const response = await fetch(`${testUrls[0]}?t=${Date.now()}-${i}`, { 
          cache: 'no-store',
          mode: 'cors',
        });
        const data = await response.text();
        const endTime = performance.now();
        
        testSizes.push(new Blob([data]).size);
        testTimes.push(endTime - startTime);
      }

      // Calculate average speed in Mbps
      const totalBytes = testSizes.reduce((a, b) => a + b, 0);
      const totalTimeMs = testTimes.reduce((a, b) => a + b, 0);
      const totalTimeSec = totalTimeMs / 1000;
      const speedBps = (totalBytes * 8) / totalTimeSec;
      const speedMbps = speedBps / 1000000;

      // Adjust for typical real-world overhead (multiply by factor based on test size)
      // Small test files underestimate actual speed, so we apply a correction
      const adjustedSpeed = Math.min(speedMbps * 15, 1000); // Cap at 1Gbps

      return { 
        speed: Math.round(adjustedSpeed * 100) / 100,
        latency: Math.round(latency)
      };
    } catch (error) {
      console.error('[SpeedTest] Download test failed:', error);
      return { speed: 0, latency: 0 };
    }
  }, []);

  // Measure upload speed by posting data
  const measureUploadSpeed = useCallback(async (): Promise<number> => {
    try {
      // Use a public endpoint that accepts POST requests
      // We'll use httpbin.org which echoes back the data
      const testSizeBytes = 50000; // 50KB test payload
      const testData = generateTestData(testSizeBytes);

      const speeds: number[] = [];

      // Perform multiple upload tests for accuracy
      for (let i = 0; i < 2; i++) {
        const startTime = performance.now();
        
        await fetch('https://httpbin.org/post', {
          method: 'POST',
          body: testData,
          mode: 'cors',
        });
        
        const endTime = performance.now();
        const timeSec = (endTime - startTime) / 1000;
        const speedBps = (testSizeBytes * 8) / timeSec;
        const speedMbps = speedBps / 1000000;
        speeds.push(speedMbps);
      }

      // Return average speed
      const avgSpeed = speeds.reduce((a, b) => a + b, 0) / speeds.length;
      return Math.round(avgSpeed * 100) / 100;
    } catch (error) {
      console.error('[SpeedTest] Upload test failed:', error);
      
      // Fallback: estimate based on download speed (typically upload is 10-30% of download)
      const connection = getConnection();
      if (connection?.downlink) {
        return Math.round(connection.downlink * 0.2 * 100) / 100;
      }
      return 0;
    }
  }, []);

  // Perform full speed test
  const performSpeedTest = useCallback(async () => {
    if (!navigator.onLine) {
      setNetworkInfo(prev => ({
        ...prev,
        strength: 'offline',
        isOnline: false,
        downloadSpeed: 0,
        uploadSpeed: 0,
        latency: 0,
        isTesting: false,
      }));
      return;
    }

    setNetworkInfo(prev => ({ ...prev, isTesting: true }));

    try {
      // Run download and upload tests in parallel
      const [downloadResult, uploadSpeed] = await Promise.all([
        measureDownloadSpeed(),
        measureUploadSpeed(),
      ]);

      const { speed: downloadSpeed, latency } = downloadResult;
      const newStrength = determineStrength(downloadSpeed, uploadSpeed, true);

      setNetworkInfo(prev => {
        if (prevStrengthRef.current !== null && prevStrengthRef.current !== newStrength) {
          showNetworkToast(newStrength, prevStrengthRef.current);
        }
        prevStrengthRef.current = newStrength;

        return {
          strength: newStrength,
          effectiveType: getConnection()?.effectiveType || 'unknown',
          downloadSpeed,
          uploadSpeed,
          latency,
          isOnline: true,
          isTesting: false,
          lastTestedAt: new Date(),
        };
      });
    } catch (error) {
      console.error('[SpeedTest] Test failed:', error);
      setNetworkInfo(prev => ({
        ...prev,
        isTesting: false,
        strength: navigator.onLine ? 'slow' : 'offline',
      }));
    }
  }, [measureDownloadSpeed, measureUploadSpeed]);

  // Handle online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setNetworkInfo(prev => ({ ...prev, isOnline: true }));
      performSpeedTest();
    };

    const handleOffline = () => {
      const newStrength = 'offline';
      if (prevStrengthRef.current !== null) {
        showNetworkToast(newStrength, prevStrengthRef.current);
      }
      prevStrengthRef.current = newStrength;
      
      setNetworkInfo(prev => ({
        ...prev,
        strength: 'offline',
        isOnline: false,
        downloadSpeed: 0,
        uploadSpeed: 0,
        latency: 0,
      }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Listen for connection changes
    const connection = getConnection();
    if (connection) {
      connection.addEventListener('change', performSpeedTest);
    }

    // Initial speed test
    if (navigator.onLine) {
      performSpeedTest();
    }

    // Periodic speed check every 60 seconds
    const interval = setInterval(() => {
      if (navigator.onLine) {
        performSpeedTest();
      }
    }, 60000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (connection) {
        connection.removeEventListener('change', performSpeedTest);
      }
      clearInterval(interval);
    };
  }, [performSpeedTest]);

  return {
    ...networkInfo,
    refreshSpeedTest: performSpeedTest,
  };
};
