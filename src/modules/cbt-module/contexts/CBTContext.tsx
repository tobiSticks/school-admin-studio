import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CBTExam, CBTSubmission, StudentAnswer, CBTContextType, CBTQuestion } from '../types';

interface CBTProviderProps {
  children: ReactNode;
  userRole?: 'student' | 'teacher' | 'admin';
  userId?: string;
  userName?: string;
  userClass?: string;
  userAdmissionNumber?: string;
}

const mockExams: CBTExam[] = [
  {
    id: 'exam-1',
    title: 'First Term Mathematics Examination',
    description: 'Comprehensive examination covering algebra, geometry, and basic statistics.',
    instructions: '1. Read each question carefully before answering.\n2. All objective questions carry equal marks.\n3. Theory questions should be answered in detail.\n4. No calculator is allowed.\n5. Any form of cheating will result in disqualification.',
    subject: 'Mathematics',
    class: 'JSS 2A',
    examType: 'exam',
    teacherId: 'teacher-1',
    teacherName: 'Mr. Adebayo Johnson',
    scheduledDate: '2024-12-20',
    scheduledTime: '09:00',
    duration: 60,
    totalPoints: 100,
    passingScore: 40,
    shuffleQuestions: true,
    shuffleOptions: true,
    showResultsImmediately: false,
    allowReview: true,
    maxAttempts: 1,
    questions: [
      { id: 'q1', type: 'objective', question: 'What is the value of x in the equation 2x + 5 = 15?', optionA: '3', optionB: '5', optionC: '7', optionD: '10', optionE: '15', correctAnswer: 'B', points: 5 },
      { id: 'q2', type: 'objective', question: 'Simplify: 3(x + 2) - x', optionA: '2x + 6', optionB: '4x + 6', optionC: '2x + 2', optionD: '3x + 6', optionE: '4x + 2', correctAnswer: 'A', points: 5 },
      { id: 'q3', type: 'objective', question: 'The area of a rectangle with length 8cm and width 5cm is:', optionA: '13 cm²', optionB: '26 cm²', optionC: '40 cm²', optionD: '45 cm²', optionE: '80 cm²', correctAnswer: 'C', points: 5 },
      { id: 'q4', type: 'objective', question: 'What is 25% of 200?', optionA: '25', optionB: '50', optionC: '75', optionD: '100', optionE: '125', correctAnswer: 'B', points: 5 },
      { id: 'q5', type: 'objective', question: 'If y = 3x - 2 and x = 4, what is the value of y?', optionA: '8', optionB: '10', optionC: '12', optionD: '14', optionE: '16', correctAnswer: 'B', points: 5 },
      { id: 'q6', type: 'objective', question: 'Express 0.75 as a fraction in its lowest term:', optionA: '1/2', optionB: '3/4', optionC: '2/3', optionD: '5/8', optionE: '7/8', correctAnswer: 'B', points: 5 },
      { id: 'q7', type: 'objective', question: 'The sum of angles in a triangle is:', optionA: '90°', optionB: '120°', optionC: '180°', optionD: '270°', optionE: '360°', correctAnswer: 'C', points: 5 },
      { id: 'q8', type: 'objective', question: 'What is the mean of 4, 6, 8, 10, 12?', optionA: '6', optionB: '7', optionC: '8', optionD: '9', optionE: '10', correctAnswer: 'C', points: 5 },
      { id: 'q9', type: 'theory', question: 'Solve the simultaneous equations:\n2x + y = 7\nx - y = 2\n\nShow all your working steps clearly.', points: 15 },
      { id: 'q10', type: 'theory', question: 'A rectangular garden has a perimeter of 56 meters. If the length is 4 meters more than the width, find:\na) The dimensions of the garden\nb) The area of the garden\n\nShow all your calculations.', points: 15 },
      { id: 'q11', type: 'theory', question: 'The following data shows the scores of 10 students in a test:\n45, 67, 52, 89, 73, 61, 78, 55, 82, 70\n\na) Calculate the mean score\nb) Find the median\nc) Determine the range', points: 20 },
    ],
    status: 'active',
    createdAt: '2024-11-15',
    createdBy: 'teacher-1',
    createdByName: 'Mr. Adebayo Johnson',
  },
  {
    id: 'exam-2',
    title: 'English Language Weekly Test',
    description: 'Test on comprehension, grammar, and vocabulary.',
    instructions: '1. Answer all questions.\n2. Read the comprehension passage carefully.\n3. Write clearly and legibly for theory questions.',
    subject: 'English Language',
    class: 'JSS 2A',
    examType: 'test',
    teacherId: 'teacher-2',
    teacherName: 'Mrs. Chidinma Okafor',
    scheduledDate: '2024-12-18',
    scheduledTime: '10:00',
    duration: 45,
    totalPoints: 50,
    passingScore: 20,
    shuffleQuestions: false,
    shuffleOptions: true,
    showResultsImmediately: true,
    allowReview: true,
    maxAttempts: 1,
    questions: [
      { id: 'q1', type: 'objective', question: 'Choose the correct word to complete the sentence: "The boy _____ to school every day."', optionA: 'go', optionB: 'goes', optionC: 'going', optionD: 'went', optionE: 'gone', correctAnswer: 'B', points: 5 },
      { id: 'q2', type: 'objective', question: 'Which of these is a noun?', optionA: 'Run', optionB: 'Beautiful', optionC: 'Happiness', optionD: 'Quickly', optionE: 'Very', correctAnswer: 'C', points: 5 },
      { id: 'q3', type: 'objective', question: 'Select the correct past tense of "swim":', optionA: 'Swimmed', optionB: 'Swam', optionC: 'Swum', optionD: 'Swimming', optionE: 'Swims', correctAnswer: 'B', points: 5 },
      { id: 'q4', type: 'objective', question: 'An adjective describes a:', optionA: 'Verb', optionB: 'Noun', optionC: 'Adverb', optionD: 'Preposition', optionE: 'Conjunction', correctAnswer: 'B', points: 5 },
      { id: 'q5', type: 'theory', question: 'Write a paragraph of about 100 words describing your school. Use at least 3 adjectives and 2 adverbs.', points: 15 },
      { id: 'q6', type: 'theory', question: 'Identify and correct the grammatical errors in the following sentences:\na) "The childrens plays in the park."\nb) "She don\'t like apples."\nc) "Him and me went to the market."', points: 15 },
    ],
    status: 'scheduled',
    createdAt: '2024-11-20',
    createdBy: 'teacher-2',
    createdByName: 'Mrs. Chidinma Okafor',
  },
  {
    id: 'exam-3',
    title: 'Basic Science Quiz',
    description: 'Quick quiz on human body systems.',
    instructions: '1. This is a timed quiz.\n2. Answer all questions.\n3. Each question has only one correct answer.',
    subject: 'Basic Science',
    class: 'JSS 2B',
    examType: 'quiz',
    teacherId: 'teacher-3',
    teacherName: 'Dr. Emeka Okonkwo',
    scheduledDate: '2024-12-19',
    scheduledTime: '11:00',
    duration: 20,
    totalPoints: 30,
    passingScore: 12,
    shuffleQuestions: true,
    shuffleOptions: true,
    showResultsImmediately: true,
    allowReview: false,
    maxAttempts: 2,
    questions: [
      { id: 'q1', type: 'objective', question: 'Which organ pumps blood throughout the body?', optionA: 'Lungs', optionB: 'Brain', optionC: 'Heart', optionD: 'Liver', optionE: 'Kidney', correctAnswer: 'C', points: 5 },
      { id: 'q2', type: 'objective', question: 'The respiratory system is responsible for:', optionA: 'Digestion', optionB: 'Breathing', optionC: 'Movement', optionD: 'Thinking', optionE: 'Circulation', correctAnswer: 'B', points: 5 },
      { id: 'q3', type: 'objective', question: 'How many bones are in an adult human body?', optionA: '106', optionB: '206', optionC: '306', optionD: '406', optionE: '506', correctAnswer: 'B', points: 5 },
      { id: 'q4', type: 'objective', question: 'The largest organ in the human body is the:', optionA: 'Heart', optionB: 'Liver', optionC: 'Skin', optionD: 'Brain', optionE: 'Lungs', correctAnswer: 'C', points: 5 },
      { id: 'q5', type: 'objective', question: 'Which blood cells fight infection?', optionA: 'Red blood cells', optionB: 'White blood cells', optionC: 'Platelets', optionD: 'Plasma', optionE: 'Hemoglobin', correctAnswer: 'B', points: 5 },
      { id: 'q6', type: 'objective', question: 'The process by which plants make food is called:', optionA: 'Respiration', optionB: 'Digestion', optionC: 'Photosynthesis', optionD: 'Excretion', optionE: 'Transpiration', correctAnswer: 'C', points: 5 },
    ],
    status: 'active',
    createdAt: '2024-11-22',
    createdBy: 'teacher-3',
    createdByName: 'Dr. Emeka Okonkwo',
  },
];

const mockSubmissions: CBTSubmission[] = [
  {
    id: 'sub-1',
    examId: 'exam-1',
    studentId: 'student-2',
    studentName: 'Adaeze Obi',
    studentClass: 'JSS 2A',
    admissionNumber: 'STU/2023/002',
    answers: [
      { questionId: 'q1', answer: 'B' },
      { questionId: 'q2', answer: 'A' },
      { questionId: 'q3', answer: 'C' },
      { questionId: 'q4', answer: 'B' },
      { questionId: 'q5', answer: 'B' },
      { questionId: 'q6', answer: 'B' },
      { questionId: 'q7', answer: 'C' },
      { questionId: 'q8', answer: 'C' },
      { questionId: 'q9', answer: 'From equation 2: x = y + 2\nSubstituting in equation 1: 2(y + 2) + y = 7\n2y + 4 + y = 7\n3y = 3\ny = 1\nx = 1 + 2 = 3\nTherefore x = 3, y = 1' },
      { questionId: 'q10', answer: 'Let width = w, length = w + 4\nPerimeter: 2(w + w + 4) = 56\n4w + 8 = 56\nw = 12m, l = 16m\nArea = 12 × 16 = 192 m²' },
      { questionId: 'q11', answer: 'Mean: Sum = 672, Mean = 67.2\nMedian: Arranged: 45,52,55,61,67,70,73,78,82,89. Median = (67+70)/2 = 68.5\nRange: 89 - 45 = 44' },
    ],
    startedAt: '2024-12-20T09:00:00Z',
    submittedAt: '2024-12-20T09:55:00Z',
    status: 'graded',
    objectiveScore: 40,
    theoryScore: 45,
    totalScore: 85,
    percentage: 85,
    grade: 'A',
    feedback: 'Excellent work! Great understanding of mathematical concepts.',
    attemptNumber: 1,
  },
];

const CBTContext = createContext<CBTContextType | undefined>(undefined);

export function CBTProvider({
  children,
  userRole = 'teacher',
  userId,
  userName,
  userClass = 'JSS 2A',
  userAdmissionNumber = 'STU/2023/001'
}: CBTProviderProps) {
  const [exams, setExams] = useState<CBTExam[]>(mockExams);
  const [submissions, setSubmissions] = useState<CBTSubmission[]>(mockSubmissions);

  const currentUserRole = userRole;
  const currentUserId = userId || (userRole === 'student' ? 'student-1' : 'teacher-1');
  const currentUserName = userName || (userRole === 'student' ? 'Chukwuemeka Nnamdi' : 'Mr. Adebayo Johnson');
  const currentUserClass = userClass;
  const currentUserAdmissionNumber = userAdmissionNumber;
  
  const [teacherSubject] = useState('Mathematics');
  const [teacherClasses] = useState(['JSS 2A', 'JSS 2B', 'JSS 3A']);

  const getExamsForClass = (className: string) => {
    return exams.filter(e => e.class === className && (e.status === 'active' || e.status === 'scheduled'));
  };

  const getActiveExams = () => {
    return exams.filter(e => e.status === 'active');
  };

  const getExamById = (examId: string) => {
    return exams.find(e => e.id === examId);
  };

  const createExam = (exam: Omit<CBTExam, 'id' | 'createdAt' | 'createdBy' | 'createdByName' | 'updatedAt' | 'updatedBy' | 'updatedByName'>) => {
    const now = new Date().toISOString();
    const newExam: CBTExam = {
      ...exam,
      id: `exam-${Date.now()}`,
      createdAt: now,
      createdBy: currentUserId,
      createdByName: currentUserName,
    };
    setExams(prev => [...prev, newExam]);
  };

  const updateExam = (examId: string, updates: Partial<CBTExam>) => {
    const now = new Date().toISOString();
    setExams(prev => prev.map(e => {
      if (e.id === examId) {
        return {
          ...e,
          ...updates,
          updatedAt: now,
          updatedBy: currentUserId,
          updatedByName: currentUserName,
        };
      }
      return e;
    }));
  };

  const deleteExam = (examId: string) => {
    setExams(prev => prev.filter(e => e.id !== examId));
  };

  const publishExam = (examId: string) => {
    updateExam(examId, { status: 'scheduled' });
  };

  const getStudentSubmission = (examId: string, studentId: string) => {
    return submissions.find(s => s.examId === examId && s.studentId === studentId);
  };

  const getSubmissionsForExam = (examId: string) => {
    return submissions.filter(s => s.examId === examId);
  };

  const startExam = (examId: string) => {
    const existingSubmission = submissions.find(
      s => s.examId === examId && s.studentId === currentUserId
    );
    
    if (!existingSubmission) {
      const newSubmission: CBTSubmission = {
        id: `sub-${Date.now()}`,
        examId,
        studentId: currentUserId,
        studentName: currentUserName,
        studentClass: currentUserClass,
        admissionNumber: currentUserAdmissionNumber,
        answers: [],
        startedAt: new Date().toISOString(),
        status: 'in_progress',
        attemptNumber: 1,
      };
      setSubmissions(prev => [...prev, newSubmission]);
    }
  };

  const submitExam = (examId: string, answers: StudentAnswer[], isAutoSubmit = false) => {
    const exam = exams.find(e => e.id === examId);
    if (!exam) return;

    setSubmissions(prev => prev.map(s => {
      if (s.examId === examId && s.studentId === currentUserId && s.status === 'in_progress') {
        // Calculate objective score
        let objectiveScore = 0;
        exam.questions.forEach(q => {
          if (q.type === 'objective') {
            const studentAnswer = answers.find(a => a.questionId === q.id);
            if (studentAnswer && studentAnswer.answer === q.correctAnswer) {
              objectiveScore += q.points;
            }
          }
        });

        const totalObjectivePoints = exam.questions
          .filter(q => q.type === 'objective')
          .reduce((sum, q) => sum + q.points, 0);

        return {
          ...s,
          answers,
          submittedAt: new Date().toISOString(),
          status: isAutoSubmit ? 'auto_submitted' : 'submitted',
          objectiveScore,
        };
      }
      return s;
    }));
  };

  const gradeTheoryQuestion = (submissionId: string, questionId: string, score: number) => {
    setSubmissions(prev => prev.map(s => {
      if (s.id === submissionId) {
        const theoryScore = (s.theoryScore || 0) + score;
        return { ...s, theoryScore };
      }
      return s;
    }));
  };

  const finalizeGrading = (submissionId: string, feedback: string) => {
    setSubmissions(prev => prev.map(s => {
      if (s.id === submissionId) {
        const exam = exams.find(e => e.id === s.examId);
        const totalScore = (s.objectiveScore || 0) + (s.theoryScore || 0);
        const percentage = exam ? Math.round((totalScore / exam.totalPoints) * 100) : 0;
        
        let grade = 'F';
        if (percentage >= 70) grade = 'A';
        else if (percentage >= 60) grade = 'B';
        else if (percentage >= 50) grade = 'C';
        else if (percentage >= 40) grade = 'D';
        else if (percentage >= 30) grade = 'E';

        return {
          ...s,
          totalScore,
          percentage,
          grade,
          feedback,
          status: 'graded' as const,
        };
      }
      return s;
    }));
  };

  return (
    <CBTContext.Provider value={{
      exams,
      submissions,
      currentUserRole,
      currentUserId,
      currentUserName,
      currentUserClass,
      currentUserAdmissionNumber,
      teacherSubject,
      teacherClasses,
      getExamsForClass,
      getActiveExams,
      getExamById,
      createExam,
      updateExam,
      deleteExam,
      publishExam,
      getStudentSubmission,
      getSubmissionsForExam,
      startExam,
      submitExam,
      gradeTheoryQuestion,
      finalizeGrading,
    }}>
      {children}
    </CBTContext.Provider>
  );
}

export function useCBT() {
  const context = useContext(CBTContext);
  if (!context) {
    throw new Error('useCBT must be used within CBTProvider');
  }
  return context;
}
