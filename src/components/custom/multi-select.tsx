import React, { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MultiSelectProps {
  options: string[];
  selectedValues: string[];
  onSelectionChange: (values: string[]) => void;
  placeholder?: string;
  className?: string;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
  options,
  selectedValues,
  onSelectionChange,
  placeholder = "Select items",
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleToggleOption = (option: string) => {
    const isSelected = selectedValues.includes(option);
    if (isSelected) {
      onSelectionChange(selectedValues.filter(value => value !== option));
    } else {
      onSelectionChange([...selectedValues, option]);
    }
  };

  const displayText = () => {
    const validValues = selectedValues.filter(value => value && value.trim() !== "");

    if (validValues.length === 0) {
      return <span className="text-muted-foreground">{placeholder}</span>;
    }

    const latestValue = selectedValues[selectedValues.length - 1];

    return (
      <div className="flex items-center gap-2">
        <span className="text-sm">{latestValue}</span>
      </div>
    );
  };
  return (
    <div className={cn("relative", className)} ref={containerRef}>
      {/* Trigger */}
      <div
        className={cn(
          "flex min-h-10 w-full items-center justify-between rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background cursor-pointer",
          "focus:outline-none focus:ring-1 focus:ring-ring focus:ring-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex-1 overflow-hidden">
          {displayText()}
        </div>
        <div className="flex items-center gap-2">
          <ChevronDown
            size={16}
            className={cn(
              "text-muted-foreground transition-transform",
              isOpen && "rotate-180"
            )}
          />
        </div>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border bg-popover text-popover-foreground shadow-md">
          {options.length === 0 ? (
            <div className="px-3 py-2 text-sm text-muted-foreground">
              No options available
            </div>
          ) : (
            <>
              {/* Select All / Deselect All - Fixed position */}
              <div
                className="flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground border-b"
                onClick={() => {
                  const validValues = selectedValues.filter(value => value && value.trim() !== "");
                  if (validValues.length === options.length) {
                    onSelectionChange([]);
                  } else {
                    onSelectionChange([...options]);
                  }
                }}
              >
                <span>
                  {selectedValues.filter(value => value && value.trim() !== "").length === options.length ? 'Deselect All' : 'Select All'}
                </span>
                {selectedValues.filter(value => value && value.trim() !== "").length === options.length && <Check size={16} />}
              </div>

              {/* Scrollable Options */}
              <div className="max-h-60 overflow-y-auto">
                {options.map((option) => {
                  const validValues = selectedValues.filter(value => value && value.trim() !== "");
                  const isSelected = validValues.includes(option);
                  return (
                    <div
                      key={option}
                      className={cn(
                        "flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground",
                        isSelected && "bg-accent/50"
                      )}
                      onClick={() => handleToggleOption(option)}
                    >
                      <span className="flex-1">{option}</span>
                      {isSelected && (
                        <Check size={16} className="text-gray-400 flex-shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
