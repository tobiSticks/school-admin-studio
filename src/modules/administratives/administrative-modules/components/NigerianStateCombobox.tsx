import { useState, useMemo } from "react";
import { Check, ChevronsUpDown, Search, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const NIGERIAN_STATES = [
  "FCT", "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa",
  "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti",
  "Enugu", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi",
  "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun",
  "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

interface NigerianStateComboboxProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
}

const NigerianStateCombobox = ({ value, onChange, id, placeholder = "Select state" }: NigerianStateComboboxProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const isCustomValue = !!value && !NIGERIAN_STATES.some((s) => s.toLowerCase() === value.toLowerCase());
  const [manualMode, setManualMode] = useState(isCustomValue);

  const filtered = useMemo(
    () =>
      search
        ? NIGERIAN_STATES.filter((s) => s.toLowerCase().includes(search.toLowerCase()))
        : NIGERIAN_STATES,
    [search]
  );

  const displayValue = NIGERIAN_STATES.find((s) => s.toLowerCase() === value?.toLowerCase());

  if (manualMode) {
    return (
      <div className="flex gap-2">
        <Input
          id={id}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter state/province"
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          title="Switch to Nigerian states dropdown"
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
              placeholder="Search state..."
              className="border-0 p-0 h-8 focus-visible:ring-0 shadow-none"
            />
          </div>
          <div className="max-h-[200px] overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">No state found.</p>
            ) : (
              filtered.map((state) => (
                <button
                  key={state}
                  type="button"
                  className={cn(
                    "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground",
                    value?.toLowerCase() === state.toLowerCase() && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => {
                    onChange(state);
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                    {value?.toLowerCase() === state.toLowerCase() && <Check className="h-4 w-4" />}
                  </span>
                  {state}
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
        title="Enter state/province manually (for foreign students)"
        onClick={() => setManualMode(true)}
      >
        <Pencil className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default NigerianStateCombobox;
