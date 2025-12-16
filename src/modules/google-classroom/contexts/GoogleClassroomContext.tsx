import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  GoogleClassroomContextType,
  ConnectionStatus,
  GoogleUser,
  GoogleCourse,
  GoogleCoursework,
  GoogleStudentSubmission,
  GoogleAnnouncement,
  GoogleCourseMaterial,
  GoogleStudent,
  GoogleTeacher,
  GoogleTopic,
  SyncLog,
  SyncConflict,
  SyncSettings,
} from '../types';
import {
  mockCourses,
  mockCoursework,
  mockSubmissions,
  mockAnnouncements,
  mockMaterials,
  mockStudents,
  mockTeachers,
  mockTopics,
  mockSyncLogs,
  defaultSyncSettings,
} from '../data/mockData';
import { useToast } from '@/hooks/use-toast';

const GoogleClassroomContext = createContext<GoogleClassroomContextType | undefined>(undefined);

const STORAGE_KEY = 'google_classroom_data';

export function GoogleClassroomProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  
  // Connection state
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Data state
  const [courses, setCourses] = useState<GoogleCourse[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<GoogleCourse | null>(null);
  const [coursework, setCoursework] = useState<GoogleCoursework[]>([]);
  const [submissions, setSubmissions] = useState<GoogleStudentSubmission[]>([]);
  const [announcements, setAnnouncements] = useState<GoogleAnnouncement[]>([]);
  const [materials, setMaterials] = useState<GoogleCourseMaterial[]>([]);
  const [students, setStudents] = useState<GoogleStudent[]>([]);
  const [teachers, setTeachers] = useState<GoogleTeacher[]>([]);
  const [topics, setTopics] = useState<GoogleTopic[]>([]);
  
  // Sync state
  const [syncSettings, setSyncSettings] = useState<SyncSettings>(defaultSyncSettings);
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);
  const [syncConflicts, setSyncConflicts] = useState<SyncConflict[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load saved data on mount
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (parsed.connectionStatus === 'connected') {
          setConnectionStatus('connected');
          setUser(parsed.user);
          setCourses(parsed.courses || mockCourses);
          setCoursework(parsed.coursework || mockCoursework);
          setSubmissions(parsed.submissions || mockSubmissions);
          setAnnouncements(parsed.announcements || mockAnnouncements);
          setMaterials(parsed.materials || mockMaterials);
          setStudents(parsed.students || mockStudents);
          setTeachers(parsed.teachers || mockTeachers);
          setTopics(parsed.topics || mockTopics);
          setSyncLogs(parsed.syncLogs || mockSyncLogs);
          setSyncSettings(parsed.syncSettings || defaultSyncSettings);
        }
      } catch (e) {
        console.error('Failed to load Google Classroom data:', e);
      }
    }
  }, []);

  // Save data when it changes
  useEffect(() => {
    if (connectionStatus === 'connected') {
      const dataToSave = {
        connectionStatus,
        user,
        courses,
        coursework,
        submissions,
        announcements,
        materials,
        students,
        teachers,
        topics,
        syncLogs,
        syncSettings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    }
  }, [connectionStatus, user, courses, coursework, submissions, announcements, materials, students, teachers, topics, syncLogs, syncSettings]);

  // Auth actions
  const connect = useCallback(async () => {
    setConnectionStatus('connecting');
    setError(null);
    
    // Simulate OAuth flow
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock successful connection
    const mockUser: GoogleUser = {
      id: 'user_123',
      email: 'teacher@school.edu.ng',
      name: 'Mr. Adebayo Johnson',
      photoUrl: 'https://lh3.googleusercontent.com/a/default-user=s64',
    };
    
    setUser(mockUser);
    setCourses(mockCourses);
    setCoursework(mockCoursework);
    setSubmissions(mockSubmissions);
    setAnnouncements(mockAnnouncements);
    setMaterials(mockMaterials);
    setStudents(mockStudents);
    setTeachers(mockTeachers);
    setTopics(mockTopics);
    setSyncLogs(mockSyncLogs);
    setConnectionStatus('connected');
    
    toast({
      title: 'Connected to Google Classroom',
      description: `Signed in as ${mockUser.name}`,
    });
  }, [toast]);

  const disconnect = useCallback(() => {
    setConnectionStatus('disconnected');
    setUser(null);
    setCourses([]);
    setSelectedCourse(null);
    setCoursework([]);
    setSubmissions([]);
    setAnnouncements([]);
    setMaterials([]);
    setStudents([]);
    setTeachers([]);
    setTopics([]);
    setSyncLogs([]);
    setSyncConflicts([]);
    setError(null);
    
    localStorage.removeItem(STORAGE_KEY);
    
    toast({
      title: 'Disconnected',
      description: 'Successfully disconnected from Google Classroom',
    });
  }, [toast]);

  // Course actions
  const selectCourse = useCallback((courseId: string | null) => {
    if (courseId === null) {
      setSelectedCourse(null);
    } else {
      const course = courses.find(c => c.id === courseId);
      setSelectedCourse(course || null);
    }
  }, [courses]);

  const refreshCourses = useCallback(async () => {
    // Simulate API refresh
    await new Promise(resolve => setTimeout(resolve, 800));
    toast({
      title: 'Courses Refreshed',
      description: 'Successfully synced with Google Classroom',
    });
  }, [toast]);

  const createCourse = useCallback(async (courseData: Partial<GoogleCourse>) => {
    const newCourse: GoogleCourse = {
      id: `course_${Date.now()}`,
      name: courseData.name || 'New Course',
      section: courseData.section,
      description: courseData.description,
      descriptionHeading: courseData.descriptionHeading,
      room: courseData.room,
      ownerId: user?.id || '',
      ownerName: user?.name || '',
      creationTime: new Date().toISOString(),
      updateTime: new Date().toISOString(),
      courseState: 'ACTIVE',
      alternateLink: `https://classroom.google.com/c/${Date.now()}`,
      enrollmentCode: Math.random().toString(36).substring(7).toUpperCase(),
      studentCount: 0,
      teacherCount: 1,
    };
    
    setCourses(prev => [...prev, newCourse]);
    toast({
      title: 'Course Created',
      description: `${newCourse.name} has been created successfully`,
    });
  }, [user, toast]);

  const archiveCourse = useCallback(async (courseId: string) => {
    setCourses(prev => prev.map(c => 
      c.id === courseId ? { ...c, courseState: 'ARCHIVED' as const, updateTime: new Date().toISOString() } : c
    ));
    toast({
      title: 'Course Archived',
      description: 'The course has been archived',
    });
  }, [toast]);

  // Coursework actions
  const createCoursework = useCallback(async (cwData: Partial<GoogleCoursework>) => {
    const newCoursework: GoogleCoursework = {
      id: `cw_${Date.now()}`,
      courseId: selectedCourse?.id || cwData.courseId || '',
      title: cwData.title || 'New Assignment',
      description: cwData.description,
      state: cwData.state || 'DRAFT',
      alternateLink: `https://classroom.google.com/c/${selectedCourse?.id}/a/${Date.now()}`,
      creationTime: new Date().toISOString(),
      updateTime: new Date().toISOString(),
      dueDate: cwData.dueDate,
      dueTime: cwData.dueTime,
      maxPoints: cwData.maxPoints || 100,
      workType: cwData.workType || 'ASSIGNMENT',
      materials: cwData.materials,
    };
    
    setCoursework(prev => [...prev, newCoursework]);
    toast({
      title: 'Assignment Created',
      description: `${newCoursework.title} has been created`,
    });
  }, [selectedCourse, toast]);

  const updateCoursework = useCallback(async (id: string, updates: Partial<GoogleCoursework>) => {
    setCoursework(prev => prev.map(cw => 
      cw.id === id ? { ...cw, ...updates, updateTime: new Date().toISOString() } : cw
    ));
    toast({
      title: 'Assignment Updated',
      description: 'Changes have been saved',
    });
  }, [toast]);

  const deleteCoursework = useCallback(async (id: string) => {
    setCoursework(prev => prev.map(cw => 
      cw.id === id ? { ...cw, state: 'DELETED' as const } : cw
    ));
    toast({
      title: 'Assignment Deleted',
      description: 'The assignment has been removed',
    });
  }, [toast]);

  // Announcement actions
  const createAnnouncement = useCallback(async (annData: Partial<GoogleAnnouncement>) => {
    const newAnnouncement: GoogleAnnouncement = {
      courseId: selectedCourse?.id || annData.courseId || '',
      id: `ann_${Date.now()}`,
      text: annData.text || '',
      state: annData.state || 'PUBLISHED',
      alternateLink: `https://classroom.google.com/c/${selectedCourse?.id}/p/${Date.now()}`,
      creationTime: new Date().toISOString(),
      updateTime: new Date().toISOString(),
      assigneeMode: annData.assigneeMode || 'ALL_STUDENTS',
      creatorUserId: user?.id || '',
      materials: annData.materials,
    };
    
    setAnnouncements(prev => [...prev, newAnnouncement]);
    toast({
      title: 'Announcement Posted',
      description: 'Your announcement has been published',
    });
  }, [selectedCourse, user, toast]);

  const updateAnnouncement = useCallback(async (id: string, updates: Partial<GoogleAnnouncement>) => {
    setAnnouncements(prev => prev.map(ann => 
      ann.id === id ? { ...ann, ...updates, updateTime: new Date().toISOString() } : ann
    ));
    toast({
      title: 'Announcement Updated',
      description: 'Changes have been saved',
    });
  }, [toast]);

  const deleteAnnouncement = useCallback(async (id: string) => {
    setAnnouncements(prev => prev.map(ann => 
      ann.id === id ? { ...ann, state: 'DELETED' as const } : ann
    ));
    toast({
      title: 'Announcement Deleted',
      description: 'The announcement has been removed',
    });
  }, [toast]);

  // Material actions
  const createMaterial = useCallback(async (matData: Partial<GoogleCourseMaterial>) => {
    const newMaterial: GoogleCourseMaterial = {
      courseId: selectedCourse?.id || matData.courseId || '',
      id: `mat_${Date.now()}`,
      title: matData.title || 'New Material',
      description: matData.description,
      materials: matData.materials || [],
      state: matData.state || 'PUBLISHED',
      alternateLink: `https://classroom.google.com/c/${selectedCourse?.id}/m/${Date.now()}`,
      creationTime: new Date().toISOString(),
      updateTime: new Date().toISOString(),
      topicId: matData.topicId,
    };
    
    setMaterials(prev => [...prev, newMaterial]);
    toast({
      title: 'Material Added',
      description: `${newMaterial.title} has been added`,
    });
  }, [selectedCourse, toast]);

  const updateMaterial = useCallback(async (id: string, updates: Partial<GoogleCourseMaterial>) => {
    setMaterials(prev => prev.map(mat => 
      mat.id === id ? { ...mat, ...updates, updateTime: new Date().toISOString() } : mat
    ));
    toast({
      title: 'Material Updated',
      description: 'Changes have been saved',
    });
  }, [toast]);

  const deleteMaterial = useCallback(async (id: string) => {
    setMaterials(prev => prev.map(mat => 
      mat.id === id ? { ...mat, state: 'DELETED' as const } : mat
    ));
    toast({
      title: 'Material Deleted',
      description: 'The material has been removed',
    });
  }, [toast]);

  // Submission/Grade actions
  const gradeSubmission = useCallback(async (submissionId: string, grade: number, feedback?: string) => {
    setSubmissions(prev => prev.map(sub => 
      sub.id === submissionId ? { 
        ...sub, 
        assignedGrade: grade,
        state: 'RETURNED' as const,
        updateTime: new Date().toISOString(),
      } : sub
    ));
    toast({
      title: 'Grade Assigned',
      description: `Grade of ${grade} has been assigned`,
    });
  }, [toast]);

  const returnSubmission = useCallback(async (submissionId: string) => {
    setSubmissions(prev => prev.map(sub => 
      sub.id === submissionId ? { 
        ...sub, 
        state: 'RETURNED' as const,
        updateTime: new Date().toISOString(),
      } : sub
    ));
    toast({
      title: 'Submission Returned',
      description: 'The submission has been returned to the student',
    });
  }, [toast]);

  // Sync actions
  const syncToLocal = useCallback(async () => {
    setIsSyncing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const newLog: SyncLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toISOString(),
      direction: 'import',
      itemType: 'assignment',
      sourceId: 'google_classroom',
      targetId: 'local_system',
      status: 'success',
      message: 'Successfully imported all assignments from Google Classroom',
    };
    
    setSyncLogs(prev => [newLog, ...prev]);
    setSyncSettings(prev => ({ ...prev, lastSyncTime: new Date().toISOString() }));
    setIsSyncing(false);
    
    toast({
      title: 'Sync Complete',
      description: 'Google Classroom data imported to local system',
    });
  }, [toast]);

  const syncToGoogle = useCallback(async () => {
    setIsSyncing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const newLog: SyncLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toISOString(),
      direction: 'export',
      itemType: 'assignment',
      sourceId: 'local_system',
      targetId: 'google_classroom',
      status: 'success',
      message: 'Successfully exported all assignments to Google Classroom',
    };
    
    setSyncLogs(prev => [newLog, ...prev]);
    setSyncSettings(prev => ({ ...prev, lastSyncTime: new Date().toISOString() }));
    setIsSyncing(false);
    
    toast({
      title: 'Sync Complete',
      description: 'Local assignments exported to Google Classroom',
    });
  }, [toast]);

  const syncAll = useCallback(async () => {
    setIsSyncing(true);
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const newLog: SyncLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toISOString(),
      direction: 'import',
      itemType: 'assignment',
      sourceId: 'bidirectional',
      targetId: 'bidirectional',
      status: 'success',
      message: 'Two-way sync completed successfully',
    };
    
    setSyncLogs(prev => [newLog, ...prev]);
    setSyncSettings(prev => ({ ...prev, lastSyncTime: new Date().toISOString() }));
    setIsSyncing(false);
    
    toast({
      title: 'Two-Way Sync Complete',
      description: 'All data synchronized between systems',
    });
  }, [toast]);

  const resolveConflict = useCallback(async (conflictId: string, resolution: 'use_local' | 'use_google' | 'merge') => {
    setSyncConflicts(prev => prev.map(c => 
      c.id === conflictId ? { ...c, resolvedAt: new Date().toISOString(), resolution } : c
    ));
    toast({
      title: 'Conflict Resolved',
      description: `Applied ${resolution.replace('_', ' ')} resolution`,
    });
  }, [toast]);

  const updateSyncSettings = useCallback((settings: Partial<SyncSettings>) => {
    setSyncSettings(prev => ({ ...prev, ...settings }));
    toast({
      title: 'Settings Updated',
      description: 'Sync settings have been saved',
    });
  }, [toast]);

  const value: GoogleClassroomContextType = {
    connectionStatus,
    user,
    error,
    courses,
    selectedCourse,
    coursework,
    submissions,
    announcements,
    materials,
    students,
    teachers,
    topics,
    syncSettings,
    syncLogs,
    syncConflicts,
    isSyncing,
    connect,
    disconnect,
    selectCourse,
    refreshCourses,
    createCourse,
    archiveCourse,
    createCoursework,
    updateCoursework,
    deleteCoursework,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    createMaterial,
    updateMaterial,
    deleteMaterial,
    gradeSubmission,
    returnSubmission,
    syncToLocal,
    syncToGoogle,
    syncAll,
    resolveConflict,
    updateSyncSettings,
  };

  return (
    <GoogleClassroomContext.Provider value={value}>
      {children}
    </GoogleClassroomContext.Provider>
  );
}

export function useGoogleClassroom() {
  const context = useContext(GoogleClassroomContext);
  if (context === undefined) {
    throw new Error('useGoogleClassroom must be used within a GoogleClassroomProvider');
  }
  return context;
}
