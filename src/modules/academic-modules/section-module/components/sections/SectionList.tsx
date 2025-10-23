/**
 * SectionList Component
 * 
 * Main list/grid view of all sections with filtering and sorting
 * Provides comprehensive overview of all sections in the system
 * 
 * Created: 2025-10-18 12:00 PM
 * Author: John Doe
 */

import { useState } from "react";
import { SectionCard } from "./SectionCard";
import { NewSectionDialog } from "./NewSectionDialog";
import { EditSectionDialog } from "./EditSectionDialog";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";

// Example sections submitted through the form
const mockSections = [
  {
    id: "1",
    name: "Advanced Calculus",
    type: "Core Subject",
    capacity: 25,
    enrolled: 0,
    teacher: "Dr. Sarah Johnson",
    performance: 0,
    status: "active" as const,
  },
  {
    id: "2",
    name: "Introduction to Programming",
    type: "Technology",
    capacity: 30,
    enrolled: 0,
    teacher: "Prof. Michael Chen",
    performance: 0,
    status: "active" as const,
  },
  {
    id: "3",
    name: "Creative Writing Workshop",
    type: "Elective",
    capacity: 20,
    enrolled: 0,
    teacher: "Ms. Emily Roberts",
    performance: 0,
    status: "active" as const,
  },
];

export function SectionList() {
  const [sections, setSections] = useState(mockSections);
  const [filterOpen, setFilterOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [sectionToEdit, setSectionToEdit] = useState<{
    id: string;
    name: string;
    teacher: string;
  } | null>(null);

  // Handler for section card click - would navigate to detail view
  const handleSectionClick = (sectionId: string) => {
    console.log(`Section clicked: ${sectionId}`);
    // TODO: Navigate to section detail page
  };

  // Handler for creating new section - adds to sections list
  const handleSectionCreated = (newSection: {
    name: string;
    type: string;
    capacity: number;
    teacher: string;
  }) => {
    // Generate new section with default values
    const section = {
      id: `section-${Date.now()}`, // Generate unique ID based on timestamp
      name: newSection.name,
      type: newSection.type,
      capacity: newSection.capacity,
      enrolled: 0, // New sections start with 0 enrolled students
      teacher: newSection.teacher,
      performance: 0, // Initial performance score
      status: "active" as const, // New sections are active by default
    };

    // Add new section to the beginning of the list
    setSections([section, ...sections]);
  };

  // Handler for editing section
  const handleEditClick = (section: {
    id: string;
    name: string;
    teacher: string;
  }) => {
    setSectionToEdit(section);
    setEditDialogOpen(true);
  };

  // Handler for updating section
  const handleSectionUpdated = (sectionId: string, newTeacher: string) => {
    setSections(
      sections.map((section) =>
        section.id === sectionId ? { ...section, teacher: newTeacher } : section
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Header with actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">All Sections</h2>
          <p className="text-muted-foreground mt-1">
            Manage and monitor all class sections
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Filter toggle button */}
          <Button
            variant="outline"
            onClick={() => setFilterOpen(!filterOpen)}
          >
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>

          {/* Create new section button with dialog */}
          <NewSectionDialog onSectionCreated={handleSectionCreated} />
        </div>
      </div>

      {/* Sections grid - responsive layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sections.map((section) => (
          <SectionCard
            key={section.id}
            section={section}
            onClick={() => handleSectionClick(section.id)}
            onEdit={() => handleEditClick({
              id: section.id,
              name: section.name,
              teacher: section.teacher,
            })}
          />
        ))}
      </div>

      {/* Edit Section Dialog */}
      <EditSectionDialog
        section={sectionToEdit}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSectionUpdated={handleSectionUpdated}
      />
    </div>
  );
}
