export type RoomStatus = "available" | "occupied" | "maintenance" | "reserved";
export type GenderType = "male" | "female" | "mixed";
export type BedStatus = "available" | "occupied" | "maintenance";
export type MaintenanceStatus = "pending" | "in-progress" | "completed" | "cancelled";
export type PaymentStatus = "paid" | "pending" | "overdue" | "partial";
export type LeaveType = "exeat" | "weekend" | "holiday" | "medical" | "emergency";
export type LeaveStatus = "pending" | "approved" | "rejected" | "returned" | "overdue";
export type OffenceType = "minor" | "major" | "critical";
export type DisciplinaryStatus = "open" | "resolved" | "escalated";
export type RollCallType = "morning" | "night" | "special";

export interface HostelBlock {
  id: string;
  school_id?: string;
  name: string;
  code: string;
  gender: GenderType;
  floors: number;
  totalRooms: number;
  occupiedRooms: number;
  capacity: number;
  currentOccupancy: number;
  matron?: string;
  patron?: string;
  description?: string;
  facilities: string[];
  status?: string;
  created_by?: string;
}

export interface Room {
  id: string;
  school_id?: string;
  blockId: string;
  blockName: string;
  roomNumber: string;
  floor: number;
  capacity: number;
  occupancy: number;
  status: RoomStatus;
  type: "standard" | "deluxe" | "suite";
  facilities: string[];
  feePerTerm: number;
  beds: Bed[];
}

export interface Bed {
  id: string;
  roomId: string;
  bedNumber: string;
  status: BedStatus;
  studentId?: string;
  studentName?: string;
  assignedDate?: string;
}

export interface HostelStudent {
  id: string;
  school_id?: string;
  studentId: string;
  name: string;
  class: string;
  gender: "male" | "female";
  blockId: string;
  blockName: string;
  roomId: string;
  roomNumber: string;
  bedId: string;
  bedNumber: string;
  guardianName: string;
  guardianPhone: string;
  checkInDate: string;
  checkOutDate?: string;
  medicalInfo?: string;
  emergencyContact: string;
  paymentStatus: PaymentStatus;
  feeAmount: number;
  amountPaid: number;
  balance: number;
  term?: string;
  academicSession?: string;
  status?: string;
}

export interface MaintenanceRequest {
  id: string;
  school_id?: string;
  blockId: string;
  blockName: string;
  roomId?: string;
  roomNumber?: string;
  category: "plumbing" | "electrical" | "furniture" | "cleaning" | "other";
  title: string;
  description: string;
  priority: "low" | "medium" | "high" | "critical";
  status: MaintenanceStatus;
  reportedBy: string;
  reportedDate: string;
  assignedTo?: string;
  completedDate?: string;
  estimatedCost?: number;
  actualCost?: number;
  notes?: string;
}

export interface HostelInventory {
  id: string;
  school_id?: string;
  itemName: string;
  category: "furniture" | "bedding" | "electronics" | "cleaning" | "other";
  quantity: number;
  minQuantity: number;
  blockId?: string;
  location?: string;
  condition: "new" | "good" | "fair" | "poor" | "damaged";
  lastUpdated: string;
}

export interface VisitorLog {
  id: string;
  school_id?: string;
  studentId?: string;
  studentName: string;
  visitorName: string;
  relationship: string;
  visitorPhone: string;
  visitorIdNumber?: string;
  checkInTime: string;
  checkOutTime?: string;
  purpose: string;
  itemsBrought?: string;
  authorizedBy: string;
  blockId?: string;
  blockName: string;
}

export interface LeaveRequest {
  id: string;
  school_id?: string;
  studentId?: string;
  studentName: string;
  studentClass: string;
  blockName: string;
  leaveType: LeaveType;
  reason: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  actualReturnDate?: string;
  guardianPhone: string;
  status: LeaveStatus;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
}

export interface RollCall {
  id: string;
  school_id?: string;
  blockId?: string;
  blockName: string;
  rollCallType: RollCallType;
  date: string;
  conductedBy: string;
  totalExpected: number;
  totalPresent: number;
  totalAbsent: number;
  absentees: { name: string; studentId: string }[];
  notes?: string;
}

export interface DisciplinaryRecord {
  id: string;
  school_id?: string;
  studentId?: string;
  studentName: string;
  studentClass: string;
  blockName: string;
  offenceType: OffenceType;
  offence: string;
  description: string;
  actionTaken: string;
  reportedBy: string;
  incidentDate: string;
  status: DisciplinaryStatus;
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface HostelStatistics {
  totalBlocks: number;
  totalRooms: number;
  totalCapacity: number;
  totalOccupancy: number;
  occupancyRate: number;
  availableBeds: number;
  maleStudents: number;
  femaleStudents: number;
  pendingMaintenance: number;
  totalRevenue: number;
  pendingPayments: number;
  pendingLeaveRequests: number;
  activeVisitors: number;
  openDisciplinaryCases: number;
}
