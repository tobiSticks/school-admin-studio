import React, { createContext, useContext, useState } from 'react';
import { useGoogleClassroomDB } from '../hooks/useGoogleClassroomDB';
import { supabase } from '@/integrations/supabase/client';
import { useEffect } from 'react';
import type { GCCourse } from '../types';

interface GoogleClassroomContextType {
  schoolId: string | null;
  db: ReturnType<typeof useGoogleClassroomDB>;
  selectedCourse: GCCourse | null;
  selectCourse: (id: string | null) => void;
}

const GoogleClassroomContext = createContext<GoogleClassroomContextType | undefined>(undefined);

export function GoogleClassroomProvider({ children }: { children: React.ReactNode }) {
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<GCCourse | null>(null);

  useEffect(() => {
    const getSchool = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.rpc('get_user_school_id', { _user_id: user.id });
      if (data) setSchoolId(data);
    };
    getSchool();
  }, []);

  const db = useGoogleClassroomDB(schoolId);

  const selectCourse = (id: string | null) => {
    if (!id) { setSelectedCourse(null); return; }
    const course = db.courses.find(c => c.id === id);
    setSelectedCourse(course || null);
  };

  return (
    <GoogleClassroomContext.Provider value={{ schoolId, db, selectedCourse, selectCourse }}>
      {children}
    </GoogleClassroomContext.Provider>
  );
}

export function useGoogleClassroom() {
  const ctx = useContext(GoogleClassroomContext);
  if (!ctx) throw new Error('useGoogleClassroom must be used within GoogleClassroomProvider');
  return ctx;
}
