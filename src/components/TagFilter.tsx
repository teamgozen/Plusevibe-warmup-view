import { useMemo, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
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
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import type { Tag } from "@/types/warmup";

interface TagFilterProps {
  tags: Tag[] | undefined;
  value: string;
  onChange: (value: string) => void;
}

export function TagFilter({ tags, value, onChange }: TagFilterProps) {
  const [open, setOpen] = useState(false);

  const selectedTag = useMemo(
    () => tags?.find((tag) => tag._id === value),
    [tags, value],
  );

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          // biome-ignore lint/a11y/useSemanticElements: combobox trigger
          role="combobox"
          aria-expanded={open}
          className="w-[250px] justify-between font-normal"
        >
          <span className="flex items-center gap-2 truncate">
            {selectedTag ? (
              <>
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: selectedTag.color }}
                />
                <span className="truncate">{selectedTag.name}</span>
              </>
            ) : (
              "All Tags"
            )}
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[250px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search tags..." />
          <CommandList>
            <CommandEmpty>No tags found.</CommandEmpty>
            <CommandGroup>
              <CommandItem value="All Tags" onSelect={() => handleSelect("all")}>
                <Check
                  className={cn(
                    "h-4 w-4",
                    value === "all" ? "opacity-100" : "opacity-0",
                  )}
                />
                All Tags
              </CommandItem>
              {tags?.map((tag) => (
                <CommandItem
                  key={tag._id}
                  // cmdk filters on this value; use the name so search works.
                  value={tag.name}
                  onSelect={() => handleSelect(tag._id)}
                >
                  <Check
                    className={cn(
                      "h-4 w-4",
                      value === tag._id ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: tag.color }}
                  />
                  <span className="truncate">{tag.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
