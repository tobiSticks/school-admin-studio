export interface SMSMessage {
  id: string;
  recipients: string[];
  recipientType: 'students' | 'parents' | 'staff' | 'custom';
  recipientCount: number;
  message: string;
  status: 'pending' | 'sent' | 'failed' | 'partial';
  sentAt: string;
  createdBy: string;
  deliveredCount: number;
  failedCount: number;
  templateId?: string;
}

export interface SMSTemplate {
  id: string;
  name: string;
  message: string;
  category: 'general' | 'attendance' | 'fees' | 'events' | 'emergency' | 'academic';
  createdAt: string;
  updatedAt: string;
}

export interface SMSGateway {
  id: string;
  name: string;
  provider: 'twilio' | 'africas_talking' | 'termii' | 'infobip' | 'mtn_nigeria' | 'custom';
  isActive: boolean;
  isDefault: boolean;
  apiKey?: string;
  apiSecret?: string;
  senderId: string;
  webhookUrl?: string;
  balance?: number;
  currency?: string;
  // MTN Nigeria specific fields
  mtnApiUrl?: string;
  mtnAppId?: string;
  mtnUsername?: string;
  mtnPassword?: string;
}

export interface SMSRecipient {
  id: string;
  name: string;
  phone: string;
  type: 'student' | 'parent' | 'staff';
  class?: string;
  department?: string;
  selected?: boolean;
}

export interface SMSStats {
  totalSent: number;
  totalDelivered: number;
  totalFailed: number;
  totalPending: number;
  balance: number;
  currency: string;
}
