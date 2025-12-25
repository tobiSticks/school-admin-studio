import { Teacher, TeacherSubjectAssignment, TeacherClassAssignment } from '../types/teacher';
import { mockClasses, mockSubjects } from './mockData';

// Mock teachers data
export const mockTeachers: Teacher[] = [
  { id: 'T001', name: 'Mrs. Adebayo Folake', staffId: 'STF/2020/001', email: 'f.adebayo@school.edu.ng', role: 'class_teacher' },
  { id: 'T002', name: 'Mr. Okonkwo Chidi', staffId: 'STF/2020/002', email: 'c.okonkwo@school.edu.ng', role: 'subject_teacher' },
  { id: 'T003', name: 'Mrs. Johnson Ada', staffId: 'STF/2019/003', email: 'a.johnson@school.edu.ng', role: 'class_teacher' },
  { id: 'T004', name: 'Mr. Emmanuel Kalu', staffId: 'STF/2021/004', email: 'e.kalu@school.edu.ng', role: 'subject_teacher' },
  { id: 'T005', name: 'Mrs. Olumide Grace', staffId: 'STF/2018/005', email: 'g.olumide@school.edu.ng', role: 'hod' },
  { id: 'T006', name: 'Dr. Ibrahim Musa', staffId: 'STF/2017/006', email: 'm.ibrahim@school.edu.ng', role: 'class_teacher' },
];

// Current logged-in teacher (simulated)
export const currentTeacher: Teacher = mockTeachers[0];

// Teacher subject assignments - which teachers teach which subjects in which classes
export const mockTeacherSubjectAssignments: TeacherSubjectAssignment[] = [
  // Mrs. Adebayo Folake teaches English in JSS1A, JSS1B, JSS2A
  { id: 'TSA001', teacherId: 'T001', teacherName: 'Mrs. Adebayo Folake', subjectId: 'SUB001', subjectName: 'English Language', classId: '1', className: 'JSS1A', academicYear: '2024/2025', term: 'First Term' },
  { id: 'TSA002', teacherId: 'T001', teacherName: 'Mrs. Adebayo Folake', subjectId: 'SUB001', subjectName: 'English Language', classId: '2', className: 'JSS1B', academicYear: '2024/2025', term: 'First Term' },
  { id: 'TSA003', teacherId: 'T001', teacherName: 'Mrs. Adebayo Folake', subjectId: 'SUB001', subjectName: 'English Language', classId: '3', className: 'JSS2A', academicYear: '2024/2025', term: 'First Term' },
  // Mrs. Adebayo also teaches Civic Education in JSS1A
  { id: 'TSA004', teacherId: 'T001', teacherName: 'Mrs. Adebayo Folake', subjectId: 'SUB003', subjectName: 'Civic Education', classId: '1', className: 'JSS1A', academicYear: '2024/2025', term: 'First Term' },
  
  // Mr. Okonkwo Chidi teaches Mathematics
  { id: 'TSA005', teacherId: 'T002', teacherName: 'Mr. Okonkwo Chidi', subjectId: 'SUB002', subjectName: 'Mathematics', classId: '1', className: 'JSS1A', academicYear: '2024/2025', term: 'First Term' },
  { id: 'TSA006', teacherId: 'T002', teacherName: 'Mr. Okonkwo Chidi', subjectId: 'SUB002', subjectName: 'Mathematics', classId: '2', className: 'JSS1B', academicYear: '2024/2025', term: 'First Term' },
  { id: 'TSA007', teacherId: 'T002', teacherName: 'Mr. Okonkwo Chidi', subjectId: 'SUB002', subjectName: 'Mathematics', classId: '3', className: 'JSS2A', academicYear: '2024/2025', term: 'First Term' },
  
  // Mrs. Johnson Ada teaches Basic Science
  { id: 'TSA008', teacherId: 'T003', teacherName: 'Mrs. Johnson Ada', subjectId: 'SUB004', subjectName: 'Basic Science', classId: '1', className: 'JSS1A', academicYear: '2024/2025', term: 'First Term' },
  { id: 'TSA009', teacherId: 'T003', teacherName: 'Mrs. Johnson Ada', subjectId: 'SUB004', subjectName: 'Basic Science', classId: '2', className: 'JSS1B', academicYear: '2024/2025', term: 'First Term' },
  { id: 'TSA010', teacherId: 'T003', teacherName: 'Mrs. Johnson Ada', subjectId: 'SUB004', subjectName: 'Basic Science', classId: '3', className: 'JSS2A', academicYear: '2024/2025', term: 'First Term' },
  
  // Mr. Emmanuel teaches Basic Technology
  { id: 'TSA011', teacherId: 'T004', teacherName: 'Mr. Emmanuel Kalu', subjectId: 'SUB005', subjectName: 'Basic Technology', classId: '1', className: 'JSS1A', academicYear: '2024/2025', term: 'First Term' },
  { id: 'TSA012', teacherId: 'T004', teacherName: 'Mr. Emmanuel Kalu', subjectId: 'SUB005', subjectName: 'Basic Technology', classId: '3', className: 'JSS2A', academicYear: '2024/2025', term: 'First Term' },
  
  // Mrs. Olumide teaches Social Studies
  { id: 'TSA013', teacherId: 'T005', teacherName: 'Mrs. Olumide Grace', subjectId: 'SUB006', subjectName: 'Social Studies', classId: '1', className: 'JSS1A', academicYear: '2024/2025', term: 'First Term' },
  { id: 'TSA014', teacherId: 'T005', teacherName: 'Mrs. Olumide Grace', subjectId: 'SUB006', subjectName: 'Social Studies', classId: '2', className: 'JSS1B', academicYear: '2024/2025', term: 'First Term' },
  
  // Dr. Ibrahim teaches Physics and Chemistry (Senior classes)
  { id: 'TSA015', teacherId: 'T006', teacherName: 'Dr. Ibrahim Musa', subjectId: 'SUB011', subjectName: 'Physics', classId: '6', className: 'SS1A', academicYear: '2024/2025', term: 'First Term' },
  { id: 'TSA016', teacherId: 'T006', teacherName: 'Dr. Ibrahim Musa', subjectId: 'SUB012', subjectName: 'Chemistry', classId: '6', className: 'SS1A', academicYear: '2024/2025', term: 'First Term' },
];

// Get teacher's class assignments with their subjects
export const getTeacherClassAssignments = (teacherId: string): TeacherClassAssignment[] => {
  const assignments = mockTeacherSubjectAssignments.filter(a => a.teacherId === teacherId);
  
  // Group by class
  const classMap = new Map<string, TeacherClassAssignment>();
  
  assignments.forEach(assignment => {
    const existing = classMap.get(assignment.classId);
    const classInfo = mockClasses.find(c => c.id === assignment.classId);
    const isClassTeacher = classInfo?.classTeacher === assignment.teacherName;
    
    if (existing) {
      existing.subjects.push({
        subjectId: assignment.subjectId,
        subjectName: assignment.subjectName,
      });
    } else {
      classMap.set(assignment.classId, {
        id: `TCA${assignment.classId}${teacherId}`,
        teacherId,
        teacherName: assignment.teacherName,
        classId: assignment.classId,
        className: assignment.className,
        isClassTeacher,
        subjects: [{
          subjectId: assignment.subjectId,
          subjectName: assignment.subjectName,
        }],
      });
    }
  });
  
  return Array.from(classMap.values());
};

// Get classes where teacher is the class teacher
export const getClassTeacherClasses = (teacherId: string): string[] => {
  const teacher = mockTeachers.find(t => t.id === teacherId);
  if (!teacher) return [];
  
  return mockClasses
    .filter(c => c.classTeacher === teacher.name)
    .map(c => c.id);
};
