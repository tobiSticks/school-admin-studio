import React, { createContext, useContext, ReactNode } from "react";
import {
  HostelBlock, Room, HostelStudent, MaintenanceRequest,
  HostelInventory, VisitorLog, LeaveRequest, RollCall,
  DisciplinaryRecord, HostelStatistics
} from "../types";
import { useHostelDB } from "../hooks/useHostelDB";
import { useActiveSchool } from "@/contexts/ActiveSchoolContext";

interface HostelContextType {
  loading: boolean;
  blocks: HostelBlock[];
  rooms: Room[];
  students: HostelStudent[];
  maintenance: MaintenanceRequest[];
  inventory: HostelInventory[];
  visitors: VisitorLog[];
  leaveRequests: LeaveRequest[];
  rollCalls: RollCall[];
  disciplinary: DisciplinaryRecord[];
  statistics: HostelStatistics;
  addBlock: (block: Omit<HostelBlock, "id">) => Promise<void>;
  updateBlock: (id: string, block: Partial<HostelBlock>) => Promise<void>;
  deleteBlock: (id: string) => Promise<void>;
  addRoom: (room: Omit<Room, "id">) => Promise<void>;
  updateRoom: (id: string, room: Partial<Room>) => Promise<void>;
  deleteRoom: (id: string) => Promise<void>;
  assignStudent: (student: Omit<HostelStudent, "id">) => Promise<void>;
  updateStudent: (id: string, student: Partial<HostelStudent>) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  addMaintenance: (request: Omit<MaintenanceRequest, "id">) => Promise<void>;
  updateMaintenance: (id: string, request: Partial<MaintenanceRequest>) => Promise<void>;
  deleteMaintenance: (id: string) => Promise<void>;
  addInventory: (item: Omit<HostelInventory, "id">) => Promise<void>;
  updateInventory: (id: string, item: Partial<HostelInventory>) => Promise<void>;
  deleteInventory: (id: string) => Promise<void>;
  addVisitor: (visitor: Omit<VisitorLog, "id">) => Promise<void>;
  checkOutVisitor: (id: string) => Promise<void>;
  deleteVisitor: (id: string) => Promise<void>;
  addLeaveRequest: (req: Omit<LeaveRequest, "id">) => Promise<void>;
  updateLeaveRequest: (id: string, updates: Partial<LeaveRequest>) => Promise<void>;
  deleteLeaveRequest: (id: string) => Promise<void>;
  addRollCall: (rc: Omit<RollCall, "id">) => Promise<void>;
  deleteRollCall: (id: string) => Promise<void>;
  addDisciplinary: (rec: Omit<DisciplinaryRecord, "id">) => Promise<void>;
  updateDisciplinary: (id: string, updates: Partial<DisciplinaryRecord>) => Promise<void>;
  deleteDisciplinary: (id: string) => Promise<void>;
  refetch: () => Promise<void>;
}

const HostelContext = createContext<HostelContextType | undefined>(undefined);

export const HostelProvider = ({ children }: { children: ReactNode }) => {
  const { activeSchool } = useActiveSchool();
  const schoolId = activeSchool?.school_id;
  const hostelDB = useHostelDB(schoolId);

  return (
    <HostelContext.Provider value={hostelDB}>
      {children}
    </HostelContext.Provider>
  );
};

export const useHostel = () => {
  const context = useContext(HostelContext);
  if (!context) throw new Error("useHostel must be used within HostelProvider");
  return context;
};
