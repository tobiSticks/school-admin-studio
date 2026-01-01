import { useState, useMemo } from 'react';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { currencies, getRegions, getCurrencyByCode, CurrencyInfo } from '../data/currencies';

interface CurrencySelectorProps {
  value: string;
  onValueChange: (code: string, symbol: string) => void;
}

export const CurrencySelector = ({ value, onValueChange }: CurrencySelectorProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const regions = useMemo(() => getRegions(), []);
  const selectedCurrency = useMemo(() => getCurrencyByCode(value), [value]);

  const filteredCurrencies = useMemo(() => {
    if (!search) return currencies;
    const lowerSearch = search.toLowerCase();
    return currencies.filter(
      (c) =>
        c.name.toLowerCase().includes(lowerSearch) ||
        c.code.toLowerCase().includes(lowerSearch) ||
        c.region.toLowerCase().includes(lowerSearch)
    );
  }, [search]);

  const groupedCurrencies = useMemo(() => {
    return regions.reduce((acc, region) => {
      const regionCurrencies = filteredCurrencies.filter((c) => c.region === region);
      if (regionCurrencies.length > 0) {
        acc[region] = regionCurrencies;
      }
      return acc;
    }, {} as Record<string, CurrencyInfo[]>);
  }, [filteredCurrencies, regions]);

  const handleSelect = (currency: CurrencyInfo) => {
    onValueChange(currency.code, currency.symbol);
    setOpen(false);
    setSearch('');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {selectedCurrency ? (
            <span className="flex items-center gap-2">
              <span>{selectedCurrency.flag}</span>
              <span>{selectedCurrency.name}</span>
              <span className="text-muted-foreground">({selectedCurrency.symbol})</span>
            </span>
          ) : (
            'Select currency...'
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0 z-50" align="start">
        <Command shouldFilter={false}>
          <div className="flex items-center border-b px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <input
              placeholder="Search currencies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          <ScrollArea className="h-[300px]">
            <CommandList>
              {Object.keys(groupedCurrencies).length === 0 ? (
                <CommandEmpty>No currency found.</CommandEmpty>
              ) : (
                Object.entries(groupedCurrencies).map(([region, regionCurrencies]) => (
                  <CommandGroup key={region} heading={region}>
                    {regionCurrencies.map((currency) => (
                      <CommandItem
                        key={currency.code}
                        value={currency.code}
                        onSelect={() => handleSelect(currency)}
                        className="cursor-pointer"
                      >
                        <Check
                          className={cn(
                            'mr-2 h-4 w-4',
                            value === currency.code ? 'opacity-100' : 'opacity-0'
                          )}
                        />
                        <span className="mr-2">{currency.flag}</span>
                        <span className="flex-1">{currency.name}</span>
                        <span className="text-muted-foreground">({currency.symbol})</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ))
              )}
            </CommandList>
          </ScrollArea>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
