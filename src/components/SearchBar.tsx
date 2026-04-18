import React from 'react';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import { cn } from '../lib/utils';

interface SearchBarProps {
  onSearch: (query: string) => void;
  onFilterToggle?: () => void;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({ 
  onSearch, 
  onFilterToggle,
  className 
}) => {
  return (
    <div className={cn("relative flex items-center gap-3", className)} id="search-container">
      <div className="relative flex-grow">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-muted pointer-events-none" />
        <input
          type="text"
          placeholder="Search by sector or stage..."
          className="w-full bg-white border border-brand-border rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-brand-primary transition-all shadow-sm"
          onChange={(e) => onSearch(e.target.value)}
          id="startup-search-input"
        />
      </div>
      <button 
        onClick={onFilterToggle}
        className="bg-white border border-brand-border p-2.5 rounded-xl hover:bg-gray-50 transition-colors"
        id="filter-toggle-button"
      >
        <SlidersHorizontal className="w-4 h-4 text-brand-text-muted" />
      </button>
    </div>
  );
};
