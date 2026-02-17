import { useState } from "react";
import { HostelProvider, useHostel } from "../contexts/HostelContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "../components/StatCard";
import { BlockCard } from "../components/BlockCard";
import { BlockDialog } from "../components/BlockDialog";
import { BlockViewDialog } from "../components/BlockViewDialog";
import { RoomDialog } from "../components/RoomDialog";
import { RoomViewDialog } from "../components/RoomViewDialog";
import { StudentDialog } from "../components/StudentDialog";
import { MaintenanceDialog } from "../components/MaintenanceDialog";
import { InventoryDialog } from "../components/InventoryDialog";
import { HostelBlock, Room, HostelStudent, MaintenanceRequest, HostelInventory } from "../types";
import {
  Building2, Users, Bed, DollarSign, AlertCircle, Search, Plus, UserPlus, Wrench, Package, BedDouble,
} from "lucide-react";
import { formatCurrency, getStatusColor } from "../lib/utils";
import { useToast } from "@/hooks/use-toast";

const HostelContent = () => {
  const { blocks, rooms, students, maintenance, inventory, statistics, addBlock, updateBlock, addRoom, updateRoom, assignStudent, updateStudent, addMaintenance, updateMaintenance, addInventory, updateInventory } = useHostel();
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

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.studentId.includes(searchQuery) ||
      student.roomNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingMaintenance = maintenance.filter((m) => m.status === "pending" || m.status === "in-progress");

  // Block handlers
  const handleAddBlock = () => { setSelectedBlock(null); setBlockDialogOpen(true); };
  const handleViewBlock = (block: HostelBlock) => { setSelectedBlock(block); setBlockViewOpen(true); };
  const handleEditBlock = (block: HostelBlock) => { setSelectedBlock(block); setBlockDialogOpen(true); };
  const handleSaveBlock = (data: any) => {
    if (data.id) { updateBlock(data.id, data); toast({ title: "Block updated successfully" }); }
    else { addBlock(data); toast({ title: "Block added successfully" }); }
  };

  // Room handlers
  const handleAddRoom = () => { setSelectedRoom(null); setRoomDialogOpen(true); };
  const handleViewRoom = (room: Room) => { setSelectedRoom(room); setRoomViewOpen(true); };
  const handleSaveRoom = (data: any) => {
    if (data.id) { updateRoom(data.id, data); toast({ title: "Room updated successfully" }); }
    else { addRoom(data); toast({ title: "Room added successfully" }); }
  };

  // Student handlers
  const handleAssignStudent = () => { setSelectedStudent(null); setStudentDialogMode("assign"); setStudentDialogOpen(true); };
  const handleViewStudent = (student: HostelStudent) => { setSelectedStudent(student); setStudentDialogMode("view"); setStudentDialogOpen(true); };
  const handlePayment = (student: HostelStudent) => { setSelectedStudent(student); setStudentDialogMode("payment"); setStudentDialogOpen(true); };
  const handleSaveStudent = (data: any) => {
    if (data.id) { updateStudent(data.id, data); toast({ title: "Student updated successfully" }); }
    else { assignStudent(data); toast({ title: "Student assigned successfully" }); }
  };

  // Maintenance handlers
  const handleNewMaintenance = () => { setSelectedMaintenance(null); setMaintenanceMode("create"); setMaintenanceDialogOpen(true); };
  const handleUpdateMaintenance = (req: MaintenanceRequest) => { setSelectedMaintenance(req); setMaintenanceMode("update"); setMaintenanceDialogOpen(true); };
  const handleSaveMaintenance = (data: any) => {
    if (data.id) { updateMaintenance(data.id, data); toast({ title: "Request updated successfully" }); }
    else { addMaintenance(data); toast({ title: "Request submitted successfully" }); }
  };

  // Inventory handlers
  const handleAddInventory = () => { setSelectedInventory(null); setInventoryDialogOpen(true); };
  const handleUpdateInventory = (item: HostelInventory) => { setSelectedInventory(item); setInventoryDialogOpen(true); };
  const handleSaveInventory = (data: any) => {
    if (data.id) { updateInventory(data.id, data); toast({ title: "Item updated successfully" }); }
    else { addInventory(data); toast({ title: "Item added successfully" }); }
  };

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
            <p className="text-sm text-muted-foreground">Manage boarding facilities and students</p>
          </div>
        </div>
        <Button className="w-full sm:w-auto" onClick={handleAssignStudent}>
          <UserPlus className="h-4 w-4 mr-2" />
          Assign Student
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard title="Total Capacity" value={statistics.totalCapacity} icon={Bed} description={`${statistics.availableBeds} available beds`} />
        <StatCard title="Current Occupancy" value={`${statistics.occupancyRate}%`} icon={Users} description={`${statistics.totalOccupancy} students`} />
        <StatCard title="Total Revenue" value={formatCurrency(statistics.totalRevenue)} icon={DollarSign} description={`${formatCurrency(statistics.pendingPayments)} pending`} />
        <StatCard title="Maintenance" value={statistics.pendingMaintenance} icon={AlertCircle} description="Pending requests" />
      </div>

      {/* Main Content */}
      <Tabs defaultValue="blocks" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto gap-1">
          <TabsTrigger value="blocks" className="text-xs sm:text-sm">Blocks</TabsTrigger>
          <TabsTrigger value="rooms" className="text-xs sm:text-sm">Rooms</TabsTrigger>
          <TabsTrigger value="students" className="text-xs sm:text-sm">Students</TabsTrigger>
          <TabsTrigger value="maintenance" className="text-xs sm:text-sm">Maintenance</TabsTrigger>
          <TabsTrigger value="inventory" className="text-xs sm:text-sm">Inventory</TabsTrigger>
        </TabsList>

        {/* Blocks Tab */}
        <TabsContent value="blocks" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>Hostel Blocks</CardTitle>
                  <CardDescription>Manage hostel buildings and blocks</CardDescription>
                </div>
                <Button size="sm" className="w-full sm:w-auto" onClick={handleAddBlock}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Block
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {blocks.map((block) => (
                  <BlockCard key={block.id} block={block} onView={handleViewBlock} onEdit={handleEditBlock} />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Rooms Tab */}
        <TabsContent value="rooms" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>Room Allocation</CardTitle>
                  <CardDescription>View and manage room assignments</CardDescription>
                </div>
                <Button size="sm" className="w-full sm:w-auto" onClick={handleAddRoom}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Room
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {rooms.map((room) => (
                  <div key={room.id} className="p-3 sm:p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <BedDouble className="h-4 w-4 text-primary flex-shrink-0" />
                          <h4 className="font-semibold text-sm sm:text-base">{room.roomNumber}</h4>
                          <Badge className={getStatusColor(room.status)} variant="secondary">{room.status}</Badge>
                          <Badge variant="outline">{room.type}</Badge>
                        </div>
                        <div className="text-xs sm:text-sm text-muted-foreground">
                          <p>{room.blockName} - Floor {room.floor}</p>
                          <p>Occupancy: {room.occupancy}/{room.capacity} beds</p>
                          <p>Fee: {formatCurrency(room.feePerTerm)}/term</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" className="sm:self-start" onClick={() => handleViewRoom(room)}>
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>Hostel Students</CardTitle>
                  <CardDescription>Manage student accommodations</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by name, ID, or room..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
              </div>
              <div className="space-y-3">
                {filteredStudents.map((student) => (
                  <div key={student.id} className="p-3 sm:p-4 border rounded-lg">
                    <div className="flex flex-col sm:flex-row justify-between gap-3">
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-sm sm:text-base">{student.name}</h4>
                          <Badge className={getStatusColor(student.paymentStatus)} variant="secondary">{student.paymentStatus}</Badge>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs sm:text-sm text-muted-foreground">
                          <p>ID: {student.studentId}</p>
                          <p>Class: {student.class}</p>
                          <p>Room: {student.roomNumber}</p>
                          <p>Bed: {student.bedNumber}</p>
                          <p>Block: {student.blockName}</p>
                          <p>Balance: {formatCurrency(student.balance)}</p>
                        </div>
                      </div>
                      <div className="flex flex-row sm:flex-col gap-2">
                        <Button size="sm" variant="outline" className="flex-1 sm:flex-initial" onClick={() => handleViewStudent(student)}>
                          View
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1 sm:flex-initial" onClick={() => handlePayment(student)}>
                          Payment
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Maintenance Tab */}
        <TabsContent value="maintenance" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>Maintenance Requests</CardTitle>
                  <CardDescription>Track and manage facility maintenance</CardDescription>
                </div>
                <Button size="sm" className="w-full sm:w-auto" onClick={handleNewMaintenance}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Request
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {maintenance.map((request) => (
                  <div key={request.id} className="p-3 sm:p-4 border rounded-lg">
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
                          <p>Reported: {new Date(request.reportedDate).toLocaleDateString()}</p>
                          {request.estimatedCost && <p>Est. Cost: {formatCurrency(request.estimatedCost)}</p>}
                        </div>
                      </div>
                      <Button size="sm" variant="outline" className="sm:self-start" onClick={() => handleUpdateMaintenance(request)}>
                        Update
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Inventory Tab */}
        <TabsContent value="inventory" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>Hostel Inventory</CardTitle>
                  <CardDescription>Track furniture, bedding, and supplies</CardDescription>
                </div>
                <Button size="sm" className="w-full sm:w-auto" onClick={handleAddInventory}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {inventory.map((item) => (
                  <div key={item.id} className="p-3 sm:p-4 border rounded-lg">
                    <div className="flex flex-col sm:flex-row justify-between gap-3">
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Package className="h-4 w-4 text-primary flex-shrink-0" />
                          <h4 className="font-semibold text-sm sm:text-base">{item.itemName}</h4>
                          <Badge variant="outline">{item.category}</Badge>
                          {item.quantity < item.minQuantity && <Badge variant="destructive" className="text-xs">Low Stock</Badge>}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm text-muted-foreground">
                          <p>Quantity: {item.quantity}</p>
                          <p>Min: {item.minQuantity}</p>
                          <p>Condition: {item.condition}</p>
                          {item.location && <p>Location: {item.location}</p>}
                        </div>
                      </div>
                      <Button size="sm" variant="outline" className="sm:self-start" onClick={() => handleUpdateInventory(item)}>
                        Update
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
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
    </div>
  );
};

const HostelIndex = () => {
  return (
    <HostelProvider>
      <HostelContent />
    </HostelProvider>
  );
};

export default HostelIndex;
