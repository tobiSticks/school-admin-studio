import { useState, useMemo } from "react";
import { Check, ChevronsUpDown, Search, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const LANGUAGES = [
  // Global languages
  "English", "French", "Spanish", "Arabic", "Portuguese", "Mandarin Chinese",
  "Hindi", "German", "Italian", "Russian", "Japanese", "Korean",
  "Dutch", "Turkish", "Swahili",
  // Nigerian languages
  "Hausa", "Yoruba", "Igbo", "Fulfulde", "Kanuri", "Ibibio",
  "Tiv", "Ijaw", "Nupe", "Edo", "Efik", "Urhobo",
  "Igala", "Idoma", "Ebira", "Jukun", "Gwari", "Isoko",
  "Ekoi", "Ogoni", "Anang", "Berom", "Esan", "Bini",
  "Pidgin English",
];

interface LanguageComboboxProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
}

const LanguageCombobox = ({ value, onChange, id, placeholder = "Select language" }: LanguageComboboxProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const isCustomValue = !!value && !LANGUAGES.some((l) => l.toLowerCase() === value.toLowerCase());
  const [manualMode, setManualMode] = useState(isCustomValue);

  const filtered = useMemo(
    () =>
      search
        ? LANGUAGES.filter((l) => l.toLowerCase().includes(search.toLowerCase()))
        : LANGUAGES,
    [search]
  );

  const displayValue = LANGUAGES.find((l) => l.toLowerCase() === value?.toLowerCase());

  if (manualMode) {
    return (
      <div className="flex gap-2">
        <Input
          id={id}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter language"
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          title="Switch to language dropdown"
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
              placeholder="Search language..."
              className="border-0 p-0 h-8 focus-visible:ring-0 shadow-none"
            />
          </div>
          <div className="max-h-[200px] overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">No language found.</p>
            ) : (
              filtered.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className={cn(
                    "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground",
                    value?.toLowerCase() === lang.toLowerCase() && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => {
                    onChange(lang);
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                    {value?.toLowerCase() === lang.toLowerCase() && <Check className="h-4 w-4" />}
                  </span>
                  {lang}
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
        title="Enter language manually"
        onClick={() => setManualMode(true)}
      >
        <Pencil className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default LanguageCombobox;
