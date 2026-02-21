"use client";

import { useState, useEffect } from "react";
import { ChevronDown, X, Columns3 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

interface FilterDropdownMenuProps {
  onFilterChange: (selected: string[]) => void;
  options: readonly string[];
  defaultValue?: string;
  label?: string;
  showXIcon?: boolean;
}

export function FilterDropdownMenu({
  onFilterChange,
  options,
  label = "Time",
  showXIcon = true
}: FilterDropdownMenuProps) {
  // Initialize with different default values based on label
  const [checkedOptions, setCheckedOptions] = useState(() => {
    if (label === "Time") {
      // For Time filter, default to first option (e.g., "All Time")
      return new Set([options[0]]);
    } else if (label === "Column") {
      // For Column filter, start empty and let useEffect handle initialization when API data loads
      return new Set<string>();
    } else {
      // For State filters, default to empty (no options selected)
      return new Set<string>();
    }
  });
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // Sync checkedOptions when options change (especially for Column filter when API data loads)
  useEffect(() => {
    if (label === "Column" && options.length > 1) {
      // When API data loads and we have actual column names, tick all of them
      const specificOptions = options.slice(1);
      setCheckedOptions(new Set(specificOptions));
      // Notify parent component about the initial selection
      onFilterChange(specificOptions);
    } else if (label === "Time" && options.length > 0) {
      // For Time filter, ensure first option is selected when options load
      const firstOption = [options[0]];
      setCheckedOptions(new Set(firstOption));
      // Notify parent component about the initial selection
      onFilterChange(firstOption);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.length, options.join(','), label]); // Use stable dependencies that only change when options actually change

  // Get all states and specific options
  const allOption = options[0]; // First option is "All Time" or "All States"
  const specificOptions = options.slice(1);

  // Calculate checkbox states
  const getCheckboxState = (option: string) => {
    // For Time filter, simple single selection
    if (label === "Time") {
      return { checked: checkedOptions.has(option), indeterminate: false };
    }

    if (option === allOption) {
      const checkedSpecificCount = specificOptions.filter((opt) =>
        checkedOptions.has(opt)
      ).length;

      if (checkedSpecificCount === 0) {
        return { checked: false, indeterminate: false };
      } else if (checkedSpecificCount === specificOptions.length) {
        return { checked: true, indeterminate: false };
      } else {
        return { checked: false, indeterminate: true };
      }
    }
    return { checked: checkedOptions.has(option), indeterminate: false };
  };

  const handleCheckboxChange = (option: string) => {
    const newChecked = new Set(checkedOptions);

    // Special handling for Time filter - single selection only
    if (label === "Time") {
      // Clear all selections and select only the clicked option
      newChecked.clear();
      newChecked.add(option);

      setCheckedOptions(newChecked);
      onFilterChange([option]);
      setIsOpen(false);
      return;
    }

    // For Column filter - handle "All Columns" behavior
    if (label === "Column") {
      if (option === allOption) {
        // If clicking "All Columns"
        const checkedSpecificCount = specificOptions.filter((opt) =>
          checkedOptions.has(opt)
        ).length;

        if (checkedSpecificCount === specificOptions.length) {
          // All are checked, uncheck all (this will show "No columns visible")
          newChecked.clear();
        } else {
          // Some or none are checked, check all specific options
          newChecked.clear();
          specificOptions.forEach((opt) => newChecked.add(opt));
        }
      } else {
        // If clicking a specific option
        if (newChecked.has(option)) {
          newChecked.delete(option);
        } else {
          newChecked.add(option);
        }
      }

      setCheckedOptions(newChecked);
      onFilterChange(Array.from(newChecked));
      return;
    }

    // For State filter - allow empty selection and handle "All States" behavior
    if (option === allOption) {
      // If clicking "All States"
      const checkedSpecificCount = specificOptions.filter((opt) =>
        checkedOptions.has(opt)
      ).length;

      if (checkedSpecificCount === specificOptions.length) {
        // All are checked, uncheck all
        newChecked.clear();
      } else {
        // Some or none are checked, check all specific options
        newChecked.clear();
        specificOptions.forEach((opt) => newChecked.add(opt));
      }
    } else {
      // If clicking a specific option
      if (newChecked.has(option)) {
        newChecked.delete(option);
      } else {
        newChecked.add(option);
      }
    }

    setCheckedOptions(newChecked);
    onFilterChange(Array.from(newChecked));
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (label === "Time") {
      // For Time filter, reset to first option
      const resetOptions = new Set([options[0]]);
      setCheckedOptions(resetOptions);
      onFilterChange([options[0]]);
    } else if (label === "Column") {
      // For Column filter, reset to no columns (will show "No columns visible")
      const resetOptions = new Set<string>();
      setCheckedOptions(resetOptions);
      onFilterChange([]);
    } else {
      // For State filters, reset to empty selection
      const resetOptions = new Set<string>();
      setCheckedOptions(resetOptions);
      onFilterChange([]);
    }
    setIsOpen(false);
  };

  const handleDropdownClick = () => {
    setIsOpen((prev) => !prev);
  };

  const getDisplayText = () => {
    // Special handling for Time filter - show selected option
    if (label === "Time") {
      const selectedOptions = Array.from(checkedOptions);
      return selectedOptions.length > 0 ? selectedOptions[0] : options[0];
    }

    // Special handling for Column filter - show column visibility status
    if (label === "Column") {
      const selectedOptions = Array.from(checkedOptions);
      if (selectedOptions.length === 0) return "No Columns";
      if (selectedOptions.length === specificOptions.length)
        return "All Columns";
      return `${selectedOptions.length}/${specificOptions.length} Columns`;
    }

    // Special handling for State filter
    const selectedOptions = Array.from(checkedOptions);
    if (selectedOptions.length === 0) return allOption;
    if (selectedOptions.length === 1) return selectedOptions[0];
    if (selectedOptions.length === specificOptions.length) return allOption;
    return `${selectedOptions.length} selected`;
  };

  return (
    <div className="relative inline-flex items-center">
      {/* Dropdown Trigger (button) */}
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          {label === "Column" ? (
            <Button
              className="rounded-md px-5 bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80 border flex items-center gap-2"
              size="icon"
              variant="secondary"
              onClick={handleDropdownClick}>
              <Columns3 className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              className="rounded-md bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80 border flex items-center gap-2 pr-8"
              variant="secondary"
              onClick={handleDropdownClick}>
              <span className="truncate pl-4">{getDisplayText()}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </Button>
          )}
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" className="min-w-[200px] p-0 overflow-visible bg-popover text-popover-foreground">
          {options.map((option) => {
            const { checked, indeterminate } = getCheckboxState(option);
            const isAllOption = option === allOption && label !== "Time";

            return (
              <DropdownMenuItem
                key={option}
                className="cursor-pointer p-0 focus:bg-accent"
                onSelect={(e) => e.preventDefault()}
                onClick={() => handleCheckboxChange(option)}>
                <div
                  className={`flex items-center gap-3 px-4 py-3 w-full cursor-pointer hover:bg-accent transition-colors duration-150 ${
                    isAllOption ? "border-b border-border" : ""
                  }`}>
                  <Checkbox
                    id={`filter-option-${option}`}
                    checked={indeterminate ? "indeterminate" : checked}
                    className="data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-white [&[data-state=checked]_svg]:text-white dark:data-[state=checked]:border-blue-700 dark:data-[state=checked]:bg-blue-700"
                  />
                  <span
                    className={`flex-1 text-sm ${
                      checked || indeterminate
                        ? "text-primary font-medium"
                        : "text-foreground"
                    } ${isAllOption ? "font-medium" : ""}`}>
                    {option}
                  </span>
                </div>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      {showXIcon && <X
        className="h-3.5 w-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-red-600 z-10 cursor-pointer"
        onClick={handleClear}
      />}
      
    </div>
  );
}
