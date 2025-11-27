/**
 * SchoolsTable Component
 * Data table displaying all schools in the system
 * Includes actions for viewing, editing, and managing schools
 */

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Mock data for demonstration
const schools = [
  {
    id: "1",
    name: "Lincoln High School",
    location: "New York, NY",
    students: 1250,
    staff: 85,
    status: "active",
    subscription: "premium",
    joinedDate: "2024-01-15",
  },
  {
    id: "2",
    name: "Washington Elementary",
    location: "Los Angeles, CA",
    students: 650,
    staff: 42,
    status: "active",
    subscription: "standard",
    joinedDate: "2024-02-20",
  },
  {
    id: "3",
    name: "Jefferson Middle School",
    location: "Chicago, IL",
    students: 890,
    staff: 58,
    status: "active",
    subscription: "premium",
    joinedDate: "2024-03-10",
  },
  {
    id: "4",
    name: "Roosevelt Academy",
    location: "Houston, TX",
    students: 1450,
    staff: 95,
    status: "inactive",
    subscription: "standard",
    joinedDate: "2023-11-05",
  },
];

export function SchoolsTable() {
  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>School Name</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Students</TableHead>
            <TableHead>Staff</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Subscription</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {schools.map((school) => (
            <TableRow key={school.id}>
              <TableCell className="font-medium">{school.name}</TableCell>
              <TableCell>{school.location}</TableCell>
              <TableCell>{school.students.toLocaleString()}</TableCell>
              <TableCell>{school.staff}</TableCell>
              <TableCell>
                <Badge
                  variant={school.status === "active" ? "default" : "secondary"}
                  className={
                    school.status === "active"
                      ? "bg-success text-success-foreground"
                      : ""
                  }
                >
                  {school.status}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{school.subscription}</Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {new Date(school.joinedDate).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit School
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete School
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
