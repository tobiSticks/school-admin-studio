import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Trash2, Plus, Check, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useFeeTypes } from "../contexts/FeeTypeContext";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

/**
 * Interface for Class Fee structure
 */
interface ClassFee {
  id: string;
  className: string;
  term: string;
  fees: Record<string, number>; // Dynamic fees based on fee types
  totalFee: number;
}

/**
 * ClassFeeManagement Component
 * Allows admin to assign and manage fees for different classes
 * Only admin can delete fee assignments
 */
const ClassFeeManagement = () => {
  // Use fee types from context
  const { feeTypes, addFeeType, deleteFeeType, deleteAllFeeTypes } = useFeeTypes();
  const [customFeeType, setCustomFeeType] = useState("");
  const [feeTypeOpen, setFeeTypeOpen] = useState(false);
  const [assignmentsOpen, setAssignmentsOpen] = useState(false);

  // Mock data - in production, this would come from an API
  const [classFees, setClassFees] = useState<ClassFee[]>([
    {
      id: "1",
      className: "JSS 1",
      term: "First Term",
      fees: {
        "School Fees": 50000,
        "Text Books": 10000,
        "Uniform": 5000,
      },
      totalFee: 65000,
    },
    {
      id: "2",
      className: "JSS 2",
      term: "First Term",
      fees: {
        "School Fees": 50000,
        "Text Books": 10000,
        "Uniform": 5000,
      },
      totalFee: 65000,
    },
    {
      id: "3",
      className: "SS 1",
      term: "First Term",
      fees: {
        "School Fees": 75000,
        "Text Books": 15000,
        "Uniform": 7500,
      },
      totalFee: 97500,
    },
  ]);

  // Form state for adding new fee
  const [newFee, setNewFee] = useState<{
    className: string;
    term: string;
    fees: Record<string, string>;
  }>({
    className: "",
    term: "",
    fees: {},
  });

  // Admin status - in production, this would come from authentication
  const isAdmin = true;

  /**
   * Formats currency in Nigerian Naira
   * @param amount - The amount to format
   * @returns Formatted string with ₦ symbol
   */
  const formatCurrency = (amount: number) => {
    return `₦${amount.toLocaleString("en-NG")}`;
  };

  /**
   * Handles adding a custom fee type
   */
  const handleAddCustomFeeType = () => {
    if (!customFeeType.trim()) {
      toast.error("Please enter a fee type name");
      return;
    }
    if (feeTypes.includes(customFeeType.trim())) {
      toast.error("This fee type already exists");
      return;
    }
    addFeeType(customFeeType);
    setCustomFeeType("");
    toast.success("Fee type added successfully");
  };

  /**
   * Handles deleting all fee types
   */
  const handleDeleteAllFeeTypes = () => {
    deleteAllFeeTypes();
    toast.success("All fee types deleted");
  };

  /**
   * Handles deleting a specific fee type
   */
  const handleDeleteFeeType = (feeType: string) => {
    deleteFeeType(feeType);
    toast.success("Fee type deleted");
  };

  /**
   * Handles adding a new class fee
   * Validates inputs and calculates total fee
   */
  const handleAddFee = () => {
    if (!newFee.className || !newFee.term) {
      toast.error("Please fill in all required fields");
      return;
    }

    const fees: Record<string, number> = {};
    let total = 0;

    Object.entries(newFee.fees).forEach(([feeType, amount]) => {
      const parsedAmount = parseFloat(amount) || 0;
      if (parsedAmount > 0) {
        fees[feeType] = parsedAmount;
        total += parsedAmount;
      }
    });

    if (Object.keys(fees).length === 0) {
      toast.error("Please add at least one fee amount");
      return;
    }

    const fee: ClassFee = {
      id: Date.now().toString(),
      className: newFee.className,
      term: newFee.term,
      fees,
      totalFee: total,
    };

    setClassFees([...classFees, fee]);
    setNewFee({
      className: "",
      term: "",
      fees: {},
    });
    toast.success("Class fee added successfully");
  };

  /**
   * Handles updating fee amount in form
   */
  const handleFeeChange = (feeType: string, value: string) => {
    setNewFee({
      ...newFee,
      fees: {
        ...newFee.fees,
        [feeType]: value,
      },
    });
  };

  /**
   * Handles deleting a class fee
   * Only accessible to admin users
   * @param id - The ID of the fee to delete
   */
  const handleDeleteFee = (id: string) => {
    if (!isAdmin) {
      toast.error("Only administrators can delete fee assignments");
      return;
    }

    setClassFees(classFees.filter((fee) => fee.id !== id));
    toast.success("Fee assignment deleted successfully");
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in px-2 sm:px-0">
      {/* Fee Type Management */}
      <Card className="overflow-hidden border-2 border-border/50 shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 p-4 sm:p-6 border-b">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground mb-1">Manage Fee Types</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">Define and customize your school's fee categories</p>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteAllFeeTypes}
              disabled={feeTypes.length === 0}
              className="hover:scale-105 transition-transform w-full sm:w-auto"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete All
            </Button>
          </div>
        </div>
        
        <div className="p-4 sm:p-6">
          <div className="flex flex-wrap gap-2 sm:gap-3 mb-4 sm:mb-6">
            {feeTypes.map((feeType, index) => (
              <div
                key={feeType}
                className="group flex items-center gap-2 sm:gap-3 bg-gradient-to-br from-primary/10 to-primary/5 hover:from-primary/20 hover:to-primary/10 px-3 sm:px-5 py-2 sm:py-3 rounded-xl border-2 border-primary/20 hover:border-primary/40 transition-all duration-200 animate-scale-in shadow-sm hover:shadow-md"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <span className="text-sm sm:text-base font-bold text-foreground">{feeType}</span>
                <button
                  onClick={() => handleDeleteFeeType(feeType)}
                  className="text-destructive hover:text-destructive/80 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
                  aria-label={`Delete ${feeType}`}
                >
                  <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                </button>
              </div>
            ))}
          </div>
          
          <Popover open={feeTypeOpen} onOpenChange={setFeeTypeOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="lg" className="hover:scale-105 transition-transform shadow-sm w-full sm:w-auto">
                <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                Add New Fee Type
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start">
              <Command>
                <CommandInput
                  placeholder="Search or add new fee type..."
                  value={customFeeType}
                  onValueChange={setCustomFeeType}
                />
                <CommandList>
                  <CommandEmpty>
                    <div className="p-2">
                      <Button
                        onClick={handleAddCustomFeeType}
                        className="w-full"
                        size="sm"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add "{customFeeType}"
                      </Button>
                    </div>
                  </CommandEmpty>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
      </Card>

      {/* Add New Fee Form */}
      <Card className="overflow-hidden border-2 border-border/50 shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="bg-gradient-to-r from-accent/10 via-accent/5 to-accent/10 p-6 border-b">
          <h3 className="text-2xl font-bold text-foreground mb-1">Assign Class Fee</h3>
          <p className="text-sm text-muted-foreground">Set up fee structure for classes and terms</p>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-2">
              <Label htmlFor="className" className="text-sm sm:text-base font-semibold">Class Name *</Label>
              <Select
                value={newFee.className}
                onValueChange={(value) => setNewFee({ ...newFee, className: value })}
              >
                <SelectTrigger className="h-11 sm:h-12 border-2 hover:border-primary/50 transition-colors">
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="JSS 1">JSS 1</SelectItem>
                  <SelectItem value="JSS 2">JSS 2</SelectItem>
                  <SelectItem value="JSS 3">JSS 3</SelectItem>
                  <SelectItem value="SS 1">SS 1</SelectItem>
                  <SelectItem value="SS 2">SS 2</SelectItem>
                  <SelectItem value="SS 3">SS 3</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="term" className="text-sm sm:text-base font-semibold">Term *</Label>
              <Select value={newFee.term} onValueChange={(value) => setNewFee({ ...newFee, term: value })}>
                <SelectTrigger className="h-11 sm:h-12 border-2 hover:border-primary/50 transition-colors">
                  <SelectValue placeholder="Select term" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="First Term">First Term</SelectItem>
                  <SelectItem value="Second Term">Second Term</SelectItem>
                  <SelectItem value="Third Term">Third Term</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
              <h4 className="text-base sm:text-lg font-bold text-foreground">Fee Types</h4>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {feeTypes.map((feeType, index) => (
                <div key={feeType} className="space-y-2 animate-fade-in" style={{ animationDelay: `${index * 30}ms` }}>
                  <Label htmlFor={`fee-${feeType}`} className="text-xs sm:text-sm font-semibold">{feeType} (₦)</Label>
                  <Input
                    id={`fee-${feeType}`}
                    type="number"
                    placeholder="0"
                    value={newFee.fees[feeType] || ""}
                    onChange={(e) => handleFeeChange(feeType, e.target.value)}
                    className="h-10 sm:h-11 border-2 bg-background hover:border-primary/50 focus:border-primary transition-colors"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 sm:mt-8">
            <Button onClick={handleAddFee} className="w-full h-11 sm:h-12 text-sm sm:text-base font-semibold hover:scale-[1.02] transition-transform shadow-md">
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              Add Fee Assignment
            </Button>
          </div>
        </div>
      </Card>

      {/* Class Fees Table */}
      <Collapsible open={assignmentsOpen} onOpenChange={setAssignmentsOpen}>
        <Card className="overflow-hidden border-2 border-border/50 shadow-lg hover:shadow-xl transition-all duration-300">
          <CollapsibleTrigger asChild>
            <div className="bg-gradient-to-r from-muted/50 via-muted/30 to-muted/50 p-6 border-b cursor-pointer hover:bg-muted/60 transition-colors group">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-1">Class Fee Assignments</h3>
                  <p className="text-sm text-muted-foreground">Review and manage all fee assignments</p>
                </div>
                <ChevronDown className={cn(
                  "w-6 h-6 text-muted-foreground transition-transform duration-200 group-hover:text-foreground",
                  assignmentsOpen && "rotate-180"
                )} />
              </div>
            </div>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <div className="p-6">
          <div className="overflow-x-auto rounded-lg border-2 border-border/50">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50 border-b-2 border-border">
                  <th className="text-left py-4 px-6 font-bold text-foreground text-base">Class</th>
                  <th className="text-left py-4 px-6 font-bold text-foreground text-base">Term</th>
                  <th className="text-left py-4 px-6 font-bold text-foreground text-base">Fee Breakdown</th>
                  <th className="text-right py-4 px-6 font-bold text-foreground text-base">Total</th>
                  <th className="text-center py-4 px-6 font-bold text-foreground text-base">Actions</th>
                </tr>
              </thead>
              <tbody>
                {classFees.map((fee, index) => (
                  <tr 
                    key={fee.id} 
                    className="border-b border-border hover:bg-muted/30 transition-all duration-200 animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <td className="py-4 px-6">
                      <span className="font-bold text-lg">{fee.className}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent/20 text-accent-foreground font-medium text-sm">
                        {fee.term}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        {Object.entries(fee.fees).map(([feeType, amount]) => (
                          <div key={feeType} className="flex items-center justify-between gap-4 p-2 rounded-md bg-muted/30 hover:bg-muted/50 transition-colors">
                            <span className="font-bold text-sm">{feeType}:</span>
                            <span className="font-semibold text-sm text-muted-foreground">
                              {formatCurrency(amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center px-4 py-2 rounded-lg bg-primary/10 border-2 border-primary/20">
                        <span className="font-bold text-lg text-primary">
                          {formatCurrency(fee.totalFee)}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex justify-center gap-2">
                        {isAdmin && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteFee(fee.id)}
                            className="hover:scale-110 transition-transform"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
            </div>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  );
};

export default ClassFeeManagement;
