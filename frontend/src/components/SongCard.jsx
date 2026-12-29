import React from 'react';
import { Play, Pause } from 'lucide-react';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { FALLBACK_ARTWORK } from '../utils/formatTime';

export default function SongCard({ song, onPlay, subtitle }) {
  const { currentTrack, isPlaying } = useAudioPlayer();
  const trackId = song.id || song.track_id || song.video_id;
  const isCurrent =
    currentTrack && (currentTrack.id || currentTrack.track_id || currentTrack.video_id) === trackId;

  return (
    <div
      onClick={() => onPlay && onPlay(song)}
      className="group cursor-pointer rounded-2xl bg-[#1A1420] hover:bg-[#241B2A] border border-white/5 p-3 transition-all duration-200 flex flex-col"
    >
      <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-[#241B2A] mb-3">
        <img
          src={song.artwork || FALLBACK_ARTWORK}
          alt={song.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_ARTWORK;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPlay && onPlay(song);
          }}
          aria-label={`Play ${song.title}`}
          className={`absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all ${
            isCurrent && isPlaying
              ? 'bg-[#C5F45B] text-[#100C15] opacity-100'
              : 'bg-[#100C15]/85 text-white opacity-90 group-hover:bg-[#C5F45B] group-hover:text-[#100C15]'
          }`}
        >
          {isCurrent && isPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          )}
        </button>
      </div>
      <h3 className="text-sm font-semibold text-white truncate">{song.title}</h3>
      <p className="text-xs text-[#A9A1B0] truncate mt-0.5">
        {subtitle || song.artist || 'Unknown Artist'}
      </p>
    </div>
  );
}
