import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Assignment, Submission, StudentAnswer, AssignmentContextType } from '../types';

interface AssignmentProviderProps {
  children: ReactNode;
  userRole?: 'student' | 'teacher';
  userId?: string;
  userName?: string;
  userClass?: string;
}

const mockAssignments: Assignment[] = [
  {
    id: 'assign-1',
    title: 'Algebra Fundamentals Quiz',
    description: 'Test your understanding of basic algebraic concepts including equations, expressions, and inequalities.',
    subject: 'Mathematics',
    class: 'JSS 2A',
    teacherId: 'teacher-1',
    teacherName: 'Mr. Johnson',
    dueDate: '2024-12-30',
    duration: 30,
    totalPoints: 100,
    questions: [
      { id: 'q1', type: 'objective', question: 'What is the value of x in: 2x + 5 = 15?', optionA: '3', optionB: '5', optionC: '7', optionD: '10', optionE: '15', correctAnswer: 'B', points: 20 },
      { id: 'q2', type: 'objective', question: 'Simplify: 3(x + 2) - x', optionA: '2x + 6', optionB: '4x + 6', optionC: '2x + 2', optionD: '3x + 6', optionE: '4x + 2', correctAnswer: 'A', points: 20 },
      { id: 'q3', type: 'theory', question: 'Explain what makes the equation x² = 16 different from x = 4. Show all solutions.', points: 20 },
      { id: 'q4', type: 'theory', question: 'Write an expression for "five more than twice a number n" and explain your reasoning.', points: 20 },
      { id: 'q5', type: 'objective', question: 'If y = 3x - 2 and x = 4, what is y?', optionA: '8', optionB: '10', optionC: '12', optionD: '14', optionE: '16', correctAnswer: 'B', points: 20 },
    ],
    status: 'published',
    createdAt: '2024-11-20',
    createdBy: 'teacher-1',
    createdByName: 'Mr. Johnson',
  },
  {
    id: 'assign-2',
    title: 'English Grammar Test',
    description: 'Assessment on parts of speech, sentence structure, and punctuation.',
    subject: 'English Language',
    class: 'JSS 2A',
    teacherId: 'teacher-2',
    teacherName: 'Mrs. Williams',
    dueDate: '2024-12-28',
    duration: 45,
    totalPoints: 100,
    questions: [
      { id: 'q1', type: 'objective', question: 'Which word is a noun in this sentence: "The quick fox jumped over the lazy dog"?', optionA: 'quick', optionB: 'jumped', optionC: 'fox', optionD: 'over', optionE: 'the', correctAnswer: 'C', points: 25 },
      { id: 'q2', type: 'objective', question: 'What type of sentence is: "Please close the door."?', optionA: 'Declarative', optionB: 'Interrogative', optionC: 'Imperative', optionD: 'Exclamatory', optionE: 'None', correctAnswer: 'C', points: 25 },
      { id: 'q3', type: 'objective', question: 'A pronoun replaces which part of speech in a sentence?', optionA: 'Verb', optionB: 'Adjective', optionC: 'Noun', optionD: 'Adverb', optionE: 'Preposition', correctAnswer: 'C', points: 25 },
      { id: 'q4', type: 'theory', question: 'Write a short paragraph (3-4 sentences) about your favorite hobby using at least two adjectives and one adverb.', points: 25 },
    ],
    status: 'published',
    createdAt: '2024-11-21',
    createdBy: 'teacher-2',
    createdByName: 'Mrs. Williams',
  },
  {
    id: 'assign-3',
    title: 'Basic Science: Human Body Systems',
    description: 'Quiz on the different systems of the human body and their functions.',
    subject: 'Basic Science',
    class: 'JSS 2B',
    teacherId: 'teacher-3',
    teacherName: 'Dr. Okonkwo',
    dueDate: '2024-12-25',
    duration: 20,
    totalPoints: 50,
    questions: [
      { id: 'q1', type: 'objective', question: 'Which organ pumps blood throughout the body?', optionA: 'Lungs', optionB: 'Brain', optionC: 'Heart', optionD: 'Liver', optionE: 'Kidney', correctAnswer: 'C', points: 10 },
      { id: 'q2', type: 'objective', question: 'The respiratory system is responsible for:', optionA: 'Digestion', optionB: 'Breathing', optionC: 'Movement', optionD: 'Thinking', optionE: 'Circulation', correctAnswer: 'B', points: 10 },
      { id: 'q3', type: 'objective', question: 'The skeletal system protects which of the following?', optionA: 'External organs', optionB: 'Internal organs', optionC: 'Skin', optionD: 'Hair', optionE: 'Nails', correctAnswer: 'B', points: 10 },
      { id: 'q4', type: 'theory', question: 'Name two organs in the digestive system and explain their functions.', points: 10 },
      { id: 'q5', type: 'objective', question: 'How many bones are in an adult human body?', optionA: '106', optionB: '206', optionC: '306', optionD: '406', optionE: '506', correctAnswer: 'B', points: 10 },
    ],
    status: 'published',
    createdAt: '2024-11-22',
    createdBy: 'teacher-3',
    createdByName: 'Dr. Okonkwo',
  },
];

const mockSubmissions: Submission[] = [
  {
    id: 'sub-1',
    assignmentId: 'assign-1',
    studentId: 'student-2',
    studentName: 'Sarah Johnson',
    studentClass: 'JSS 2A',
    answers: [
      { questionId: 'q1', answer: 'B' },
      { questionId: 'q2', answer: 'A' },
      { questionId: 'q3', answer: 'The equation x² = 16 has two solutions: x = 4 and x = -4, because both 4² and (-4)² equal 16.' },
      { questionId: 'q4', answer: '2n + 5' },
      { questionId: 'q5', answer: 'B' },
    ],
    startedAt: '2024-11-22T10:00:00Z',
    submittedAt: '2024-11-22T10:25:00Z',
    status: 'graded',
    score: 95,
    feedback: 'Excellent work! Great understanding of algebraic concepts.',
  },
];

const AssignmentContext = createContext<AssignmentContextType | undefined>(undefined);

export function AssignmentProvider({ 
  children, 
  userRole = 'teacher',
  userId,
  userName,
  userClass = 'JSS 2A'
}: AssignmentProviderProps) {
  const [assignments, setAssignments] = useState<Assignment[]>(mockAssignments);
  const [submissions, setSubmissions] = useState<Submission[]>(mockSubmissions);
  
  // Use props or defaults based on role
  const currentUserRole = userRole;
  const currentUserId = userId || (userRole === 'student' ? 'student-1' : 'teacher-1');
  const currentUserName = userName || (userRole === 'student' ? 'Current Student' : 'Mr. Johnson');
  const currentUserClass = userClass;
  
  // Teacher-specific information
  const [teacherSubject] = useState('Mathematics'); // The subject this teacher teaches
  const [teacherClasses] = useState(['JSS 2A', 'JSS 2B']); // The classes this teacher is assigned to

  const getAssignmentsForClass = (className: string) => {
    return assignments.filter(a => a.class === className && a.status === 'published');
  };

  const getStudentSubmission = (assignmentId: string, studentId: string) => {
    return submissions.find(s => s.assignmentId === assignmentId && s.studentId === studentId);
  };

  const startAssignment = (assignmentId: string) => {
    const existingSubmission = submissions.find(
      s => s.assignmentId === assignmentId && s.studentId === currentUserId
    );
    
    if (!existingSubmission) {
      const newSubmission: Submission = {
        id: `sub-${Date.now()}`,
        assignmentId,
        studentId: currentUserId,
        studentName: 'Current Student',
        studentClass: currentUserClass,
        answers: [],
        startedAt: new Date().toISOString(),
        status: 'in_progress',
      };
      setSubmissions(prev => [...prev, newSubmission]);
    }
  };

  const submitAssignment = (assignmentId: string, answers: StudentAnswer[]) => {
    setSubmissions(prev => prev.map(s => {
      if (s.assignmentId === assignmentId && s.studentId === currentUserId) {
        return {
          ...s,
          answers,
          submittedAt: new Date().toISOString(),
          status: 'submitted' as const,
        };
      }
      return s;
    }));
  };

  const createAssignment = (assignment: Omit<Assignment, 'id' | 'createdAt' | 'createdBy' | 'createdByName' | 'updatedAt' | 'updatedBy' | 'updatedByName'>) => {
    const now = new Date().toISOString();
    const newAssignment: Assignment = {
      ...assignment,
      id: `assign-${Date.now()}`,
      createdAt: now,
      createdBy: currentUserId,
      createdByName: currentUserName,
    };
    setAssignments(prev => [...prev, newAssignment]);
  };

  const updateAssignment = (assignmentId: string, updates: Partial<Assignment>) => {
    const now = new Date().toISOString();
    setAssignments(prev => prev.map(a => {
      if (a.id === assignmentId) {
        return {
          ...a,
          ...updates,
          updatedAt: now,
          updatedBy: currentUserId,
          updatedByName: currentUserName,
        };
      }
      return a;
    }));
  };

  const gradeSubmission = (submissionId: string, score: number, feedback: string) => {
    setSubmissions(prev => prev.map(s => {
      if (s.id === submissionId) {
        return { ...s, score, feedback, status: 'graded' as const };
      }
      return s;
    }));
  };

  return (
    <AssignmentContext.Provider value={{
      assignments,
      submissions,
      currentUserRole,
      currentUserId,
      currentUserName,
      currentUserClass,
      teacherSubject,
      teacherClasses,
      getAssignmentsForClass,
      getStudentSubmission,
      startAssignment,
      submitAssignment,
      createAssignment,
      updateAssignment,
      gradeSubmission,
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
