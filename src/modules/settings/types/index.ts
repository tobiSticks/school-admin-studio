export interface SchoolSettings {
  schoolName: string;
  schoolMotto: string;
  schoolAddress: string;
  schoolEmail: string;
  schoolPhone: string;
  schoolLogo?: string;
  academicYear: string;
  currentTerm: string;
}

export interface AcademicSettings {
  gradingSystem: 'percentage' | 'letter' | 'gpa';
  passingScore: number;
  maxAbsencesAllowed: number;
  attendanceRequirement: number;
  lateArrivalThreshold: number;
  assignmentDefaultDuration: number;
  examRetakePolicy: 'allowed' | 'restricted' | 'disabled';
  autoPromotionEnabled: boolean;
  promotionThreshold: number;
}

export interface FinanceSettings {
  currency: string;
  currencySymbol: string;
  paymentGracePeriod: number;
  lateFeePercentage: number;
  partialPaymentAllowed: boolean;
  minimumPartialPayment: number;
  receiptPrefix: string;
  invoicePrefix: string;
  walletEnabled: boolean;
  autoDeductFromWallet: boolean;
}

export interface CommunicationSettings {
  emailNotifications: boolean;
  smsNotifications: boolean;
  pushNotifications: boolean;
  chatEnabled: boolean;
  parentPortalEnabled: boolean;
  studentPortalEnabled: boolean;
  teacherPortalEnabled: boolean;
  announcementAutoExpiry: number;
  messageRetentionDays: number;
}

export interface SecuritySettings {
  sessionTimeout: number;
  maxLoginAttempts: number;
  passwordMinLength: number;
  requireSpecialChars: boolean;
  twoFactorEnabled: boolean;
  cctvRetentionDays: number;
  autoBackupEnabled: boolean;
  backupFrequency: 'daily' | 'weekly' | 'monthly';
  dataEncryption: boolean;
}

export interface ModuleSettings {
  elearningEnabled: boolean;
  libraryEnabled: boolean;
  transportEnabled: boolean;
  hostelEnabled: boolean;
  shopEnabled: boolean;
  videoConferenceEnabled: boolean;
  alumniEnabled: boolean;
  inventoryEnabled: boolean;
}

export interface AppSettings {
  school: SchoolSettings;
  academic: AcademicSettings;
  finance: FinanceSettings;
  communication: CommunicationSettings;
  security: SecuritySettings;
  modules: ModuleSettings;
}

export const defaultSettings: AppSettings = {
  school: {
    schoolName: 'My School',
    schoolMotto: 'Excellence in Education',
    schoolAddress: '',
    schoolEmail: '',
    schoolPhone: '',
    academicYear: '2024/2025',
    currentTerm: 'First Term',
  },
  academic: {
    gradingSystem: 'percentage',
    passingScore: 40,
    maxAbsencesAllowed: 10,
    attendanceRequirement: 75,
    lateArrivalThreshold: 15,
    assignmentDefaultDuration: 60,
    examRetakePolicy: 'restricted',
    autoPromotionEnabled: false,
    promotionThreshold: 50,
  },
  finance: {
    currency: 'NGN',
    currencySymbol: '₦',
    paymentGracePeriod: 14,
    lateFeePercentage: 5,
    partialPaymentAllowed: true,
    minimumPartialPayment: 10000,
    receiptPrefix: 'RCP',
    invoicePrefix: 'INV',
    walletEnabled: true,
    autoDeductFromWallet: false,
  },
  communication: {
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    chatEnabled: true,
    parentPortalEnabled: true,
    studentPortalEnabled: true,
    teacherPortalEnabled: true,
    announcementAutoExpiry: 30,
    messageRetentionDays: 365,
  },
  security: {
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    passwordMinLength: 8,
    requireSpecialChars: true,
    twoFactorEnabled: false,
    cctvRetentionDays: 30,
    autoBackupEnabled: true,
    backupFrequency: 'daily',
    dataEncryption: true,
  },
  modules: {
    elearningEnabled: true,
    libraryEnabled: true,
    transportEnabled: true,
    hostelEnabled: true,
    shopEnabled: true,
    videoConferenceEnabled: true,
    alumniEnabled: true,
    inventoryEnabled: true,
  },
};
