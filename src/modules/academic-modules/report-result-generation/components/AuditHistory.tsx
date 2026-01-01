import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, RotateCcw, Clock } from "lucide-react";

export interface AuditRecord {
  id: string;
  timestamp: Date;
  staffName: string;
  action: string;
  data: {
    subjects: Array<{ name: string; grade: string; weightage: string }>;
    attendance: string;
    teacherComments: string;
  };
}

interface AuditHistoryProps {
  studentId: string;
  history: AuditRecord[];
  onRestore: (record: AuditRecord) => void;
}

export const AuditHistory = ({ history, onRestore }: AuditHistoryProps) => {
  if (history.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <History className="h-5 w-5 text-primary" />
          <h4 className="font-semibold">Change History</h4>
        </div>
        <p className="text-sm text-muted-foreground">No previous versions available</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <History className="h-5 w-5 text-primary" />
        <h4 className="font-semibold">Change History</h4>
        <Badge variant="secondary" className="ml-auto">
          {history.length} versions
        </Badge>
      </div>
      
      <ScrollArea className="h-[400px] pr-4">
        <div className="space-y-3">
          {history.map((record, index) => (
            <Card key={record.id} className="p-4 bg-muted/30">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <p className="text-sm font-medium">
                      {new Date(record.timestamp).toLocaleString()}
                    </p>
                    {index === 0 && (
                      <Badge variant="default" className="text-xs">
                        Latest
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Updated by: {record.staffName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {record.action}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRestore(record)}
                  className="gap-2"
                  disabled={index === 0}
                >
                  <RotateCcw className="h-3 w-3" />
                  Restore
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </Card>
  );
};
