// Dashboard Customization
export interface DashboardCustomization {
  layout: 'grid' | 'list' | 'compact';
  widgetsVisible: {
    statistics: boolean;
    recentActivity: boolean;
    quickActions: boolean;
    calendar: boolean;
    announcements: boolean;
    attendance: boolean;
    finance: boolean;
    notifications: boolean;
  };
  theme: 'system' | 'light' | 'dark';
  accentColor: string;
  compactMode: boolean;
  showWelcomeMessage: boolean;
  autoRefreshInterval: number; // in seconds, 0 = disabled
}

// Academic Module Customization
export interface AcademicCustomization {
  timetable: {
    defaultView: 'day' | 'week' | 'month';
    showWeekends: boolean;
    startHour: number;
    endHour: number;
    slotDuration: number; // in minutes
    colorScheme: 'subject' | 'teacher' | 'class';
  };
  grading: {
    showPercentage: boolean;
    showGrade: boolean;
    showRanking: boolean;
    roundingMethod: 'up' | 'down' | 'nearest';
    decimalPlaces: number;
  };
  assignments: {
    defaultDueDays: number;
    allowLateSubmission: boolean;
    latePenaltyPercentage: number;
    autoGradingEnabled: boolean;
  };
  exams: {
    showCountdown: boolean;
    allowRetakes: boolean;
    resultVisibility: 'immediate' | 'scheduled' | 'manual';
    printLayout: 'standard' | 'compact' | 'detailed';
  };
  elearning: {
    videoAutoplay: boolean;
    showProgressBar: boolean;
    enableDownloads: boolean;
    certificateTemplate: 'modern' | 'classic' | 'minimal';
  };
  library: {
    defaultBorrowDays: number;
    maxBooksPerStudent: number;
    showAvailability: boolean;
    enableReservations: boolean;
  };
}

// Administrative Customization
export interface AdministrativeCustomization {
  enrollment: {
    requiredFields: string[];
    autoGenerateId: boolean;
    idPrefix: string;
    photoRequired: boolean;
    documentUploadEnabled: boolean;
  };
  attendance: {
    markingMethod: 'manual' | 'biometric' | 'qrcode' | 'rfid';
    lateThreshold: number; // in minutes
    absentNotification: boolean;
    parentNotification: boolean;
    weeklyReports: boolean;
  };
  staff: {
    showDepartment: boolean;
    showDesignation: boolean;
    showSalary: boolean;
    enableSelfService: boolean;
    leaveApprovalFlow: 'single' | 'multi-level';
  };
  students: {
    defaultListView: 'table' | 'cards' | 'compact';
    showPhoto: boolean;
    showContact: boolean;
    showParentInfo: boolean;
    exportFormats: ('pdf' | 'excel' | 'csv')[];
  };
}

// Finance Customization
export interface FinanceCustomization {
  fees: {
    invoiceTemplate: 'standard' | 'detailed' | 'minimal';
    receiptTemplate: 'standard' | 'thermal' | 'a4';
    dueDateReminders: number[]; // days before due
    showBreakdown: boolean;
    enableOnlinePayment: boolean;
  };
  wallet: {
    minBalance: number;
    maxBalance: number;
    lowBalanceAlert: number;
    autoTopupEnabled: boolean;
    showTransactionHistory: boolean;
  };
  reports: {
    defaultPeriod: 'daily' | 'weekly' | 'monthly' | 'yearly';
    showCharts: boolean;
    includeProjections: boolean;
    exportFormat: 'pdf' | 'excel';
  };
  inventory: {
    lowStockThreshold: number;
    trackDepreciation: boolean;
    auditFrequency: 'monthly' | 'quarterly' | 'yearly';
  };
}

// Communication Customization
export interface CommunicationCustomization {
  announcements: {
    defaultExpiry: number; // in days
    showAuthor: boolean;
    allowComments: boolean;
    categoryColors: Record<string, string>;
    pinImportant: boolean;
  };
  sms: {
    senderName: string;
    templateEnabled: boolean;
    characterLimit: number;
    scheduleEnabled: boolean;
    deliveryReports: boolean;
  };
  notifications: {
    emailEnabled: boolean;
    pushEnabled: boolean;
    inAppEnabled: boolean;
    digestFrequency: 'instant' | 'hourly' | 'daily';
    quietHoursStart: string;
    quietHoursEnd: string;
  };
  chat: {
    groupChatEnabled: boolean;
    fileSharing: boolean;
    maxFileSize: number; // in MB
    messageRetention: number; // in days
    typingIndicator: boolean;
  };
  portals: {
    parentAccess: {
      viewGrades: boolean;
      viewAttendance: boolean;
      viewFees: boolean;
      messagingEnabled: boolean;
    };
    studentAccess: {
      viewGrades: boolean;
      viewTimetable: boolean;
      viewAssignments: boolean;
      viewLibrary: boolean;
    };
    teacherAccess: {
      enterGrades: boolean;
      markAttendance: boolean;
      createAssignments: boolean;
      viewReports: boolean;
    };
  };
}

// Security Customization
export interface SecurityCustomization {
  authentication: {
    passwordPolicy: 'basic' | 'moderate' | 'strict';
    minPasswordLength: number;
    requireNumbers: boolean;
    requireSymbols: boolean;
    requireUppercase: boolean;
    sessionTimeout: number; // in minutes
    maxLoginAttempts: number;
    lockoutDuration: number; // in minutes
  };
  twoFactor: {
    enabled: boolean;
    method: 'sms' | 'email' | 'authenticator';
    requiredRoles: string[];
  };
  audit: {
    logLevel: 'minimal' | 'standard' | 'detailed';
    retentionDays: number;
    sensitiveDataMasking: boolean;
    exportEnabled: boolean;
  };
  cctv: {
    enabled: boolean;
    retentionDays: number;
    motionDetection: boolean;
    alertsEnabled: boolean;
    recordingQuality: 'low' | 'medium' | 'high' | 'ultra';
  };
}

// CBT Customization
export interface CBTCustomization {
  general: {
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    showTimer: boolean;
    allowReview: boolean;
    autoSubmit: boolean;
  };
  display: {
    questionsPerPage: number;
    showProgress: boolean;
    showQuestionNumbers: boolean;
    highlightUnanswered: boolean;
  };
  security: {
    preventCopyPaste: boolean;
    fullscreenMode: boolean;
    disableRightClick: boolean;
    proctoring: boolean;
    webcamRequired: boolean;
  };
  results: {
    showImmediately: boolean;
    showCorrectAnswers: boolean;
    showExplanations: boolean;
    allowRetry: boolean;
    maxRetries: number;
  };
}

// Transport Customization
export interface TransportCustomization {
  tracking: {
    enabled: boolean;
    updateInterval: number; // in seconds
    showETA: boolean;
    parentNotifications: boolean;
  };
  routes: {
    optimizationEnabled: boolean;
    maxStopsPerRoute: number;
    bufferTime: number; // in minutes
    showMap: boolean;
  };
  fees: {
    billingCycle: 'monthly' | 'termly' | 'yearly';
    proRataEnabled: boolean;
    lateFeePercentage: number;
  };
}

// Hostel Customization
export interface HostelCustomization {
  rooms: {
    capacityDisplay: boolean;
    showAmenities: boolean;
    maintenanceAlerts: boolean;
    bedAllocationMethod: 'manual' | 'auto';
  };
  rules: {
    curfewTime: string;
    visitorHoursStart: string;
    visitorHoursEnd: string;
    leaveApprovalRequired: boolean;
  };
  fees: {
    billingCycle: 'monthly' | 'termly' | 'yearly';
    securityDeposit: number;
    refundPolicy: 'full' | 'partial' | 'none';
  };
}

// Backup Customization
export interface BackupCustomization {
  schedule: {
    autoBackup: boolean;
    frequency: 'hourly' | 'daily' | 'weekly' | 'monthly';
    time: string;
    timezone: string;
    retentionDays: number;
  };
  storage: {
    location: 'local' | 'cloud' | 'both';
    compression: boolean;
    encryption: boolean;
    maxSize: number; // in GB
  };
  notifications: {
    onSuccess: boolean;
    onFailure: boolean;
    emailRecipients: string[];
    smsRecipients: string[];
  };
  modules: {
    includeStudents: boolean;
    includeStaff: boolean;
    includeFinance: boolean;
    includeAcademic: boolean;
    includeSettings: boolean;
  };
}

// Video Conference Customization
export interface VideoConferenceCustomization {
  general: {
    defaultDuration: number; // in minutes
    maxParticipants: number;
    waitingRoomEnabled: boolean;
    recordingEnabled: boolean;
  };
  display: {
    layout: 'grid' | 'speaker' | 'sidebar';
    showParticipantNames: boolean;
    virtualBackgrounds: boolean;
    lowBandwidthMode: boolean;
  };
  permissions: {
    muteOnEntry: boolean;
    hostOnlyScreen: boolean;
    participantVideo: boolean;
    participantAudio: boolean;
    chatEnabled: boolean;
  };
}

// Shop Customization
export interface ShopCustomization {
  general: {
    enabled: boolean;
    storeName: string;
    currency: string;
    taxRate: number;
  };
  display: {
    productsPerPage: number;
    showStock: boolean;
    showRatings: boolean;
    gridColumns: 2 | 3 | 4;
  };
  checkout: {
    guestCheckout: boolean;
    minOrderAmount: number;
    maxOrderAmount: number;
    paymentMethods: string[];
  };
  inventory: {
    lowStockAlert: number;
    outOfStockDisplay: boolean;
    restockNotification: boolean;
  };
}

// Complete Customization Settings
export interface CustomizationSettings {
  dashboard: DashboardCustomization;
  academic: AcademicCustomization;
  administrative: AdministrativeCustomization;
  finance: FinanceCustomization;
  communication: CommunicationCustomization;
  security: SecurityCustomization;
  cbt: CBTCustomization;
  transport: TransportCustomization;
  hostel: HostelCustomization;
  backup: BackupCustomization;
  videoConference: VideoConferenceCustomization;
  shop: ShopCustomization;
}

// Default values
export const defaultCustomizationSettings: CustomizationSettings = {
  dashboard: {
    layout: 'grid',
    widgetsVisible: {
      statistics: true,
      recentActivity: true,
      quickActions: true,
      calendar: true,
      announcements: true,
      attendance: true,
      finance: true,
      notifications: true,
    },
    theme: 'system',
    accentColor: '#3b82f6',
    compactMode: false,
    showWelcomeMessage: true,
    autoRefreshInterval: 60,
  },
  academic: {
    timetable: {
      defaultView: 'week',
      showWeekends: false,
      startHour: 8,
      endHour: 16,
      slotDuration: 45,
      colorScheme: 'subject',
    },
    grading: {
      showPercentage: true,
      showGrade: true,
      showRanking: false,
      roundingMethod: 'nearest',
      decimalPlaces: 2,
    },
    assignments: {
      defaultDueDays: 7,
      allowLateSubmission: true,
      latePenaltyPercentage: 10,
      autoGradingEnabled: false,
    },
    exams: {
      showCountdown: true,
      allowRetakes: false,
      resultVisibility: 'scheduled',
      printLayout: 'standard',
    },
    elearning: {
      videoAutoplay: false,
      showProgressBar: true,
      enableDownloads: true,
      certificateTemplate: 'modern',
    },
    library: {
      defaultBorrowDays: 14,
      maxBooksPerStudent: 3,
      showAvailability: true,
      enableReservations: true,
    },
  },
  administrative: {
    enrollment: {
      requiredFields: ['name', 'email', 'phone', 'address'],
      autoGenerateId: true,
      idPrefix: 'STU',
      photoRequired: true,
      documentUploadEnabled: true,
    },
    attendance: {
      markingMethod: 'manual',
      lateThreshold: 15,
      absentNotification: true,
      parentNotification: true,
      weeklyReports: true,
    },
    staff: {
      showDepartment: true,
      showDesignation: true,
      showSalary: false,
      enableSelfService: true,
      leaveApprovalFlow: 'multi-level',
    },
    students: {
      defaultListView: 'table',
      showPhoto: true,
      showContact: true,
      showParentInfo: true,
      exportFormats: ['pdf', 'excel', 'csv'],
    },
  },
  finance: {
    fees: {
      invoiceTemplate: 'standard',
      receiptTemplate: 'standard',
      dueDateReminders: [7, 3, 1],
      showBreakdown: true,
      enableOnlinePayment: true,
    },
    wallet: {
      minBalance: 0,
      maxBalance: 1000000,
      lowBalanceAlert: 5000,
      autoTopupEnabled: false,
      showTransactionHistory: true,
    },
    reports: {
      defaultPeriod: 'monthly',
      showCharts: true,
      includeProjections: true,
      exportFormat: 'pdf',
    },
    inventory: {
      lowStockThreshold: 10,
      trackDepreciation: true,
      auditFrequency: 'quarterly',
    },
  },
  communication: {
    announcements: {
      defaultExpiry: 30,
      showAuthor: true,
      allowComments: false,
      categoryColors: {
        general: '#3b82f6',
        urgent: '#ef4444',
        event: '#10b981',
        academic: '#8b5cf6',
      },
      pinImportant: true,
    },
    sms: {
      senderName: 'School',
      templateEnabled: true,
      characterLimit: 160,
      scheduleEnabled: true,
      deliveryReports: true,
    },
    notifications: {
      emailEnabled: true,
      pushEnabled: true,
      inAppEnabled: true,
      digestFrequency: 'instant',
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
    },
    chat: {
      groupChatEnabled: true,
      fileSharing: true,
      maxFileSize: 10,
      messageRetention: 365,
      typingIndicator: true,
    },
    portals: {
      parentAccess: {
        viewGrades: true,
        viewAttendance: true,
        viewFees: true,
        messagingEnabled: true,
      },
      studentAccess: {
        viewGrades: true,
        viewTimetable: true,
        viewAssignments: true,
        viewLibrary: true,
      },
      teacherAccess: {
        enterGrades: true,
        markAttendance: true,
        createAssignments: true,
        viewReports: true,
      },
    },
  },
  security: {
    authentication: {
      passwordPolicy: 'moderate',
      minPasswordLength: 8,
      requireNumbers: true,
      requireSymbols: false,
      requireUppercase: true,
      sessionTimeout: 30,
      maxLoginAttempts: 5,
      lockoutDuration: 15,
    },
    twoFactor: {
      enabled: false,
      method: 'email',
      requiredRoles: ['admin', 'principal'],
    },
    audit: {
      logLevel: 'standard',
      retentionDays: 90,
      sensitiveDataMasking: true,
      exportEnabled: true,
    },
    cctv: {
      enabled: true,
      retentionDays: 30,
      motionDetection: true,
      alertsEnabled: true,
      recordingQuality: 'high',
    },
  },
  cbt: {
    general: {
      shuffleQuestions: true,
      shuffleOptions: true,
      showTimer: true,
      allowReview: true,
      autoSubmit: true,
    },
    display: {
      questionsPerPage: 1,
      showProgress: true,
      showQuestionNumbers: true,
      highlightUnanswered: true,
    },
    security: {
      preventCopyPaste: true,
      fullscreenMode: true,
      disableRightClick: true,
      proctoring: false,
      webcamRequired: false,
    },
    results: {
      showImmediately: false,
      showCorrectAnswers: false,
      showExplanations: true,
      allowRetry: false,
      maxRetries: 1,
    },
  },
  transport: {
    tracking: {
      enabled: true,
      updateInterval: 30,
      showETA: true,
      parentNotifications: true,
    },
    routes: {
      optimizationEnabled: true,
      maxStopsPerRoute: 20,
      bufferTime: 5,
      showMap: true,
    },
    fees: {
      billingCycle: 'termly',
      proRataEnabled: true,
      lateFeePercentage: 5,
    },
  },
  hostel: {
    rooms: {
      capacityDisplay: true,
      showAmenities: true,
      maintenanceAlerts: true,
      bedAllocationMethod: 'manual',
    },
    rules: {
      curfewTime: '22:00',
      visitorHoursStart: '10:00',
      visitorHoursEnd: '18:00',
      leaveApprovalRequired: true,
    },
    fees: {
      billingCycle: 'termly',
      securityDeposit: 50000,
      refundPolicy: 'partial',
    },
  },
  backup: {
    schedule: {
      autoBackup: true,
      frequency: 'daily',
      time: '02:00',
      timezone: 'Africa/Lagos',
      retentionDays: 30,
    },
    storage: {
      location: 'local',
      compression: true,
      encryption: true,
      maxSize: 100,
    },
    notifications: {
      onSuccess: false,
      onFailure: true,
      emailRecipients: [],
      smsRecipients: [],
    },
    modules: {
      includeStudents: true,
      includeStaff: true,
      includeFinance: true,
      includeAcademic: true,
      includeSettings: true,
    },
  },
  videoConference: {
    general: {
      defaultDuration: 60,
      maxParticipants: 100,
      waitingRoomEnabled: true,
      recordingEnabled: true,
    },
    display: {
      layout: 'grid',
      showParticipantNames: true,
      virtualBackgrounds: true,
      lowBandwidthMode: false,
    },
    permissions: {
      muteOnEntry: true,
      hostOnlyScreen: false,
      participantVideo: true,
      participantAudio: true,
      chatEnabled: true,
    },
  },
  shop: {
    general: {
      enabled: true,
      storeName: 'School Shop',
      currency: 'NGN',
      taxRate: 7.5,
    },
    display: {
      productsPerPage: 12,
      showStock: true,
      showRatings: true,
      gridColumns: 3,
    },
    checkout: {
      guestCheckout: false,
      minOrderAmount: 0,
      maxOrderAmount: 500000,
      paymentMethods: ['wallet', 'card', 'bank_transfer'],
    },
    inventory: {
      lowStockAlert: 5,
      outOfStockDisplay: true,
      restockNotification: true,
    },
  },
};
