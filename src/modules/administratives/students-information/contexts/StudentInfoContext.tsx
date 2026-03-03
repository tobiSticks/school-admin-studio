import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useActiveSchool } from '@/contexts/ActiveSchoolContext';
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
  isLoading: boolean;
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

// Map database row to StudentProfile
const mapDbRowToProfile = (row: any): StudentProfile => ({
  id: row.id,
  studentId: row.manual_admission_number || row.auto_admission_number || row.id,
  firstName: row.first_name,
  lastName: row.surname,
  middleName: row.middle_name || '',
  gender: row.sex === 'Male' ? 'Male' : 'Female',
  dateOfBirth: row.dob || '',
  placeOfBirth: row.place_of_birth || '',
  nationality: row.nationality || '',
  stateOfOrigin: row.state_of_origin || '',
  lga: row.lga || '',
  religion: row.religion || '',
  language: row.language || '',
  address: row.father_residence || '',
  phone: row.father_phone || row.mother_phone || '',
  email: row.father_email || row.mother_email || '',
  photo: row.picture || null,
  className: row.class_sought || '',
  department: '',
  admissionDate: row.enrollment_date || row.created_at?.substring(0, 10) || '',
  admissionNumber: row.manual_admission_number || row.auto_admission_number || '',
  status: 'active' as StudentStatus,
  previousSchool: row.previous_schools || '',
  guardians: [
    ...(row.father_name ? [{
      id: `g-father-${row.id}`,
      fullName: row.father_name,
      relationship: 'Father' as const,
      phone: row.father_phone || '',
      email: row.father_email || '',
      occupation: row.father_occupation || '',
      address: row.father_residence || '',
      isPrimary: true,
    }] : []),
    ...(row.mother_name ? [{
      id: `g-mother-${row.id}`,
      fullName: row.mother_name,
      relationship: 'Mother' as const,
      phone: row.mother_phone || '',
      email: row.mother_email || '',
      occupation: row.mother_occupation || '',
      address: row.mother_workplace || '',
      isPrimary: !row.father_name,
    }] : []),
  ],
  medicalRecord: {
    id: `med-${row.id}`,
    bloodGroup: '',
    genotype: '',
    allergies: [],
    conditions: row.has_disability === 'Yes' ? ['Has disability'] : [],
    medications: [],
    emergencyContact: row.father_name || row.mother_name || '',
    emergencyPhone: row.father_phone || row.mother_phone || '',
    lastCheckupDate: '',
    notes: row.has_learning_disability === 'Yes' ? 'Has learning disability' : '',
  },
  documents: [],
  academicRecords: [],
  paymentHistory: [],
  attendancePercentage: 0,
  createdAt: row.created_at || '',
  updatedAt: row.updated_at || '',
  lastModifiedBy: '',
});

export const StudentInfoProvider = ({ children }: { children: React.ReactNode }) => {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [filters, setFilters] = useState<StudentFilters>(defaultFilters);
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const { activeSchool } = useActiveSchool();
  const schoolId = activeSchool?.school_id;

  // Fetch enrolled students from database
  useEffect(() => {
    if (!schoolId) {
      setStudents([]);
      setIsLoading(false);
      return;
    }

    const fetchStudents = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('enrolled_students')
        .select('*')
        .eq('school_id', schoolId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching students:', error);
        setStudents([]);
      } else {
        setStudents((data || []).map(mapDbRowToProfile));
      }
      setIsLoading(false);
    };

    fetchStudents();
  }, [schoolId]);

  // Derive classes from actual student data
  const classes = useMemo<ClassInfo[]>(() => {
    const classMap = new Map<string, StudentProfile[]>();
    students.forEach(s => {
      if (!classMap.has(s.className)) classMap.set(s.className, []);
      classMap.get(s.className)!.push(s);
    });
    return Array.from(classMap.entries()).map(([className, classStudents], i) => ({
      id: `c${i}`,
      className,
      department: classStudents[0]?.department || 'General',
      classTeacher: '',
      totalStudents: classStudents.length,
      maleCount: classStudents.filter(s => s.gender === 'Male').length,
      femaleCount: classStudents.filter(s => s.gender === 'Female').length,
      averageAttendance: 0,
      averageScore: 0,
    }));
  }, [students]);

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

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(s =>
        `${s.firstName} ${s.lastName} ${s.middleName}`.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.admissionNumber.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q)
      );
    }

    if (filters.status !== 'all') {
      result = result.filter(s => s.status === filters.status);
    }

    if (filters.className) {
      result = result.filter(s => s.className === filters.className);
    }

    if (filters.department) {
      result = result.filter(s => s.department === filters.department);
    }

    if (filters.gender) {
      result = result.filter(s => s.gender === filters.gender);
    }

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
    averageAttendance: students.length > 0 ? Math.round(students.reduce((sum, s) => sum + s.attendancePercentage, 0) / students.length) : 0,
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
        isLoading,
        stats,
      }}
    >
      {children}
    </StudentInfoContext.Provider>
  );
};
