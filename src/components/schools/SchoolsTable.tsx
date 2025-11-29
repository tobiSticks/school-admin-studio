/**
 * SchoolsTable Component
 * Data table displaying all schools in the system
 * Includes actions for viewing, editing, and managing schools
 * Shows subdomain and custom domain management
 */

import { useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoreHorizontal, Eye, Edit, Trash2, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Mock data for demonstration with multi-tenancy domains
const schools = [
  {
    id: "1",
    name: "Grace International School",
    location: "Lagos, Nigeria",
    students: 1250,
    staff: 85,
    status: "active",
    subscription: "premium",
    joinedDate: "2024-01-15",
    subdomain: "grace-international",
    customDomain: null,
  },
  {
    id: "2",
    name: "Kings College Lagos",
    location: "Lagos, Nigeria",
    students: 650,
    staff: 42,
    status: "active",
    subscription: "standard",
    joinedDate: "2024-02-20",
    subdomain: "kings-college",
    customDomain: "kings.edu.ng",
  },
  {
    id: "3",
    name: "Corona Secondary School",
    location: "Abuja, Nigeria",
    students: 890,
    staff: 58,
    status: "active",
    subscription: "premium",
    joinedDate: "2024-03-10",
    subdomain: "corona-secondary",
    customDomain: null,
  },
  {
    id: "4",
    name: "British International School",
    location: "Port Harcourt, Nigeria",
    students: 1450,
    staff: 95,
    status: "inactive",
    subscription: "standard",
    joinedDate: "2023-11-05",
    subdomain: "british-intl",
    customDomain: "bis.edu.ng",
  },
];

export function SchoolsTable() {
  const [domainDialogOpen, setDomainDialogOpen] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<typeof schools[0] | null>(null);
  const [customDomain, setCustomDomain] = useState("");

  const handleDomainUpdate = () => {
    // TODO: API call to update custom domain
    console.log("Updating domain for", selectedSchool?.name, "to", customDomain);
    setDomainDialogOpen(false);
    setCustomDomain("");
  };

  const openDomainDialog = (school: typeof schools[0]) => {
    setSelectedSchool(school);
    setCustomDomain(school.customDomain || "");
    setDomainDialogOpen(true);
  };

  return (
    <>
      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>School Name</TableHead>
              <TableHead>Domain</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Students</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Subscription</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {schools.map((school) => (
              <TableRow key={school.id}>
                <TableCell className="font-medium">{school.name}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {school.customDomain ? (
                      <>
                        <Globe className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">{school.customDomain}</span>
                        <Badge variant="secondary" className="text-xs">Custom</Badge>
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        {school.subdomain}.yourapp.com
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>{school.location}</TableCell>
                <TableCell>{school.students.toLocaleString()}</TableCell>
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
                      <DropdownMenuItem onClick={() => openDomainDialog(school)}>
                        <Globe className="mr-2 h-4 w-4" />
                        Manage Domain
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

      {/* Domain Management Dialog */}
      <Dialog open={domainDialogOpen} onOpenChange={setDomainDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage Domain</DialogTitle>
            <DialogDescription>
              Update the domain settings for {selectedSchool?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Current Subdomain</Label>
              <div className="flex items-center gap-2 p-3 rounded-md bg-muted">
                <span className="text-sm font-medium">
                  {selectedSchool?.subdomain}.yourapp.com
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customDomain">Custom Domain</Label>
              <Input
                id="customDomain"
                placeholder="e.g., school.edu or myschool.com"
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Enter your custom domain. You'll need to configure DNS settings to point to our servers.
              </p>
            </div>

            {customDomain && (
              <div className="p-3 rounded-md bg-primary/10 border border-primary/20">
                <p className="text-sm font-medium mb-2">DNS Configuration Required:</p>
                <div className="text-xs space-y-1 font-mono">
                  <p>Type: A Record</p>
                  <p>Host: @ (or your domain)</p>
                  <p>Value: 185.158.133.1</p>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDomainDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleDomainUpdate}>
              Update Domain
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
