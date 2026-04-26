import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, ChevronsUpDown, Plus, Sparkles } from "lucide-react";
import { useActiveCountry, useSetCountry, useAllCountries } from "@/hooks/useCountry";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function CountryPicker() {
  const { code, config } = useActiveCountry();
  const setCountry = useSetCountry();
  const all = useAllCountries();
  const [open, setOpen] = useState(false);

  const bundled = all.filter((c) => !c.isCustom);
  const custom = all.filter((c) => c.isCustom);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="h-9 min-w-[180px] justify-between gap-2 px-3"
        >
          <span className="flex items-center gap-2 overflow-hidden">
            <span className="text-base leading-none">{config.flag}</span>
            <span className="truncate text-sm font-medium">{config.country}</span>
            {config.isCustom && (
              <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-primary">
                Custom
              </span>
            )}
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-0" align="end">
        <Command>
          <CommandInput placeholder="Search country or context…" />
          <CommandList>
            <CommandEmpty>No country found.</CommandEmpty>
            <CommandGroup heading="Bundled contexts">
              {bundled.map((c) => (
                <CommandItem
                  key={c.code}
                  value={`${c.country} ${c.contextLabel} ${c.code}`}
                  onSelect={() => {
                    setCountry(c.code);
                    setOpen(false);
                  }}
                  className="flex items-start gap-2"
                >
                  <span className="text-base leading-none">{c.flag}</span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{c.country}</span>
                    <span className="block text-xs text-muted-foreground">
                      {c.contextLabel}
                    </span>
                  </span>
                  <Check
                    className={cn(
                      "mt-0.5 h-4 w-4",
                      c.code === code ? "opacity-100" : "opacity-0",
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
            {custom.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="Your contexts">
                  {custom.map((c) => (
                    <CommandItem
                      key={c.code}
                      value={`${c.country} ${c.contextLabel} ${c.code}`}
                      onSelect={() => {
                        setCountry(c.code);
                        setOpen(false);
                      }}
                      className="flex items-start gap-2"
                    >
                      <span className="text-base leading-none">{c.flag}</span>
                      <span className="flex-1">
                        <span className="block text-sm font-medium">{c.country}</span>
                        <span className="block text-xs text-muted-foreground">
                          {c.contextLabel}
                        </span>
                      </span>
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 text-primary" />
                      <Check
                        className={cn(
                          "mt-0.5 h-4 w-4",
                          c.code === code ? "opacity-100" : "opacity-0",
                        )}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
            <CommandSeparator />
            <CommandGroup>
              <Link
                to="/add-country"
                search={{ country: code }}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-primary hover:bg-muted"
              >
                <Plus className="h-4 w-4" />
                Add a new country
              </Link>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
