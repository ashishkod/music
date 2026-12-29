import React from 'react';

export default function CategoryTabs({ tabs, activeTab, onSelect }) {
  return (
    <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelect(tab.id)}
            className={`shrink-0 px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'bg-[#C5F45B] text-[#100C15] font-semibold shadow-md shadow-[#C5F45B]/20'
                : 'bg-[#1D1626] text-[#A9A1B0] hover:text-white hover:bg-[#281F33] border border-white/5'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
