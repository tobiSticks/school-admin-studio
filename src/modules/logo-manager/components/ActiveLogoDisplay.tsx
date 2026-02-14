import { Image as ImageIcon, CheckCircle2, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { LogoVersion } from '../hooks/useLogoManager';

interface ActiveLogoDisplayProps {
  activeLogo: LogoVersion | undefined;
}

export const ActiveLogoDisplay = ({ activeLogo }: ActiveLogoDisplayProps) => {
  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.04] to-accent/[0.02] shadow-lg overflow-hidden">
      <CardContent className="p-5">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          {/* Logo Display */}
          <div className="relative">
            <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-primary/20 bg-background shadow-md overflow-hidden">
              {activeLogo ? (
                <img src={activeLogo.file_url} alt="Active logo" className="h-full w-full object-contain p-2" />
              ) : (
                <ImageIcon className="h-12 w-12 text-muted-foreground/30" />
              )}
            </div>
            {activeLogo && (
              <div className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-primary shadow-lg">
                <CheckCircle2 className="h-4 w-4 text-primary-foreground" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 text-center sm:text-left space-y-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Current Active Logo</h3>
            </div>
            {activeLogo ? (
              <>
                <p className="text-sm text-muted-foreground">{activeLogo.file_name}</p>
                <p className="text-xs text-muted-foreground/70">
                  {(activeLogo.file_size / 1024).toFixed(1)} KB · {activeLogo.mime_type.split('/')[1].toUpperCase()}
                  {activeLogo.width && activeLogo.height ? ` · ${activeLogo.width}×${activeLogo.height}` : ''}
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No logo is currently active. Upload and set one.</p>
            )}
          </div>

          {/* Live Preview */}
          <div className="hidden lg:flex flex-col items-center gap-2">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Sidebar Preview</p>
            <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-sidebar px-3 py-2 shadow-sm">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 overflow-hidden">
                {activeLogo ? (
                  <img src={activeLogo.file_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon className="h-4 w-4 text-primary" />
                )}
              </div>
              <span className="text-xs font-semibold text-sidebar-foreground">My School</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
