/**
 * CreateSchoolDialog Component
 * Modal dialog for creating new school instances
 * Includes form validation and submission handling
 */

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function CreateSchoolDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    subdomain: "",
    adminName: "",
    adminEmail: "",
  });

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // TODO: Add API call to create school
    console.log("Creating school:", formData);
    
    toast({
      title: "School Created",
      description: `${formData.name} has been successfully added to the system.`,
    });
    
    // Reset form and close dialog
    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
      subdomain: "",
      adminName: "",
      adminEmail: "",
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Create New School
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-[95vw] sm:max-w-[600px] max-h-[90vh] p-0 gap-0">
        <DialogHeader className="px-4 sm:px-6 pt-6 pb-4">
          <DialogTitle>Create New School</DialogTitle>
          <DialogDescription>
            Add a new school to the multi-tenancy system. Fill in the details below.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="flex flex-col">
          <ScrollArea className="max-h-[calc(90vh-180px)] px-4 sm:px-6">
            <div className="space-y-4 py-2 pb-4">
            {/* School Information Section */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium">School Information</h4>
              
              <div className="space-y-2">
                <Label htmlFor="name">School Name *</Label>
                <Input
                  id="name"
                  required
                  placeholder="e.g., Grace International School"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-11"
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">School Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    placeholder="info@school.edu.ng"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="h-11"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+234 801 234 5678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="h-11"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  placeholder="e.g., 45 Marine Road, Apapa, Lagos"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows={2}
                  className="resize-none"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="subdomain">Subdomain *</Label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                  <Input
                    id="subdomain"
                    required
                    placeholder="grace-international"
                    value={formData.subdomain}
                    onChange={(e) => setFormData({ ...formData, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                    className="flex-1 h-11"
                  />
                  <span className="text-sm text-muted-foreground whitespace-nowrap sm:min-w-fit">.yourapp.com</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  This will be the school's unique URL. Can be changed to a custom domain later.
                </p>
              </div>
            </div>

              {/* Admin Information Section */}
              <div className="space-y-4 pt-4 border-t">
                <h4 className="text-sm font-medium">Primary Administrator</h4>
                
                <div className="space-y-2">
                  <Label htmlFor="adminName">Admin Name *</Label>
                  <Input
                    id="adminName"
                    required
                    placeholder="e.g., Chidi Okonkwo"
                    value={formData.adminName}
                    onChange={(e) => setFormData({ ...formData, adminName: e.target.value })}
                    className="h-11"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="adminEmail">Admin Email *</Label>
                  <Input
                    id="adminEmail"
                    type="email"
                    required
                    placeholder="admin@school.edu.ng"
                    value={formData.adminEmail}
                    onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                    className="h-11"
                  />
                </div>
              </div>
            </div>
          </ScrollArea>
          
          <DialogFooter className="px-4 sm:px-6 py-4 border-t bg-muted/30">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="h-11">
              Cancel
            </Button>
            <Button type="submit" className="h-11">Create School</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
