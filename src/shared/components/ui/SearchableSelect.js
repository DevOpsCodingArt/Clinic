"use client";

import { useState, useRef, useEffect } from "react";
import { Search, ChevronDown } from "lucide-react";

export default function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  displayKey = "name",
  valueKey = "id",
  secondaryKey = null,
  disabled = false,
  required = false,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter options based on search term
  const filteredOptions = options.filter((option) => {
    const searchLower = searchTerm.toLowerCase();
    const displayValue = option[displayKey]?.toLowerCase() || "";
    const secondaryValue = secondaryKey
      ? option[secondaryKey]?.toLowerCase() || ""
      : "";

    return (
      displayValue.includes(searchLower) || secondaryValue.includes(searchLower)
    );
  });

  // Get selected option
  const selectedOption = options.find((option) => option[valueKey] === value);

  const handleSelect = (option) => {
    onChange(option[valueKey]);
    setIsOpen(false);
    setSearchTerm("");
  };

  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
      if (!isOpen) {
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    }
  };

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      {/* Selected Value Display */}
      <button
        type="button"
        onClick={toggleDropdown}
        disabled={disabled}
        className={`w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all text-left flex items-center justify-between ${
          disabled
            ? "bg-slate-100 cursor-not-allowed"
            : "bg-white hover:border-slate-400"
        }`}
      >
        <span className={selectedOption ? "text-slate-900" : "text-slate-400"}>
          {selectedOption
            ? `${selectedOption[displayKey]}${
                secondaryKey ? ` - ${selectedOption[secondaryKey]}` : ""
              }`
            : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-slate-300 rounded-lg shadow-lg max-h-80 overflow-hidden">
          {/* Search Input */}
          <div className="p-2 border-b border-slate-200 sticky top-0 bg-white">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none text-sm"
              />
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-60 overflow-y-auto">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const isDisabled = !!option.disabled;
                const isSelected = option[valueKey] === value;
                const baseClasses = `w-full px-4 py-2 text-left transition-colors ${
                  isSelected
                    ? "bg-secondary/10 text-secondary-dark font-medium"
                    : "text-slate-900"
                }`;

                if (isDisabled) {
                  return (
                    <div
                      key={option[valueKey]}
                      className={`${baseClasses} opacity-50 cursor-not-allowed`}
                      title={option.disabledReason || "Unavailable"}
                    >
                      <div className="flex flex-col">
                        <span>
                          {option[displayKey]}
                          {option.disabledReason
                            ? ` — ${option.disabledReason}`
                            : ""}
                        </span>
                        {secondaryKey && (
                          <span className="text-xs text-slate-500 mt-0.5">
                            {option[secondaryKey]}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={option[valueKey]}
                    type="button"
                    onClick={() => handleSelect(option)}
                    className={`${baseClasses} hover:bg-secondary/5`}
                  >
                    <div className="flex flex-col">
                      <span>{option[displayKey]}</span>
                      {secondaryKey && (
                        <span className="text-xs text-slate-500 mt-0.5">
                          {option[secondaryKey]}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="px-4 py-8 text-center text-slate-500 text-sm">
                No results found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
