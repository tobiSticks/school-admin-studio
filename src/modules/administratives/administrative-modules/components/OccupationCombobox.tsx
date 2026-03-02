import { useState, useMemo } from "react";
import { Check, ChevronsUpDown, Search, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const OCCUPATIONS = [
  // Professional
  "Accountant",
  "Architect",
  "Banker",
  "Barrister/Lawyer",
  "Civil Engineer",
  "Dentist",
  "Doctor/Physician",
  "Engineer",
  "Journalist",
  "Lecturer/Professor",
  "Nurse",
  "Pharmacist",
  "Pilot",
  "Quantity Surveyor",
  "Software Developer/IT Professional",
  "Surveyor",
  "Veterinarian",
  // Education
  "Teacher",
  "Head Teacher/Principal",
  "School Administrator",
  // Government/Public Service
  "Civil Servant",
  "Military/Armed Forces",
  "Police Officer",
  "Customs Officer",
  "Immigration Officer",
  "Politician",
  // Business
  "Business Owner/Entrepreneur",
  "Trader/Merchant",
  "Contractor",
  "Real Estate Developer",
  "Importer/Exporter",
  // Agriculture
  "Farmer",
  "Fisherman",
  "Livestock Rearer",
  // Artisan/Skilled Trade
  "Mechanic",
  "Electrician",
  "Plumber",
  "Carpenter",
  "Tailor/Fashion Designer",
  "Welder",
  "Bricklayer/Mason",
  "Painter/Decorator",
  // Transport
  "Driver",
  "Transporter/Logistics",
  // Religious
  "Clergy/Pastor",
  "Imam",
  // Health
  "Lab Technician",
  "Midwife",
  "Health Worker",
  // Media/Creative
  "Photographer",
  "Musician/Artist",
  "Broadcaster",
  // Other
  "Retired",
  "Self-Employed",
  "Unemployed",
  "Other",
];

interface OccupationComboboxProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
}

const OccupationCombobox = ({ value, onChange, id, placeholder = "Select occupation" }: OccupationComboboxProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [manualMode, setManualMode] = useState(false);

  const filtered = useMemo(
    () =>
      search
        ? OCCUPATIONS.filter((o) => o.toLowerCase().includes(search.toLowerCase()))
        : OCCUPATIONS,
    [search]
  );

  const handleSelect = (occupation: string) => {
    onChange(occupation);
    setOpen(false);
    setSearch("");
  };

  if (manualMode) {
    return (
      <div className="flex gap-2">
        <Input
          id={id}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter occupation"
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          title="Switch to occupation dropdown"
          onClick={() => setManualMode(false)}
        >
          <ChevronsUpDown className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="flex-1 justify-between font-normal h-10 text-left"
          >
            {value ? (
              <span>{value}</span>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
          <div className="flex items-center border-b px-3 py-2">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search occupation..."
              className="border-0 p-0 h-8 focus-visible:ring-0 shadow-none"
            />
          </div>
          <div className="max-h-[200px] overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">No occupation found.</p>
            ) : (
              filtered.map((occupation) => (
                <button
                  key={occupation}
                  type="button"
                  className={cn(
                    "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground",
                    value === occupation && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => handleSelect(occupation)}
                >
                  <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                    {value === occupation && <Check className="h-4 w-4" />}
                  </span>
                  {occupation}
                </button>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="shrink-0"
        title="Enter occupation manually"
        onClick={() => setManualMode(true)}
      >
        <Pencil className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default OccupationCombobox;
