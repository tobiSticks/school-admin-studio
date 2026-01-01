import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency, getCurrencySymbol } from "@/lib/currency";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Percent, Plus, Trash2, User, Eye, ChevronsUpDown, Check, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useFeeTypes } from "../contexts/FeeTypeContext";

/**
 * Interface for Student structure
 */
interface Student {
  id: string;
  name: string;
  class: string;
  admissionNumber: string;
  parentName: string;
  parentPhone: string;
}

/**
 * Interface for Discount structure
 */
interface Discount {
  id: string;
  name: string;
  packageType: string;
  type: "percentage" | "fixed";
  value: number;
  applicationTarget: "class" | "student";
  applicableTo: string;
  studentId?: string;
  isActive: boolean;
}

/**
 * DiscountManagement Component
 * Allows admin to create and manage fee discounts
 * Supports percentage and fixed amount discounts
 */
const DiscountManagement = () => {
  // Get fee types from context (synced with ClassFeeManagement)
  const { feeTypes } = useFeeTypes();
  // Mock student data - in production, this would come from an API
  const [students] = useState<Student[]>([
    {
      id: "S001",
      name: "Adebayo Okonkwo",
      class: "JSS 1",
      admissionNumber: "ADM2024001",
      parentName: "Mr. Chukwu Okonkwo",
      parentPhone: "+234 803 123 4567",
    },
    {
      id: "S002",
      name: "Fatima Abdullahi",
      class: "JSS 2",
      admissionNumber: "ADM2024002",
      parentName: "Mrs. Amina Abdullahi",
      parentPhone: "+234 805 234 5678",
    },
    {
      id: "S003",
      name: "Chioma Nwosu",
      class: "SS 1",
      admissionNumber: "ADM2024003",
      parentName: "Dr. Emeka Nwosu",
      parentPhone: "+234 807 345 6789",
    },
    {
      id: "S004",
      name: "Ibrahim Yusuf",
      class: "SS 2",
      admissionNumber: "ADM2024004",
      parentName: "Alhaji Yusuf Musa",
      parentPhone: "+234 809 456 7890",
    },
    {
      id: "S005",
      name: "Blessing Eze",
      class: "JSS 3",
      admissionNumber: "ADM2024005",
      parentName: "Mrs. Grace Eze",
      parentPhone: "+234 810 567 8901",
    },
  ]);

  // Mock data - in production, this would come from an API
  const [discounts, setDiscounts] = useState<Discount[]>([
    {
      id: "1",
      name: "Sibling Discount",
      packageType: "School Fees",
      type: "percentage",
      value: 10,
      applicationTarget: "class",
      applicableTo: "All Classes",
      isActive: true,
    },
    {
      id: "2",
      name: "Early Payment Discount",
      packageType: "School Fees",
      type: "fixed",
      value: 5000,
      applicationTarget: "class",
      applicableTo: "All Classes",
      isActive: true,
    },
    {
      id: "3",
      name: "Staff Child Discount",
      packageType: "Uniform",
      type: "percentage",
      value: 20,
      applicationTarget: "class",
      applicableTo: "All Classes",
      isActive: true,
    },
  ]);

  // Predefined discount types
  const defaultDiscountTypes = [
    "Sibling Discount",
    "Early Payment Discount",
    "Staff Child Discount",
    "Merit Scholarship",
    "Financial Aid",
  ];

  // State for custom discount types
  const [customDiscountTypes, setCustomDiscountTypes] = useState<string[]>([]);
  const [newCustomDiscount, setNewCustomDiscount] = useState("");

  // State for student profile dialog
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);

  // State for popovers
  const [discountNameOpen, setDiscountNameOpen] = useState(false);
  const [paymentPurposeOpen, setPaymentPurposeOpen] = useState(false);
  const [classSelectOpen, setClassSelectOpen] = useState(false);
  const [studentSelectOpen, setStudentSelectOpen] = useState(false);

  // Form state for adding new discount
  const [newDiscount, setNewDiscount] = useState({
    name: "",
    packageType: "",
    type: "percentage" as "percentage" | "fixed",
    value: "",
    applicationTarget: "class" as "class" | "student",
    applicableTo: "",
    studentId: "",
  });

  /**
   * Formats discount value based on type
   * @param discount - The discount object
   * @returns Formatted discount string
   */
  const formatDiscountValue = (discount: Discount) => {
    if (discount.type === "percentage") {
      return `${discount.value}%`;
    }
    return formatCurrency(discount.value);
  };

  /**
   * All available discount types (default + custom)
   */
  const allDiscountTypes = [...defaultDiscountTypes, ...customDiscountTypes];

  /**
   * Adds a custom discount type
   */
  const handleAddCustomDiscount = () => {
    if (!newCustomDiscount.trim()) {
      toast.error("Please enter a discount name");
      return;
    }
    if (allDiscountTypes.includes(newCustomDiscount.trim())) {
      toast.error("This discount type already exists");
      return;
    }
    setCustomDiscountTypes([...customDiscountTypes, newCustomDiscount.trim()]);
    setNewCustomDiscount("");
    toast.success("Custom discount type added");
  };

  /**
   * Deletes all custom discount types
   */
  const handleDeleteAllCustomDiscounts = () => {
    setCustomDiscountTypes([]);
    toast.success("All custom discount types deleted");
  };

  /**
   * Shows student profile dialog
   * @param studentId - The ID of the student to view
   */
  const handleViewStudent = (studentId: string) => {
    const student = students.find((s) => s.id === studentId);
    if (student) {
      setSelectedStudent(student);
      setProfileDialogOpen(true);
    }
  };

  /**
   * Handles adding a new discount
   * Validates inputs before adding
   */
  const handleAddDiscount = () => {
    if (!newDiscount.name || !newDiscount.packageType || !newDiscount.value) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (newDiscount.applicationTarget === "class" && !newDiscount.applicableTo) {
      toast.error("Please select a class");
      return;
    }

    if (newDiscount.applicationTarget === "student" && !newDiscount.studentId) {
      toast.error("Please select a student");
      return;
    }

    const value = parseFloat(newDiscount.value);
    if (isNaN(value) || value <= 0) {
      toast.error("Please enter a valid discount value");
      return;
    }

    if (newDiscount.type === "percentage" && value > 100) {
      toast.error("Percentage discount cannot exceed 100%");
      return;
    }

    let applicableToLabel = newDiscount.applicableTo;
    if (newDiscount.applicationTarget === "student") {
      const student = students.find((s) => s.id === newDiscount.studentId);
      applicableToLabel = student ? student.name : "";
    }

    const discount: Discount = {
      id: Date.now().toString(),
      name: newDiscount.name,
      packageType: newDiscount.packageType,
      type: newDiscount.type,
      value: value,
      applicationTarget: newDiscount.applicationTarget,
      applicableTo: applicableToLabel,
      studentId: newDiscount.applicationTarget === "student" ? newDiscount.studentId : undefined,
      isActive: true,
    };

    setDiscounts([...discounts, discount]);
    setNewDiscount({
      name: "",
      packageType: "",
      type: "percentage",
      value: "",
      applicationTarget: "class",
      applicableTo: "",
      studentId: "",
    });
    toast.success("Discount added successfully");
  };

  /**
   * Toggles discount active status
   * @param id - The ID of the discount to toggle
   */
  const handleToggleDiscount = (id: string) => {
    setDiscounts(
      discounts.map((discount) =>
        discount.id === id ? { ...discount, isActive: !discount.isActive } : discount
      )
    );
    toast.success("Discount status updated");
  };

  /**
   * Deletes a discount
   * @param id - The ID of the discount to delete
   */
  const handleDeleteDiscount = (id: string) => {
    setDiscounts(discounts.filter((discount) => discount.id !== id));
    toast.success("Discount deleted successfully");
  };

  return (
    <div className="space-y-6">
      {/* Add New Discount Form */}
      <Card className="p-6 shadow-md">
        <h3 className="text-xl font-semibold text-foreground mb-4">Create New Discount</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="discountName">Discount Name *</Label>
            <Popover open={discountNameOpen} onOpenChange={setDiscountNameOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={discountNameOpen}
                  className="w-full justify-between"
                >
                  {newDiscount.name || "Select discount type..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0" align="start">
                <Command>
                  <CommandInput placeholder="Search discount type..." />
                  <CommandList>
                    <CommandEmpty>No discount type found.</CommandEmpty>
                    <CommandGroup heading="Predefined Types">
                      {defaultDiscountTypes.map((type) => (
                        <CommandItem
                          key={type}
                          value={type}
                          onSelect={() => {
                            setNewDiscount({ ...newDiscount, name: type });
                            setDiscountNameOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              newDiscount.name === type ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {type}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                    {customDiscountTypes.length > 0 && (
                      <>
                        <CommandSeparator />
                        <CommandGroup heading="Custom Types">
                          {customDiscountTypes.map((type) => (
                            <CommandItem
                              key={type}
                              value={type}
                              onSelect={() => {
                                setNewDiscount({ ...newDiscount, name: type });
                                setDiscountNameOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  newDiscount.name === type ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {type}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </>
                    )}
                    <CommandSeparator />
                    <CommandGroup>
                      <div className="p-2 space-y-2">
                        <div className="flex gap-2">
                          <Input
                            placeholder="Add custom type..."
                            value={newCustomDiscount}
                            onChange={(e) => setNewCustomDiscount(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddCustomDiscount();
                              }
                            }}
                          />
                          <Button size="sm" onClick={handleAddCustomDiscount}>
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        {customDiscountTypes.length > 0 && (
                          <Button
                            size="sm"
                            variant="destructive"
                            className="w-full"
                            onClick={handleDeleteAllCustomDiscounts}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete All Custom
                          </Button>
                        )}
                      </div>
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label htmlFor="paymentPurpose">Payment Purpose *</Label>
            <Popover open={paymentPurposeOpen} onOpenChange={setPaymentPurposeOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={paymentPurposeOpen}
                  className="w-full justify-between"
                >
                  {newDiscount.packageType || "Select payment purpose..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0" align="start">
                <Command>
                  <CommandInput placeholder="Search payment purpose..." />
                  <CommandList>
                    <CommandEmpty>No payment purpose found.</CommandEmpty>
                    <CommandGroup heading="Fee Types">
                      {feeTypes.map((type) => (
                        <CommandItem
                          key={type}
                          value={type}
                          onSelect={() => {
                            setNewDiscount({ ...newDiscount, packageType: type });
                            setPaymentPurposeOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              newDiscount.packageType === type ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {type}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label htmlFor="discountType">Discount Type *</Label>
            <Select
              value={newDiscount.type}
              onValueChange={(value: "percentage" | "fixed") =>
                setNewDiscount({ ...newDiscount, type: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="percentage">Percentage (%)</SelectItem>
                <SelectItem value="fixed">Fixed Amount ({getCurrencySymbol()})</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="discountValue">
              Value {newDiscount.type === "percentage" ? "(%)" : `(${getCurrencySymbol()})`} *
            </Label>
            <Input
              id="discountValue"
              type="number"
              placeholder={newDiscount.type === "percentage" ? "10" : "5000"}
              value={newDiscount.value}
              onChange={(e) => setNewDiscount({ ...newDiscount, value: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="applicationTarget">Apply Discount To *</Label>
            <Select
              value={newDiscount.applicationTarget}
              onValueChange={(value: "class" | "student") =>
                setNewDiscount({ ...newDiscount, applicationTarget: value, applicableTo: "", studentId: "" })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="class">Classes</SelectItem>
                <SelectItem value="student">Individual Students</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {newDiscount.applicationTarget === "class" ? (
            <div>
              <Label htmlFor="applicableTo">Select Class *</Label>
              <Popover open={classSelectOpen} onOpenChange={setClassSelectOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={classSelectOpen}
                    className="w-full justify-between"
                  >
                    {newDiscount.applicableTo || "Select class..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Search class..." />
                    <CommandList>
                      <CommandEmpty>No class found.</CommandEmpty>
                      <CommandGroup>
                        <CommandItem
                          value="All Classes"
                          onSelect={() => {
                            setNewDiscount({ ...newDiscount, applicableTo: "All Classes" });
                            setClassSelectOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              newDiscount.applicableTo === "All Classes" ? "opacity-100" : "opacity-0"
                            )}
                          />
                          All Classes
                        </CommandItem>
                        <CommandItem
                          value="JSS Classes"
                          onSelect={() => {
                            setNewDiscount({ ...newDiscount, applicableTo: "JSS Classes" });
                            setClassSelectOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              newDiscount.applicableTo === "JSS Classes" ? "opacity-100" : "opacity-0"
                            )}
                          />
                          JSS Classes
                        </CommandItem>
                        <CommandItem
                          value="SS Classes"
                          onSelect={() => {
                            setNewDiscount({ ...newDiscount, applicableTo: "SS Classes" });
                            setClassSelectOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              newDiscount.applicableTo === "SS Classes" ? "opacity-100" : "opacity-0"
                            )}
                          />
                          SS Classes
                        </CommandItem>
                      </CommandGroup>
                      <CommandSeparator />
                      <CommandGroup heading="JSS">
                        {["JSS 1", "JSS 2", "JSS 3"].map((className) => (
                          <CommandItem
                            key={className}
                            value={className}
                            onSelect={() => {
                              setNewDiscount({ ...newDiscount, applicableTo: className });
                              setClassSelectOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                newDiscount.applicableTo === className ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {className}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                      <CommandGroup heading="SS">
                        {["SS 1", "SS 2", "SS 3"].map((className) => (
                          <CommandItem
                            key={className}
                            value={className}
                            onSelect={() => {
                              setNewDiscount({ ...newDiscount, applicableTo: className });
                              setClassSelectOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                newDiscount.applicableTo === className ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {className}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          ) : (
            <div>
              <Label htmlFor="studentSelect">Select Student *</Label>
              <div className="flex gap-2">
                <Popover open={studentSelectOpen} onOpenChange={setStudentSelectOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={studentSelectOpen}
                      className="flex-1 justify-between"
                    >
                      {newDiscount.studentId
                        ? students.find((s) => s.id === newDiscount.studentId)?.name
                        : "Select student..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search student..." />
                      <CommandList>
                        <CommandEmpty>No student found.</CommandEmpty>
                        <CommandGroup>
                          {students.map((student) => (
                            <CommandItem
                              key={student.id}
                              value={`${student.name} ${student.admissionNumber}`}
                              onSelect={() => {
                                setNewDiscount({ ...newDiscount, studentId: student.id });
                                setStudentSelectOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  newDiscount.studentId === student.id ? "opacity-100" : "opacity-0"
                                )}
                              />
                              <div className="flex flex-col">
                                <span className="font-medium">{student.name}</span>
                                <span className="text-xs text-muted-foreground">
                                  {student.class} - {student.admissionNumber}
                                </span>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {newDiscount.studentId && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => handleViewStudent(newDiscount.studentId)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className="flex items-end md:col-span-2 lg:col-span-1">
            <Button onClick={handleAddDiscount} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Discount
            </Button>
          </div>
        </div>
      </Card>

      {/* Active Discounts */}
      <Card className="overflow-hidden border-2 border-border/50 shadow-lg">
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 p-6 border-b">
          <div className="flex items-center gap-4">
            <div className="bg-primary/20 p-4 rounded-xl">
              <Percent className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-1">Active Discounts</h3>
              <p className="text-sm text-muted-foreground font-medium">
                {discounts.length} discount{discounts.length !== 1 ? 's' : ''} configured
              </p>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <Accordion type="single" collapsible className="space-y-3">
            {discounts.map((discount) => (
              <AccordionItem
                key={discount.id}
                value={discount.id}
                className={`border-2 rounded-xl overflow-hidden transition-all duration-300 ${
                  discount.isActive
                    ? "border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10"
                    : "border-border/50 bg-muted/30 opacity-70"
                }`}
              >
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-primary/5">
                  <div className="flex items-center justify-between w-full pr-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/20 p-2 rounded-lg">
                        <Percent className="w-5 h-5 text-primary" />
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-lg text-foreground">{discount.name}</h4>
                          {discount.applicationTarget === "student" && (
                            <Badge variant="outline" className="text-xs">
                              <User className="w-3 h-3 mr-1" />
                              Student
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs font-medium">
                            {discount.packageType}
                          </Badge>
                          <Badge variant={discount.isActive ? "default" : "secondary"} className="text-xs">
                            {discount.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <span className="text-2xl font-bold text-primary">
                      {formatDiscountValue(discount)}
                    </span>
                  </div>
                </AccordionTrigger>
                
                <AccordionContent className="px-6 pb-4">
                  <div className="space-y-4 pt-2 border-t border-border/50">
                    <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
                      <div>
                        <p className="text-xs text-muted-foreground font-medium mb-1">Discount Type</p>
                        <p className="font-semibold text-foreground">
                          {discount.type === "percentage" ? "Percentage" : "Fixed Amount"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground font-medium mb-1">Value</p>
                        <p className="font-semibold text-foreground">
                          {discount.type === "percentage" ? `${discount.value}%` : formatCurrency(discount.value)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground font-medium mb-1">Application Target</p>
                        <p className="font-semibold text-foreground capitalize">
                          {discount.applicationTarget}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground font-medium mb-1">Applicable To</p>
                        <p className="font-semibold text-foreground">
                          {discount.applicableTo}
                        </p>
                      </div>
                    </div>

                    {discount.applicationTarget === "student" && discount.studentId && (
                      <div className="p-4 bg-secondary/10 rounded-lg border border-secondary/20">
                        <p className="text-xs text-muted-foreground font-medium mb-2">Student Details</p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewStudent(discount.studentId!)}
                          className="w-full hover:bg-secondary/20"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Student Profile
                        </Button>
                      </div>
                    )}

                    <div className="flex gap-3 pt-2">
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={() => handleToggleDiscount(discount.id)}
                        className="flex-1 font-semibold hover:scale-[1.02] transition-transform"
                      >
                        {discount.isActive ? "Deactivate" : "Activate"}
                      </Button>
                      <Button
                        variant="destructive"
                        size="lg"
                        onClick={() => handleDeleteDiscount(discount.id)}
                        className="hover:scale-110 transition-transform"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Card>

      {/* Student Profile Dialog */}
      <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Student Profile</DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-lg">
                <div className="bg-primary/10 p-3 rounded-full">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-foreground">{selectedStudent.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedStudent.class}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Admission Number</Label>
                  <p className="text-sm font-medium text-foreground">{selectedStudent.admissionNumber}</p>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Parent/Guardian Name</Label>
                  <p className="text-sm font-medium text-foreground">{selectedStudent.parentName}</p>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Parent/Guardian Phone</Label>
                  <p className="text-sm font-medium text-foreground">{selectedStudent.parentPhone}</p>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Current Class</Label>
                  <p className="text-sm font-medium text-foreground">{selectedStudent.class}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DiscountManagement;
