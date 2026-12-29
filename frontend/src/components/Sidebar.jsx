import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Compass, Heart, Home, Library, ListMusic, Music2, PartyPopper, Search, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_AVATAR } from '../utils/formatTime';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/party', label: 'Party', icon: PartyPopper },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/my-music', label: 'My Music', icon: Library },
  { to: '/playlists', label: 'Playlists', icon: ListMusic },
  { to: '/favourites', label: 'Liked Songs', icon: Heart },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const { user, preferences } = useAuth();
  const displayName = user?.is_guest ? preferences?.display_name || 'Ashish Bhai' : user?.name || 'Listener';

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#140F1B] border-r border-white/10 h-full select-none">
      <div className="px-6 pt-7 pb-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#C94CEB] via-[#F05BBF] to-[#C5F45B] flex items-center justify-center shadow-lg shadow-[#C94CEB]/25">
          <Music2 className="w-5 h-5 text-[#100C15] stroke-[2.4]" />
        </div>
        <div>
          <span className="text-lg font-bold tracking-tight text-white">MrMusic</span>
          <p className="text-[11px] text-[#A9A1B0]"> Open Music World</p>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${isActive
                ? 'bg-[#C5F45B] text-[#100C15] font-semibold shadow-md shadow-[#C5F45B]/20'
                : 'text-[#A9A1B0] hover:text-white hover:bg-white/5'
              }`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={() => navigate('/settings')}
        className="p-4 m-3 rounded-2xl bg-[#1E1627] hover:bg-[#261C32] border border-white/5 flex items-center gap-3 text-left transition"
      >
        <img
          src={user?.avatar || DEFAULT_AVATAR}
          alt={displayName}
          className="w-10 h-10 rounded-full object-cover border border-white/10 shrink-0"
        />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{displayName}</p>
          <p className="text-xs text-[#A9A1B0] truncate">
            {user?.is_guest ? 'Guest Mode • Login' : user?.email}
          </p>
        </div>
      </button>
    </aside>
  );
}
