import React from 'react';
import { Heart, ListPlus, Pause, Play, Trash2 } from 'lucide-react';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { FALLBACK_ARTWORK } from '../utils/formatTime';

export default function SongRow({
  song,
  onPlay,
  onAddToPlaylist,
  onDelete,
  showLike = true,
  subtitle,
}) {
  const { currentTrack, isPlaying, isFavourite, toggleFavourite, togglePlay } = useAudioPlayer();
  const trackId = song.id || song.track_id || song.video_id || song.song_id;
  const isCurrent =
    currentTrack &&
    (currentTrack.id || currentTrack.track_id || currentTrack.video_id || currentTrack.song_id) ===
      trackId;
  const liked = isFavourite(trackId);

  const handlePlayClick = (e) => {
    e.stopPropagation();
    if (isCurrent) {
      togglePlay();
    } else if (onPlay) {
      onPlay(song);
    }
  };

  const secondaryText =
    subtitle ||
    [song.artist || 'Unknown Artist', song.duration_text || song.album]
      .filter(Boolean)
      .join(' • ');

  return (
    <div
      onClick={() => (isCurrent ? togglePlay() : onPlay && onPlay(song))}
      className={`group flex items-center gap-3.5 p-2.5 rounded-2xl cursor-pointer transition-colors ${
        isCurrent ? 'bg-[#241B2A] border border-[#C5F45B]/25' : 'hover:bg-[#1A1420]'
      }`}
    >
      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[#241B2A] shrink-0">
        <img
          src={song.artwork || FALLBACK_ARTWORK}
          alt={song.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_ARTWORK;
          }}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p
            className={`text-sm font-semibold truncate ${
              isCurrent ? 'text-[#C5F45B]' : 'text-white'
            }`}
          >
            {song.title}
          </p>
          {song.source_type === 'local' && (
            <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded-full bg-[#C5F45B]/15 text-[#C5F45B] font-medium">
              Local
            </span>
          )}
        </div>
        <p className="text-xs text-[#A9A1B0] truncate mt-0.5">{secondaryText}</p>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {showLike && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavourite(song);
            }}
            aria-label={liked ? 'Remove from favourites' : 'Add to favourites'}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
              liked
                ? 'text-[#F05BBF]'
                : 'text-[#A9A1B0] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
          </button>
        )}

        {onAddToPlaylist && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddToPlaylist(song);
            }}
            title="Add to playlist"
            aria-label="Add to playlist"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#A9A1B0] opacity-85 hover:opacity-100 hover:text-[#C5F45B] hover:bg-white/5 transition"
          >
            <ListPlus className="w-4 h-4" />
          </button>
        )}

        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(song);
            }}
            aria-label="Delete track"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#A9A1B0] hover:text-red-400 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={handlePlayClick}
          aria-label={isCurrent && isPlaying ? 'Pause' : 'Play'}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
            isCurrent && isPlaying
              ? 'bg-[#C5F45B] text-[#100C15]'
              : 'bg-[#1F1829] text-white group-hover:bg-[#C5F45B] group-hover:text-[#100C15]'
          }`}
        >
          {isCurrent && isPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          )}
        </button>
      </div>
    </div>
  );
}
