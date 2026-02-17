import React, { createContext, useContext, useState, ReactNode } from "react";
import { HostelBlock, Room, HostelStudent, MaintenanceRequest, HostelInventory, HostelStatistics } from "../types";
import { mockBlocks, mockRooms, mockStudents, mockMaintenance, mockInventory } from "../data/mockData";
import { calculateOccupancyRate } from "../lib/utils";

interface HostelContextType {
  blocks: HostelBlock[];
  rooms: Room[];
  students: HostelStudent[];
  maintenance: MaintenanceRequest[];
  inventory: HostelInventory[];
  statistics: HostelStatistics;
  addBlock: (block: Omit<HostelBlock, "id">) => void;
  updateBlock: (id: string, block: Partial<HostelBlock>) => void;
  addRoom: (room: Omit<Room, "id">) => void;
  updateRoom: (id: string, room: Partial<Room>) => void;
  assignStudent: (student: Omit<HostelStudent, "id">) => void;
  updateStudent: (id: string, student: Partial<HostelStudent>) => void;
  addMaintenance: (request: Omit<MaintenanceRequest, "id">) => void;
  updateMaintenance: (id: string, request: Partial<MaintenanceRequest>) => void;
  addInventory: (item: Omit<HostelInventory, "id">) => void;
  updateInventory: (id: string, item: Partial<HostelInventory>) => void;
}

const HostelContext = createContext<HostelContextType | undefined>(undefined);

export const HostelProvider = ({ children }: { children: ReactNode }) => {
  const [blocks, setBlocks] = useState<HostelBlock[]>(mockBlocks);
  const [rooms, setRooms] = useState<Room[]>(mockRooms);
  const [students, setStudents] = useState<HostelStudent[]>(mockStudents);
  const [maintenance, setMaintenance] = useState<MaintenanceRequest[]>(mockMaintenance);
  const [inventory, setInventory] = useState<HostelInventory[]>(mockInventory);

  const statistics: HostelStatistics = {
    totalBlocks: blocks.length,
    totalRooms: blocks.reduce((sum, block) => sum + block.totalRooms, 0),
    totalCapacity: blocks.reduce((sum, block) => sum + block.capacity, 0),
    totalOccupancy: blocks.reduce((sum, block) => sum + block.currentOccupancy, 0),
    occupancyRate: calculateOccupancyRate(
      blocks.reduce((sum, block) => sum + block.currentOccupancy, 0),
      blocks.reduce((sum, block) => sum + block.capacity, 0)
    ),
    availableBeds: blocks.reduce((sum, block) => sum + (block.capacity - block.currentOccupancy), 0),
    maleStudents: students.filter(s => s.gender === "male").length,
    femaleStudents: students.filter(s => s.gender === "female").length,
    pendingMaintenance: maintenance.filter(m => m.status === "pending").length,
    totalRevenue: students.reduce((sum, s) => sum + s.amountPaid, 0),
    pendingPayments: students.reduce((sum, s) => sum + s.balance, 0),
  };

  const addBlock = (block: Omit<HostelBlock, "id">) => {
    const newBlock = { ...block, id: Date.now().toString() };
    setBlocks([...blocks, newBlock]);
  };

  const updateBlock = (id: string, updatedBlock: Partial<HostelBlock>) => {
    setBlocks(blocks.map(block => block.id === id ? { ...block, ...updatedBlock } : block));
  };

  const addRoom = (room: Omit<Room, "id">) => {
    const newRoom = { ...room, id: Date.now().toString() };
    setRooms([...rooms, newRoom]);
  };

  const updateRoom = (id: string, updatedRoom: Partial<Room>) => {
    setRooms(rooms.map(room => room.id === id ? { ...room, ...updatedRoom } : room));
  };

  const assignStudent = (student: Omit<HostelStudent, "id">) => {
    const newStudent = { ...student, id: Date.now().toString() };
    setStudents([...students, newStudent]);
  };

  const updateStudent = (id: string, updatedStudent: Partial<HostelStudent>) => {
    setStudents(students.map(student => student.id === id ? { ...student, ...updatedStudent } : student));
  };

  const addMaintenance = (request: Omit<MaintenanceRequest, "id">) => {
    const newRequest = { ...request, id: Date.now().toString() };
    setMaintenance([...maintenance, newRequest]);
  };

  const updateMaintenance = (id: string, updatedRequest: Partial<MaintenanceRequest>) => {
    setMaintenance(maintenance.map(req => req.id === id ? { ...req, ...updatedRequest } : req));
  };

  const addInventory = (item: Omit<HostelInventory, "id">) => {
    const newItem = { ...item, id: Date.now().toString() };
    setInventory([...inventory, newItem]);
  };

  const updateInventory = (id: string, updatedItem: Partial<HostelInventory>) => {
    setInventory(inventory.map(item => item.id === id ? { ...item, ...updatedItem } : item));
  };

  return (
    <HostelContext.Provider
      value={{
        blocks,
        rooms,
        students,
        maintenance,
        inventory,
        statistics,
        addBlock,
        updateBlock,
        addRoom,
        updateRoom,
        assignStudent,
        updateStudent,
        addMaintenance,
        updateMaintenance,
        addInventory,
        updateInventory,
      }}
    >
      {children}
    </HostelContext.Provider>
  );
};

export const useHostel = () => {
  const context = useContext(HostelContext);
  if (!context) throw new Error("useHostel must be used within HostelProvider");
  return context;
};
