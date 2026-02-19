import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Search, Filter, Download, Upload, User, ChevronUp, ChevronDown, Eye, Edit, FileText, Heart, Shield, GraduationCap, CreditCard, UserCheck, X, AlertTriangle, CheckCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { useStudentInfo } from "../contexts/StudentInfoContext";
import type { StudentProfile, StudentStatus } from "../types/student-info";
import { toast } from "sonner";
import ImportDialog from "./ImportDialog";

const statusColors: Record<StudentStatus, string> = {
  active: "bg-emerald-500/10 text-emerald-600 border-emerald-300",
  graduated: "bg-blue-500/10 text-blue-600 border-blue-300",
  suspended: "bg-red-500/10 text-red-600 border-red-300",
  transferred: "bg-amber-500/10 text-amber-600 border-amber-300",
  withdrawn: "bg-gray-500/10 text-gray-600 border-gray-300",
};

const ITEMS_PER_PAGE = 10;

const StudentTable = () => {
  const {
    filteredStudents,
    filters,
    setFilters,
    classes,
    selectedStudent,
    setSelectedStudent,
    updateStudent,
    updateStudentStatus,
    addAuditLog,
    stats,
    addStudents,
  } = useStudentInfo();

  const [showFilters, setShowFilters] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState<Partial<StudentProfile>>({});
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusChange, setStatusChange] = useState<{ status: StudentStatus; reason: string }>({ status: 'active', reason: '' });
  const [importOpen, setImportOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const uniqueDepartments = useMemo(() => [...new Set(classes.map(c => c.department))], [classes]);
  const uniqueClasses = useMemo(() => [...new Set(classes.map(c => c.className))], [classes]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / ITEMS_PER_PAGE));
  const paginatedStudents = filteredStudents.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  // Reset page when filters change
  useMemo(() => { setCurrentPage(1); }, [filters]);

  const handleSort = (field: typeof filters.sortBy) => {
    setFilters(prev => ({
      ...prev,
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === 'asc' ? 'desc' : 'asc',
    }));
  };

  const SortIcon = ({ field }: { field: typeof filters.sortBy }) => {
    if (filters.sortBy !== field) return null;
    return filters.sortOrder === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />;
  };

  const openProfile = (student: StudentProfile) => {
    setSelectedStudent(student);
    setEditMode(false);
    setEditData({});
    setProfileOpen(true);
    addAuditLog({ staffName: 'Current User', staffRole: 'Admin', action: 'Viewed student profile', details: `Viewed ${student.firstName} ${student.lastName} (${student.studentId})`, studentId: student.id, category: 'access' });
  };

  const startEdit = () => {
    if (!selectedStudent) return;
    setEditData({
      firstName: selectedStudent.firstName,
      lastName: selectedStudent.lastName,
      middleName: selectedStudent.middleName,
      phone: selectedStudent.phone,
      email: selectedStudent.email,
      address: selectedStudent.address,
      className: selectedStudent.className,
      department: selectedStudent.department,
      religion: selectedStudent.religion,
      language: selectedStudent.language,
    });
    setEditMode(true);
  };

  const saveEdit = () => {
    if (!selectedStudent) return;
    updateStudent(selectedStudent.id, editData);
    addAuditLog({ staffName: 'Current User', staffRole: 'Admin', action: 'Updated profile', details: `Updated profile for ${selectedStudent.firstName} ${selectedStudent.lastName}`, studentId: selectedStudent.id, category: 'profile' });
    setEditMode(false);
    toast.success('Student profile updated successfully');
  };

  const handleStatusChange = () => {
    if (!selectedStudent || !statusChange.reason.trim()) {
      toast.error('Please provide a reason');
      return;
    }
    updateStudentStatus(selectedStudent.id, statusChange.status, statusChange.reason);
    setStatusDialogOpen(false);
    toast.success(`Student status changed to ${statusChange.status}`);
  };

  const handleExport = () => {
    const headers = ['Student ID', 'Name', 'Gender', 'Class', 'Department', 'Status', 'Admission Date', 'Attendance %'];
    const rows = filteredStudents.map(s => [
      s.studentId, `${s.lastName} ${s.firstName} ${s.middleName}`, s.gender, s.className, s.department, s.status, s.admissionDate, s.attendancePercentage
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students_export.csv';
    a.click();
    URL.revokeObjectURL(url);
    addAuditLog({ staffName: 'Current User', staffRole: 'Admin', action: 'Exported data', details: `Exported ${filteredStudents.length} student records to CSV`, category: 'access' });
    toast.success(`Exported ${filteredStudents.length} records`);
  };

  const handleImport = (rows: any[]) => {
    const newStudents: StudentProfile[] = rows.map((row, i) => ({
      id: `imp_${Date.now()}_${i}`,
      studentId: `STD/${new Date().getFullYear()}/${String(stats.total + i + 1).padStart(3, '0')}`,
      firstName: row.firstName || '',
      lastName: row.lastName || '',
      middleName: row.middleName || '',
      gender: row.gender as 'Male' | 'Female',
      dateOfBirth: row.dateOfBirth || '',
      placeOfBirth: row.placeOfBirth || '',
      nationality: row.nationality || 'Nigerian',
      stateOfOrigin: row.stateOfOrigin || '',
      lga: row.lga || '',
      religion: row.religion || '',
      language: row.language || 'English',
      address: row.address || '',
      phone: row.phone || '',
      email: row.email || '',
      photo: null,
      className: row.className || '',
      department: row.department || '',
      admissionDate: new Date().toISOString().split('T')[0],
      admissionNumber: row.admissionNumber || '',
      status: 'active' as const,
      previousSchool: row.previousSchool || '',
      guardians: [],
      medicalRecord: { id: `m_${Date.now()}_${i}`, bloodGroup: '', genotype: '', allergies: [], conditions: [], medications: [], emergencyContact: '', emergencyPhone: '', lastCheckupDate: '', notes: '' },
      documents: [],
      academicRecords: [],
      paymentHistory: [],
      attendancePercentage: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastModifiedBy: 'Import',
    }));
    addStudents(newStudents);
    addAuditLog({ staffName: 'Current User', staffRole: 'Admin', action: 'Bulk import', details: `Imported ${newStudents.length} student records from CSV`, category: 'access' });
  };

  const resetFilters = () => {
    setFilters({ search: '', status: 'all', className: '', department: '', gender: '', sortBy: 'name', sortOrder: 'asc' });
  };

  return (
    <div className="space-y-4">
      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, ID, class..."
            value={filters.search}
            onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="h-4 w-4 mr-2" />Filters
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />Export
          </Button>
          <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
            <Upload className="h-4 w-4 mr-2" />Import
          </Button>
        </div>
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <Select value={filters.status} onValueChange={v => setFilters(prev => ({ ...prev, status: v as any }))}>
                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="graduated">Graduated</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                  <SelectItem value="transferred">Transferred</SelectItem>
                  <SelectItem value="withdrawn">Withdrawn</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filters.className || "all_classes"} onValueChange={v => setFilters(prev => ({ ...prev, className: v === 'all_classes' ? '' : v }))}>
                <SelectTrigger><SelectValue placeholder="Class" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_classes">All Classes</SelectItem>
                  {uniqueClasses.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filters.department || "all_depts"} onValueChange={v => setFilters(prev => ({ ...prev, department: v === 'all_depts' ? '' : v }))}>
                <SelectTrigger><SelectValue placeholder="Department" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_depts">All Departments</SelectItem>
                  {uniqueDepartments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filters.gender || "all_genders"} onValueChange={v => setFilters(prev => ({ ...prev, gender: v === 'all_genders' ? '' : v }))}>
                <SelectTrigger><SelectValue placeholder="Gender" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_genders">All Genders</SelectItem>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="ghost" size="sm" onClick={resetFilters}>Reset</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Info */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filteredStudents.length)} of {filteredStudents.length} students</span>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="cursor-pointer select-none" onClick={() => handleSort('studentId')}>
                    <div className="flex items-center gap-1">Student ID <SortIcon field="studentId" /></div>
                  </TableHead>
                  <TableHead className="cursor-pointer select-none" onClick={() => handleSort('name')}>
                    <div className="flex items-center gap-1">Full Name <SortIcon field="name" /></div>
                  </TableHead>
                  <TableHead className="hidden md:table-cell">Gender</TableHead>
                  <TableHead className="cursor-pointer select-none hidden sm:table-cell" onClick={() => handleSort('className')}>
                    <div className="flex items-center gap-1">Class <SortIcon field="className" /></div>
                  </TableHead>
                  <TableHead className="hidden lg:table-cell">Department</TableHead>
                  <TableHead className="hidden lg:table-cell">Attendance</TableHead>
                  <TableHead className="cursor-pointer select-none" onClick={() => handleSort('status')}>
                    <div className="flex items-center gap-1">Status <SortIcon field="status" /></div>
                  </TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedStudents.map(student => (
                  <TableRow key={student.id} className="cursor-pointer hover:bg-muted/50" onClick={() => openProfile(student)}>
                    <TableCell className="font-mono text-xs">{student.studentId}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <User className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{student.lastName} {student.firstName}</p>
                          <p className="text-xs text-muted-foreground">{student.admissionNumber}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{student.gender}</TableCell>
                    <TableCell className="hidden sm:table-cell">{student.className}</TableCell>
                    <TableCell className="hidden lg:table-cell">{student.department}</TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-secondary rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${student.attendancePercentage >= 90 ? 'bg-emerald-500' : student.attendancePercentage >= 75 ? 'bg-amber-500' : 'bg-red-500'}`}
                            style={{ width: `${student.attendancePercentage}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium">{student.attendancePercentage}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusColors[student.status]}>{student.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openProfile(student)}>
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredStudents.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                      No students found matching your criteria
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <p className="text-xs text-muted-foreground">Page {currentPage} of {totalPages}</p>
              <div className="flex gap-1">
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let page: number;
                  if (totalPages <= 5) {
                    page = i + 1;
                  } else if (currentPage <= 3) {
                    page = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    page = totalPages - 4 + i;
                  } else {
                    page = currentPage - 2 + i;
                  }
                  return (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </Button>
                  );
                })}
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Import Dialog */}
      <ImportDialog open={importOpen} onOpenChange={setImportOpen} onImport={handleImport} />

      {/* Student Profile Dialog */}
      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0">
          {selectedStudent && (
            <>
              <DialogHeader className="p-6 pb-0">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <DialogTitle className="text-xl">{selectedStudent.lastName} {selectedStudent.firstName} {selectedStudent.middleName}</DialogTitle>
                      <p className="text-sm text-muted-foreground">{selectedStudent.studentId} • {selectedStudent.className} • {selectedStudent.department}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className={statusColors[selectedStudent.status]}>{selectedStudent.status}</Badge>
                        <Badge variant="outline">Adm: {selectedStudent.admissionNumber}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {!editMode ? (
                      <>
                        <Button variant="outline" size="sm" onClick={startEdit}><Edit className="h-3.5 w-3.5 mr-1" />Edit</Button>
                        <Button variant="outline" size="sm" onClick={() => { setStatusChange({ status: selectedStudent.status === 'active' ? 'suspended' : 'active', reason: '' }); setStatusDialogOpen(true); }}>
                          <Shield className="h-3.5 w-3.5 mr-1" />Status
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button size="sm" onClick={saveEdit}><CheckCircle className="h-3.5 w-3.5 mr-1" />Save</Button>
                        <Button variant="ghost" size="sm" onClick={() => setEditMode(false)}><X className="h-3.5 w-3.5 mr-1" />Cancel</Button>
                      </>
                    )}
                  </div>
                </div>
              </DialogHeader>

              <ScrollArea className="h-[60vh]">
                <div className="p-6 pt-4">
                  <Tabs defaultValue="personal">
                    <TabsList className="grid grid-cols-6 w-full">
                      <TabsTrigger value="personal" className="text-xs"><User className="h-3 w-3 mr-1" />Personal</TabsTrigger>
                      <TabsTrigger value="guardians" className="text-xs"><UserCheck className="h-3 w-3 mr-1" />Guardians</TabsTrigger>
                      <TabsTrigger value="medical" className="text-xs"><Heart className="h-3 w-3 mr-1" />Medical</TabsTrigger>
                      <TabsTrigger value="academic" className="text-xs"><GraduationCap className="h-3 w-3 mr-1" />Academic</TabsTrigger>
                      <TabsTrigger value="finance" className="text-xs"><CreditCard className="h-3 w-3 mr-1" />Finance</TabsTrigger>
                      <TabsTrigger value="documents" className="text-xs"><FileText className="h-3 w-3 mr-1" />Docs</TabsTrigger>
                    </TabsList>

                    {/* Personal Tab */}
                    <TabsContent value="personal" className="mt-4 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {editMode ? (
                          <>
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-muted-foreground">First Name</label>
                              <Input value={editData.firstName || ''} onChange={e => setEditData(prev => ({ ...prev, firstName: e.target.value }))} />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-muted-foreground">Last Name</label>
                              <Input value={editData.lastName || ''} onChange={e => setEditData(prev => ({ ...prev, lastName: e.target.value }))} />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-muted-foreground">Middle Name</label>
                              <Input value={editData.middleName || ''} onChange={e => setEditData(prev => ({ ...prev, middleName: e.target.value }))} />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-muted-foreground">Phone</label>
                              <Input value={editData.phone || ''} onChange={e => setEditData(prev => ({ ...prev, phone: e.target.value }))} />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-muted-foreground">Email</label>
                              <Input value={editData.email || ''} onChange={e => setEditData(prev => ({ ...prev, email: e.target.value }))} />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-muted-foreground">Address</label>
                              <Input value={editData.address || ''} onChange={e => setEditData(prev => ({ ...prev, address: e.target.value }))} />
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-muted-foreground">Class</label>
                              <Select value={editData.className} onValueChange={v => setEditData(prev => ({ ...prev, className: v }))}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  {uniqueClasses.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs font-medium text-muted-foreground">Department</label>
                              <Select value={editData.department} onValueChange={v => setEditData(prev => ({ ...prev, department: v }))}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  {uniqueDepartments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                          </>
                        ) : (
                          <>
                            <InfoField label="Date of Birth" value={selectedStudent.dateOfBirth} />
                            <InfoField label="Gender" value={selectedStudent.gender} />
                            <InfoField label="Place of Birth" value={selectedStudent.placeOfBirth} />
                            <InfoField label="Nationality" value={selectedStudent.nationality} />
                            <InfoField label="State of Origin" value={selectedStudent.stateOfOrigin} />
                            <InfoField label="LGA" value={selectedStudent.lga} />
                            <InfoField label="Religion" value={selectedStudent.religion} />
                            <InfoField label="Language" value={selectedStudent.language} />
                            <InfoField label="Phone" value={selectedStudent.phone} />
                            <InfoField label="Email" value={selectedStudent.email} />
                            <InfoField label="Address" value={selectedStudent.address} className="md:col-span-2" />
                            <Separator className="md:col-span-3" />
                            <InfoField label="Class" value={selectedStudent.className} />
                            <InfoField label="Department" value={selectedStudent.department} />
                            <InfoField label="Admission Date" value={selectedStudent.admissionDate} />
                            <InfoField label="Admission Number" value={selectedStudent.admissionNumber} />
                            <InfoField label="Previous School" value={selectedStudent.previousSchool} />
                            <InfoField label="Attendance" value={`${selectedStudent.attendancePercentage}%`} />
                          </>
                        )}
                      </div>
                    </TabsContent>

                    {/* Guardians Tab */}
                    <TabsContent value="guardians" className="mt-4 space-y-4">
                      {selectedStudent.guardians.length > 0 ? selectedStudent.guardians.map(g => (
                        <Card key={g.id}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <UserCheck className="h-4 w-4 text-primary" />
                                <span className="font-semibold">{g.fullName}</span>
                                <Badge variant="outline">{g.relationship}</Badge>
                                {g.isPrimary && <Badge className="bg-primary text-primary-foreground">Primary</Badge>}
                              </div>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              <InfoField label="Phone" value={g.phone} />
                              <InfoField label="Email" value={g.email} />
                              <InfoField label="Occupation" value={g.occupation} />
                              <InfoField label="Address" value={g.address} className="md:col-span-3" />
                            </div>
                          </CardContent>
                        </Card>
                      )) : (
                        <p className="text-center text-muted-foreground py-8">No guardian records available</p>
                      )}
                    </TabsContent>

                    {/* Medical Tab */}
                    <TabsContent value="medical" className="mt-4 space-y-4">
                      <Card>
                        <CardContent className="p-4">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <InfoField label="Blood Group" value={selectedStudent.medicalRecord.bloodGroup} />
                            <InfoField label="Genotype" value={selectedStudent.medicalRecord.genotype} />
                            <InfoField label="Last Checkup" value={selectedStudent.medicalRecord.lastCheckupDate} />
                            <InfoField label="Emergency Contact" value={selectedStudent.medicalRecord.emergencyContact} />
                            <InfoField label="Emergency Phone" value={selectedStudent.medicalRecord.emergencyPhone} />
                          </div>
                          <Separator className="my-4" />
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">Allergies</p>
                              <div className="flex flex-wrap gap-1">
                                {selectedStudent.medicalRecord.allergies.length > 0
                                  ? selectedStudent.medicalRecord.allergies.map(a => <Badge key={a} variant="outline" className="bg-red-500/10 text-red-600 border-red-300">{a}</Badge>)
                                  : <span className="text-sm text-muted-foreground">None</span>}
                              </div>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">Conditions</p>
                              <div className="flex flex-wrap gap-1">
                                {selectedStudent.medicalRecord.conditions.length > 0
                                  ? selectedStudent.medicalRecord.conditions.map(c => <Badge key={c} variant="outline">{c}</Badge>)
                                  : <span className="text-sm text-muted-foreground">None</span>}
                              </div>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">Medications</p>
                              <div className="flex flex-wrap gap-1">
                                {selectedStudent.medicalRecord.medications.length > 0
                                  ? selectedStudent.medicalRecord.medications.map(m => <Badge key={m} variant="outline">{m}</Badge>)
                                  : <span className="text-sm text-muted-foreground">None</span>}
                              </div>
                            </div>
                          </div>
                          {selectedStudent.medicalRecord.notes && (
                            <>
                              <Separator className="my-4" />
                              <div>
                                <p className="text-xs font-medium text-muted-foreground mb-1">Notes</p>
                                <p className="text-sm bg-secondary p-3 rounded-md">{selectedStudent.medicalRecord.notes}</p>
                              </div>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    </TabsContent>

                    {/* Academic Tab */}
                    <TabsContent value="academic" className="mt-4 space-y-4">
                      {selectedStudent.academicRecords.length > 0 ? selectedStudent.academicRecords.map(record => (
                        <Card key={record.id}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-3">
                              <p className="font-semibold text-sm">{record.session} - {record.term}</p>
                              <div className="flex gap-2">
                                <Badge variant="outline">Avg: {record.average.toFixed(1)}%</Badge>
                                <Badge variant="outline">Pos: {record.position}/{record.totalStudents}</Badge>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                              {record.subjects.map(subj => (
                                <div key={subj.name} className="flex items-center justify-between p-2 rounded bg-secondary text-sm">
                                  <span>{subj.name}</span>
                                  <div className="flex items-center gap-1">
                                    <span className="font-mono">{subj.score}</span>
                                    <Badge variant="outline" className={subj.grade === 'A' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-300' : subj.grade === 'B' ? 'bg-blue-500/10 text-blue-600 border-blue-300' : 'bg-amber-500/10 text-amber-600 border-amber-300'}>{subj.grade}</Badge>
                                  </div>
                                </div>
                              ))}
                            </div>
                            <p className="text-xs text-muted-foreground mt-3 italic">"{record.teacherRemarks}"</p>
                          </CardContent>
                        </Card>
                      )) : (
                        <p className="text-center text-muted-foreground py-8">No academic records available</p>
                      )}
                    </TabsContent>

                    {/* Finance Tab */}
                    <TabsContent value="finance" className="mt-4 space-y-3">
                      {selectedStudent.paymentHistory.length > 0 ? selectedStudent.paymentHistory.map(p => (
                        <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                          <div>
                            <p className="font-medium text-sm">{p.term}</p>
                            <p className="text-xs text-muted-foreground">{p.description} • {p.date || 'Not paid'}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-sm">₦{p.amount.toLocaleString()}</p>
                            {p.balance > 0 && <p className="text-xs text-destructive">Bal: ₦{p.balance.toLocaleString()}</p>}
                            <Badge variant="outline" className={p.status === 'paid' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-300' : p.status === 'partial' ? 'bg-amber-500/10 text-amber-600 border-amber-300' : 'bg-red-500/10 text-red-600 border-red-300'}>{p.status}</Badge>
                          </div>
                        </div>
                      )) : (
                        <p className="text-center text-muted-foreground py-8">No payment records available</p>
                      )}
                    </TabsContent>

                    {/* Documents Tab */}
                    <TabsContent value="documents" className="mt-4 space-y-3">
                      <div className="flex justify-end mb-2">
                        <Button variant="outline" size="sm" onClick={() => toast.info('Document upload coming soon')}>
                          <Upload className="h-3.5 w-3.5 mr-1" />Upload Document
                        </Button>
                      </div>
                      {selectedStudent.documents.length > 0 ? selectedStudent.documents.map(doc => (
                        <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-primary" />
                            <div>
                              <p className="font-medium text-sm">{doc.name}</p>
                              <p className="text-xs text-muted-foreground">{doc.type.replace(/_/g, ' ')} • {doc.fileSize} • Uploaded {doc.uploadedAt}</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm"><Download className="h-3.5 w-3.5" /></Button>
                        </div>
                      )) : (
                        <p className="text-center text-muted-foreground py-8">No documents available</p>
                      )}
                    </TabsContent>
                  </Tabs>
                </div>
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Status Change Dialog */}
      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Change Student Status
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">New Status</label>
              <Select value={statusChange.status} onValueChange={v => setStatusChange(prev => ({ ...prev, status: v as StudentStatus }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                  <SelectItem value="graduated">Graduated</SelectItem>
                  <SelectItem value="transferred">Transferred</SelectItem>
                  <SelectItem value="withdrawn">Withdrawn</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Reason</label>
              <Input
                placeholder="Provide reason for status change..."
                value={statusChange.reason}
                onChange={e => setStatusChange(prev => ({ ...prev, reason: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleStatusChange}>Confirm Change</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const InfoField = ({ label, value, className }: { label: string; value: string; className?: string }) => (
  <div className={className}>
    <p className="text-xs font-medium text-muted-foreground">{label}</p>
    <p className="text-sm font-medium">{value || '-'}</p>
  </div>
);

export default StudentTable;
