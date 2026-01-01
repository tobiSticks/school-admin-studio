import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useBackup } from '../contexts/BackupContext';
import { AVAILABLE_MODULES } from '../types';
import { format } from 'date-fns';
import { History, CheckCircle, XCircle, Loader2 } from 'lucide-react';

export const RestoreHistory = () => {
  const { restoreHistory, backups } = useBackup();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500/10 text-green-500 border-green-500/20"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>;
      case 'in_progress':
        return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20"><Loader2 className="h-3 w-3 mr-1 animate-spin" />In Progress</Badge>;
      case 'failed':
        return <Badge className="bg-red-500/10 text-red-500 border-red-500/20"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getBackupName = (backupId: string) => {
    const backup = backups.find(b => b.id === backupId);
    return backup?.name || backupId;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5" />
          Restore History
        </CardTitle>
        <CardDescription>View all restore operations</CardDescription>
      </CardHeader>
      <CardContent>
        {restoreHistory.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No restore operations have been performed.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Backup</TableHead>
                <TableHead>Modules Restored</TableHead>
                <TableHead>Restored At</TableHead>
                <TableHead>Restored By</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {restoreHistory.map((restore, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{getBackupName(restore.backupId)}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {restore.modules.slice(0, 3).map(moduleId => {
                        const module = AVAILABLE_MODULES.find(m => m.id === moduleId);
                        return (
                          <Badge key={moduleId} variant="outline" className="text-xs">
                            {module?.name || moduleId}
                          </Badge>
                        );
                      })}
                      {restore.modules.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{restore.modules.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{format(new Date(restore.restoredAt), 'PPp')}</TableCell>
                  <TableCell>{restore.restoredBy}</TableCell>
                  <TableCell>{getStatusBadge(restore.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};
