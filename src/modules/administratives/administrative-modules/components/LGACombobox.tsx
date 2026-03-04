import { useState, useMemo, useEffect } from "react";
import { Check, ChevronsUpDown, Search, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NIGERIAN_LGAS } from "../data/nigerian-lgas";

interface LGAComboboxProps {
  value: string;
  onChange: (value: string) => void;
  stateOfOrigin: string;
  id?: string;
  placeholder?: string;
}

const LGACombobox = ({ value, onChange, stateOfOrigin, id, placeholder = "Select LGA" }: LGAComboboxProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  // Get LGAs for the selected state
  const lgaOptions = useMemo(() => {
    if (!stateOfOrigin) return [];
    // Try exact match first, then case-insensitive
    const lgas = NIGERIAN_LGAS[stateOfOrigin] ||
      Object.entries(NIGERIAN_LGAS).find(([k]) => k.toLowerCase() === stateOfOrigin.toLowerCase())?.[1];
    return lgas || [];
  }, [stateOfOrigin]);

  const isCustomValue = !!value && !lgaOptions.some((l) => l.toLowerCase() === value.toLowerCase());
  const [manualMode, setManualMode] = useState(isCustomValue);

  // Reset manual mode when state changes and value becomes invalid
  useEffect(() => {
    if (!stateOfOrigin) {
      setManualMode(false);
    }
  }, [stateOfOrigin]);

  const filtered = useMemo(
    () =>
      search
        ? lgaOptions.filter((l) => l.toLowerCase().includes(search.toLowerCase()))
        : lgaOptions,
    [search, lgaOptions]
  );

  const displayValue = lgaOptions.find((l) => l.toLowerCase() === value?.toLowerCase());

  if (!stateOfOrigin) {
    return (
      <Button variant="outline" disabled className="w-full justify-start font-normal h-10 text-muted-foreground">
        Please select a state first
      </Button>
    );
  }

  if (manualMode) {
    return (
      <div className="flex gap-2">
        <Input
          id={id}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter LGA manually"
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          title="Switch to LGA dropdown"
          onClick={() => {
            setManualMode(false);
            if (isCustomValue) onChange("");
          }}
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
            className="flex-1 justify-between font-normal h-10"
          >
            {displayValue || <span className="text-muted-foreground">{placeholder}</span>}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
          <div className="flex items-center border-b px-3 py-2">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search LGA..."
              className="border-0 p-0 h-8 focus-visible:ring-0 shadow-none"
            />
          </div>
          <div className="max-h-[200px] overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">No LGA found.</p>
            ) : (
              filtered.map((lga) => (
                <button
                  key={lga}
                  type="button"
                  className={cn(
                    "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground",
                    value?.toLowerCase() === lga.toLowerCase() && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => {
                    onChange(lga);
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                    {value?.toLowerCase() === lga.toLowerCase() && <Check className="h-4 w-4" />}
                  </span>
                  {lga}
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
        title="Enter LGA manually"
        onClick={() => setManualMode(true)}
      >
        <Pencil className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default LGACombobox;
