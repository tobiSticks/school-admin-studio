import { useState, useMemo } from "react";
import { Check, ChevronsUpDown, Search, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const CLASSES = [
  // Pre-Primary / Early Years
  "Crèche",
  "Pre-Nursery",
  "Nursery 1",
  "Nursery 2",
  "Nursery 3",
  // Primary
  "Primary 1",
  "Primary 2",
  "Primary 3",
  "Primary 4",
  "Primary 5",
  "Primary 6",
  // Junior Secondary
  "JSS 1",
  "JSS 2",
  "JSS 3",
  // Senior Secondary
  "SSS 1",
  "SSS 2",
  "SSS 3",
];

interface NigerianClassComboboxProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
}

const NigerianClassCombobox = ({ value, onChange, id, placeholder = "Select class" }: NigerianClassComboboxProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [manualMode, setManualMode] = useState(false);

  const filtered = useMemo(
    () =>
      search
        ? CLASSES.filter((c) => c.toLowerCase().includes(search.toLowerCase()))
        : CLASSES,
    [search]
  );

  const handleSelect = (cls: string) => {
    onChange(cls);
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
          placeholder="Enter class"
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          title="Switch to class dropdown"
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
              placeholder="Search class..."
              className="border-0 p-0 h-8 focus-visible:ring-0 shadow-none"
            />
          </div>
          <div className="max-h-[200px] overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">No class found.</p>
            ) : (
              filtered.map((cls) => (
                <button
                  key={cls}
                  type="button"
                  className={cn(
                    "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground",
                    value === cls && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => handleSelect(cls)}
                >
                  <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                    {value === cls && <Check className="h-4 w-4" />}
                  </span>
                  {cls}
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
        title="Enter class manually"
        onClick={() => setManualMode(true)}
      >
        <Pencil className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default NigerianClassCombobox;
