import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { DashboardStats } from "../components/DashboardStats";
import { SubjectDialog } from "../components/SubjectDialog";
import { SubjectTable } from "../components/SubjectTable";
import { FilterBar } from "../components/FilterBar";
import { StaffActivityLog } from "../components/StaffActivityLog";
import { Subject, SubjectFormData, EducationalLevel, SubjectCategory, StaffActivity } from "../types/subject";
import { toast } from "sonner";

// Main Index Component - Subject Management Dashboard
// This is the primary interface for managing subjects in the school system
// Features: Dashboard stats, subject CRUD operations, filtering, and activity logging

const Index = () => {
  // State management for subjects and UI
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [activities, setActivities] = useState<StaffActivity[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | undefined>();
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<EducationalLevel | "All">("All");
  const [categoryFilter, setCategoryFilter] = useState<SubjectCategory | "All">("All");

  // Current staff member (in production, this would come from authentication)
  const currentStaffName = "Admin User";

  // Generate timestamp in Nigerian timezone format
  const getCurrentTimestamp = () => {
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const time = now.toTimeString().split(' ')[0];
    return { date, time };
  };

  // Log staff activity with timestamp
  const logActivity = (action: string, subjectName?: string) => {
    const { date, time } = getCurrentTimestamp();
    const newActivity: StaffActivity = {
      id: Date.now().toString(),
      date,
      time,
      staffName: currentStaffName,
      action,
      subjectName,
    };
    setActivities(prev => [newActivity, ...prev]);
  };

  // Handle adding a new subject
  const handleAddSubject = (data: SubjectFormData) => {
    const { date, time } = getCurrentTimestamp();
    const newSubject: Subject = {
      id: Date.now().toString(),
      ...data,
      createdAt: `${date} ${time}`,
      updatedAt: `${date} ${time}`,
      createdBy: currentStaffName,
      lastModifiedBy: currentStaffName,
    };

    setSubjects(prev => [...prev, newSubject]);
    logActivity(`Added new subject: ${data.subjectName}`, data.subjectName);
    toast.success(`Subject "${data.subjectName}" has been added successfully`, {
      description: `Created by ${currentStaffName} at ${time}`,
    });
  };

  // Handle editing an existing subject
  const handleEditSubject = (data: SubjectFormData) => {
    if (!editingSubject) return;

    const { date, time } = getCurrentTimestamp();
    const updatedSubject: Subject = {
      ...editingSubject,
      ...data,
      updatedAt: `${date} ${time}`,
      lastModifiedBy: currentStaffName,
    };

    setSubjects(prev =>
      prev.map(subject => (subject.id === editingSubject.id ? updatedSubject : subject))
    );
    logActivity(`Updated subject: ${data.subjectName}`, data.subjectName);
    toast.success(`Subject "${data.subjectName}" has been updated`, {
      description: `Modified by ${currentStaffName} at ${time}`,
    });
    setEditingSubject(undefined);
  };

  // Handle deleting a subject
  const handleDeleteSubject = (subjectId: string) => {
    const subject = subjects.find(s => s.id === subjectId);
    if (!subject) return;

    setSubjects(prev => prev.filter(s => s.id !== subjectId));
    logActivity(`Deleted subject: ${subject.subjectName}`, subject.subjectName);
    toast.error(`Subject "${subject.subjectName}" has been deleted`, {
      description: `Deleted by ${currentStaffName}`,
    });
  };

  // Open edit dialog with selected subject
  const handleEditClick = (subject: Subject) => {
    setEditingSubject(subject);
    setIsDialogOpen(true);
  };

  // Open add dialog
  const handleAddClick = () => {
    setEditingSubject(undefined);
    setIsDialogOpen(true);
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSearchQuery("");
    setLevelFilter("All");
    setCategoryFilter("All");
  };

  // Filter subjects based on search query and filters
  const filteredSubjects = useMemo(() => {
    return subjects.filter(subject => {
      const matchesSearch =
        subject.subjectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        subject.subjectCode.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesLevel = levelFilter === "All" || subject.educationalLevel === levelFilter;
      const matchesCategory = categoryFilter === "All" || subject.category === categoryFilter;

      return matchesSearch && matchesLevel && matchesCategory;
    });
  }, [subjects, searchQuery, levelFilter, categoryFilter]);

  // Calculate dashboard statistics
  const stats = useMemo(() => {
    const uniqueTeachers = new Set(subjects.map(s => s.teacherName)).size;
    const subjectsByLevel = subjects.reduce((acc, subject) => {
      acc[subject.educationalLevel] = (acc[subject.educationalLevel] || 0) + 1;
      return acc;
    }, {} as { [key in EducationalLevel]: number });

    return {
      totalSubjects: subjects.length,
      totalTeachers: uniqueTeachers,
      recentActivities: activities.length,
      subjectsByLevel: {
        Creche: subjectsByLevel.Creche || 0,
        Nursery: subjectsByLevel.Nursery || 0,
        Primary: subjectsByLevel.Primary || 0,
        Secondary: subjectsByLevel.Secondary || 0,
      },
    };
  }, [subjects, activities]);

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Top Navigation Bar */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-foreground">Subject Management System</h1>
              <p className="text-xs md:text-sm text-muted-foreground">Nigerian School Management Module</p>
            </div>
            <Button onClick={handleAddClick} className="bg-primary hover:bg-primary-hover w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Subject
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-4 md:py-8">
        {/* Dashboard Statistics */}
        <DashboardStats stats={stats} />

        {/* Subjects Management Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            <div className="bg-card rounded-lg border border-border p-4 md:p-6 shadow-sm">
              <h2 className="text-lg md:text-xl font-semibold mb-4 text-foreground">Subjects</h2>
              
              {/* Filter Bar */}
              <FilterBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                levelFilter={levelFilter}
                onLevelFilterChange={setLevelFilter}
                categoryFilter={categoryFilter}
                onCategoryFilterChange={setCategoryFilter}
                onClearFilters={handleClearFilters}
              />

              {/* Subject Table */}
              <SubjectTable
                subjects={filteredSubjects}
                onEdit={handleEditClick}
                onDelete={handleDeleteSubject}
              />
            </div>
          </div>

          {/* Staff Activity Log */}
          <div className="lg:col-span-1">
            <StaffActivityLog activities={activities} />
          </div>
        </div>
      </main>

      {/* Subject Dialog (Add/Edit) */}
      <SubjectDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        subject={editingSubject}
        onSubmit={editingSubject ? handleEditSubject : handleAddSubject}
        currentStaffName={currentStaffName}
      />
    </div>
  );
};

export default Index;
