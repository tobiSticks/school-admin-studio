import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Lock, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { PromotionSession, PromotionRecord } from '../types/student';
import { supabase } from '@/integrations/supabase/client';

interface Props {
  sessions: PromotionSession[];
  activeSessionId: string | null;
  onSelectSession: (session: PromotionSession) => void;
  onLockSession: (sessionId: string) => void;
}

export const PromotionHistory = ({ sessions, activeSessionId, onSelectSession, onLockSession }: Props) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expandedRecords, setExpandedRecords] = useState<PromotionRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);

  const toggleExpand = async (sessionId: string) => {
    if (expandedId === sessionId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(sessionId);
    setLoadingRecords(true);
    const { data } = await supabase
      .from('promotion_records')
      .select('*')
      .eq('session_id', sessionId)
      .order('student_name');
    setExpandedRecords((data || []) as unknown as PromotionRecord[]);
    setLoadingRecords(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <Badge className="bg-success text-success-foreground">Active</Badge>;
      case 'locked': return <Badge variant="destructive">Locked</Badge>;
      case 'completed': return <Badge className="bg-primary text-primary-foreground">Completed</Badge>;
      default: return <Badge variant="secondary">Draft</Badge>;
    }
  };

  if (sessions.length === 0) {
    return (
      <Card className="p-12 text-center">
        <p className="text-muted-foreground text-lg">No promotion sessions found. Create one to get started.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {sessions.map(session => (
        <Card key={session.id} className="overflow-hidden">
          <div className="p-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-muted/30" onClick={() => toggleExpand(session.id)}>
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-semibold">{session.academic_year} — {session.term}</p>
                <p className="text-xs text-muted-foreground">
                  Criteria: Academic ≥ {session.min_academic_score}% &middot; Attendance ≥ {session.min_attendance_percentage}% &middot; Behavior ≥ {session.min_behavioral_score}%
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusBadge(session.status)}
              {session.status === 'active' && (
                <Button size="sm" variant="outline" className="text-destructive" onClick={(e) => { e.stopPropagation(); onLockSession(session.id); }}>
                  <Lock className="w-3 h-3 mr-1" />
                  Lock
                </Button>
              )}
              {expandedId === session.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </div>

          {expandedId === session.id && (
            <div className="border-t bg-muted/20 p-4">
              {loadingRecords ? (
                <p className="text-center text-muted-foreground py-4">Loading records...</p>
              ) : expandedRecords.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">No promotion records for this session.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="p-2 text-left font-medium text-muted-foreground">Student</th>
                        <th className="p-2 text-left font-medium text-muted-foreground">Class</th>
                        <th className="p-2 text-center font-medium text-muted-foreground">Status</th>
                        <th className="p-2 text-left font-medium text-muted-foreground">Promoted To</th>
                        <th className="p-2 text-left font-medium text-muted-foreground">Method</th>
                        <th className="p-2 text-left font-medium text-muted-foreground">By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expandedRecords.map(r => (
                        <tr key={r.id} className="border-b last:border-0">
                          <td className="p-2 font-medium">{r.student_name}</td>
                          <td className="p-2 text-muted-foreground">{r.current_class}</td>
                          <td className="p-2 text-center">
                            {r.promotion_status === 'promoted' && <Badge className="bg-success text-success-foreground text-xs">Promoted</Badge>}
                            {r.promotion_status === 'conditional' && <Badge className="bg-warning text-warning-foreground text-xs">Conditional</Badge>}
                            {r.promotion_status === 'not_promoted' && <Badge variant="secondary" className="text-xs">Not Promoted</Badge>}
                            {r.promotion_status === 'reversed' && <Badge variant="destructive" className="text-xs">Reversed</Badge>}
                          </td>
                          <td className="p-2 text-muted-foreground">{r.promoted_to_class || '—'}</td>
                          <td className="p-2 text-muted-foreground capitalize">{r.promotion_method}</td>
                          <td className="p-2 text-muted-foreground">{r.promoted_by_name || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </Card>
      ))}
    </div>
  );
};
