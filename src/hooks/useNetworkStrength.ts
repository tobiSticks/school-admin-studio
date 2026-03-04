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
  
  // Use download speed as primary indicator (more important for most users)
  if (downloadSpeed >= 25) return 'fast';
  if (downloadSpeed >= 5) return 'medium';
  if (downloadSpeed > 0) return 'slow';
  
  return 'medium'; // Default if test hasn't run yet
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

// Generate random data for upload test (chunked to avoid QuotaExceededError)
const generateTestData = (sizeInBytes: number): Blob => {
  const data = new Uint8Array(sizeInBytes);
  const chunkSize = 65536;
  for (let offset = 0; offset < sizeInBytes; offset += chunkSize) {
    const length = Math.min(chunkSize, sizeInBytes - offset);
    crypto.getRandomValues(new Uint8Array(data.buffer, offset, length));
  }
  return new Blob([data]);
};

export const useNetworkStrength = () => {
  const prevStrengthRef = useRef<NetworkStrength | null>(null);
  const isTestingRef = useRef(false);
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

  // Measure download speed using Cloudflare's speed test endpoint
  const measureDownloadSpeed = useCallback(async (): Promise<{ speed: number; latency: number }> => {
    try {
      // First, measure latency with a tiny request
      const latencyStart = performance.now();
      await fetch('https://www.cloudflare.com/cdn-cgi/trace', { 
        cache: 'no-store',
        mode: 'cors',
      });
      const latency = performance.now() - latencyStart;

      // Download test using Cloudflare's speed test endpoint
      // Use multiple chunk sizes for more accurate measurement
      const testSizes = [100000, 500000, 1000000]; // 100KB, 500KB, 1MB
      let totalBytes = 0;
      let totalTimeMs = 0;

      for (const size of testSizes) {
        const startTime = performance.now();
        
        try {
          const response = await fetch(
            `https://speed.cloudflare.com/__down?bytes=${size}&_=${Date.now()}`,
            { 
              cache: 'no-store',
              mode: 'cors',
            }
          );
          
          if (response.ok) {
            const blob = await response.blob();
            const endTime = performance.now();
            
            totalBytes += blob.size;
            totalTimeMs += (endTime - startTime);
          }
        } catch {
          // If Cloudflare speed test fails, use fallback
          console.log('[SpeedTest] Cloudflare endpoint failed, using fallback');
        }
      }

      // If Cloudflare didn't work, use fallback method
      if (totalBytes === 0) {
        // Fallback: Download a series of images from known CDNs
        const fallbackUrls = [
          'https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_272x92dp.png',
          'https://www.cloudflare.com/img/logo-web-badges/cf-logo-on-white-bg.svg',
        ];

        for (const url of fallbackUrls) {
          try {
            const startTime = performance.now();
            const response = await fetch(url + `?_=${Date.now()}`, { 
              cache: 'no-store',
              mode: 'no-cors', // These may not give us size, but we can estimate
            });
            const endTime = performance.now();
            
            // Estimate ~50KB per request for these images
            totalBytes += 50000;
            totalTimeMs += (endTime - startTime);
          } catch {
            continue;
          }
        }
      }

      if (totalTimeMs === 0 || totalBytes === 0) {
        // Use Navigator Connection API as last resort
        const connection = getConnection();
        if (connection?.downlink) {
          return { speed: connection.downlink, latency: connection.rtt || latency };
        }
        return { speed: 0, latency };
      }

      // Calculate speed: bytes -> bits -> megabits, time: ms -> seconds
      const totalTimeSec = totalTimeMs / 1000;
      const speedBits = (totalBytes * 8) / totalTimeSec;
      const speedMbps = speedBits / 1000000;

      return { 
        speed: Math.round(speedMbps * 100) / 100,
        latency: Math.round(latency)
      };
    } catch (error) {
      console.error('[SpeedTest] Download test failed:', error);
      
      // Fallback to Navigator Connection API
      const connection = getConnection();
      if (connection?.downlink) {
        return { speed: connection.downlink, latency: connection.rtt || 0 };
      }
      return { speed: 0, latency: 0 };
    }
  }, []);

  // Measure upload speed by posting data
  const measureUploadSpeed = useCallback(async (): Promise<number> => {
    try {
      // Use Cloudflare's upload speed test endpoint
      const testSizes = [50000, 100000]; // 50KB, 100KB
      let totalBytes = 0;
      let totalTimeMs = 0;

      for (const size of testSizes) {
        const testData = generateTestData(size);
        
        try {
          const startTime = performance.now();
          
          const response = await fetch('https://speed.cloudflare.com/__up', {
            method: 'POST',
            body: testData,
            mode: 'cors',
          });
          
          if (response.ok) {
            const endTime = performance.now();
            totalBytes += size;
            totalTimeMs += (endTime - startTime);
          }
        } catch {
          // Fallback to httpbin
          try {
            const startTime = performance.now();
            
            await fetch('https://httpbin.org/post', {
              method: 'POST',
              body: testData,
              mode: 'cors',
            });
            
            const endTime = performance.now();
            totalBytes += size;
            totalTimeMs += (endTime - startTime);
          } catch {
            continue;
          }
        }
      }

      if (totalTimeMs === 0 || totalBytes === 0) {
        // Estimate based on download speed (typically 10-50% of download)
        const connection = getConnection();
        if (connection?.downlink) {
          return Math.round(connection.downlink * 0.3 * 100) / 100;
        }
        return 0;
      }

      // Calculate speed
      const totalTimeSec = totalTimeMs / 1000;
      const speedBits = (totalBytes * 8) / totalTimeSec;
      const speedMbps = speedBits / 1000000;

      return Math.round(speedMbps * 100) / 100;
    } catch (error) {
      console.error('[SpeedTest] Upload test failed:', error);
      
      // Estimate based on connection API
      const connection = getConnection();
      if (connection?.downlink) {
        return Math.round(connection.downlink * 0.3 * 100) / 100;
      }
      return 0;
    }
  }, []);

  // Perform full speed test
  const performSpeedTest = useCallback(async () => {
    // Prevent concurrent tests
    if (isTestingRef.current) return;
    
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

    isTestingRef.current = true;
    setNetworkInfo(prev => ({ ...prev, isTesting: true }));

    try {
      // Run download test first
      const downloadResult = await measureDownloadSpeed();
      
      // Then run upload test
      const uploadSpeed = await measureUploadSpeed();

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
    } finally {
      isTestingRef.current = false;
    }
  }, [measureDownloadSpeed, measureUploadSpeed]);

  // Handle online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setNetworkInfo(prev => ({ ...prev, isOnline: true }));
      // Delay speed test slightly to allow connection to stabilize
      setTimeout(() => performSpeedTest(), 1000);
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

    // Initial speed test (delayed to not block page load)
    if (navigator.onLine) {
      setTimeout(() => performSpeedTest(), 2000);
    }

    // Periodic speed check every 2 minutes
    const interval = setInterval(() => {
      if (navigator.onLine && !isTestingRef.current) {
        performSpeedTest();
      }
    }, 120000);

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
