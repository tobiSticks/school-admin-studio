import { useState, useMemo } from "react";
import { Check, ChevronsUpDown, Search, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const LANGUAGES = [
  "English",
  // Nigerian languages
  "Hausa", "Yoruba", "Igbo", "Fulfulde", "Kanuri", "Ibibio",
  "Tiv", "Ijaw", "Nupe", "Edo", "Efik", "Urhobo",
  "Igala", "Idoma", "Ebira", "Jukun", "Gwari", "Isoko",
  "Ekoi", "Ogoni", "Anang", "Berom", "Esan", "Bini",
  "Pidgin English",
  // Other global languages
  "French", "Spanish", "Arabic", "Portuguese", "Mandarin Chinese",
  "Hindi", "German", "Italian", "Russian", "Japanese", "Korean",
  "Dutch", "Turkish", "Swahili",
];

interface LanguageComboboxProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
}

// Value is stored as comma-separated string e.g. "English, Yoruba, Hausa"
const parseSelected = (value: string): string[] =>
  value ? value.split(",").map((s) => s.trim()).filter(Boolean) : [];

const LanguageCombobox = ({ value, onChange, id, placeholder = "Select language(s)" }: LanguageComboboxProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = parseSelected(value);
  const hasCustom = selected.some((s) => !LANGUAGES.some((l) => l.toLowerCase() === s.toLowerCase()));
  const [manualMode, setManualMode] = useState(false);

  const filtered = useMemo(
    () =>
      search
        ? LANGUAGES.filter((l) => l.toLowerCase().includes(search.toLowerCase()))
        : LANGUAGES,
    [search]
  );

  const isSelected = (lang: string) =>
    selected.some((s) => s.toLowerCase() === lang.toLowerCase());

  const toggleLang = (lang: string) => {
    if (isSelected(lang)) {
      const next = selected.filter((s) => s.toLowerCase() !== lang.toLowerCase());
      onChange(next.join(", "));
    } else {
      onChange([...selected, lang].join(", "));
    }
  };

  const handleDone = () => {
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
          placeholder="Enter languages (comma-separated)"
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          title="Switch to language dropdown"
          onClick={() => setManualMode(false)}
        >
          <ChevronsUpDown className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  const displayLabel = selected.length > 0
    ? selected.length <= 2
      ? selected.join(", ")
      : `${selected.slice(0, 2).join(", ")} +${selected.length - 2}`
    : null;

  return (
    <div className="flex gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="flex-1 justify-between font-normal h-auto min-h-10 whitespace-normal text-left"
          >
            {displayLabel || <span className="text-muted-foreground">{placeholder}</span>}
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
          {selected.length > 0 && (
            <div className="flex flex-wrap gap-1 px-3 py-2 border-b">
              {selected.map((lang) => (
                <Badge key={lang} variant="secondary" className="text-xs cursor-pointer" onClick={() => toggleLang(lang)}>
                  {lang} ×
                </Badge>
              ))}
            </div>
          )}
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
                    isSelected(lang) && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => toggleLang(lang)}
                >
                  <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                    {isSelected(lang) && <Check className="h-4 w-4" />}
                  </span>
                  {lang}
                </button>
              ))
            )}
          </div>
          <div className="border-t px-3 py-2">
            <Button type="button" size="sm" className="w-full" onClick={handleDone}>
              Done
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="shrink-0"
        title="Enter languages manually"
        onClick={() => setManualMode(true)}
      >
        <Pencil className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default LanguageCombobox;
