import React from 'react';
import { FALLBACK_ARTWORK } from '../utils/formatTime';

export default function ArtistCard({ artist, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick && onClick(artist)}
      className="group text-center flex flex-col items-center p-3 rounded-2xl bg-[#1A1420] hover:bg-[#241B2A] border border-white/5 transition w-full"
    >
      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden bg-[#241B2A] border border-white/10 mb-2.5">
        <img
          src={artist.artwork || FALLBACK_ARTWORK}
          alt={artist.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_ARTWORK;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <p className="text-sm font-semibold text-white truncate w-full">{artist.name}</p>
      <p className="text-xs text-[#A9A1B0] truncate w-full mt-0.5">
        {artist.subscribers || 'Artist'}
      </p>
    </button>
  );
}
