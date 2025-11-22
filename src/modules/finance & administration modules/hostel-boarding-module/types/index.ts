export type RoomStatus = "available" | "occupied" | "maintenance" | "reserved";
export type GenderType = "male" | "female" | "mixed";
export type BedStatus = "available" | "occupied" | "maintenance";
export type MaintenanceStatus = "pending" | "in-progress" | "completed" | "cancelled";
export type PaymentStatus = "paid" | "pending" | "overdue" | "partial";

export interface HostelBlock {
  id: string;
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
}

export interface Room {
  id: string;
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
}

export interface MaintenanceRequest {
  id: string;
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
  studentId: string;
  studentName: string;
  visitorName: string;
  relationship: string;
  visitorPhone: string;
  checkInTime: string;
  checkOutTime?: string;
  purpose: string;
  authorizedBy: string;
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
}
