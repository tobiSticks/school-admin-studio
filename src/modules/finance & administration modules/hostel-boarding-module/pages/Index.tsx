import { useState } from "react";
import { HostelProvider, useHostel } from "../contexts/HostelContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { StatCard } from "../components/StatCard";
import { BlockCard } from "../components/BlockCard";
import { BlockDialog } from "../components/BlockDialog";
import { BlockViewDialog } from "../components/BlockViewDialog";
import { RoomDialog } from "../components/RoomDialog";
import { RoomViewDialog } from "../components/RoomViewDialog";
import { StudentDialog } from "../components/StudentDialog";
import { MaintenanceDialog } from "../components/MaintenanceDialog";
import { InventoryDialog } from "../components/InventoryDialog";
import { VisitorLogDialog } from "../components/VisitorLogDialog";
import { LeaveRequestDialog } from "../components/LeaveRequestDialog";
import { RollCallDialog } from "../components/RollCallDialog";
import { DisciplinaryDialog } from "../components/DisciplinaryDialog";
import { HostelBlock, Room, HostelStudent, MaintenanceRequest, HostelInventory } from "../types";
import {
  Building2, Users, Bed, DollarSign, AlertCircle, Search, Plus, UserPlus,
  Wrench, Package, BedDouble, Eye, UserCheck, FileText, ClipboardCheck,
  Shield, Trash2, Download, CheckCircle, XCircle, LogOut, Clock,
} from "lucide-react";
import { formatCurrency, getStatusColor } from "../lib/utils";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";

const HostelContent = () => {
  const {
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
  } = useHostel();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");

  // Dialog states
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [blockViewOpen, setBlockViewOpen] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<HostelBlock | null>(null);
  const [roomDialogOpen, setRoomDialogOpen] = useState(false);
  const [roomViewOpen, setRoomViewOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [studentDialogOpen, setStudentDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<HostelStudent | null>(null);
  const [studentDialogMode, setStudentDialogMode] = useState<"view" | "edit" | "assign" | "payment">("assign");
  const [maintenanceDialogOpen, setMaintenanceDialogOpen] = useState(false);
  const [selectedMaintenance, setSelectedMaintenance] = useState<MaintenanceRequest | null>(null);
  const [maintenanceMode, setMaintenanceMode] = useState<"create" | "update">("create");
  const [inventoryDialogOpen, setInventoryDialogOpen] = useState(false);
  const [selectedInventory, setSelectedInventory] = useState<HostelInventory | null>(null);
  const [visitorDialogOpen, setVisitorDialogOpen] = useState(false);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [rollCallDialogOpen, setRollCallDialogOpen] = useState(false);
  const [disciplinaryDialogOpen, setDisciplinaryDialogOpen] = useState(false);

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.studentId.includes(searchQuery) ||
      student.roomNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Block handlers
  const handleAddBlock = () => { setSelectedBlock(null); setBlockDialogOpen(true); };
  const handleViewBlock = (block: HostelBlock) => { setSelectedBlock(block); setBlockViewOpen(true); };
  const handleEditBlock = (block: HostelBlock) => { setSelectedBlock(block); setBlockDialogOpen(true); };
  const handleSaveBlock = (data: any) => {
    if (data.id) { updateBlock(data.id, data); } else { addBlock(data); }
  };

  // Room handlers
  const handleAddRoom = () => { setSelectedRoom(null); setRoomDialogOpen(true); };
  const handleViewRoom = (room: Room) => { setSelectedRoom(room); setRoomViewOpen(true); };
  const handleSaveRoom = (data: any) => {
    if (data.id) { updateRoom(data.id, data); } else { addRoom(data); }
  };

  // Student handlers
  const handleAssignStudent = () => { setSelectedStudent(null); setStudentDialogMode("assign"); setStudentDialogOpen(true); };
  const handleViewStudent = (student: HostelStudent) => { setSelectedStudent(student); setStudentDialogMode("view"); setStudentDialogOpen(true); };
  const handlePayment = (student: HostelStudent) => { setSelectedStudent(student); setStudentDialogMode("payment"); setStudentDialogOpen(true); };
  const handleSaveStudent = (data: any) => {
    if (data.id) { updateStudent(data.id, data); } else { assignStudent(data); }
  };

  // Maintenance handlers
  const handleNewMaintenance = () => { setSelectedMaintenance(null); setMaintenanceMode("create"); setMaintenanceDialogOpen(true); };
  const handleUpdateMaintenance = (req: MaintenanceRequest) => { setSelectedMaintenance(req); setMaintenanceMode("update"); setMaintenanceDialogOpen(true); };
  const handleSaveMaintenance = (data: any) => {
    if (data.id) { updateMaintenance(data.id, data); } else { addMaintenance(data); }
  };

  // Inventory handlers
  const handleAddInventory = () => { setSelectedInventory(null); setInventoryDialogOpen(true); };
  const handleUpdateInventory = (item: HostelInventory) => { setSelectedInventory(item); setInventoryDialogOpen(true); };
  const handleSaveInventory = (data: any) => {
    if (data.id) { updateInventory(data.id, data); } else { addInventory(data); }
  };

  // Excel export helper
  const exportToExcel = (data: any[], filename: string) => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, `${filename}.xlsx`);
    toast({ title: "Exported successfully" });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Loading hostel data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 sm:p-3 rounded-lg">
            <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Hostel Management</h1>
            <p className="text-sm text-muted-foreground">Manage boarding facilities, students, visitors & discipline</p>
          </div>
        </div>
        <Button className="w-full sm:w-auto" onClick={handleAssignStudent}>
          <UserPlus className="h-4 w-4 mr-2" />
          Assign Student
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard title="Capacity" value={statistics.totalCapacity} icon={Bed} description={`${statistics.availableBeds} available`} />
        <StatCard title="Occupancy" value={`${statistics.occupancyRate}%`} icon={Users} description={`${statistics.totalOccupancy} students`} />
        <StatCard title="Revenue" value={formatCurrency(statistics.totalRevenue)} icon={DollarSign} description={`${formatCurrency(statistics.pendingPayments)} pending`} />
        <StatCard title="Maintenance" value={statistics.pendingMaintenance} icon={AlertCircle} description="Pending" />
        <StatCard title="Visitors" value={statistics.activeVisitors} icon={Eye} description="Currently in" />
        <StatCard title="Leave" value={statistics.pendingLeaveRequests} icon={Clock} description="Pending requests" />
      </div>

      {/* Main Content - 9 Tabs */}
      <Tabs defaultValue="blocks" className="space-y-4">
        <ScrollArea className="w-full">
          <TabsList className="inline-flex w-auto h-auto gap-1 p-1">
            <TabsTrigger value="blocks" className="text-xs sm:text-sm">Blocks</TabsTrigger>
            <TabsTrigger value="rooms" className="text-xs sm:text-sm">Rooms</TabsTrigger>
            <TabsTrigger value="students" className="text-xs sm:text-sm">Students</TabsTrigger>
            <TabsTrigger value="visitors" className="text-xs sm:text-sm">Visitors</TabsTrigger>
            <TabsTrigger value="leave" className="text-xs sm:text-sm">Leave/Exeat</TabsTrigger>
            <TabsTrigger value="rollcall" className="text-xs sm:text-sm">Roll Call</TabsTrigger>
            <TabsTrigger value="discipline" className="text-xs sm:text-sm">Discipline</TabsTrigger>
            <TabsTrigger value="maintenance" className="text-xs sm:text-sm">Maintenance</TabsTrigger>
            <TabsTrigger value="inventory" className="text-xs sm:text-sm">Inventory</TabsTrigger>
          </TabsList>
        </ScrollArea>

        {/* Blocks Tab */}
        <TabsContent value="blocks" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div><CardTitle>Hostel Blocks</CardTitle><CardDescription>Manage hostel buildings and blocks</CardDescription></div>
                <Button size="sm" onClick={handleAddBlock}><Plus className="h-4 w-4 mr-2" />Add Block</Button>
              </div>
            </CardHeader>
            <CardContent>
              {blocks.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No blocks yet. Add your first hostel block.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {blocks.map((block) => (
                    <div key={block.id} className="relative group">
                      <BlockCard block={block} onView={handleViewBlock} onEdit={handleEditBlock} />
                      <Button size="icon" variant="destructive" className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteBlock(block.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Rooms Tab */}
        <TabsContent value="rooms" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div><CardTitle>Room Allocation</CardTitle><CardDescription>View and manage room assignments</CardDescription></div>
                <Button size="sm" onClick={handleAddRoom}><Plus className="h-4 w-4 mr-2" />Add Room</Button>
              </div>
            </CardHeader>
            <CardContent>
              {rooms.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No rooms yet. Add a block first, then add rooms.</p>
              ) : (
                <div className="space-y-3">
                  {rooms.map((room) => (
                    <div key={room.id} className="p-3 sm:p-4 border rounded-lg hover:bg-accent/50 transition-colors group">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-2 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <BedDouble className="h-4 w-4 text-primary flex-shrink-0" />
                            <h4 className="font-semibold text-sm sm:text-base">{room.roomNumber}</h4>
                            <Badge className={getStatusColor(room.status)} variant="secondary">{room.status}</Badge>
                            <Badge variant="outline">{room.type}</Badge>
                          </div>
                          <div className="text-xs sm:text-sm text-muted-foreground">
                            <p>Floor {room.floor} | Occupancy: {room.occupancy}/{room.capacity} | Fee: {formatCurrency(room.feePerTerm)}/term</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleViewRoom(room)}>View</Button>
                          <Button size="icon" variant="destructive" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteRoom(room.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div><CardTitle>Hostel Students</CardTitle><CardDescription>Manage student accommodations</CardDescription></div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => exportToExcel(students.map(s => ({ Name: s.name, ID: s.studentId, Class: s.class, Block: s.blockName, Room: s.roomNumber, Bed: s.bedNumber, Guardian: s.guardianName, Phone: s.guardianPhone, Payment: s.paymentStatus, Fee: s.feeAmount, Paid: s.amountPaid, Balance: s.balance })), "hostel-students")}>
                    <Download className="h-4 w-4 mr-1" />Export
                  </Button>
                  <Button size="sm" onClick={handleAssignStudent}><UserPlus className="h-4 w-4 mr-1" />Assign</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by name, ID, or room..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
              </div>
              {filteredStudents.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No students assigned to hostel yet.</p>
              ) : (
                <div className="space-y-3">
                  {filteredStudents.map((student) => (
                    <div key={student.id} className="p-3 sm:p-4 border rounded-lg group">
                      <div className="flex flex-col sm:flex-row justify-between gap-3">
                        <div className="space-y-2 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-semibold text-sm sm:text-base">{student.name}</h4>
                            <Badge className={getStatusColor(student.paymentStatus)} variant="secondary">{student.paymentStatus}</Badge>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 text-xs sm:text-sm text-muted-foreground">
                            <p>ID: {student.studentId}</p>
                            <p>Class: {student.class}</p>
                            <p>Room: {student.roomNumber}</p>
                            <p>Block: {student.blockName}</p>
                            <p>Bed: {student.bedNumber}</p>
                            <p>Balance: {formatCurrency(student.balance)}</p>
                          </div>
                        </div>
                        <div className="flex flex-row sm:flex-col gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleViewStudent(student)}>View</Button>
                          <Button size="sm" variant="outline" onClick={() => handlePayment(student)}>Payment</Button>
                          <Button size="icon" variant="destructive" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteStudent(student.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Visitors Tab */}
        <TabsContent value="visitors" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div><CardTitle>Visitor Log</CardTitle><CardDescription>Track all visitors to the hostel</CardDescription></div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => exportToExcel(visitors.map(v => ({ Student: v.studentName, Visitor: v.visitorName, Relationship: v.relationship, Phone: v.visitorPhone, "ID Number": v.visitorIdNumber || "", Purpose: v.purpose, "Check In": v.checkInTime, "Check Out": v.checkOutTime || "Still in", Block: v.blockName })), "visitor-logs")}>
                    <Download className="h-4 w-4 mr-1" />Export
                  </Button>
                  <Button size="sm" onClick={() => setVisitorDialogOpen(true)}><Plus className="h-4 w-4 mr-1" />Log Visitor</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {visitors.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No visitor logs yet.</p>
              ) : (
                <div className="space-y-3">
                  {visitors.map((v) => (
                    <div key={v.id} className="p-3 sm:p-4 border rounded-lg group">
                      <div className="flex flex-col sm:flex-row justify-between gap-3">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <UserCheck className="h-4 w-4 text-primary" />
                            <h4 className="font-semibold text-sm">{v.visitorName}</h4>
                            <Badge variant={v.checkOutTime ? "secondary" : "default"} className="text-xs">
                              {v.checkOutTime ? "Checked Out" : "In Premises"}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
                            <p>Visiting: {v.studentName}</p>
                            <p>Relationship: {v.relationship}</p>
                            <p>Phone: {v.visitorPhone}</p>
                            <p>Purpose: {v.purpose}</p>
                            <p>In: {new Date(v.checkInTime).toLocaleString()}</p>
                            {v.checkOutTime && <p>Out: {new Date(v.checkOutTime).toLocaleString()}</p>}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {!v.checkOutTime && (
                            <Button size="sm" variant="outline" onClick={() => checkOutVisitor(v.id)}>
                              <LogOut className="h-3 w-3 mr-1" />Check Out
                            </Button>
                          )}
                          <Button size="icon" variant="destructive" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteVisitor(v.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Leave/Exeat Tab */}
        <TabsContent value="leave" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div><CardTitle>Leave & Exeat Requests</CardTitle><CardDescription>Manage student leave permissions</CardDescription></div>
                <Button size="sm" onClick={() => setLeaveDialogOpen(true)}><Plus className="h-4 w-4 mr-1" />New Request</Button>
              </div>
            </CardHeader>
            <CardContent>
              {leaveRequests.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No leave requests yet.</p>
              ) : (
                <div className="space-y-3">
                  {leaveRequests.map((req) => (
                    <div key={req.id} className="p-3 sm:p-4 border rounded-lg group">
                      <div className="flex flex-col sm:flex-row justify-between gap-3">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <FileText className="h-4 w-4 text-primary" />
                            <h4 className="font-semibold text-sm">{req.studentName}</h4>
                            <Badge variant="outline" className="capitalize">{req.leaveType}</Badge>
                            <Badge className={getStatusColor(req.status)} variant="secondary">{req.status}</Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
                            <p>Class: {req.studentClass}</p>
                            <p>Block: {req.blockName}</p>
                            <p>Destination: {req.destination}</p>
                            <p>Reason: {req.reason}</p>
                            <p>Depart: {req.departureDate}</p>
                            <p>Return: {req.returnDate}</p>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          {req.status === "pending" && (
                            <>
                              <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => updateLeaveRequest(req.id, { status: "approved", approvedBy: "Admin", approvedAt: new Date().toISOString() })}>
                                <CheckCircle className="h-3 w-3 mr-1" />Approve
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => updateLeaveRequest(req.id, { status: "rejected", rejectionReason: "Not approved" })}>
                                <XCircle className="h-3 w-3 mr-1" />Reject
                              </Button>
                            </>
                          )}
                          {req.status === "approved" && (
                            <Button size="sm" variant="outline" onClick={() => updateLeaveRequest(req.id, { status: "returned", actualReturnDate: new Date().toISOString().split('T')[0] })}>
                              Mark Returned
                            </Button>
                          )}
                          <Button size="icon" variant="destructive" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteLeaveRequest(req.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Roll Call Tab */}
        <TabsContent value="rollcall" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div><CardTitle>Roll Call Records</CardTitle><CardDescription>Morning & night attendance tracking</CardDescription></div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => exportToExcel(rollCalls.map(r => ({ Block: r.blockName, Type: r.rollCallType, Date: r.date, "Conducted By": r.conductedBy, Expected: r.totalExpected, Present: r.totalPresent, Absent: r.totalAbsent })), "roll-calls")}>
                    <Download className="h-4 w-4 mr-1" />Export
                  </Button>
                  <Button size="sm" onClick={() => setRollCallDialogOpen(true)}>
                    <ClipboardCheck className="h-4 w-4 mr-1" />Conduct Roll Call
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {rollCalls.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No roll calls recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {rollCalls.map((rc) => (
                    <div key={rc.id} className="p-3 sm:p-4 border rounded-lg group">
                      <div className="flex flex-col sm:flex-row justify-between gap-3">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <ClipboardCheck className="h-4 w-4 text-primary" />
                            <h4 className="font-semibold text-sm">{rc.blockName}</h4>
                            <Badge variant="outline" className="capitalize">{rc.rollCallType}</Badge>
                            <Badge variant="secondary">{rc.date}</Badge>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            <p>By: {rc.conductedBy} | Present: {rc.totalPresent}/{rc.totalExpected} | Absent: {rc.totalAbsent}</p>
                            {rc.absentees.length > 0 && (
                              <p className="text-destructive mt-1">Absent: {rc.absentees.map(a => a.name).join(", ")}</p>
                            )}
                          </div>
                        </div>
                        <Button size="icon" variant="destructive" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteRollCall(rc.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Discipline Tab */}
        <TabsContent value="discipline" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div><CardTitle>Disciplinary Records</CardTitle><CardDescription>Track student infractions and actions taken</CardDescription></div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => exportToExcel(disciplinary.map(d => ({ Student: d.studentName, Class: d.studentClass, Block: d.blockName, Severity: d.offenceType, Offence: d.offence, Action: d.actionTaken, "Reported By": d.reportedBy, Date: d.incidentDate, Status: d.status })), "disciplinary-records")}>
                    <Download className="h-4 w-4 mr-1" />Export
                  </Button>
                  <Button size="sm" onClick={() => setDisciplinaryDialogOpen(true)}>
                    <Shield className="h-4 w-4 mr-1" />Log Infraction
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {disciplinary.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No disciplinary records.</p>
              ) : (
                <div className="space-y-3">
                  {disciplinary.map((d) => (
                    <div key={d.id} className="p-3 sm:p-4 border rounded-lg group">
                      <div className="flex flex-col sm:flex-row justify-between gap-3">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Shield className="h-4 w-4 text-primary" />
                            <h4 className="font-semibold text-sm">{d.studentName}</h4>
                            <Badge className={getStatusColor(d.offenceType)} variant="secondary">{d.offenceType}</Badge>
                            <Badge className={getStatusColor(d.status)} variant="secondary">{d.status}</Badge>
                          </div>
                          <div className="text-xs text-muted-foreground space-y-0.5">
                            <p>Offence: {d.offence}</p>
                            <p>Action: {d.actionTaken || "None"}</p>
                            <p>By: {d.reportedBy} | Date: {d.incidentDate}</p>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          {d.status === "open" && (
                            <Button size="sm" variant="outline" onClick={() => updateDisciplinary(d.id, { status: "resolved", resolvedBy: "Admin", resolvedAt: new Date().toISOString() })}>
                              Resolve
                            </Button>
                          )}
                          <Button size="icon" variant="destructive" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteDisciplinary(d.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Maintenance Tab */}
        <TabsContent value="maintenance" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div><CardTitle>Maintenance Requests</CardTitle><CardDescription>Track and manage facility maintenance</CardDescription></div>
                <Button size="sm" onClick={handleNewMaintenance}><Plus className="h-4 w-4 mr-2" />New Request</Button>
              </div>
            </CardHeader>
            <CardContent>
              {maintenance.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No maintenance requests.</p>
              ) : (
                <div className="space-y-3">
                  {maintenance.map((request) => (
                    <div key={request.id} className="p-3 sm:p-4 border rounded-lg group">
                      <div className="flex flex-col sm:flex-row justify-between gap-3">
                        <div className="space-y-2 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Wrench className="h-4 w-4 text-primary flex-shrink-0" />
                            <h4 className="font-semibold text-sm sm:text-base">{request.title}</h4>
                            <Badge className={getStatusColor(request.status)} variant="secondary">{request.status}</Badge>
                            <Badge variant="outline">{request.priority}</Badge>
                          </div>
                          <div className="text-xs sm:text-sm text-muted-foreground space-y-1">
                            <p>{request.description}</p>
                            <p>{request.blockName} {request.roomNumber && `- ${request.roomNumber}`}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleUpdateMaintenance(request)}>Update</Button>
                          <Button size="icon" variant="destructive" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteMaintenance(request.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Inventory Tab */}
        <TabsContent value="inventory" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div><CardTitle>Hostel Inventory</CardTitle><CardDescription>Track furniture, bedding, and supplies</CardDescription></div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => exportToExcel(inventory.map(i => ({ Item: i.itemName, Category: i.category, Quantity: i.quantity, "Min Qty": i.minQuantity, Condition: i.condition, Location: i.location || "" })), "hostel-inventory")}>
                    <Download className="h-4 w-4 mr-1" />Export
                  </Button>
                  <Button size="sm" onClick={handleAddInventory}><Plus className="h-4 w-4 mr-1" />Add Item</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {inventory.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No inventory items yet.</p>
              ) : (
                <div className="space-y-3">
                  {inventory.map((item) => (
                    <div key={item.id} className="p-3 sm:p-4 border rounded-lg group">
                      <div className="flex flex-col sm:flex-row justify-between gap-3">
                        <div className="space-y-2 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Package className="h-4 w-4 text-primary flex-shrink-0" />
                            <h4 className="font-semibold text-sm sm:text-base">{item.itemName}</h4>
                            <Badge variant="outline">{item.category}</Badge>
                            {item.quantity < item.minQuantity && <Badge variant="destructive" className="text-xs">Low Stock</Badge>}
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm text-muted-foreground">
                            <p>Qty: {item.quantity} (Min: {item.minQuantity})</p>
                            <p>Condition: {item.condition}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleUpdateInventory(item)}>Update</Button>
                          <Button size="icon" variant="destructive" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteInventory(item.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <BlockDialog open={blockDialogOpen} onOpenChange={setBlockDialogOpen} block={selectedBlock} onSave={handleSaveBlock} />
      <BlockViewDialog open={blockViewOpen} onOpenChange={setBlockViewOpen} block={selectedBlock} />
      <RoomDialog open={roomDialogOpen} onOpenChange={setRoomDialogOpen} room={selectedRoom} blocks={blocks} onSave={handleSaveRoom} />
      <RoomViewDialog open={roomViewOpen} onOpenChange={setRoomViewOpen} room={selectedRoom} />
      <StudentDialog open={studentDialogOpen} onOpenChange={setStudentDialogOpen} student={selectedStudent} blocks={blocks} rooms={rooms} onSave={handleSaveStudent} mode={studentDialogMode} />
      <MaintenanceDialog open={maintenanceDialogOpen} onOpenChange={setMaintenanceDialogOpen} request={selectedMaintenance} blocks={blocks} onSave={handleSaveMaintenance} mode={maintenanceMode} />
      <InventoryDialog open={inventoryDialogOpen} onOpenChange={setInventoryDialogOpen} item={selectedInventory} blocks={blocks} onSave={handleSaveInventory} />
      <VisitorLogDialog open={visitorDialogOpen} onOpenChange={setVisitorDialogOpen} blocks={blocks} students={students} onSave={addVisitor} />
      <LeaveRequestDialog open={leaveDialogOpen} onOpenChange={setLeaveDialogOpen} students={students} onSave={addLeaveRequest} />
      <RollCallDialog open={rollCallDialogOpen} onOpenChange={setRollCallDialogOpen} blocks={blocks} students={students} onSave={addRollCall} />
      <DisciplinaryDialog open={disciplinaryDialogOpen} onOpenChange={setDisciplinaryDialogOpen} students={students} onSave={addDisciplinary} />
    </div>
  );
};

const HostelIndex = () => {
  // TODO: Get schoolId from auth context - for now pass undefined and the hook handles it
  return (
    <HostelProvider>
      <HostelContent />
    </HostelProvider>
  );
};

export default HostelIndex;
