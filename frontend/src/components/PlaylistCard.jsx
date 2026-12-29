import React from 'react';
import { Play } from 'lucide-react';
import { FALLBACK_ARTWORK } from '../utils/formatTime';

export default function PlaylistCard({ playlist, onClick, onPlay }) {
  const count = playlist.songs ? playlist.songs.length : playlist.item_count || 0;
  const cover = playlist.artwork || playlist.songs?.[0]?.artwork || FALLBACK_ARTWORK;

  return (
    <div
      onClick={() => onClick && onClick(playlist)}
      className="group cursor-pointer rounded-2xl bg-[#1A1420] hover:bg-[#241B2A] border border-white/5 p-3 transition flex flex-col"
    >
      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-[#241B2A] mb-3">
        <img
          src={cover}
          alt={playlist.name || playlist.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_ARTWORK;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {onPlay && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPlay(playlist);
            }}
            aria-label={`Play ${playlist.name || playlist.title}`}
            className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-[#C5F45B] text-[#100C15] flex items-center justify-center shadow-lg opacity-90 group-hover:scale-105 transition"
          >
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </button>
        )}
      </div>
      <h3 className="text-sm font-semibold text-white truncate">
        {playlist.name || playlist.title}
      </h3>
      <p className="text-xs text-[#A9A1B0] truncate mt-0.5">
        {count} {count === 1 ? 'Song' : 'Songs'}
      </p>
    </div>
  );
}
