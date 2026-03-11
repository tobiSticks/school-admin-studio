import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  HostelBlock, Room, Bed, HostelStudent, MaintenanceRequest,
  HostelInventory, VisitorLog, LeaveRequest, RollCall,
  DisciplinaryRecord, HostelStatistics
} from '../types';
import { calculateOccupancyRate } from '../lib/utils';

export function useHostelDB(schoolId: string | undefined) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [blocks, setBlocks] = useState<HostelBlock[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [students, setStudents] = useState<HostelStudent[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceRequest[]>([]);
  const [inventory, setInventory] = useState<HostelInventory[]>([]);
  const [visitors, setVisitors] = useState<VisitorLog[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [rollCalls, setRollCalls] = useState<RollCall[]>([]);
  const [disciplinary, setDisciplinary] = useState<DisciplinaryRecord[]>([]);

  const fetchAll = useCallback(async () => {
    if (!schoolId) return;
    setLoading(true);
    try {
      const [bRes, rRes, sRes, mRes, iRes, vRes, lRes, rcRes, dRes] = await Promise.all([
        supabase.from('hostel_blocks').select('*').eq('school_id', schoolId).order('name'),
        supabase.from('hostel_rooms').select('*').eq('school_id', schoolId).order('room_number'),
        supabase.from('hostel_students').select('*').eq('school_id', schoolId).eq('status', 'active').order('name'),
        supabase.from('hostel_maintenance').select('*').eq('school_id', schoolId).order('created_at', { ascending: false }),
        supabase.from('hostel_inventory').select('*').eq('school_id', schoolId).order('item_name'),
        supabase.from('hostel_visitor_logs').select('*').eq('school_id', schoolId).order('check_in_time', { ascending: false }),
        supabase.from('hostel_leave_requests').select('*').eq('school_id', schoolId).order('created_at', { ascending: false }),
        supabase.from('hostel_roll_calls').select('*').eq('school_id', schoolId).order('date', { ascending: false }),
        supabase.from('hostel_disciplinary').select('*').eq('school_id', schoolId).order('incident_date', { ascending: false }),
      ]);

      if (bRes.data) setBlocks(bRes.data.map(mapBlock));
      if (rRes.data) setRooms(rRes.data.map(r => mapRoom(r, [])));
      if (sRes.data) setStudents(sRes.data.map(mapStudent));
      if (mRes.data) setMaintenance(mRes.data.map(mapMaintenance));
      if (iRes.data) setInventory(iRes.data.map(mapInventory));
      if (vRes.data) setVisitors(vRes.data.map(mapVisitor));
      if (lRes.data) setLeaveRequests(lRes.data.map(mapLeave));
      if (rcRes.data) setRollCalls(rcRes.data.map(mapRollCall));
      if (dRes.data) setDisciplinary(dRes.data.map(mapDisciplinary));
    } catch (err) {
      console.error('Failed to fetch hostel data:', err);
    } finally {
      setLoading(false);
    }
  }, [schoolId]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const statistics: HostelStatistics = {
    totalBlocks: blocks.length,
    totalRooms: rooms.length,
    totalCapacity: blocks.reduce((s, b) => s + b.capacity, 0),
    totalOccupancy: blocks.reduce((s, b) => s + b.currentOccupancy, 0),
    occupancyRate: calculateOccupancyRate(
      blocks.reduce((s, b) => s + b.currentOccupancy, 0),
      blocks.reduce((s, b) => s + b.capacity, 0)
    ),
    availableBeds: blocks.reduce((s, b) => s + (b.capacity - b.currentOccupancy), 0),
    maleStudents: students.filter(s => s.gender === 'male').length,
    femaleStudents: students.filter(s => s.gender === 'female').length,
    pendingMaintenance: maintenance.filter(m => m.status === 'pending').length,
    totalRevenue: students.reduce((s, st) => s + st.amountPaid, 0),
    pendingPayments: students.reduce((s, st) => s + st.balance, 0),
    pendingLeaveRequests: leaveRequests.filter(l => l.status === 'pending').length,
    activeVisitors: visitors.filter(v => !v.checkOutTime).length,
    openDisciplinaryCases: disciplinary.filter(d => d.status === 'open').length,
  };

  // CRUD helpers
  const addBlock = async (block: Omit<HostelBlock, 'id'>) => {
    const { data, error } = await supabase.from('hostel_blocks').insert({
      school_id: schoolId,
      name: block.name, code: block.code, gender: block.gender,
      floors: block.floors, total_rooms: block.totalRooms, capacity: block.capacity,
      current_occupancy: 0, matron_name: block.matron, patron_name: block.patron,
      description: block.description, facilities: block.facilities,
      status: block.status || 'active', created_by: block.created_by || '',
    }).select().single();
    if (error) { toast({ title: 'Error adding block', description: error.message, variant: 'destructive' }); return; }
    if (data) { setBlocks(prev => [...prev, mapBlock(data)]); toast({ title: 'Block added successfully' }); }
  };

  const updateBlock = async (id: string, updates: Partial<HostelBlock>) => {
    const dbUpdates: any = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.code !== undefined) dbUpdates.code = updates.code;
    if (updates.gender !== undefined) dbUpdates.gender = updates.gender;
    if (updates.floors !== undefined) dbUpdates.floors = updates.floors;
    if (updates.totalRooms !== undefined) dbUpdates.total_rooms = updates.totalRooms;
    if (updates.capacity !== undefined) dbUpdates.capacity = updates.capacity;
    if (updates.currentOccupancy !== undefined) dbUpdates.current_occupancy = updates.currentOccupancy;
    if (updates.matron !== undefined) dbUpdates.matron_name = updates.matron;
    if (updates.patron !== undefined) dbUpdates.patron_name = updates.patron;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.facilities !== undefined) dbUpdates.facilities = updates.facilities;
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    const { error } = await supabase.from('hostel_blocks').update(dbUpdates).eq('id', id);
    if (error) { toast({ title: 'Error updating block', description: error.message, variant: 'destructive' }); return; }
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
    toast({ title: 'Block updated successfully' });
  };

  const deleteBlock = async (id: string) => {
    const { error } = await supabase.from('hostel_blocks').delete().eq('id', id);
    if (error) { toast({ title: 'Error deleting block', description: error.message, variant: 'destructive' }); return; }
    setBlocks(prev => prev.filter(b => b.id !== id));
    toast({ title: 'Block deleted successfully' });
  };

  const addRoom = async (room: Omit<Room, 'id'>) => {
    const { data, error } = await supabase.from('hostel_rooms').insert({
      school_id: schoolId, block_id: room.blockId, room_number: room.roomNumber,
      floor: room.floor, capacity: room.capacity, occupancy: 0,
      status: room.status || 'available', type: room.type || 'standard',
      facilities: room.facilities, fee_per_term: room.feePerTerm,
    }).select().single();
    if (error) { toast({ title: 'Error adding room', description: error.message, variant: 'destructive' }); return; }
    if (data) { setRooms(prev => [...prev, mapRoom(data, [])]); toast({ title: 'Room added successfully' }); }
  };

  const updateRoom = async (id: string, updates: Partial<Room>) => {
    const dbUpdates: any = {};
    if (updates.roomNumber !== undefined) dbUpdates.room_number = updates.roomNumber;
    if (updates.floor !== undefined) dbUpdates.floor = updates.floor;
    if (updates.capacity !== undefined) dbUpdates.capacity = updates.capacity;
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.type !== undefined) dbUpdates.type = updates.type;
    if (updates.facilities !== undefined) dbUpdates.facilities = updates.facilities;
    if (updates.feePerTerm !== undefined) dbUpdates.fee_per_term = updates.feePerTerm;
    const { error } = await supabase.from('hostel_rooms').update(dbUpdates).eq('id', id);
    if (error) { toast({ title: 'Error updating room', description: error.message, variant: 'destructive' }); return; }
    setRooms(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
    toast({ title: 'Room updated successfully' });
  };

  const deleteRoom = async (id: string) => {
    const { error } = await supabase.from('hostel_rooms').delete().eq('id', id);
    if (error) { toast({ title: 'Error deleting room', description: error.message, variant: 'destructive' }); return; }
    setRooms(prev => prev.filter(r => r.id !== id));
    toast({ title: 'Room deleted successfully' });
  };

  const assignStudent = async (student: Omit<HostelStudent, 'id'>) => {
    const { data, error } = await supabase.from('hostel_students').insert({
      school_id: schoolId, student_id_number: student.studentId, name: student.name,
      class: student.class, gender: student.gender, block_id: student.blockId,
      room_id: student.roomId, bed_id: student.bedId, block_name: student.blockName,
      room_number: student.roomNumber, bed_number: student.bedNumber,
      guardian_name: student.guardianName, guardian_phone: student.guardianPhone,
      check_in_date: student.checkInDate, medical_info: student.medicalInfo,
      emergency_contact: student.emergencyContact, payment_status: student.paymentStatus,
      fee_amount: student.feeAmount, amount_paid: student.amountPaid, balance: student.balance,
      term: student.term || '1st Term', academic_session: student.academicSession || '',
    }).select().single();
    if (error) { toast({ title: 'Error assigning student', description: error.message, variant: 'destructive' }); return; }
    if (data) { setStudents(prev => [...prev, mapStudent(data)]); toast({ title: 'Student assigned successfully' }); }
  };

  const updateStudent = async (id: string, updates: Partial<HostelStudent>) => {
    const dbUpdates: any = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.class !== undefined) dbUpdates.class = updates.class;
    if (updates.paymentStatus !== undefined) dbUpdates.payment_status = updates.paymentStatus;
    if (updates.amountPaid !== undefined) dbUpdates.amount_paid = updates.amountPaid;
    if (updates.balance !== undefined) dbUpdates.balance = updates.balance;
    if (updates.checkOutDate !== undefined) dbUpdates.check_out_date = updates.checkOutDate;
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.feeAmount !== undefined) dbUpdates.fee_amount = updates.feeAmount;
    if (updates.guardianName !== undefined) dbUpdates.guardian_name = updates.guardianName;
    if (updates.guardianPhone !== undefined) dbUpdates.guardian_phone = updates.guardianPhone;
    if (updates.emergencyContact !== undefined) dbUpdates.emergency_contact = updates.emergencyContact;
    if (updates.medicalInfo !== undefined) dbUpdates.medical_info = updates.medicalInfo;
    const { error } = await supabase.from('hostel_students').update(dbUpdates).eq('id', id);
    if (error) { toast({ title: 'Error updating student', description: error.message, variant: 'destructive' }); return; }
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    toast({ title: 'Student updated successfully' });
  };

  const deleteStudent = async (id: string) => {
    const { error } = await supabase.from('hostel_students').delete().eq('id', id);
    if (error) { toast({ title: 'Error removing student', description: error.message, variant: 'destructive' }); return; }
    setStudents(prev => prev.filter(s => s.id !== id));
    toast({ title: 'Student removed successfully' });
  };

  const addMaintenance = async (req: Omit<MaintenanceRequest, 'id'>) => {
    const { data, error } = await supabase.from('hostel_maintenance').insert({
      school_id: schoolId, block_id: req.blockId || null, room_id: req.roomId || null,
      block_name: req.blockName, room_number: req.roomNumber, category: req.category,
      title: req.title, description: req.description, priority: req.priority,
      status: 'pending', reported_by: req.reportedBy, reported_date: req.reportedDate,
      estimated_cost: req.estimatedCost,
    }).select().single();
    if (error) { toast({ title: 'Error adding request', description: error.message, variant: 'destructive' }); return; }
    if (data) { setMaintenance(prev => [mapMaintenance(data), ...prev]); toast({ title: 'Request submitted successfully' }); }
  };

  const updateMaintenance = async (id: string, updates: Partial<MaintenanceRequest>) => {
    const dbUpdates: any = {};
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.assignedTo !== undefined) dbUpdates.assigned_to = updates.assignedTo;
    if (updates.completedDate !== undefined) dbUpdates.completed_date = updates.completedDate;
    if (updates.actualCost !== undefined) dbUpdates.actual_cost = updates.actualCost;
    if (updates.notes !== undefined) dbUpdates.notes = updates.notes;
    if (updates.priority !== undefined) dbUpdates.priority = updates.priority;
    const { error } = await supabase.from('hostel_maintenance').update(dbUpdates).eq('id', id);
    if (error) { toast({ title: 'Error updating request', description: error.message, variant: 'destructive' }); return; }
    setMaintenance(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
    toast({ title: 'Request updated successfully' });
  };

  const deleteMaintenance = async (id: string) => {
    const { error } = await supabase.from('hostel_maintenance').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    setMaintenance(prev => prev.filter(m => m.id !== id));
    toast({ title: 'Request deleted' });
  };

  const addInventory = async (item: Omit<HostelInventory, 'id'>) => {
    const { data, error } = await supabase.from('hostel_inventory').insert({
      school_id: schoolId, item_name: item.itemName, category: item.category,
      quantity: item.quantity, min_quantity: item.minQuantity,
      block_id: item.blockId || null, location: item.location, condition: item.condition,
    }).select().single();
    if (error) { toast({ title: 'Error adding item', description: error.message, variant: 'destructive' }); return; }
    if (data) { setInventory(prev => [...prev, mapInventory(data)]); toast({ title: 'Item added successfully' }); }
  };

  const updateInventory = async (id: string, updates: Partial<HostelInventory>) => {
    const dbUpdates: any = {};
    if (updates.itemName !== undefined) dbUpdates.item_name = updates.itemName;
    if (updates.category !== undefined) dbUpdates.category = updates.category;
    if (updates.quantity !== undefined) dbUpdates.quantity = updates.quantity;
    if (updates.minQuantity !== undefined) dbUpdates.min_quantity = updates.minQuantity;
    if (updates.condition !== undefined) dbUpdates.condition = updates.condition;
    if (updates.location !== undefined) dbUpdates.location = updates.location;
    dbUpdates.last_updated = new Date().toISOString();
    const { error } = await supabase.from('hostel_inventory').update(dbUpdates).eq('id', id);
    if (error) { toast({ title: 'Error updating item', description: error.message, variant: 'destructive' }); return; }
    setInventory(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i));
    toast({ title: 'Item updated successfully' });
  };

  const deleteInventory = async (id: string) => {
    const { error } = await supabase.from('hostel_inventory').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    setInventory(prev => prev.filter(i => i.id !== id));
    toast({ title: 'Item deleted' });
  };

  // Visitor logs
  const addVisitor = async (visitor: Omit<VisitorLog, 'id'>) => {
    const { data, error } = await supabase.from('hostel_visitor_logs').insert({
      school_id: schoolId, student_id: visitor.studentId || null,
      student_name: visitor.studentName, visitor_name: visitor.visitorName,
      relationship: visitor.relationship, visitor_phone: visitor.visitorPhone,
      visitor_id_number: visitor.visitorIdNumber, purpose: visitor.purpose,
      items_brought: visitor.itemsBrought, authorized_by: visitor.authorizedBy,
      block_id: visitor.blockId || null, block_name: visitor.blockName,
    }).select().single();
    if (error) { toast({ title: 'Error logging visitor', description: error.message, variant: 'destructive' }); return; }
    if (data) { setVisitors(prev => [mapVisitor(data), ...prev]); toast({ title: 'Visitor logged successfully' }); }
  };

  const checkOutVisitor = async (id: string) => {
    const { error } = await supabase.from('hostel_visitor_logs').update({ check_out_time: new Date().toISOString() }).eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    setVisitors(prev => prev.map(v => v.id === id ? { ...v, checkOutTime: new Date().toISOString() } : v));
    toast({ title: 'Visitor checked out' });
  };

  const deleteVisitor = async (id: string) => {
    const { error } = await supabase.from('hostel_visitor_logs').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    setVisitors(prev => prev.filter(v => v.id !== id));
    toast({ title: 'Visitor log deleted' });
  };

  // Leave requests
  const addLeaveRequest = async (req: Omit<LeaveRequest, 'id'>) => {
    const { data, error } = await supabase.from('hostel_leave_requests').insert({
      school_id: schoolId, student_id: req.studentId || null,
      student_name: req.studentName, student_class: req.studentClass,
      block_name: req.blockName, leave_type: req.leaveType, reason: req.reason,
      destination: req.destination, departure_date: req.departureDate,
      return_date: req.returnDate, guardian_phone: req.guardianPhone,
    }).select().single();
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    if (data) { setLeaveRequests(prev => [mapLeave(data), ...prev]); toast({ title: 'Leave request submitted' }); }
  };

  const updateLeaveRequest = async (id: string, updates: Partial<LeaveRequest>) => {
    const dbUpdates: any = {};
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.approvedBy !== undefined) dbUpdates.approved_by = updates.approvedBy;
    if (updates.approvedAt !== undefined) dbUpdates.approved_at = updates.approvedAt;
    if (updates.rejectionReason !== undefined) dbUpdates.rejection_reason = updates.rejectionReason;
    if (updates.actualReturnDate !== undefined) dbUpdates.actual_return_date = updates.actualReturnDate;
    const { error } = await supabase.from('hostel_leave_requests').update(dbUpdates).eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    setLeaveRequests(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
    toast({ title: 'Leave request updated' });
  };

  const deleteLeaveRequest = async (id: string) => {
    const { error } = await supabase.from('hostel_leave_requests').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    setLeaveRequests(prev => prev.filter(l => l.id !== id));
    toast({ title: 'Leave request deleted' });
  };

  // Roll calls
  const addRollCall = async (rc: Omit<RollCall, 'id'>) => {
    const { data, error } = await supabase.from('hostel_roll_calls').insert({
      school_id: schoolId, block_id: rc.blockId || null, block_name: rc.blockName,
      roll_call_type: rc.rollCallType, date: rc.date, conducted_by: rc.conductedBy,
      total_expected: rc.totalExpected, total_present: rc.totalPresent,
      total_absent: rc.totalAbsent, absentees: rc.absentees, notes: rc.notes,
    }).select().single();
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    if (data) { setRollCalls(prev => [mapRollCall(data), ...prev]); toast({ title: 'Roll call recorded' }); }
  };

  const deleteRollCall = async (id: string) => {
    const { error } = await supabase.from('hostel_roll_calls').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    setRollCalls(prev => prev.filter(r => r.id !== id));
    toast({ title: 'Roll call deleted' });
  };

  // Disciplinary
  const addDisciplinary = async (rec: Omit<DisciplinaryRecord, 'id'>) => {
    const { data, error } = await supabase.from('hostel_disciplinary').insert({
      school_id: schoolId, student_id: rec.studentId || null,
      student_name: rec.studentName, student_class: rec.studentClass,
      block_name: rec.blockName, offence_type: rec.offenceType,
      offence: rec.offence, description: rec.description,
      action_taken: rec.actionTaken, reported_by: rec.reportedBy,
      incident_date: rec.incidentDate,
    }).select().single();
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    if (data) { setDisciplinary(prev => [mapDisciplinary(data), ...prev]); toast({ title: 'Disciplinary record added' }); }
  };

  const updateDisciplinary = async (id: string, updates: Partial<DisciplinaryRecord>) => {
    const dbUpdates: any = {};
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.resolvedBy !== undefined) dbUpdates.resolved_by = updates.resolvedBy;
    if (updates.resolvedAt !== undefined) dbUpdates.resolved_at = updates.resolvedAt;
    if (updates.actionTaken !== undefined) dbUpdates.action_taken = updates.actionTaken;
    const { error } = await supabase.from('hostel_disciplinary').update(dbUpdates).eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    setDisciplinary(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d));
    toast({ title: 'Record updated' });
  };

  const deleteDisciplinary = async (id: string) => {
    const { error } = await supabase.from('hostel_disciplinary').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    setDisciplinary(prev => prev.filter(d => d.id !== id));
    toast({ title: 'Record deleted' });
  };

  return {
    loading, blocks, rooms, students, maintenance, inventory,
    visitors, leaveRequests, rollCalls, disciplinary, statistics,
    addBlock, updateBlock, deleteBlock,
    addRoom, updateRoom, deleteRoom,
    assignStudent, updateStudent, deleteStudent,
    addMaintenance, updateMaintenance, deleteMaintenance,
    addInventory, updateInventory, deleteInventory,
    addVisitor, checkOutVisitor, deleteVisitor,
    addLeaveRequest, updateLeaveRequest, deleteLeaveRequest,
    addRollCall, deleteRollCall,
    addDisciplinary, updateDisciplinary, deleteDisciplinary,
    refetch: fetchAll,
  };
}

// Mappers
function mapBlock(row: any): HostelBlock {
  return {
    id: row.id, school_id: row.school_id, name: row.name, code: row.code,
    gender: row.gender, floors: row.floors, totalRooms: row.total_rooms,
    occupiedRooms: 0, capacity: row.capacity, currentOccupancy: row.current_occupancy || 0,
    matron: row.matron_name, patron: row.patron_name, description: row.description,
    facilities: Array.isArray(row.facilities) ? row.facilities : [],
    status: row.status, created_by: row.created_by,
  };
}

function mapRoom(row: any, beds: Bed[]): Room {
  return {
    id: row.id, school_id: row.school_id, blockId: row.block_id,
    blockName: '', roomNumber: row.room_number, floor: row.floor,
    capacity: row.capacity, occupancy: row.occupancy || 0,
    status: row.status, type: row.type,
    facilities: Array.isArray(row.facilities) ? row.facilities : [],
    feePerTerm: Number(row.fee_per_term) || 0, beds,
  };
}

function mapStudent(row: any): HostelStudent {
  return {
    id: row.id, school_id: row.school_id, studentId: row.student_id_number,
    name: row.name, class: row.class, gender: row.gender,
    blockId: row.block_id || '', blockName: row.block_name,
    roomId: row.room_id || '', roomNumber: row.room_number,
    bedId: row.bed_id || '', bedNumber: row.bed_number,
    guardianName: row.guardian_name, guardianPhone: row.guardian_phone,
    checkInDate: row.check_in_date, checkOutDate: row.check_out_date,
    medicalInfo: row.medical_info, emergencyContact: row.emergency_contact,
    paymentStatus: row.payment_status, feeAmount: Number(row.fee_amount) || 0,
    amountPaid: Number(row.amount_paid) || 0, balance: Number(row.balance) || 0,
    term: row.term, academicSession: row.academic_session, status: row.status,
  };
}

function mapMaintenance(row: any): MaintenanceRequest {
  return {
    id: row.id, school_id: row.school_id, blockId: row.block_id || '',
    blockName: row.block_name, roomId: row.room_id, roomNumber: row.room_number,
    category: row.category, title: row.title, description: row.description,
    priority: row.priority, status: row.status, reportedBy: row.reported_by,
    reportedDate: row.reported_date, assignedTo: row.assigned_to,
    completedDate: row.completed_date, estimatedCost: row.estimated_cost ? Number(row.estimated_cost) : undefined,
    actualCost: row.actual_cost ? Number(row.actual_cost) : undefined, notes: row.notes,
  };
}

function mapInventory(row: any): HostelInventory {
  return {
    id: row.id, school_id: row.school_id, itemName: row.item_name,
    category: row.category, quantity: row.quantity, minQuantity: row.min_quantity,
    blockId: row.block_id, location: row.location, condition: row.condition,
    lastUpdated: row.last_updated,
  };
}

function mapVisitor(row: any): VisitorLog {
  return {
    id: row.id, school_id: row.school_id, studentId: row.student_id,
    studentName: row.student_name, visitorName: row.visitor_name,
    relationship: row.relationship, visitorPhone: row.visitor_phone,
    visitorIdNumber: row.visitor_id_number, checkInTime: row.check_in_time,
    checkOutTime: row.check_out_time, purpose: row.purpose,
    itemsBrought: row.items_brought, authorizedBy: row.authorized_by,
    blockId: row.block_id, blockName: row.block_name,
  };
}

function mapLeave(row: any): LeaveRequest {
  return {
    id: row.id, school_id: row.school_id, studentId: row.student_id,
    studentName: row.student_name, studentClass: row.student_class,
    blockName: row.block_name, leaveType: row.leave_type, reason: row.reason,
    destination: row.destination, departureDate: row.departure_date,
    returnDate: row.return_date, actualReturnDate: row.actual_return_date,
    guardianPhone: row.guardian_phone, status: row.status,
    approvedBy: row.approved_by, approvedAt: row.approved_at,
    rejectionReason: row.rejection_reason,
  };
}

function mapRollCall(row: any): RollCall {
  return {
    id: row.id, school_id: row.school_id, blockId: row.block_id,
    blockName: row.block_name, rollCallType: row.roll_call_type,
    date: row.date, conductedBy: row.conducted_by,
    totalExpected: row.total_expected, totalPresent: row.total_present,
    totalAbsent: row.total_absent, absentees: Array.isArray(row.absentees) ? row.absentees : [],
    notes: row.notes,
  };
}

function mapDisciplinary(row: any): DisciplinaryRecord {
  return {
    id: row.id, school_id: row.school_id, studentId: row.student_id,
    studentName: row.student_name, studentClass: row.student_class,
    blockName: row.block_name, offenceType: row.offence_type,
    offence: row.offence, description: row.description,
    actionTaken: row.action_taken, reportedBy: row.reported_by,
    incidentDate: row.incident_date, status: row.status,
    resolvedBy: row.resolved_by, resolvedAt: row.resolved_at,
  };
}
