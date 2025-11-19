import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useParent } from "../context/ParentContext";
import { useState } from "react";
import { useParentSync } from "../hooks/useParentSync";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Eye, Phone, User, Users } from "lucide-react";
import { ViewParentDialog } from "../components/ViewParentDialog";
import { Parent } from "../types";
import { useEnrollment } from "../context/EnrollmentContext";

interface FamilyGroup {
  studentIds: string[];
  father?: Parent;
  mother?: Parent;
  guardian?: Parent;
}

const ParentDatabasePage = () => {
  const { parents } = useParent();
  const { students } = useEnrollment();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  
  // Sync parent context globally for enrollment
  useParentSync();

  // Group parents by their shared students into families
  const groupParentsByFamily = (): FamilyGroup[] => {
    const familyMap = new Map<string, FamilyGroup>();
    
    parents.forEach((parent) => {
      parent.studentIds.forEach((studentId) => {
        if (!familyMap.has(studentId)) {
          familyMap.set(studentId, { studentIds: [studentId] });
        }
        
        const family = familyMap.get(studentId)!;
        
        if (parent.relationship === 'Father') {
          family.father = parent;
        } else if (parent.relationship === 'Mother') {
          family.mother = parent;
        } else if (parent.relationship === 'Guardian') {
          family.guardian = parent;
        }
      });
    });
    
    return Array.from(familyMap.values());
  };

  const families = groupParentsByFamily();

  const filteredFamilies = families.filter((family) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      family.father?.name.toLowerCase().includes(searchLower) ||
      family.mother?.name.toLowerCase().includes(searchLower) ||
      family.guardian?.name.toLowerCase().includes(searchLower) ||
      family.father?.email.toLowerCase().includes(searchLower) ||
      family.mother?.email.toLowerCase().includes(searchLower) ||
      family.guardian?.email.toLowerCase().includes(searchLower) ||
      family.father?.phone.includes(searchTerm) ||
      family.mother?.phone.includes(searchTerm) ||
      family.guardian?.phone.includes(searchTerm) ||
      family.studentIds.some(id => id.toLowerCase().includes(searchLower))
    );
  });

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl">Parent Database</CardTitle>
              <CardDescription>Family records organized by student enrollment</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-lg px-4 py-2">
                <Users className="h-4 w-4 mr-2" />
                {families.length} {families.length === 1 ? 'Family' : 'Families'}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, phone, or student ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Family Cards */}
          {filteredFamilies.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-xl font-semibold mb-2">No families found</p>
              <p className="text-muted-foreground">
                {searchTerm
                  ? "Try adjusting your search criteria"
                  : "Family information will appear here when students are enrolled"}
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredFamilies.map((family, index) => (
                <Card key={index} className="border-2">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-primary" />
                        <h3 className="text-lg font-semibold">Family Record</h3>
                      </div>
                    </div>

                    {/* Children Section */}
                    <div className="mb-6 p-4 bg-muted/50 rounded-lg border">
                      <h4 className="font-semibold text-sm text-muted-foreground mb-3 flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Children ({family.studentIds.length})
                      </h4>
                      <div className="grid gap-3">
                        {family.studentIds.map((studentId) => {
                          const student = students.find(s => s.id === studentId);
                          if (!student) return null;
                          return (
                            <div key={studentId} className="flex items-center gap-3 p-3 bg-background rounded-lg border">
                              <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
                                {student.picture ? (
                                  <img
                                    src={student.picture}
                                    alt={`${student.firstName} ${student.surname}`}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <User className="h-6 w-6 text-muted-foreground" />
                                )}
                              </div>
                              <div className="flex-1">
                                <p className="font-semibold">
                                  {student.surname} {student.firstName} {student.middleName}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs font-mono">
                                    {student.id}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">
                                    {student.classSought}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Parents Section */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {/* Father Information */}
                      {family.father && (
                        <div className="border rounded-lg p-4 space-y-3 bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-950/20">
                          <div className="flex items-center justify-between mb-3">
                            <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                              Father
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedParentId(family.father!.id)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </div>
                          <div className="space-y-2">
                            <p className="font-semibold text-base">{family.father.name}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Phone className="h-3.5 w-3.5" />
                              <span>{family.father.phone}</span>
                            </div>
                            <p className="text-xs text-muted-foreground font-mono">
                              ID: {family.father.id}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Mother Information */}
                      {family.mother && (
                        <div className="border rounded-lg p-4 space-y-3 bg-gradient-to-br from-pink-50/50 to-transparent dark:from-pink-950/20">
                          <div className="flex items-center justify-between mb-3">
                            <Badge variant="secondary" className="bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-100">
                              Mother
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedParentId(family.mother!.id)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </div>
                          <div className="space-y-2">
                            <p className="font-semibold text-base">{family.mother.name}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Phone className="h-3.5 w-3.5" />
                              <span>{family.mother.phone}</span>
                            </div>
                            <p className="text-xs text-muted-foreground font-mono">
                              ID: {family.mother.id}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Guardian Information */}
                      {family.guardian && (
                        <div className="border rounded-lg p-4 space-y-3 bg-gradient-to-br from-purple-50/50 to-transparent dark:from-purple-950/20">
                          <div className="flex items-center justify-between mb-3">
                            <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100">
                              Guardian
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedParentId(family.guardian!.id)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </div>
                          <div className="space-y-2">
                            <p className="font-semibold text-base">{family.guardian.name}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Phone className="h-3.5 w-3.5" />
                              <span>{family.guardian.phone}</span>
                            </div>
                            <p className="text-xs text-muted-foreground font-mono">
                              ID: {family.guardian.id}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Parent Dialog */}
      <ViewParentDialog
        parentId={selectedParentId}
        open={!!selectedParentId}
        onOpenChange={(open) => {
          if (!open) setSelectedParentId(null);
        }}
      />
    </div>
  );
};

export default ParentDatabasePage;
