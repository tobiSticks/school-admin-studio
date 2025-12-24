/**
 * PWA Install Prompt Component
 * Shows a prompt to install the app on mobile/desktop
 */

import { useState, useEffect } from 'react';
import { Download, X, Smartphone, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      return;
    }

    // Detect mobile
    setIsMobile(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent));

    // Listen for the beforeinstallprompt event
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);

      // Show prompt after a delay (better UX)
      const dismissed = localStorage.getItem('pwa-install-dismissed');
      const dismissedTime = dismissed ? parseInt(dismissed) : 0;
      const dayInMs = 24 * 60 * 60 * 1000;

      if (!dismissed || Date.now() - dismissedTime > dayInMs * 7) {
        setTimeout(() => setShowPrompt(true), 5000);
      }
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      setIsInstalled(true);
    }

    setShowPrompt(false);
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  if (isInstalled || !showPrompt) {
    return null;
  }

  return (
    <div
      className={cn(
        'fixed bottom-20 left-4 right-4 md:left-auto md:right-4 md:w-80 z-40',
        'bg-card text-card-foreground border rounded-xl shadow-xl p-4',
        'animate-in slide-in-from-bottom-4 duration-500'
      )}
    >
      <div className="flex items-start gap-3">
        <div className="p-2.5 bg-primary/10 rounded-xl">
          {isMobile ? (
            <Smartphone className="h-6 w-6 text-primary" />
          ) : (
            <Monitor className="h-6 w-6 text-primary" />
          )}
        </div>

        <div className="flex-1">
          <h3 className="font-semibold">Install iSOS</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {isMobile
              ? 'Add iSOS to your home screen for quick access and offline support.'
              : 'Install iSOS on your desktop for a better experience.'}
          </p>

          <div className="flex gap-2 mt-4">
            <Button
              size="sm"
              onClick={handleInstall}
              className="flex-1"
            >
              <Download className="h-4 w-4 mr-2" />
              Install
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleDismiss}
            >
              Not now
            </Button>
          </div>
        </div>

        <button
          onClick={handleDismiss}
          className="p-1 hover:bg-muted rounded-md transition-colors"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
}
