import { useState } from 'react';
import { format } from 'date-fns';
import { Check, Trash2, Star, Printer, Globe, MoreVertical, RotateCcw, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import type { LogoVersion } from '../hooks/useLogoManager';

interface LogoVersionHistoryProps {
  versions: LogoVersion[];
  isLoading: boolean;
  onSetActive: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleFavicon: (id: string, value: boolean) => void;
  onTogglePrintLogo: (id: string, value: boolean) => void;
}

export const LogoVersionHistory = ({
  versions,
  isLoading,
  onSetActive,
  onDelete,
  onToggleFavicon,
  onTogglePrintLogo,
}: LogoVersionHistoryProps) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="animate-pulse text-muted-foreground">Loading versions...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="shadow-lg">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/50">
              <RotateCcw className="h-4 w-4 text-accent-foreground" />
            </div>
            Version History
          </CardTitle>
          <CardDescription>{versions.length} logo version{versions.length !== 1 ? 's' : ''} stored</CardDescription>
        </CardHeader>
        <CardContent>
          {versions.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <Globe className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>No logos uploaded yet</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {versions.map((version) => (
                <div
                  key={version.id}
                  className={`
                    group relative flex items-center gap-4 rounded-xl border p-3 transition-all duration-200
                    ${version.is_active
                      ? 'border-primary/30 bg-primary/[0.03] shadow-[0_0_12px_hsl(var(--primary)/0.08)]'
                      : 'border-border/50 hover:border-border hover:bg-muted/20'
                    }
                  `}
                >
                  {/* Thumbnail */}
                  <div
                    className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-border/50 bg-background cursor-pointer overflow-hidden"
                    onClick={() => setPreviewUrl(version.file_url)}
                  >
                    <img src={version.file_url} alt={version.file_name} className="h-full w-full object-contain p-1" />
                    <div className="absolute inset-0 flex items-center justify-center bg-foreground/0 hover:bg-foreground/10 transition-colors rounded-lg">
                      <Eye className="h-4 w-4 text-foreground opacity-0 group-hover:opacity-50 transition-opacity" />
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium truncate">{version.file_name}</p>
                      {version.is_active && (
                        <Badge variant="default" className="text-[10px] h-5 px-1.5 gap-1">
                          <Check className="h-3 w-3" /> Active
                        </Badge>
                      )}
                      {version.is_favicon && (
                        <Badge variant="secondary" className="text-[10px] h-5 px-1.5 gap-1">
                          <Star className="h-3 w-3" /> Favicon
                        </Badge>
                      )}
                      {version.is_print_logo && (
                        <Badge variant="outline" className="text-[10px] h-5 px-1.5 gap-1">
                          <Printer className="h-3 w-3" /> Print
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span>{(version.file_size / 1024).toFixed(1)} KB</span>
                      <span>·</span>
                      <span>{version.mime_type.split('/')[1].toUpperCase()}</span>
                      {version.width && version.height ? (
                        <>
                          <span>·</span>
                          <span>{version.width}×{version.height}</span>
                        </>
                      ) : null}
                      <span>·</span>
                      <span>{format(new Date(version.created_at), 'MMM d, yyyy h:mm a')}</span>
                    </div>
                    {version.notes && (
                      <p className="text-xs text-muted-foreground/70 mt-1 italic truncate">{version.notes}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {!version.is_active && (
                        <DropdownMenuItem onClick={() => onSetActive(version.id)}>
                          <Check className="h-4 w-4 mr-2" /> Set as Active Logo
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => onToggleFavicon(version.id, !version.is_favicon)}>
                        <Star className="h-4 w-4 mr-2" /> {version.is_favicon ? 'Remove Favicon' : 'Set as Favicon'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onTogglePrintLogo(version.id, !version.is_print_logo)}>
                        <Printer className="h-4 w-4 mr-2" /> {version.is_print_logo ? 'Remove Print Logo' : 'Set as Print Logo'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setPreviewUrl(version.file_url)}>
                        <Eye className="h-4 w-4 mr-2" /> Full Preview
                      </DropdownMenuItem>
                      {!version.is_active && (
                        <>
                          <DropdownMenuSeparator />
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive">
                                <Trash2 className="h-4 w-4 mr-2" /> Delete
                              </DropdownMenuItem>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete logo version?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently remove "{version.file_name}" from version history.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  onClick={() => onDelete(version.id)}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Full Preview Modal */}
      <Dialog open={!!previewUrl} onOpenChange={() => setPreviewUrl(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Logo Preview</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center p-4 rounded-xl bg-[repeating-conic-gradient(hsl(var(--muted))_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] min-h-[300px]">
            {previewUrl && <img src={previewUrl} alt="Full preview" className="max-h-[400px] max-w-full object-contain" />}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
