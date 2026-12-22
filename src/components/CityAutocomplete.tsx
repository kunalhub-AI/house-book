import React, { useState, useRef, useEffect, useMemo } from 'react';
import { MapPin, X, ChevronDown, Check } from 'lucide-react';
import { indianCities, isIndianCity } from '../data/indianCities';

interface CityAutocompleteProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  additionalLocations?: string[];
  placeholder?: string;
  allowAllOption?: boolean;
  allOptionLabel?: string;
  variant?: 'hero' | 'filter' | 'form';
  required?: boolean;
}

export const CityAutocomplete: React.FC<CityAutocompleteProps> = ({
  id,
  value,
  onChange,
  additionalLocations = [],
  placeholder = 'Search 100+ Indian & global cities...',
  allowAllOption = true,
  allOptionLabel = 'All Locations',
  variant = 'filter',
  required = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Sync displayed text whenever parent resets or updates value externally
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        // Restore selected value if user typed partial text without picking
        setQuery(value);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [value]);

  // Master deduplicated location list: all 100+ Indian cities first, then any additional database locations
  const allOptions = useMemo(() => {
    const seen = new Set<string>();
    const combined: string[] = [];

    for (const city of indianCities) {
      if (!seen.has(city)) {
        seen.add(city);
        combined.push(city);
      }
    }
    for (const loc of additionalLocations) {
      if (loc && !seen.has(loc)) {
        seen.add(loc);
        combined.push(loc);
      }
    }
    return combined;
  }, [additionalLocations]);

  const filteredOptions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    // If the dropdown was just opened with the currently selected value, show all options so user can switch easily
    if (!trimmed || trimmed === value.trim().toLowerCase()) {
      return allOptions;
    }
    // Prioritize prefix matches, then substring matches across city & state
    const prefixMatches: string[] = [];
    const containsMatches: string[] = [];
    for (const loc of allOptions) {
      const lower = loc.toLowerCase();
      if (lower.startsWith(trimmed)) {
        prefixMatches.push(loc);
      } else if (lower.includes(trimmed)) {
        containsMatches.push(loc);
      }
    }
    return [...prefixMatches, ...containsMatches];
  }, [allOptions, query, value]);

  // Reset highlight index when options change
  useEffect(() => {
    setHighlightIndex(0);
  }, [filteredOptions.length, isOpen]);

  // Keep highlighted option scrolled into view
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const itemEl = listRef.current.children[highlightIndex] as HTMLElement | undefined;
    if (itemEl) {
      itemEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightIndex, isOpen]);

  const selectValue = (selected: string) => {
    onChange(selected);
    setQuery(selected);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setIsOpen(true);
      return;
    }
    if (e.key === 'Escape') {
      setIsOpen(false);
      setQuery(value);
      return;
    }

    const totalItems = (allowAllOption ? 1 : 0) + filteredOptions.length;
    if (totalItems === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIndex((prev) => (prev + 1) % totalItems);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex((prev) => (prev - 1 + totalItems) % totalItems);
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault();
      if (allowAllOption && highlightIndex === 0) {
        selectValue('');
      } else {
        const optionIdx = allowAllOption ? highlightIndex - 1 : highlightIndex;
        const chosen = filteredOptions[optionIdx];
        if (chosen) selectValue(chosen);
      }
    }
  };

  const inputClasses =
    variant === 'hero'
      ? 'w-full rounded-sm border border-hairline bg-alabaster/70 py-2.5 pl-3 pr-14 text-sm font-medium text-obsidian placeholder:text-stone/70 transition-colors hover:border-stone/40 focus:border-forest focus:bg-white focus:outline-none lg:border-0 lg:bg-transparent lg:pl-0 lg:pr-10'
      : variant === 'form'
      ? 'w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 pr-12 text-sm text-obsidian placeholder:text-stone/70 focus:border-forest focus:bg-white focus:outline-none'
      : 'w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 pr-14 text-sm text-obsidian placeholder:text-stone/70 focus:border-forest focus:bg-white focus:outline-none';

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls={id ? `${id}-listbox` : undefined}
          autoComplete="off"
          required={required}
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            const next = e.target.value;
            setQuery(next);
            setIsOpen(true);
            if (next.trim() === '') {
              onChange('');
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={inputClasses}
        />

        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onChange('');
                setIsOpen(true);
              }}
              aria-label="Clear location"
              className="flex h-6 w-6 items-center justify-center rounded-sm text-stone hover:bg-linen hover:text-obsidian"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label="Toggle city suggestions"
            className="flex h-6 w-6 items-center justify-center text-stone hover:text-obsidian"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 z-[65] mt-1.5 overflow-hidden rounded-sm border border-hairline bg-white shadow-panel">
          <div className="flex items-center justify-between border-b border-hairline bg-alabaster px-3 py-2 text-[11px] text-stone">
            <span className="font-medium uppercase tracking-[0.12em]">
              Top 100+ Indian &amp; Global Cities
            </span>
            <span className="tabular-nums-clean">{filteredOptions.length} matches</span>
          </div>

          <ul
            ref={listRef}
            id={id ? `${id}-listbox` : undefined}
            role="listbox"
            className="max-h-64 overflow-y-auto py-1"
          >
            {allowAllOption && (
              <li
                role="option"
                aria-selected={value === ''}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectValue('');
                }}
                onMouseEnter={() => setHighlightIndex(0)}
                className={`flex cursor-pointer items-center justify-between px-3.5 py-2.5 text-sm transition-colors ${
                  highlightIndex === 0
                    ? 'bg-forest-muted text-forest'
                    : 'text-obsidian hover:bg-alabaster'
                }`}
              >
                <span className="font-medium">{allOptionLabel}</span>
                {value === '' && <Check className="h-3.5 w-3.5 text-forest" />}
              </li>
            )}

            {filteredOptions.length === 0 ? (
              <li className="px-3.5 py-6 text-center text-xs text-stone">
                No matching city found for &ldquo;{query}&rdquo;.
              </li>
            ) : (
              filteredOptions.map((city, idx) => {
                const optionIndex = allowAllOption ? idx + 1 : idx;
                const isSelected = value === city;
                const isHighlighted = highlightIndex === optionIndex;
                const indian = isIndianCity(city);

                return (
                  <li
                    key={city}
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectValue(city);
                    }}
                    onMouseEnter={() => setHighlightIndex(optionIndex)}
                    className={`flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-sm transition-colors ${
                      isHighlighted
                        ? 'bg-forest-muted text-forest'
                        : 'text-obsidian hover:bg-alabaster'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <MapPin
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isHighlighted || isSelected ? 'text-forest' : 'text-stone/70'
                        }`}
                        strokeWidth={1.6}
                      />
                      <span className="truncate">{city}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className="rounded-sm bg-linen px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-stone">
                        {indian ? 'India' : 'Global'}
                      </span>
                      {isSelected && <Check className="h-3.5 w-3.5 text-forest" />}
                    </span>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
