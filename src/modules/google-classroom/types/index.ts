// Google Classroom Types with Two-Way Sync Support

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface GoogleUser {
  id: string;
  email: string;
  name: string;
  photoUrl?: string;
}

export interface GoogleCourse {
  id: string;
  name: string;
  section?: string;
  descriptionHeading?: string;
  description?: string;
  room?: string;
  ownerId: string;
  ownerName: string;
  creationTime: string;
  updateTime: string;
  courseState: 'ACTIVE' | 'ARCHIVED' | 'PROVISIONED' | 'DECLINED' | 'SUSPENDED';
  alternateLink: string;
  enrollmentCode?: string;
  studentCount: number;
  teacherCount: number;
}

export interface GoogleStudent {
  userId: string;
  courseId: string;
  profile: {
    id: string;
    name: string;
    emailAddress: string;
    photoUrl?: string;
  };
}

export interface GoogleTeacher {
  userId: string;
  courseId: string;
  profile: {
    id: string;
    name: string;
    emailAddress: string;
    photoUrl?: string;
  };
}

export interface GoogleCoursework {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  materials?: GoogleMaterial[];
  state: 'PUBLISHED' | 'DRAFT' | 'DELETED';
  alternateLink: string;
  creationTime: string;
  updateTime: string;
  dueDate?: {
    year: number;
    month: number;
    day: number;
  };
  dueTime?: {
    hours: number;
    minutes: number;
  };
  maxPoints?: number;
  workType: 'ASSIGNMENT' | 'SHORT_ANSWER_QUESTION' | 'MULTIPLE_CHOICE_QUESTION';
  submissionModificationMode?: 'MODIFIABLE_UNTIL_TURNED_IN' | 'MODIFIABLE';
  assigneeMode?: 'ALL_STUDENTS' | 'INDIVIDUAL_STUDENTS';
  // Sync tracking
  localAssignmentId?: string; // Linked local assignment ID
  syncStatus?: 'synced' | 'pending' | 'conflict';
  lastSyncedAt?: string;
}

export interface GoogleStudentSubmission {
  id: string;
  courseId: string;
  courseWorkId: string;
  userId: string;
  creationTime: string;
  updateTime: string;
  state: 'NEW' | 'CREATED' | 'TURNED_IN' | 'RETURNED' | 'RECLAIMED_BY_STUDENT';
  late: boolean;
  draftGrade?: number;
  assignedGrade?: number;
  alternateLink: string;
  associatedWithDeveloper?: boolean;
  submissionHistory?: any[];
  assignmentSubmission?: {
    attachments?: GoogleAttachment[];
  };
}

export interface GoogleMaterial {
  driveFile?: {
    driveFile: {
      id: string;
      title: string;
      alternateLink: string;
      thumbnailUrl?: string;
    };
    shareMode: 'VIEW' | 'EDIT' | 'STUDENT_COPY';
  };
  youtubeVideo?: {
    id: string;
    title: string;
    alternateLink: string;
    thumbnailUrl?: string;
  };
  link?: {
    url: string;
    title?: string;
    thumbnailUrl?: string;
  };
  form?: {
    formUrl: string;
    responseUrl?: string;
    title: string;
    thumbnailUrl?: string;
  };
}

export interface GoogleCourseMaterial {
  courseId: string;
  id: string;
  title: string;
  description?: string;
  materials: GoogleMaterial[];
  state: 'PUBLISHED' | 'DRAFT' | 'DELETED';
  alternateLink: string;
  creationTime: string;
  updateTime: string;
  topicId?: string;
}

export interface GoogleAnnouncement {
  courseId: string;
  id: string;
  text: string;
  state: 'PUBLISHED' | 'DRAFT' | 'DELETED';
  alternateLink: string;
  creationTime: string;
  updateTime: string;
  scheduledTime?: string;
  assigneeMode?: 'ALL_STUDENTS' | 'INDIVIDUAL_STUDENTS';
  materials?: GoogleMaterial[];
  creatorUserId: string;
}

export interface GoogleAttachment {
  driveFile?: {
    id: string;
    title: string;
    alternateLink: string;
    thumbnailUrl?: string;
  };
  youtubeVideo?: {
    id: string;
    title: string;
    alternateLink: string;
    thumbnailUrl?: string;
  };
  link?: {
    url: string;
    title?: string;
    thumbnailUrl?: string;
  };
  form?: {
    formUrl: string;
    title: string;
  };
}

export interface GoogleTopic {
  courseId: string;
  topicId: string;
  name: string;
  updateTime: string;
}

// Sync related types
export interface SyncLog {
  id: string;
  timestamp: string;
  direction: 'import' | 'export';
  itemType: 'assignment' | 'submission' | 'grade';
  sourceId: string;
  targetId: string;
  status: 'success' | 'failed' | 'conflict';
  message?: string;
}

export interface SyncConflict {
  id: string;
  itemType: 'assignment' | 'submission' | 'grade';
  localData: any;
  googleData: any;
  detectedAt: string;
  resolvedAt?: string;
  resolution?: 'use_local' | 'use_google' | 'merge';
}

export interface SyncSettings {
  autoSync: boolean;
  syncInterval: number; // in minutes
  syncAssignments: boolean;
  syncGrades: boolean;
  syncSubmissions: boolean;
  conflictResolution: 'ask' | 'prefer_local' | 'prefer_google';
  lastSyncTime?: string;
}

export interface GoogleClassroomContextType {
  // Connection state
  connectionStatus: ConnectionStatus;
  user: GoogleUser | null;
  error: string | null;
  
  // Data
  courses: GoogleCourse[];
  selectedCourse: GoogleCourse | null;
  coursework: GoogleCoursework[];
  submissions: GoogleStudentSubmission[];
  announcements: GoogleAnnouncement[];
  materials: GoogleCourseMaterial[];
  students: GoogleStudent[];
  teachers: GoogleTeacher[];
  topics: GoogleTopic[];
  
  // Sync state
  syncSettings: SyncSettings;
  syncLogs: SyncLog[];
  syncConflicts: SyncConflict[];
  isSyncing: boolean;
  
  // Auth actions
  connect: () => Promise<void>;
  disconnect: () => void;
  
  // Course actions
  selectCourse: (courseId: string | null) => void;
  refreshCourses: () => Promise<void>;
  createCourse: (course: Partial<GoogleCourse>) => Promise<void>;
  archiveCourse: (courseId: string) => Promise<void>;
  
  // Coursework actions
  createCoursework: (coursework: Partial<GoogleCoursework>) => Promise<void>;
  updateCoursework: (id: string, updates: Partial<GoogleCoursework>) => Promise<void>;
  deleteCoursework: (id: string) => Promise<void>;
  
  // Announcement actions
  createAnnouncement: (announcement: Partial<GoogleAnnouncement>) => Promise<void>;
  updateAnnouncement: (id: string, updates: Partial<GoogleAnnouncement>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  
  // Material actions
  createMaterial: (material: Partial<GoogleCourseMaterial>) => Promise<void>;
  updateMaterial: (id: string, updates: Partial<GoogleCourseMaterial>) => Promise<void>;
  deleteMaterial: (id: string) => Promise<void>;
  
  // Submission/Grade actions
  gradeSubmission: (submissionId: string, grade: number, feedback?: string) => Promise<void>;
  returnSubmission: (submissionId: string) => Promise<void>;
  
  // Sync actions
  syncToLocal: () => Promise<void>;
  syncToGoogle: () => Promise<void>;
  syncAll: () => Promise<void>;
  resolveConflict: (conflictId: string, resolution: 'use_local' | 'use_google' | 'merge') => Promise<void>;
  updateSyncSettings: (settings: Partial<SyncSettings>) => void;
}
