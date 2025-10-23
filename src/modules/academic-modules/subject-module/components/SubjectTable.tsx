import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Eye } from "lucide-react";
import { Subject } from "@/types/subject";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

// Subject Table Component
// Displays all subjects in a table format with edit and delete actions
// Includes confirmation dialog for delete operations

interface SubjectTableProps {
  subjects: Subject[];
  onEdit: (subject: Subject) => void;
  onDelete: (subjectId: string) => void;
}

export const SubjectTable = ({ subjects, onEdit, onDelete }: SubjectTableProps) => {
  const [deleteSubject, setDeleteSubject] = useState<Subject | null>(null);

  // Get badge color based on educational level
  const getLevelColor = (level: string) => {
    switch (level) {
      case "Creche":
        return "bg-purple-100 text-purple-800 hover:bg-purple-200";
      case "Nursery":
        return "bg-blue-100 text-blue-800 hover:bg-blue-200";
      case "Primary":
        return "bg-green-100 text-green-800 hover:bg-green-200";
      case "Secondary":
        return "bg-orange-100 text-orange-800 hover:bg-orange-200";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-200";
    }
  };

  // Get badge color based on category
  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Core":
        return "bg-red-100 text-red-800 hover:bg-red-200";
      case "Elective":
        return "bg-indigo-100 text-indigo-800 hover:bg-indigo-200";
      case "Vocational":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200";
      case "Extra-curricular":
        return "bg-pink-100 text-pink-800 hover:bg-pink-200";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-200";
    }
  };

  // Handle delete confirmation
  const handleDeleteConfirm = () => {
    if (deleteSubject) {
      onDelete(deleteSubject.id);
      setDeleteSubject(null);
    }
  };

  return (
    <>
      {/* Desktop Table View */}
      <div className="hidden md:block rounded-lg border border-border bg-card shadow-sm overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Subject Code</TableHead>
              <TableHead className="font-semibold">Subject Name</TableHead>
              <TableHead className="font-semibold">Level</TableHead>
              <TableHead className="font-semibold">Category</TableHead>
              <TableHead className="font-semibold">Stream</TableHead>
              <TableHead className="font-semibold">Teacher</TableHead>
              <TableHead className="text-right font-semibold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subjects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No subjects found. Add your first subject to get started.
                </TableCell>
              </TableRow>
            ) : (
              subjects.map((subject) => (
                <TableRow key={subject.id} className="hover:bg-muted/30">
                  <TableCell className="font-medium">{subject.subjectCode}</TableCell>
                  <TableCell className="font-medium">{subject.subjectName}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getLevelColor(subject.educationalLevel)}>
                      {subject.educationalLevel}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getCategoryColor(subject.category)}>
                      {subject.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {subject.stream ? (
                      <Badge variant="secondary">{subject.stream}</Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">N/A</span>
                    )}
                  </TableCell>
                  <TableCell>{subject.teacherName}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(subject)}
                        className="hover:bg-primary/10 hover:text-primary"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteSubject(subject)}
                        className="hover:bg-destructive/10 hover:text-destructive"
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

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {subjects.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground bg-card rounded-lg border border-border">
            No subjects found. Add your first subject to get started.
          </div>
        ) : (
          subjects.map((subject) => (
            <div key={subject.id} className="bg-card rounded-lg border border-border p-4 shadow-sm space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground text-base">{subject.subjectName}</h3>
                  <p className="text-sm text-muted-foreground">{subject.subjectCode}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(subject)}
                    className="hover:bg-primary/10 hover:text-primary h-8 w-8 p-0"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteSubject(subject)}
                    className="hover:bg-destructive/10 hover:text-destructive h-8 w-8 p-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className={getLevelColor(subject.educationalLevel)}>
                  {subject.educationalLevel}
                </Badge>
                <Badge variant="outline" className={getCategoryColor(subject.category)}>
                  {subject.category}
                </Badge>
                {subject.stream && (
                  <Badge variant="secondary">{subject.stream}</Badge>
                )}
              </div>
              
              <div className="text-sm">
                <span className="text-muted-foreground">Teacher: </span>
                <span className="text-foreground font-medium">{subject.teacherName}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteSubject} onOpenChange={() => setDeleteSubject(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the subject "{deleteSubject?.subjectName}". 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
