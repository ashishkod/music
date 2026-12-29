import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Heart,
  ListMusic,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { FALLBACK_ARTWORK, formatTime } from '../utils/formatTime';
import VolumeControl from './VolumeControl';

export default function MiniPlayer() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    isShuffle,
    repeatMode,
    playbackError,
    setPlaybackError,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    toggleShuffle,
    cycleRepeat,
    setIsQueueOpen,
    isFavourite,
    toggleFavourite,
  } = useAudioPlayer();

  // Hide mini-player on the dedicated full-screen Now Playing page on mobile
  const isNowPlayingPage = location.pathname === '/now-playing';

  if (!currentTrack && !playbackError) return null;

  const trackId =
    currentTrack?.id || currentTrack?.track_id || currentTrack?.video_id || currentTrack?.song_id;
  const liked = trackId ? isFavourite(trackId) : false;

  return (
    <>
      {playbackError && (
        <div className="fixed top-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 bg-[#241B2A] border border-[#F05BBF]/40 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#F05BBF] shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed flex-1 text-[#EDE8F2]">{playbackError}</p>
          <button
            type="button"
            onClick={() => setPlaybackError(null)}
            aria-label="Dismiss error"
            className="text-[#A9A1B0] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {currentTrack && !isNowPlayingPage && (
        <>
          {/* Mobile & Tablet Floating Mini-Player above bottom navigation */}
          <div className="lg:hidden fixed bottom-[76px] left-4 right-4 z-30 pointer-events-none">
            <div
              onClick={() => navigate('/now-playing')}
              className="pointer-events-auto mx-auto max-w-md bg-[#231B2D]/95 backdrop-blur-xl border border-white/10 rounded-full px-3 py-2 flex items-center gap-3 shadow-2xl shadow-black/70 cursor-pointer"
            >
              <img
                src={currentTrack.artwork || FALLBACK_ARTWORK}
                alt={currentTrack.title}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_ARTWORK;
                }}
                className="w-10 h-10 rounded-full object-cover shrink-0 border border-white/10"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate">{currentTrack.title}</p>
                <p className="text-[11px] text-[#A9A1B0] truncate">{currentTrack.artist}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="w-9 h-9 rounded-full bg-[#C5F45B] text-[#100C15] flex items-center justify-center shadow"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={nextTrack}
                  aria-label="Next track"
                  className="w-8 h-8 rounded-full text-white/80 hover:text-white flex items-center justify-center"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsQueueOpen(true)}
                  aria-label="Open queue"
                  className="w-8 h-8 rounded-full text-white/80 hover:text-white flex items-center justify-center"
                >
                  <ListMusic className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Desktop Fixed Bottom Player Bar */}
          <div className="hidden lg:flex fixed bottom-0 left-64 right-0 z-30 h-20 bg-[#16101E]/95 backdrop-blur-xl border-t border-white/10 px-6 items-center justify-between gap-6">
            {/* Left: Track info */}
            <div
              onClick={() => navigate('/now-playing')}
              className="flex items-center gap-3.5 min-w-0 w-72 cursor-pointer group"
            >
              <img
                src={currentTrack.artwork || FALLBACK_ARTWORK}
                alt={currentTrack.title}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_ARTWORK;
                }}
                className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate group-hover:text-[#C5F45B] transition">
                  {currentTrack.title}
                </p>
                <p className="text-xs text-[#A9A1B0] truncate">{currentTrack.artist}</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavourite(currentTrack);
                }}
                aria-label="Toggle favourite"
                className={`p-1.5 rounded-full transition ${
                  liked ? 'text-[#F05BBF]' : 'text-[#A9A1B0] hover:text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Center: Controls + Seek */}
            <div className="flex-1 max-w-xl flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={toggleShuffle}
                  aria-label="Shuffle"
                  className={`p-1.5 transition ${
                    isShuffle ? 'text-[#C5F45B]' : 'text-[#A9A1B0] hover:text-white'
                  }`}
                >
                  <Shuffle className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={prevTrack}
                  aria-label="Previous"
                  className="p-1.5 text-white hover:text-[#C5F45B] transition"
                >
                  <SkipBack className="w-4 h-4 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="w-10 h-10 rounded-full bg-[#C5F45B] text-[#100C15] flex items-center justify-center hover:scale-105 transition shadow-md shadow-[#C5F45B]/25"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={nextTrack}
                  aria-label="Next"
                  className="p-1.5 text-white hover:text-[#C5F45B] transition"
                >
                  <SkipForward className="w-4 h-4 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={cycleRepeat}
                  aria-label="Repeat"
                  className={`p-1.5 relative transition ${
                    repeatMode !== 'off' ? 'text-[#C5F45B]' : 'text-[#A9A1B0] hover:text-white'
                  }`}
                >
                  <Repeat className="w-4 h-4" />
                  {repeatMode === 'one' && (
                    <span className="absolute -top-0.5 -right-0.5 text-[9px] font-bold">1</span>
                  )}
                </button>
              </div>

              <div className="w-full flex items-center gap-2.5 text-[11px] text-[#A9A1B0] tabular-nums">
                <span className="w-9 text-right">{formatTime(currentTime)}</span>
                <input
                  type="range"
                  min={0}
                  max={duration > 0 ? duration : 100}
                  value={duration > 0 ? currentTime : 0}
                  onChange={(e) => seekTo(parseFloat(e.target.value))}
                  aria-label="Seek"
                  className="flex-1 accent-[#C5F45B] h-1 bg-white/15 rounded-full cursor-pointer"
                />
                <span className="w-9">{formatTime(duration)}</span>
              </div>
            </div>

            {/* Right: Volume + Queue + Expand */}
            <div className="flex items-center gap-3 w-64 justify-end">
              <VolumeControl compact />
              <button
                type="button"
                onClick={() => setIsQueueOpen(true)}
                aria-label="Open queue"
                className="p-2 rounded-full text-[#A9A1B0] hover:text-white hover:bg-white/5 transition"
              >
                <ListMusic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/now-playing')}
                aria-label="Full player"
                className="p-2 rounded-full text-[#A9A1B0] hover:text-white hover:bg-white/5 transition"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
