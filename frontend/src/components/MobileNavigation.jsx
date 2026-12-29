import React from 'react';
import { NavLink } from 'react-router-dom';
import { Compass, Home, Library, PartyPopper, Settings } from 'lucide-react';

const MOBILE_NAV = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/party', label: 'Party', icon: PartyPopper },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/my-music', label: 'Library', icon: Library },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function MobileNavigation() {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-4 pb-3 pb-safe pointer-events-none">
      <nav
        aria-label="Mobile Navigation"
        className="pointer-events-auto mx-auto max-w-md bg-[#1D1626]/90 backdrop-blur-xl border border-white/10 rounded-full px-3 py-2 flex items-center justify-around shadow-2xl shadow-black/60"
      >
        {MOBILE_NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            aria-label={label}
            className={({ isActive }) =>
              `flex items-center justify-center w-11 h-11 rounded-full transition-all duration-200 ${
                isActive
                  ? 'bg-[#C5F45B] text-[#100C15] shadow-md shadow-[#C5F45B]/30 scale-105'
                  : 'text-[#A9A1B0] hover:text-white'
              }`
            }
          >
            <Icon className="w-5 h-5" />
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
