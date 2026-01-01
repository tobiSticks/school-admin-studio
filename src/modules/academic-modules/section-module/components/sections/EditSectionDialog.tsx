/**
 * EditSectionDialog Component
 * 
 * Dialog for editing existing sections, specifically for reassigning teachers
 * Allows updating section details with validation
 * 
 * Created: 2025-10-20
 */

import { useState, useEffect } from "react";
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
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// Validation schema for section edit form
const editSectionSchema = z.object({
  teacher: z
    .string()
    .trim()
    .min(1, { message: "Teacher name is required" })
    .max(100, { message: "Teacher name must be less than 100 characters" }),
});

type EditSectionFormValues = z.infer<typeof editSectionSchema>;

interface EditSectionDialogProps {
  section: {
    id: string;
    name: string;
    teacher: string;
  } | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSectionUpdated: (sectionId: string, teacher: string) => void;
}

export function EditSectionDialog({
  section,
  open,
  onOpenChange,
  onSectionUpdated,
}: EditSectionDialogProps) {
  const [teacherOpen, setTeacherOpen] = useState(false);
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

  // Initialize form with validation schema
  const form = useForm<EditSectionFormValues>({
    resolver: zodResolver(editSectionSchema),
    defaultValues: {
      teacher: "",
    },
  });

  // Update form when section changes
  useEffect(() => {
    if (section) {
      form.reset({
        teacher: section.teacher,
      });
    }
  }, [section, form]);

  // Form submission handler
  const onSubmit = (values: EditSectionFormValues) => {
    if (!section) return;

    onSectionUpdated(section.id, values.teacher);

    toast({
      title: "Section Updated",
      description: `${section.name} has been successfully updated.`,
    });

    onOpenChange(false);
  };

  if (!section) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Section</DialogTitle>
          <DialogDescription>
            Update the assigned teacher for {section.name}.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Update Section</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
