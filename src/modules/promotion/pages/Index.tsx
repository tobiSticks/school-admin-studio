import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { usePromotion } from '../hooks/usePromotion';
import { PromotionDashboard } from '../components/PromotionDashboard';
import { PromotionTable } from '../components/PromotionTable';
import { ClassMapEditor } from '../components/ClassMapEditor';
import { PromotionHistory } from '../components/PromotionHistory';
import { SessionSelector } from '../components/SessionSelector';

const Index = () => {
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      // Get school ID
      const stored = localStorage.getItem('isos_active_school_id');
      if (stored) {
        setSchoolId(stored);
      } else {
        const { data } = await supabase.rpc('get_user_school_id', { _user_id: user.id });
        if (data) setSchoolId(data);
      }

      // Get user name
      const { data: profile } = await supabase.from('profiles').select('full_name').eq('user_id', user.id).maybeSingle();
      setUserName(profile?.full_name || user.email || 'Unknown');
    };
    init();
  }, []);

  const {
    sessions, activeSession, setActiveSession, records, classMap, students, loading,
    createSession, autoPromoteClass, promoteEntireClass, promoteStudent, reversePromotion,
    saveClassMapping, deleteClassMapping, lockSession,
  } = usePromotion(schoolId);

  const isLocked = activeSession?.status === 'locked';

  if (!schoolId || loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-1">Student Promotion</h1>
        <p className="text-muted-foreground">Manage student promotions for the current academic term</p>
      </div>

      <div className="mb-6">
        <SessionSelector
          sessions={sessions}
          activeSession={activeSession}
          onSelectSession={setActiveSession}
          onCreateSession={(year, term, criteria) => {
            if (userId) createSession(year, term, criteria, userId);
          }}
        />
        {isLocked && (
          <Badge variant="destructive" className="mt-2">This session is locked — no changes allowed</Badge>
        )}
      </div>

      <Tabs defaultValue="dashboard" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="promote">Promote Students</TabsTrigger>
          <TabsTrigger value="classmap">Class Map</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <PromotionDashboard records={records} />
        </TabsContent>

        <TabsContent value="promote">
          <PromotionTable
            session={activeSession}
            records={records}
            students={students}
            classMap={classMap}
            isLocked={isLocked}
            onAutoPromote={(cls) => {
              if (userId) autoPromoteClass(cls, userId, userName);
            }}
            onPromoteStudent={(studentId, status) => {
              if (userId) promoteStudent(studentId, status, userId, userName);
            }}
            onReversePromotion={(recordId) => {
              if (userId) reversePromotion(recordId, userId, userName);
            }}
            onPromoteSelected={(ids, status) => {
              if (userId) {
                ids.forEach(id => promoteStudent(id, status, userId, userName));
              }
            }}
            onPromoteEntireClass={(cls) => {
              if (userId) promoteEntireClass(cls, userId, userName);
            }}
          />
        </TabsContent>

        <TabsContent value="classmap">
          <ClassMapEditor
            classMap={classMap}
            onSave={saveClassMapping}
            onDelete={deleteClassMapping}
          />
        </TabsContent>

        <TabsContent value="history">
          <PromotionHistory
            sessions={sessions}
            activeSessionId={activeSession?.id || null}
            onSelectSession={setActiveSession}
            onLockSession={lockSession}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Index;
