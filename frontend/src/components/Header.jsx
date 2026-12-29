import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, LogIn, MoreHorizontal, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_AVATAR } from '../utils/formatTime';

export default function Header({
  variant = 'home', // 'home' | 'subpage'
  title = '',
  onMoreClick,
  rightAction,
}) {
  const navigate = useNavigate();
  const { user, preferences } = useAuth();
  const displayName = user?.is_guest ? preferences?.display_name || 'Ashish Bhai' : user?.name || 'Listener';

  if (variant === 'subpage') {
    return (
      <header className="flex items-center justify-between pt-4 pb-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="w-10 h-10 rounded-full bg-[#1E1726]/90 border border-white/10 flex items-center justify-center text-white hover:bg-[#2A2035] transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-base sm:text-lg font-semibold text-white truncate px-3">
          {title}
        </h1>

        {rightAction ? (
          rightAction
        ) : (
          <button
            type="button"
            onClick={onMoreClick || (() => navigate('/search'))}
            aria-label="More options"
            className="w-10 h-10 rounded-full bg-[#1E1726]/90 border border-white/10 flex items-center justify-center text-white hover:bg-[#2A2035] transition"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        )}
      </header>
    );
  }

  return (
    <header className="pt-5 pb-3 px-4 sm:px-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="w-11 h-11 rounded-full overflow-hidden border-2 border-white/15 hover:border-[#C5F45B] transition shrink-0"
          aria-label="Profile and settings"
        >
          <img
            src={user?.avatar || DEFAULT_AVATAR}
            alt={displayName}
            className="w-full h-full object-cover"
          />
        </button>

        <div className="flex items-center gap-2.5">
          {user?.is_guest && (
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="px-3.5 py-2 rounded-full bg-[#C5F45B] text-[#100C15] text-xs font-semibold flex items-center gap-1.5 hover:scale-105 transition shadow-md shadow-[#C5F45B]/20"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/search')}
            aria-label="Search music"
            className="w-10 h-10 rounded-full bg-[#1E1726]/90 border border-white/10 flex items-center justify-center text-white hover:bg-[#2A2035] transition"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/favourites')}
            aria-label="Liked songs"
            className="w-10 h-10 rounded-full bg-[#1E1726]/90 border border-white/10 flex items-center justify-center text-white hover:bg-[#2A2035] transition"
          >
            <Heart className="w-4 h-4" />
          </button>
        </div>
      </div>

      <h1 className="mt-4 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
        Hi, {displayName}
      </h1>
    </header>
  );
}
