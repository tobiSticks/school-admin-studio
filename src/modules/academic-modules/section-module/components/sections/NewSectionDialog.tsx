/**
 * NewSectionDialog Component
 * 
 * Dialog form for creating new sections with validation
 * Collects section name, type, capacity, and teacher assignment
 * 
 * Created: 2025-10-19
 * Author: John Doe
 */

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Check, ChevronsUpDown, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// Validation schema for section creation form
const sectionFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Section name is required" })
    .max(100, { message: "Section name must be less than 100 characters" }),
  type: z.string().min(1, { message: "Section type is required" }),
  capacity: z
    .string()
    .min(1, { message: "Capacity is required" })
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: "Capacity must be a positive number",
    })
    .refine((val) => Number(val) <= 100, {
      message: "Capacity cannot exceed 100 students",
    }),
  teacher: z
    .string()
    .trim()
    .min(1, { message: "Teacher name is required" })
    .max(100, { message: "Teacher name must be less than 100 characters" }),
});

type SectionFormValues = z.infer<typeof sectionFormSchema>;

interface NewSectionDialogProps {
  onSectionCreated: (section: {
    name: string;
    type: string;
    capacity: number;
    teacher: string;
  }) => void;
}

export function NewSectionDialog({ onSectionCreated }: NewSectionDialogProps) {
  const [open, setOpen] = useState(false);
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [typeDialogOpen, setTypeDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [typeToDelete, setTypeToDelete] = useState<string | null>(null);
  const [newType, setNewType] = useState("");
  const { toast } = useToast();

  // Mock teachers list - in a real app, this would come from a database
  const [teachers] = useState([
    "Dr. Sarah Johnson",
    "Prof. Michael Chen",
    "Ms. Emily Rodriguez",
    "Mr. David Thompson",
    "Dr. Lisa Anderson",
    "Prof. James Williams",
    "Ms. Rachel Martinez",
    "Mr. Robert Taylor",
  ]);

  // Section types with ability to add more
  const [sectionTypes, setSectionTypes] = useState([
    "Core Subject",
    "Elective",
    "Technology",
    "Required",
    "Advanced",
  ]);

  // Initialize form with validation schema
  const form = useForm<SectionFormValues>({
    resolver: zodResolver(sectionFormSchema),
    defaultValues: {
      name: "",
      type: "",
      capacity: "",
      teacher: "",
    },
  });

  // Form submission handler with validation
  const onSubmit = (values: SectionFormValues) => {
    // Create new section object
    const newSection = {
      name: values.name,
      type: values.type,
      capacity: Number(values.capacity),
      teacher: values.teacher,
    };

    // Pass to parent component
    onSectionCreated(newSection);

    // Show success notification
    toast({
      title: "Section Created",
      description: `${values.name} has been successfully created.`,
    });

    // Reset form and close dialog
    form.reset();
    setOpen(false);
  };

  // Handler for adding new section type
  const handleAddSectionType = () => {
    if (newType.trim() && !sectionTypes.includes(newType.trim())) {
      setSectionTypes([...sectionTypes, newType.trim()]);
      toast({
        title: "Section Type Added",
        description: `"${newType.trim()}" has been added to the list.`,
      });
      setNewType("");
      setTypeDialogOpen(false);
    }
  };

  // Handler for deleting a section type
  const handleDeleteType = (typeToDelete: string) => {
    setSectionTypes(sectionTypes.filter((type) => type !== typeToDelete));
    toast({
      title: "Section Type Deleted",
      description: `"${typeToDelete}" has been removed from the list.`,
    });
    setDeleteDialogOpen(false);
    setTypeToDelete(null);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          New Section
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Section</DialogTitle>
          <DialogDescription>
            Add a new section to the system. Fill in all required fields.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Section Name Field */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Section Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Mathematics A"
                      {...field}
                      maxLength={100}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Section Type Field */}
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Section Type</FormLabel>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setTypeDialogOpen(true)}
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add Type
                    </Button>
                  </div>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select section type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {sectionTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Capacity Field */}
            <FormField
              control={form.control}
              name="capacity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Class Capacity</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="e.g., 30"
                      {...field}
                      min="1"
                      max="100"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Teacher Assignment Field */}
            <FormField
              control={form.control}
              name="teacher"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Assigned Teacher</FormLabel>
                  <Popover open={teacherOpen} onOpenChange={setTeacherOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value || "Select teacher"}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search teachers..." />
                        <CommandList>
                          <CommandEmpty>No teacher found.</CommandEmpty>
                          <CommandGroup>
                            {teachers.map((teacher) => (
                              <CommandItem
                                key={teacher}
                                value={teacher}
                                onSelect={() => {
                                  form.setValue("teacher", teacher);
                                  setTeacherOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    teacher === field.value
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {teacher}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  form.reset();
                  setOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Create Section</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>

      {/* Manage Section Types Dialog */}
      <Dialog open={typeDialogOpen} onOpenChange={setTypeDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Manage Section Types</DialogTitle>
            <DialogDescription>
              Add new section types or delete existing ones.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Add New Type</label>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g., Honors"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSectionType();
                    }
                  }}
                />
                <Button type="button" onClick={handleAddSectionType}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Current Types</label>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {sectionTypes.map((type) => (
                  <div
                    key={type}
                    className="flex items-center justify-between p-2 rounded-md border bg-card"
                  >
                    <span className="text-sm">{type}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setTypeToDelete(type);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              onClick={() => {
                setNewType("");
                setTypeDialogOpen(false);
              }}
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Section Type</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{typeToDelete}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setTypeToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => typeToDelete && handleDeleteType(typeToDelete)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
