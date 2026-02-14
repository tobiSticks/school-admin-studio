import { format } from 'date-fns';
import { Shield, Upload, Check, Trash2, Star, Printer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { AuditLog } from '../hooks/useLogoManager';

const actionConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  UPLOAD: { icon: Upload, color: 'text-primary', label: 'Logo Uploaded' },
  SET_ACTIVE: { icon: Check, color: 'text-green-600', label: 'Set as Active' },
  DELETE: { icon: Trash2, color: 'text-destructive', label: 'Logo Deleted' },
  SET_FAVICON: { icon: Star, color: 'text-amber-500', label: 'Set as Favicon' },
  UNSET_FAVICON: { icon: Star, color: 'text-muted-foreground', label: 'Removed Favicon' },
  SET_PRINT_LOGO: { icon: Printer, color: 'text-blue-500', label: 'Set as Print Logo' },
  UNSET_PRINT_LOGO: { icon: Printer, color: 'text-muted-foreground', label: 'Removed Print Logo' },
};

interface LogoAuditLogProps {
  logs: AuditLog[];
}

export const LogoAuditLog = ({ logs }: LogoAuditLogProps) => {
  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
            <Shield className="h-4 w-4 text-secondary-foreground" />
          </div>
          Audit Log
        </CardTitle>
        <CardDescription>Track all logo management actions</CardDescription>
      </CardHeader>
      <CardContent>
        {logs.length === 0 ? (
          <div className="py-10 text-center text-muted-foreground">
            <Shield className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p>No audit entries yet</p>
          </div>
        ) : (
          <div className="space-y-1">
            {logs.map((log) => {
              const config = actionConfig[log.action] || { icon: Shield, color: 'text-muted-foreground', label: log.action };
              const Icon = config.icon;
              const details = log.details as Record<string, unknown> | null;
              return (
                <div key={log.id} className="flex items-start gap-3 py-2.5 border-b border-border/30 last:border-0">
                  <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted/50 ${config.color}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="text-[10px] h-5">
                        {config.label}
                      </Badge>
                      {details?.file_name && (
                        <span className="text-xs text-muted-foreground truncate">{String(details.file_name)}</span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {format(new Date(log.performed_at), 'MMM d, yyyy · h:mm:ss a')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
