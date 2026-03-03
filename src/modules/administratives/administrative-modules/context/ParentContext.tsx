import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Parent } from '../types';
import { supabase } from '@/integrations/supabase/client';
import { useActiveSchool } from '@/contexts/ActiveSchoolContext';

interface ParentContextType {
  parents: Parent[];
  addParent: (parent: Parent) => void;
  updateParent: (id: string, parent: Parent) => void;
  getParentById: (id: string) => Parent | undefined;
  getParentsByStudentId: (studentId: string) => Parent[];
  isLoading: boolean;
}

const ParentContext = createContext<ParentContextType | undefined>(undefined);

const deriveParentsFromStudents = (students: any[]): Parent[] => {
  const parentMap = new Map<string, Parent>();

  students.forEach((student) => {
    const studentId = student.id;

    // Father
    if (student.father_name?.trim()) {
      const fatherKey = `${student.father_name}-${student.father_phone}`;
      const existing = parentMap.get(fatherKey);
      if (existing) {
        if (!existing.studentIds.includes(studentId)) {
          existing.studentIds.push(studentId);
        }
      } else {
        parentMap.set(fatherKey, {
          id: `PAR-F-${studentId.substring(0, 8)}`,
          name: student.father_name,
          relationship: 'Father',
          occupation: student.father_occupation || '',
          stateOfOrigin: student.father_state || '',
          nationality: student.father_nationality || '',
          phone: student.father_phone || '',
          email: student.father_email || '',
          workplace: student.father_workplace || '',
          residenceAddress: student.father_residence || '',
          studentIds: [studentId],
          addedDate: student.enrollment_date || student.created_at || new Date().toISOString(),
        });
      }
    }

    // Mother
    if (student.mother_name?.trim()) {
      const motherKey = `${student.mother_name}-${student.mother_phone}`;
      const existing = parentMap.get(motherKey);
      if (existing) {
        if (!existing.studentIds.includes(studentId)) {
          existing.studentIds.push(studentId);
        }
      } else {
        parentMap.set(motherKey, {
          id: `PAR-M-${studentId.substring(0, 8)}`,
          name: student.mother_name,
          relationship: 'Mother',
          occupation: student.mother_occupation || '',
          stateOfOrigin: student.mother_state || '',
          nationality: student.mother_nationality || '',
          phone: student.mother_phone || '',
          email: student.mother_email || '',
          workplace: student.mother_workplace || '',
          studentIds: [studentId],
          addedDate: student.enrollment_date || student.created_at || new Date().toISOString(),
        });
      }
    }
  });

  return Array.from(parentMap.values());
};

export const ParentProvider = ({ children }: { children: ReactNode }) => {
  const [parents, setParents] = useState<Parent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { activeSchool } = useActiveSchool();
  const schoolId = activeSchool?.school_id;

  useEffect(() => {
    if (!schoolId) {
      setParents([]);
      setIsLoading(false);
      return;
    }

    const fetchParents = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('enrolled_students')
        .select('*')
        .eq('school_id', schoolId);

      if (!error && data) {
        setParents(deriveParentsFromStudents(data));
      }
      setIsLoading(false);
    };

    fetchParents();
  }, [schoolId]);

  const addParent = (parent: Parent) => {
    setParents((prev) => [...prev, parent]);
  };

  const updateParent = (id: string, updatedParent: Parent) => {
    setParents((prev) =>
      prev.map((parent) => (parent.id === id ? updatedParent : parent))
    );
  };

  const getParentById = (id: string) => {
    return parents.find((parent) => parent.id === id);
  };

  const getParentsByStudentId = (studentId: string) => {
    return parents.filter((parent) => parent.studentIds.includes(studentId));
  };

  return (
    <ParentContext.Provider value={{ parents, addParent, updateParent, getParentById, getParentsByStudentId, isLoading }}>
      {children}
    </ParentContext.Provider>
  );
};

export const useParent = () => {
  const context = useContext(ParentContext);
  if (context === undefined) {
    throw new Error('useParent must be used within a ParentProvider');
  }
  return context;
};
