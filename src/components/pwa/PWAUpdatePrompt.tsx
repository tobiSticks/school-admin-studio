/**
 * PWA Update Prompt Component
 * Shows when a new version of the app is available
 */

import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, X, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function PWAUpdatePrompt() {
  const [showPrompt, setShowPrompt] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(registration) {
      console.log('[PWA] Service worker registered:', registration);
      
      // Check for updates periodically
      if (registration) {
        setInterval(() => {
          registration.update();
        }, 60 * 60 * 1000); // Check every hour
      }
    },
    onRegisterError(error) {
      console.error('[PWA] Service worker registration failed:', error);
    },
    onNeedRefresh() {
      setShowPrompt(true);
    },
    onOfflineReady() {
      console.log('[PWA] App ready for offline use');
    },
  });

  useEffect(() => {
    if (needRefresh) {
      setShowPrompt(true);
    }
  }, [needRefresh]);

  const handleUpdate = () => {
    updateServiceWorker(true);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setNeedRefresh(false);
  };

  if (!showPrompt) {
    return null;
  }

  return (
    <div
      className={cn(
        'fixed top-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50',
        'bg-primary text-primary-foreground rounded-lg shadow-xl p-4',
        'animate-in slide-in-from-top-2 duration-300'
      )}
    >
      <div className="flex items-start gap-3">
        <div className="p-2 bg-white/10 rounded-full">
          <Download className="h-5 w-5" />
        </div>

        <div className="flex-1">
          <h3 className="font-semibold text-sm">Update Available</h3>
          <p className="text-xs opacity-90 mt-1">
            A new version of iSOS is available. Update now for the latest features and improvements.
          </p>

          <div className="flex gap-2 mt-3">
            <Button
              size="sm"
              variant="secondary"
              onClick={handleUpdate}
              className="text-xs"
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Update Now
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDismiss}
              className="text-xs text-white/70 hover:text-white hover:bg-white/10"
            >
              Later
            </Button>
          </div>
        </div>

        <button
          onClick={handleDismiss}
          className="p-1 hover:bg-white/10 rounded-md transition-colors"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
