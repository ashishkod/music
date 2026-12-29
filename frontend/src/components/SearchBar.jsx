import React from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search songs, artists, albums...',
  autoFocus = false,
}) {
  return (
    <div className="relative flex items-center w-full">
      <Search className="w-4 h-4 text-[#A9A1B0] absolute left-4 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full bg-[#1E1726] border border-white/10 focus:border-[#C5F45B] rounded-full py-3 pl-11 pr-10 text-sm text-white placeholder-[#A9A1B0] outline-none transition"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
