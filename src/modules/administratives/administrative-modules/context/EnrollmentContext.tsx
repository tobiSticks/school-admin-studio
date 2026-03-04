import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { EnrolledStudent, Parent } from '../types';
import { useParent } from './ParentContext';
import { useStudentInfo } from '../../students-information/contexts/StudentInfoContext';
import { useActiveSchool } from '@/contexts/ActiveSchoolContext';
import { useTenantAuth } from '@/modules/tenant/contexts/TenantAuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { StudentProfile } from '../../students-information/types/student-info';

interface EnrollmentContextType {
  students: EnrolledStudent[];
  addStudent: (student: EnrolledStudent) => void;
  updateStudent: (id: string, student: EnrolledStudent) => void;
  getStudentById: (id: string) => EnrolledStudent | undefined;
  isLoading: boolean;
}

const EnrollmentContext = createContext<EnrollmentContextType | undefined>(undefined);

// Map DB row to EnrolledStudent
const mapRowToStudent = (row: any): EnrolledStudent => ({
  id: row.id,
  manualAdmissionNumber: row.manual_admission_number || '',
  autoAdmissionNumber: row.auto_admission_number || '',
  surname: row.surname,
  firstName: row.first_name,
  middleName: row.middle_name || '',
  sex: row.sex || '',
  age: row.age || 0,
  dob: row.dob || '',
  placeOfBirth: row.place_of_birth || '',
  language: row.language || '',
  stateOfOrigin: row.state_of_origin || '',
  lga: row.lga || '',
  nationality: row.nationality || '',
  religion: row.religion || '',
  previousSchools: row.previous_schools || '',
  classCompleted: row.class_completed || '',
  classSought: row.class_sought || '',
  fatherName: row.father_name || '',
  fatherOccupation: row.father_occupation || '',
  fatherState: row.father_state || '',
  fatherNationality: row.father_nationality || '',
  fatherPhone: row.father_phone || '',
  fatherEmail: row.father_email || '',
  fatherWorkplace: row.father_workplace || '',
  fatherResidence: row.father_residence || '',
  motherName: row.mother_name || '',
  motherOccupation: row.mother_occupation || '',
  motherState: row.mother_state || '',
  motherNationality: row.mother_nationality || '',
  motherPhone: row.mother_phone || '',
  motherEmail: row.mother_email || '',
  motherWorkplace: row.mother_workplace || '',
  hasDisability: row.has_disability || 'No',
  hasLearningDisability: row.has_learning_disability || 'No',
  pickupPerson: row.pickup_person || '',
  pickupOtherName: row.pickup_other_name || '',
  pickupOtherPhone: row.pickup_other_phone || '',
  pickupOtherRelationship: row.pickup_other_relationship || '',
  picture: row.picture || null,
  enrollmentDate: row.enrollment_date || '',
  enrolledBy: row.enrolled_by || '',
});

// Map EnrolledStudent to DB insert
const mapStudentToRow = (student: EnrolledStudent, schoolId: string) => ({
  id: student.id,
  school_id: schoolId,
  enrolled_by: student.enrolledBy,
  manual_admission_number: student.manualAdmissionNumber,
  auto_admission_number: student.autoAdmissionNumber,
  surname: student.surname,
  first_name: student.firstName,
  middle_name: student.middleName,
  sex: student.sex,
  age: student.age,
  dob: student.dob,
  place_of_birth: student.placeOfBirth,
  language: student.language,
  state_of_origin: student.stateOfOrigin,
  lga: student.lga,
  nationality: student.nationality,
  religion: student.religion,
  previous_schools: student.previousSchools,
  class_completed: student.classCompleted,
  class_sought: student.classSought,
  father_name: student.fatherName,
  father_occupation: student.fatherOccupation,
  father_state: student.fatherState,
  father_nationality: student.fatherNationality,
  father_phone: student.fatherPhone,
  father_email: student.fatherEmail,
  father_workplace: student.fatherWorkplace,
  father_residence: student.fatherResidence,
  mother_name: student.motherName,
  mother_occupation: student.motherOccupation,
  mother_state: student.motherState,
  mother_nationality: student.motherNationality,
  mother_phone: student.motherPhone,
  mother_email: student.motherEmail,
  mother_workplace: student.motherWorkplace,
  has_disability: student.hasDisability,
  has_learning_disability: student.hasLearningDisability,
  pickup_person: student.pickupPerson,
  pickup_other_name: student.pickupOtherName,
  pickup_other_phone: student.pickupOtherPhone,
  pickup_other_relationship: student.pickupOtherRelationship,
  picture: student.picture,
  enrollment_date: student.enrollmentDate,
});

export const EnrollmentProvider = ({ children }: { children: ReactNode }) => {
  const [students, setStudents] = useState<EnrolledStudent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addStudents } = useStudentInfo();
  const { activeSchool } = useActiveSchool();
  const { user } = useTenantAuth();

  const schoolId = activeSchool?.school_id;

  // Load students from database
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
        console.error('Error fetching enrolled students:', error);
        toast.error('Failed to load enrolled students');
      } else {
        setStudents((data || []).map(mapRowToStudent));
      }
      setIsLoading(false);
    };

    fetchStudents();
  }, [schoolId]);

  const convertToStudentProfile = (student: EnrolledStudent): StudentProfile => {
    const admissionNumber = student.manualAdmissionNumber || student.autoAdmissionNumber || student.id;
    return {
      id: student.id,
      studentId: admissionNumber,
      firstName: student.firstName,
      lastName: student.surname,
      middleName: student.middleName,
      gender: student.sex === 'Male' ? 'Male' : 'Female',
      dateOfBirth: student.dob,
      placeOfBirth: student.placeOfBirth,
      nationality: student.nationality,
      stateOfOrigin: student.stateOfOrigin,
      lga: student.lga,
      religion: student.religion,
      language: student.language,
      address: student.fatherResidence || '',
      phone: student.fatherPhone || '',
      email: student.fatherEmail || '',
      photo: student.picture,
      className: student.classSought,
      department: '',
      admissionDate: student.enrollmentDate,
      admissionNumber,
      status: 'active',
      previousSchool: student.previousSchools,
      guardians: [
        ...(student.fatherName ? [{
          id: `g-f-${student.id}`,
          fullName: student.fatherName,
          relationship: 'Father' as const,
          phone: student.fatherPhone,
          email: student.fatherEmail,
          occupation: student.fatherOccupation,
          address: student.fatherResidence,
          isPrimary: true,
        }] : []),
        ...(student.motherName ? [{
          id: `g-m-${student.id}`,
          fullName: student.motherName,
          relationship: 'Mother' as const,
          phone: student.motherPhone,
          email: student.motherEmail,
          occupation: student.motherOccupation,
          address: '',
          isPrimary: !student.fatherName,
        }] : []),
      ],
      medicalRecord: {
        id: `med-${student.id}`,
        bloodGroup: '',
        genotype: '',
        allergies: [],
        conditions: student.hasDisability === 'Yes' ? ['Disability noted'] : [],
        medications: [],
        emergencyContact: student.fatherName || student.motherName || '',
        emergencyPhone: student.fatherPhone || student.motherPhone || '',
        lastCheckupDate: '',
        notes: student.hasLearningDisability === 'Yes' ? 'Learning disability noted' : '',
      },
      documents: [],
      academicRecords: [],
      paymentHistory: [],
      attendancePercentage: 100,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastModifiedBy: student.enrolledBy,
    };
  };

  const addStudent = useCallback(async (student: EnrolledStudent) => {
    if (!schoolId) {
      toast.error('No active school selected');
      return;
    }

    // Save to database
    const row = mapStudentToRow(student, schoolId);
    const { error } = await supabase
      .from('enrolled_students')
      .insert(row as any);

    if (error) {
      console.error('Error saving enrolled student:', error);
      toast.error('Failed to save student to database');
      return;
    }

    // Update local state
    setStudents((prev) => [student, ...prev]);

    // Sync to Student Information module
    const profile = convertToStudentProfile(student);
    addStudents([profile]);

    // Extract and add parent information
    if (typeof window !== 'undefined') {
      const parentContext = (window as any).__parentContext;
      if (parentContext) {
        if (student.fatherName) {
          const fatherId = `PAR-F-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          const father: Parent = {
            id: fatherId,
            name: student.fatherName,
            relationship: 'Father',
            occupation: student.fatherOccupation,
            stateOfOrigin: student.fatherState,
            nationality: student.fatherNationality,
            phone: student.fatherPhone,
            email: student.fatherEmail,
            workplace: student.fatherWorkplace,
            residenceAddress: student.fatherResidence,
            studentIds: [student.id],
            addedDate: new Date().toISOString(),
          };
          parentContext.addParent(father);
        }
        if (student.motherName) {
          const motherId = `PAR-M-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          const mother: Parent = {
            id: motherId,
            name: student.motherName,
            relationship: 'Mother',
            occupation: student.motherOccupation,
            stateOfOrigin: student.motherState,
            nationality: student.motherNationality,
            phone: student.motherPhone,
            email: student.motherEmail,
            workplace: student.motherWorkplace,
            studentIds: [student.id],
            addedDate: new Date().toISOString(),
          };
          parentContext.addParent(mother);
        }
      }
    }
  }, [schoolId, addStudents]);

  const updateStudent = useCallback(async (id: string, updatedStudent: EnrolledStudent) => {
    if (!schoolId) return;

    const row = mapStudentToRow(updatedStudent, schoolId);
    const { error } = await supabase
      .from('enrolled_students')
      .update(row as any)
      .eq('id', id);

    if (error) {
      console.error('Error updating enrolled student:', error);
      toast.error('Failed to update student');
      return;
    }

    setStudents((prev) =>
      prev.map((student) => (student.id === id ? updatedStudent : student))
    );
  }, [schoolId]);

  const getStudentById = useCallback((id: string) => {
    return students.find((student) => student.id === id);
  }, [students]);

  return (
    <EnrollmentContext.Provider value={{ students, addStudent, updateStudent, getStudentById, isLoading }}>
      {children}
    </EnrollmentContext.Provider>
  );
};

export const useEnrollment = () => {
  const context = useContext(EnrollmentContext);
  if (context === undefined) {
    throw new Error('useEnrollment must be used within an EnrollmentProvider');
  }
  return context;
};
