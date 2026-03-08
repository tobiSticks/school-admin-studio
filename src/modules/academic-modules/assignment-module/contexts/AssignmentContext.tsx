import React, { createContext, useContext, ReactNode } from 'react';
import { Assignment, AssignmentSubmission, StudentAnswer, AssignmentQuestion } from '../types';
import { useAssignments, useAssignmentQuestions, useStudentSubmission, useAssignmentSubmissions } from '../hooks/useAssignments';
import { useActiveSchool } from '@/contexts/ActiveSchoolContext';

interface AssignmentContextType {
  assignments: Assignment[];
  loading: boolean;
  refetchAssignments: () => void;
  schoolId: string | undefined;
}

const AssignmentContext = createContext<AssignmentContextType | undefined>(undefined);

interface AssignmentProviderProps {
  children: ReactNode;
  userRole?: 'student' | 'teacher';
  userId?: string;
  userName?: string;
  userClass?: string;
}

export function AssignmentProvider({ children }: AssignmentProviderProps) {
  const { activeSchool } = useActiveSchool();
  const schoolId = activeSchool?.school_id;
  const { assignments, loading, refetch } = useAssignments(schoolId);

  return (
    <AssignmentContext.Provider value={{
      assignments,
      loading,
      refetchAssignments: refetch,
      schoolId,
    }}>
      {children}
    </AssignmentContext.Provider>
  );
}

export function useAssignment() {
  const context = useContext(AssignmentContext);
  if (!context) {
    throw new Error('useAssignment must be used within AssignmentProvider');
  }
  return context;
}
