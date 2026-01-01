import { Building2, Users, Crown, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState } from "react";

interface Department {
  id: number;
  name: string;
  hod: { id: number; name: string; } | null;
  staffMembers: { id: number; name: string; position: string; }[];
}

const mockDepartments: Department[] = [
  {
    id: 1,
    name: "Mathematics",
    hod: { id: 1, name: "Dr. Sarah Johnson" },
    staffMembers: [
      { id: 1, name: "Dr. Sarah Johnson", position: "Mathematics HOD" },
      { id: 5, name: "Mr. James Wilson", position: "Mathematics Teacher" },
      { id: 6, name: "Ms. Lisa Anderson", position: "Mathematics Teacher" }
    ]
  },
  {
    id: 2,
    name: "Science",
    hod: null,
    staffMembers: [
      { id: 2, name: "Prof. Michael Chen", position: "Science Teacher" },
      { id: 7, name: "Dr. Robert Martinez", position: "Science Teacher" }
    ]
  },
  {
    id: 3,
    name: "English",
    hod: { id: 3, name: "Ms. Emily Rodriguez" },
    staffMembers: [
      { id: 3, name: "Ms. Emily Rodriguez", position: "English HOD" },
      { id: 8, name: "Mr. Thomas Brown", position: "English Teacher" }
    ]
  },
  {
    id: 4,
    name: "History",
    hod: null,
    staffMembers: [
      { id: 4, name: "Mr. David Kumar", position: "History Teacher" }
    ]
  }
];

export default function DepartmentView() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDepartments = mockDepartments.filter(dept =>
    dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dept.hod?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dept.staffMembers.some(staff => 
      staff.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search departments by name, HOD, or staff members..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 h-12"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredDepartments.map((department) => (
          <Card key={department.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Building2 className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="text-xl font-bold">{department.name}</p>
                  <p className="text-sm text-muted-foreground font-normal">
                    {department.staffMembers.length} staff member{department.staffMembers.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {department.hod ? (
                <div className="p-4 bg-accent rounded-lg">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {getInitials(department.hod.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Crown className="h-4 w-4 text-warning" />
                        <p className="font-semibold">Head of Department</p>
                      </div>
                      <p className="text-sm text-muted-foreground">{department.hod.name}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-muted rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">No HOD appointed</p>
                </div>
              )}

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm font-semibold">Staff Members</p>
                </div>
                <div className="space-y-2">
                  {department.staffMembers.map((staff) => (
                    <div key={staff.id} className="flex items-center gap-3 p-2 hover:bg-accent rounded-lg transition-colors">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
                          {getInitials(staff.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{staff.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{staff.position}</p>
                      </div>
                      {department.hod?.id === staff.id && (
                        <Badge variant="outline" className="text-xs">
                          HOD
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDepartments.length === 0 && (
        <div className="text-center py-12">
          <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No departments found matching your search.</p>
        </div>
      )}
    </div>
  );
}
