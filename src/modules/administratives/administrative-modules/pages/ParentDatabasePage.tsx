import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useParent } from "../context/ParentContext";
import { useState } from "react";
import { useParentSync } from "../hooks/useParentSync";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Eye, Phone, Mail, Briefcase, Users, MapPin } from "lucide-react";
import { ViewParentDialog } from "../components/ViewParentDialog";
import { Parent } from "../types";

interface FamilyGroup {
  studentIds: string[];
  father?: Parent;
  mother?: Parent;
  guardian?: Parent;
}

const ParentDatabasePage = () => {
  const { parents } = useParent();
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
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-primary" />
                        <h3 className="text-lg font-semibold">Family Record</h3>
                      </div>
                      <Badge variant="outline">
                        Student ID: {family.studentIds.join(', ')}
                      </Badge>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Father Information */}
                      {family.father && (
                        <div className="border rounded-lg p-4 space-y-3 bg-muted/30">
                          <div className="flex items-center justify-between">
                            <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                              Father
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedParentId(family.father!.id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                          <div>
                            <p className="font-semibold text-lg">{family.father.name}</p>
                            <p className="text-sm text-muted-foreground font-mono">{family.father.id}</p>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <Briefcase className="h-4 w-4 text-muted-foreground" />
                              <span>{family.father.occupation}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <span>{family.father.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <span className="truncate">{family.father.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              <span className="text-xs">{family.father.workplace}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Mother Information */}
                      {family.mother && (
                        <div className="border rounded-lg p-4 space-y-3 bg-muted/30">
                          <div className="flex items-center justify-between">
                            <Badge variant="secondary" className="bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-100">
                              Mother
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedParentId(family.mother!.id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                          <div>
                            <p className="font-semibold text-lg">{family.mother.name}</p>
                            <p className="text-sm text-muted-foreground font-mono">{family.mother.id}</p>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <Briefcase className="h-4 w-4 text-muted-foreground" />
                              <span>{family.mother.occupation}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <span>{family.mother.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <span className="truncate">{family.mother.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              <span className="text-xs">{family.mother.workplace}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Guardian Information */}
                      {family.guardian && (
                        <div className="border rounded-lg p-4 space-y-3 bg-muted/30">
                          <div className="flex items-center justify-between">
                            <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100">
                              Guardian
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedParentId(family.guardian!.id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                          <div>
                            <p className="font-semibold text-lg">{family.guardian.name}</p>
                            <p className="text-sm text-muted-foreground font-mono">{family.guardian.id}</p>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <Briefcase className="h-4 w-4 text-muted-foreground" />
                              <span>{family.guardian.occupation}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <span>{family.guardian.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <span className="truncate">{family.guardian.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              <span className="text-xs">{family.guardian.workplace}</span>
                            </div>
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
