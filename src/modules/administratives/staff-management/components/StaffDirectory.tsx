import { useState } from "react";
import { Search, User, Phone, Mail, MapPin, Building2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// Mock data for demonstration
const mockStaff = [
  {
    id: 1,
    name: "Dr. Sarah Johnson",
    position: "Mathematics HOD",
    department: "Mathematics",
    email: "sarah.johnson@school.edu",
    phone: "+1 234-567-8901",
    address: "123 Oak Street, Springfield",
    status: "Active",
    employmentType: "Full-time",
    profilePicture: "",
    qualifications: "PhD in Mathematics, MIT",
    workHistory: "15 years teaching experience"
  },
  {
    id: 2,
    name: "Prof. Michael Chen",
    position: "Science Teacher",
    department: "Science",
    email: "michael.chen@school.edu",
    phone: "+1 234-567-8902",
    address: "456 Pine Avenue, Springfield",
    status: "Active",
    employmentType: "Full-time",
    profilePicture: "",
    qualifications: "MSc in Physics, Stanford",
    workHistory: "10 years teaching experience"
  },
  {
    id: 3,
    name: "Ms. Emily Rodriguez",
    position: "English HOD",
    department: "English",
    email: "emily.rodriguez@school.edu",
    phone: "+1 234-567-8903",
    address: "789 Maple Drive, Springfield",
    status: "Active",
    employmentType: "Full-time",
    profilePicture: "",
    qualifications: "MA in English Literature, Harvard",
    workHistory: "12 years teaching experience"
  },
  {
    id: 4,
    name: "Mr. David Kumar",
    position: "History Teacher",
    department: "History",
    email: "david.kumar@school.edu",
    phone: "+1 234-567-8904",
    address: "321 Elm Street, Springfield",
    status: "Active",
    employmentType: "Part-time",
    profilePicture: "",
    qualifications: "MA in History, Oxford",
    workHistory: "8 years teaching experience"
  }
];

export default function StaffDirectory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStaff, setSelectedStaff] = useState<typeof mockStaff[0] | null>(null);

  const filteredStaff = mockStaff.filter(staff => 
    staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    staff.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
    staff.position.toLowerCase().includes(searchQuery.toLowerCase())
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
          placeholder="Search staff by name, department, or position..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 h-12"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStaff.map((staff) => (
          <Card 
            key={staff.id} 
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setSelectedStaff(staff)}
          >
            <CardHeader className="flex flex-row items-center gap-4 pb-3">
              <Avatar className="h-16 w-16">
                <AvatarImage src={staff.profilePicture} />
                <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                  {getInitials(staff.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-lg truncate">{staff.name}</CardTitle>
                <p className="text-sm text-muted-foreground truncate">{staff.position}</p>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="truncate">{staff.department}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="truncate">{staff.email}</span>
              </div>
              <div className="flex items-center gap-2 justify-between">
                <Badge variant={staff.status === "Active" ? "default" : "secondary"}>
                  {staff.status}
                </Badge>
                <Badge variant="outline">{staff.employmentType}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedStaff && (
        <Card className="border-primary">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={selectedStaff.profilePicture} />
                  <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-semibold">
                    {getInitials(selectedStaff.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-2xl">{selectedStaff.name}</CardTitle>
                  <p className="text-muted-foreground">{selectedStaff.position}</p>
                </div>
              </div>
              <Button variant="outline" onClick={() => setSelectedStaff(null)}>
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground mb-2">Contact Information</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-primary" />
                      <span>{selectedStaff.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-primary" />
                      <span>{selectedStaff.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{selectedStaff.address}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground mb-2">Employment Details</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-primary" />
                      <span>{selectedStaff.department}</span>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant={selectedStaff.status === "Active" ? "default" : "secondary"}>
                        {selectedStaff.status}
                      </Badge>
                      <Badge variant="outline">{selectedStaff.employmentType}</Badge>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground mb-2">Educational Qualifications</h3>
                  <p className="text-sm">{selectedStaff.qualifications}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground mb-2">Work History</h3>
                  <p className="text-sm">{selectedStaff.workHistory}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {filteredStaff.length === 0 && (
        <div className="text-center py-12">
          <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No staff members found matching your search.</p>
        </div>
      )}
    </div>
  );
}
