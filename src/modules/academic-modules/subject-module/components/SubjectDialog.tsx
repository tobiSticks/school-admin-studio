import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Subject, SubjectFormData, EducationalLevel, SubjectCategory, SecondaryStream } from "@/types/subject";
import { toast } from "sonner";

// Subject Dialog Component
// Handles both adding new subjects and editing existing ones
// Conditionally shows stream field only for Secondary level

interface SubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject?: Subject; // If provided, we're editing; otherwise, adding new
  onSubmit: (data: SubjectFormData) => void;
  currentStaffName: string;
}

export const SubjectDialog = ({ open, onOpenChange, subject, onSubmit, currentStaffName }: SubjectDialogProps) => {
  // All educational levels state (default + custom)
  const [allLevels, setAllLevels] = useState<string[]>(["Creche", "Nursery", "Primary", "Secondary"]);
  const [newLevelInput, setNewLevelInput] = useState("");
  const [showAddLevel, setShowAddLevel] = useState(false);

  // All categories state (default + custom)
  const [allCategories, setAllCategories] = useState<string[]>(["Core", "Elective", "Vocational", "Extra-curricular"]);
  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [showAddCategory, setShowAddCategory] = useState(false);

  // All streams state (default + custom)
  const [allStreams, setAllStreams] = useState<string[]>(["Science", "Arts", "Commercial"]);
  const [newStreamInput, setNewStreamInput] = useState("");
  const [showAddStream, setShowAddStream] = useState(false);

  // Teachers list with search
  const [teacherSearch, setTeacherSearch] = useState("");
  const defaultTeachers = [
    "Mr. John Doe",
    "Mrs. Jane Smith",
    "Dr. Michael Johnson",
    "Miss Sarah Williams",
    "Mr. David Brown",
    "Mrs. Emily Davis",
    "Mr. James Wilson",
    "Miss Olivia Martinez"
  ];

  // Form state management
  const [formData, setFormData] = useState<SubjectFormData>({
    subjectName: subject?.subjectName || "",
    educationalLevel: subject?.educationalLevel || "Primary",
    category: subject?.category || "Core",
    stream: subject?.stream,
    teacherName: subject?.teacherName || "",
    subjectCode: subject?.subjectCode || "",
    description: subject?.description || "",
  });

  // Handle adding custom educational level
  const handleAddCustomLevel = () => {
    const trimmedLevel = newLevelInput.trim();
    if (trimmedLevel && !allLevels.includes(trimmedLevel)) {
      setAllLevels(prev => [...prev, trimmedLevel]);
      setFormData(prev => ({ ...prev, educationalLevel: trimmedLevel as EducationalLevel }));
      setNewLevelInput("");
      setShowAddLevel(false);
      toast.success(`Added "${trimmedLevel}" to educational levels`);
    } else if (allLevels.includes(trimmedLevel)) {
      toast.error("This level already exists");
    }
  };

  // Handle deleting educational level
  const handleDeleteCustomLevel = (levelToDelete: string) => {
    setAllLevels(prev => prev.filter(level => level !== levelToDelete));
    // If the deleted level was selected, reset to first available
    if (formData.educationalLevel === levelToDelete) {
      const remainingLevels = allLevels.filter(level => level !== levelToDelete);
      setFormData(prev => ({ ...prev, educationalLevel: (remainingLevels[0] || "Primary") as EducationalLevel }));
    }
    toast.success(`Removed "${levelToDelete}" from educational levels`);
  };

  // Handle adding custom category
  const handleAddCustomCategory = () => {
    const trimmedCategory = newCategoryInput.trim();
    if (trimmedCategory && !allCategories.includes(trimmedCategory)) {
      setAllCategories(prev => [...prev, trimmedCategory]);
      setFormData(prev => ({ ...prev, category: trimmedCategory as SubjectCategory }));
      setNewCategoryInput("");
      setShowAddCategory(false);
      toast.success(`Added "${trimmedCategory}" to subject categories`);
    } else if (allCategories.includes(trimmedCategory)) {
      toast.error("This category already exists");
    }
  };

  // Handle deleting category
  const handleDeleteCustomCategory = (categoryToDelete: string) => {
    setAllCategories(prev => prev.filter(category => category !== categoryToDelete));
    // If the deleted category was selected, reset to first available
    if (formData.category === categoryToDelete) {
      const remainingCategories = allCategories.filter(category => category !== categoryToDelete);
      setFormData(prev => ({ ...prev, category: (remainingCategories[0] || "Core") as SubjectCategory }));
    }
    toast.success(`Removed "${categoryToDelete}" from subject categories`);
  };

  // Handle adding custom stream
  const handleAddCustomStream = () => {
    const trimmedStream = newStreamInput.trim();
    if (trimmedStream && !allStreams.includes(trimmedStream)) {
      setAllStreams(prev => [...prev, trimmedStream]);
      setFormData(prev => ({ ...prev, stream: trimmedStream as SecondaryStream }));
      setNewStreamInput("");
      setShowAddStream(false);
      toast.success(`Added "${trimmedStream}" to streams`);
    } else if (allStreams.includes(trimmedStream)) {
      toast.error("This stream already exists");
    }
  };

  // Handle deleting stream
  const handleDeleteCustomStream = (streamToDelete: string) => {
    setAllStreams(prev => prev.filter(stream => stream !== streamToDelete));
    // If the deleted stream was selected, clear it
    if (formData.stream === streamToDelete) {
      setFormData(prev => ({ ...prev, stream: undefined }));
    }
    toast.success(`Removed "${streamToDelete}" from streams`);
  };

  // Handle form field changes
  const handleChange = (field: keyof SubjectFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Handle form submission with validation
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    if (!formData.subjectName || !formData.teacherName) {
      toast.error("Please fill in all required fields");
      return;
    }


    // Submit the form data
    onSubmit(formData);
    onOpenChange(false);
    
    // Reset form after submission
    setFormData({
      subjectName: "",
      educationalLevel: "Primary",
      category: "Core",
      stream: undefined,
      teacherName: "",
      subjectCode: "",
      description: "",
    });
  };


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-full sm:max-w-2xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6">

        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">{subject ? "Edit Subject" : "Add New Subject"}</DialogTitle>
          <DialogDescription className="text-sm">
            {subject ? "Update the subject details below." : "Fill in the details to add a new subject."}
          </DialogDescription>
        </DialogHeader>

        {/* Timestamp Information - Only show when editing */}
        {subject && (
          <div className="rounded-lg border border-border bg-muted/50 p-3 sm:p-4 space-y-2 text-xs sm:text-sm">
            <div className="font-semibold text-foreground">Modification History</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
              <div>
                <span className="font-medium">Created:</span> {new Date(subject.createdAt).toLocaleString()}
              </div>
              <div>
                <span className="font-medium">Created By:</span> {subject.createdBy}
              </div>
              <div>
                <span className="font-medium">Last Updated:</span> {new Date(subject.updatedAt).toLocaleString()}
              </div>
              <div>
                <span className="font-medium">Updated By:</span> {subject.lastModifiedBy}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Subject Name */}
          <div className="space-y-2">
            <Label htmlFor="subjectName">Subject Name *</Label>
            <Input
              id="subjectName"
              value={formData.subjectName}
              onChange={(e) => handleChange("subjectName", e.target.value)}
              placeholder="e.g., Mathematics"
              required
            />
          </div>

          {/* Educational Level */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="educationalLevel">Educational Level *</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowAddLevel(!showAddLevel)}
                className="h-8 text-xs"
              >
                {showAddLevel ? "Cancel" : "+ Add Custom Level"}
              </Button>
            </div>

            {showAddLevel && (
              <div className="flex gap-2">
                <Input
                  value={newLevelInput}
                  onChange={(e) => setNewLevelInput(e.target.value)}
                  placeholder="Enter custom level name"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomLevel();
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={handleAddCustomLevel}
                  size="sm"
                >
                  Add
                </Button>
              </div>
            )}

            <Select
              value={formData.educationalLevel}
              onValueChange={(value) => handleChange("educationalLevel", value as EducationalLevel)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allLevels.map((level) => (
                  <div key={level} className="flex items-center justify-between px-2 py-1.5 hover:bg-accent rounded-sm">
                    <SelectItem value={level} className="flex-1 border-0 bg-transparent hover:bg-transparent">
                      {level}
                    </SelectItem>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCustomLevel(level);
                      }}
                      className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="category">Subject Category *</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowAddCategory(!showAddCategory)}
                className="h-8 text-xs"
              >
                {showAddCategory ? "Cancel" : "+ Add Custom Category"}
              </Button>
            </div>

            {showAddCategory && (
              <div className="flex gap-2">
                <Input
                  value={newCategoryInput}
                  onChange={(e) => setNewCategoryInput(e.target.value)}
                  placeholder="Enter custom category name"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomCategory();
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={handleAddCustomCategory}
                  size="sm"
                >
                  Add
                </Button>
              </div>
            )}

            <Select
              value={formData.category}
              onValueChange={(value) => handleChange("category", value as SubjectCategory)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allCategories.map((category) => (
                  <div key={category} className="flex items-center justify-between px-2 py-1.5 hover:bg-accent rounded-sm">
                    <SelectItem value={category} className="flex-1 border-0 bg-transparent hover:bg-transparent">
                      {category}
                    </SelectItem>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCustomCategory(category);
                      }}
                      className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Stream */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="stream">Stream</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowAddStream(!showAddStream)}
                className="h-8 text-xs"
              >
                {showAddStream ? "Cancel" : "+ Add Custom Stream"}
              </Button>
            </div>

            {showAddStream && (
              <div className="flex gap-2">
                <Input
                  value={newStreamInput}
                  onChange={(e) => setNewStreamInput(e.target.value)}
                  placeholder="Enter custom stream name"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomStream();
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={handleAddCustomStream}
                  size="sm"
                >
                  Add
                </Button>
              </div>
            )}

            <Select
              value={formData.stream}
              onValueChange={(value) => handleChange("stream", value as SecondaryStream)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select stream (optional)" />
              </SelectTrigger>
              <SelectContent>
                {allStreams.map((stream) => (
                  <div key={stream} className="flex items-center justify-between px-2 py-1.5 hover:bg-accent rounded-sm">
                    <SelectItem value={stream} className="flex-1 border-0 bg-transparent hover:bg-transparent">
                      {stream}
                    </SelectItem>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCustomStream(stream);
                      }}
                      className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Teacher Assignment */}
          <div className="space-y-2">
            <Label htmlFor="teacherName">Assigned Teacher *</Label>
            <Select
              value={formData.teacherName}
              onValueChange={(value) => handleChange("teacherName", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a teacher" />
              </SelectTrigger>
              <SelectContent>
                <div className="px-2 py-2">
                  <Input
                    placeholder="Search teachers..."
                    value={teacherSearch}
                    onChange={(e) => setTeacherSearch(e.target.value)}
                    className="h-8"
                  />
                </div>
                {defaultTeachers
                  .filter((teacher) =>
                    teacher.toLowerCase().includes(teacherSearch.toLowerCase())
                  )
                  .map((teacher) => (
                    <SelectItem key={teacher} value={teacher}>
                      {teacher}
                    </SelectItem>
                  ))}
                {defaultTeachers.filter((teacher) =>
                  teacher.toLowerCase().includes(teacherSearch.toLowerCase())
                ).length === 0 && (
                  <div className="px-2 py-4 text-sm text-muted-foreground text-center">
                    No teachers found
                  </div>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Subject Code */}
          <div className="space-y-2">
            <Label htmlFor="subjectCode">Subject Code</Label>
            <Input
              id="subjectCode"
              value={formData.subjectCode}
              onChange={(e) => handleChange("subjectCode", e.target.value)}
              placeholder="e.g., MATH101"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Brief description of the subject"
              rows={3}
            />
          </div>

          {/* Form Actions */}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary-hover w-full sm:w-auto">
              {subject ? "Update Subject" : "Add Subject"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
