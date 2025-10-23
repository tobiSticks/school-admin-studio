/**
 * SemesterModule Component
 * 
 * Purpose: Manage semester creation, editing, and deletion
 * Features:
 * - Create new semesters with name, start month, and end month
 * - List all semesters in a table
 * - Edit existing semesters
 * - Delete semesters
 * - Mark current active semester
 */

import { useState } from "react";
import { Pencil, Trash2, Plus, CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Semester {
  id: number;
  name: string;
  academicYear: string;
  startDate: Date;
  endDate: Date;
  isCurrent: boolean;
}

const SemesterModule = () => {
  const { toast } = useToast();
  
  // State management
  const [semesters, setSemesters] = useState<Semester[]>([
    { id: 1, name: "First Semester", academicYear: "2024/2025", startDate: new Date(2025, 0, 1), endDate: new Date(2025, 5, 30), isCurrent: false },
    { id: 2, name: "Second Semester", academicYear: "2024/2025", startDate: new Date(2025, 6, 1), endDate: new Date(2025, 11, 31), isCurrent: true },
  ]);
  
  const [formData, setFormData] = useState<{ name: string; academicYear: string; startDate?: Date; endDate?: Date }>({ 
    name: "", 
    academicYear: "",
    startDate: undefined, 
    endDate: undefined 
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  // Handle form input changes
  const handleInputChange = (field: string, value: string | Date | undefined) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Create new semester
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.academicYear || !formData.startDate || !formData.endDate) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    const newSemester: Semester = {
      id: Date.now(),
      name: formData.name,
      academicYear: formData.academicYear,
      startDate: formData.startDate,
      endDate: formData.endDate,
      isCurrent: false,
    };

    setSemesters(prev => [...prev, newSemester]);
    setFormData({ name: "", academicYear: "", startDate: undefined, endDate: undefined });
    
    toast({
      title: "Success",
      description: "Semester created successfully",
    });
  };


  // Open edit dialog
  const handleEdit = (semester: Semester) => {
    setEditingId(semester.id);
    setFormData({
      name: semester.name,
      academicYear: semester.academicYear,
      startDate: semester.startDate,
      endDate: semester.endDate,
    });
    setIsEditDialogOpen(true);
  };

  // Save edited semester
  const handleSaveEdit = () => {
    if (!formData.name || !formData.academicYear || !formData.startDate || !formData.endDate) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    setSemesters(prev =>
      prev.map(sem =>
        sem.id === editingId
          ? { ...sem, name: formData.name, academicYear: formData.academicYear, startDate: formData.startDate, endDate: formData.endDate }
          : sem
      )
    );

    setIsEditDialogOpen(false);
    setEditingId(null);
    setFormData({ name: "", academicYear: "", startDate: undefined, endDate: undefined });
    
    toast({
      title: "Success",
      description: "Semester updated successfully",
    });
  };

  // Delete semester
  const handleDelete = (id: number) => {
    setSemesters(prev => prev.filter(sem => sem.id !== id));
    
    toast({
      title: "Deleted",
      description: "Semester removed successfully",
    });
  };

  // Toggle current semester
  const handleToggleCurrent = (id: number) => {
    setSemesters(prev =>
      prev.map(sem => ({ ...sem, isCurrent: sem.id === id }))
    );
  };

  return (
    <div className="space-y-6">
      {/* Create Semester Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Create Semester
          </CardTitle>
          <CardDescription>Add a new semester to the academic calendar</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Semester Name</Label>
              <Input
                id="name"
                placeholder="Enter semester name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="academicYear">Academic Year</Label>
              <Input
                id="academicYear"
                placeholder="e.g., 2024/2025"
                value={formData.academicYear}
                onChange={(e) => handleInputChange("academicYear", e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.startDate ? format(formData.startDate, "PPP") : <span>Pick start date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.startDate}
                      onSelect={(date) => handleInputChange("startDate", date)}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.endDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.endDate ? format(formData.endDate, "PPP") : <span>Pick end date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.endDate}
                      onSelect={(date) => handleInputChange("endDate", date)}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit">
                Submit
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Semester List Table */}
      <Card>
        <CardHeader>
          <CardTitle>Semester List</CardTitle>
          <CardDescription>Manage all semesters in the system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">No.</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Academic Year</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Current</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {semesters.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      No semesters found. Create one above.
                    </TableCell>
                  </TableRow>
                ) : (
                  semesters.map((semester, index) => (
                    <TableRow key={semester.id}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell>{semester.name}</TableCell>
                      <TableCell>{semester.academicYear}</TableCell>
                      <TableCell>{format(semester.startDate, "PPP")}</TableCell>
                      <TableCell>{format(semester.endDate, "PPP")}</TableCell>
                      <TableCell>
                        <Badge
                          variant={semester.isCurrent ? "default" : "secondary"}
                          className="cursor-pointer"
                          onClick={() => handleToggleCurrent(semester.id)}
                        >
                          {semester.isCurrent ? "Yes" : "No"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(semester)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(semester.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Semester</DialogTitle>
            <DialogDescription>
              Update the semester information below
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Semester Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-academicYear">Academic Year</Label>
              <Input
                id="edit-academicYear"
                placeholder="e.g., 2024/2025"
                value={formData.academicYear}
                onChange={(e) => handleInputChange("academicYear", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-startDate">Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.startDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.startDate ? format(formData.startDate, "PPP") : <span>Pick start date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.startDate}
                    onSelect={(date) => handleInputChange("startDate", date)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-endDate">End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.endDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.endDate ? format(formData.endDate, "PPP") : <span>Pick end date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.endDate}
                    onSelect={(date) => handleInputChange("endDate", date)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SemesterModule;
