import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Assignment, Submission, StudentAnswer, AssignmentContextType } from '../types';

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
      { id: 'q1', type: 'multiple_choice', question: 'What is the value of x in: 2x + 5 = 15?', options: ['3', '5', '7', '10'], correctAnswer: '5', points: 20 },
      { id: 'q2', type: 'multiple_choice', question: 'Simplify: 3(x + 2) - x', options: ['2x + 6', '4x + 6', '2x + 2', '3x + 6'], correctAnswer: '2x + 6', points: 20 },
      { id: 'q3', type: 'true_false', question: 'The equation x² = 16 has only one solution.', options: ['True', 'False'], correctAnswer: 'False', points: 20 },
      { id: 'q4', type: 'short_answer', question: 'Write an expression for "five more than twice a number n"', points: 20 },
      { id: 'q5', type: 'multiple_choice', question: 'If y = 3x - 2 and x = 4, what is y?', options: ['8', '10', '12', '14'], correctAnswer: '10', points: 20 },
    ],
    status: 'published',
    createdAt: '2024-11-20',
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
      { id: 'q1', type: 'multiple_choice', question: 'Which word is a noun in this sentence: "The quick fox jumped over the lazy dog"?', options: ['quick', 'jumped', 'fox', 'over'], correctAnswer: 'fox', points: 25 },
      { id: 'q2', type: 'multiple_choice', question: 'What type of sentence is: "Please close the door."?', options: ['Declarative', 'Interrogative', 'Imperative', 'Exclamatory'], correctAnswer: 'Imperative', points: 25 },
      { id: 'q3', type: 'true_false', question: 'A pronoun replaces a noun in a sentence.', options: ['True', 'False'], correctAnswer: 'True', points: 25 },
      { id: 'q4', type: 'essay', question: 'Write a short paragraph (3-4 sentences) about your favorite hobby using at least two adjectives and one adverb.', points: 25 },
    ],
    status: 'published',
    createdAt: '2024-11-21',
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
      { id: 'q1', type: 'multiple_choice', question: 'Which organ pumps blood throughout the body?', options: ['Lungs', 'Brain', 'Heart', 'Liver'], correctAnswer: 'Heart', points: 10 },
      { id: 'q2', type: 'multiple_choice', question: 'The respiratory system is responsible for:', options: ['Digestion', 'Breathing', 'Movement', 'Thinking'], correctAnswer: 'Breathing', points: 10 },
      { id: 'q3', type: 'true_false', question: 'The skeletal system protects internal organs.', options: ['True', 'False'], correctAnswer: 'True', points: 10 },
      { id: 'q4', type: 'short_answer', question: 'Name two organs in the digestive system.', points: 10 },
      { id: 'q5', type: 'multiple_choice', question: 'How many bones are in an adult human body?', options: ['106', '206', '306', '406'], correctAnswer: '206', points: 10 },
    ],
    status: 'published',
    createdAt: '2024-11-22',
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
      { questionId: 'q1', answer: '5' },
      { questionId: 'q2', answer: '2x + 6' },
      { questionId: 'q3', answer: 'False' },
      { questionId: 'q4', answer: '2n + 5' },
      { questionId: 'q5', answer: '10' },
    ],
    startedAt: '2024-11-22T10:00:00Z',
    submittedAt: '2024-11-22T10:25:00Z',
    status: 'graded',
    score: 95,
    feedback: 'Excellent work! Great understanding of algebraic concepts.',
  },
];

const AssignmentContext = createContext<AssignmentContextType | undefined>(undefined);

export function AssignmentProvider({ children }: { children: ReactNode }) {
  const [assignments, setAssignments] = useState<Assignment[]>(mockAssignments);
  const [submissions, setSubmissions] = useState<Submission[]>(mockSubmissions);
  
  // For demo: Toggle between 'student' and 'teacher' to test both views
  const [currentUserRole] = useState<'student' | 'teacher'>('student');
  const [currentUserId] = useState('student-1');
  const [currentUserClass] = useState('JSS 2A');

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

  const createAssignment = (assignment: Omit<Assignment, 'id' | 'createdAt'>) => {
    const newAssignment: Assignment = {
      ...assignment,
      id: `assign-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setAssignments(prev => [...prev, newAssignment]);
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
      currentUserClass,
      getAssignmentsForClass,
      getStudentSubmission,
      startAssignment,
      submitAssignment,
      createAssignment,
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
