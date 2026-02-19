import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { mockStudents, mockClasses, mockAuditLogs } from '../lib/mockData';
import type { StudentProfile, ClassInfo, AuditLogEntry, StudentFilters, StudentStatus } from '../types/student-info';

interface StudentInfoContextType {
  students: StudentProfile[];
  classes: ClassInfo[];
  auditLogs: AuditLogEntry[];
  filters: StudentFilters;
  setFilters: React.Dispatch<React.SetStateAction<StudentFilters>>;
  filteredStudents: StudentProfile[];
  selectedStudent: StudentProfile | null;
  setSelectedStudent: (student: StudentProfile | null) => void;
  updateStudent: (id: string, data: Partial<StudentProfile>) => void;
  updateStudentStatus: (id: string, status: StudentStatus, reason: string) => void;
  addAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
  getStudentById: (id: string) => StudentProfile | undefined;
  addStudents: (newStudents: StudentProfile[]) => void;
  stats: {
    total: number;
    active: number;
    graduated: number;
    suspended: number;
    maleCount: number;
    femaleCount: number;
    averageAttendance: number;
  };
}

const StudentInfoContext = createContext<StudentInfoContextType | null>(null);

export const useStudentInfo = () => {
  const ctx = useContext(StudentInfoContext);
  if (!ctx) throw new Error('useStudentInfo must be used within StudentInfoProvider');
  return ctx;
};

const defaultFilters: StudentFilters = {
  search: '',
  status: 'all',
  className: '',
  department: '',
  gender: '',
  sortBy: 'name',
  sortOrder: 'asc',
};

export const StudentInfoProvider = ({ children }: { children: React.ReactNode }) => {
  const [students, setStudents] = useState<StudentProfile[]>(mockStudents);
  const [classes] = useState<ClassInfo[]>(mockClasses);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(mockAuditLogs);
  const [filters, setFilters] = useState<StudentFilters>(defaultFilters);
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);

  const addAuditLog = useCallback((entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => {
    const newLog: AuditLogEntry = {
      ...entry,
      id: `al${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    setAuditLogs(prev => [newLog, ...prev]);
  }, []);

  const updateStudent = useCallback((id: string, data: Partial<StudentProfile>) => {
    setStudents(prev =>
      prev.map(s => (s.id === id ? { ...s, ...data, updatedAt: new Date().toISOString() } : s))
    );
    // Update selectedStudent if it's the same
    setSelectedStudent(prev => (prev?.id === id ? { ...prev, ...data, updatedAt: new Date().toISOString() } : prev));
  }, []);

  const updateStudentStatus = useCallback((id: string, status: StudentStatus, reason: string) => {
    updateStudent(id, { status });
    addAuditLog({
      staffName: 'Current User',
      staffRole: 'Admin',
      action: `Changed status to ${status}`,
      details: `${reason} for student ${students.find(s => s.id === id)?.firstName} ${students.find(s => s.id === id)?.lastName}`,
      studentId: id,
      category: 'status',
    });
  }, [updateStudent, addAuditLog, students]);

  const getStudentById = useCallback((id: string) => students.find(s => s.id === id), [students]);

  const addStudents = useCallback((newStudents: StudentProfile[]) => {
    setStudents(prev => [...prev, ...newStudents]);
  }, []);

  const filteredStudents = useMemo(() => {
    let result = [...students];

    // Search
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(s =>
        `${s.firstName} ${s.lastName} ${s.middleName}`.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.admissionNumber.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q)
      );
    }

    // Status
    if (filters.status !== 'all') {
      result = result.filter(s => s.status === filters.status);
    }

    // Class
    if (filters.className) {
      result = result.filter(s => s.className === filters.className);
    }

    // Department
    if (filters.department) {
      result = result.filter(s => s.department === filters.department);
    }

    // Gender
    if (filters.gender) {
      result = result.filter(s => s.gender === filters.gender);
    }

    // Sort
    result.sort((a, b) => {
      let cmp = 0;
      switch (filters.sortBy) {
        case 'name':
          cmp = `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`);
          break;
        case 'studentId':
          cmp = a.studentId.localeCompare(b.studentId);
          break;
        case 'className':
          cmp = a.className.localeCompare(b.className);
          break;
        case 'admissionDate':
          cmp = a.admissionDate.localeCompare(b.admissionDate);
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status);
          break;
      }
      return filters.sortOrder === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [students, filters]);

  const stats = useMemo(() => ({
    total: students.length,
    active: students.filter(s => s.status === 'active').length,
    graduated: students.filter(s => s.status === 'graduated').length,
    suspended: students.filter(s => s.status === 'suspended').length,
    maleCount: students.filter(s => s.gender === 'Male').length,
    femaleCount: students.filter(s => s.gender === 'Female').length,
    averageAttendance: Math.round(students.reduce((sum, s) => sum + s.attendancePercentage, 0) / students.length),
  }), [students]);

  return (
    <StudentInfoContext.Provider
      value={{
        students,
        classes,
        auditLogs,
        filters,
        setFilters,
        filteredStudents,
        selectedStudent,
        setSelectedStudent,
        updateStudent,
        updateStudentStatus,
        addAuditLog,
        addStudents,
        getStudentById,
        stats,
      }}
    >
      {children}
    </StudentInfoContext.Provider>
  );
};
