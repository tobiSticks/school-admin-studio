import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantAuth } from '@/modules/tenant/contexts/TenantAuthContext';

export interface SchoolInfo {
  school_id: string;
  school_name: string;
  school_slug: string;
  school_logo: string | null;
  subscription_status: 'trial' | 'active' | 'suspended' | 'cancelled';
  role: string;
  is_admin: boolean;
}

interface ActiveSchoolContextType {
  schools: SchoolInfo[];
  activeSchool: SchoolInfo | null;
  switchSchool: (schoolId: string) => void;
  isMultiSchool: boolean;
  isLoading: boolean;
}

const ActiveSchoolContext = createContext<ActiveSchoolContextType | undefined>(undefined);

const ACTIVE_SCHOOL_KEY = 'isos_active_school_id';

export function ActiveSchoolProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useTenantAuth();
  const [schools, setSchools] = useState<SchoolInfo[]>([]);
  const [activeSchool, setActiveSchool] = useState<SchoolInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all schools for the user
  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setSchools([]);
      setActiveSchool(null);
      setIsLoading(false);
      return;
    }

    const fetchSchools = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase.rpc('get_user_schools', { _user_id: user.id });
        if (error) {
          console.error('Error fetching user schools:', error);
          setSchools([]);
          setActiveSchool(null);
        } else {
          const schoolList = (data as SchoolInfo[]) || [];
          setSchools(schoolList);

          // Restore last selected school or pick the first
          const savedId = localStorage.getItem(ACTIVE_SCHOOL_KEY);
          const saved = schoolList.find(s => s.school_id === savedId);
          setActiveSchool(saved || schoolList[0] || null);
        }
      } catch (err) {
        console.error('Error in fetchSchools:', err);
      }
      setIsLoading(false);
    };

    fetchSchools();
  }, [isAuthenticated, user?.id]);

  const switchSchool = useCallback((schoolId: string) => {
    const school = schools.find(s => s.school_id === schoolId);
    if (school) {
      setActiveSchool(school);
      localStorage.setItem(ACTIVE_SCHOOL_KEY, schoolId);
    }
  }, [schools]);

  return (
    <ActiveSchoolContext.Provider value={{
      schools,
      activeSchool,
      switchSchool,
      isMultiSchool: schools.length > 1,
      isLoading,
    }}>
      {children}
    </ActiveSchoolContext.Provider>
  );
}

export function useActiveSchool() {
  const context = useContext(ActiveSchoolContext);
  if (!context) {
    throw new Error('useActiveSchool must be used within an ActiveSchoolProvider');
  }
  return context;
}
