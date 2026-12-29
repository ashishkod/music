import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  ListMusic,
  ListPlus,
  Mic2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { getLyrics } from '../services/musicService';
import { FALLBACK_ARTWORK } from '../utils/formatTime';
import ProgressBar from './ProgressBar';
import VolumeControl from './VolumeControl';
import LyricsPanel from './LyricsPanel';
import PlaylistModal from './PlaylistModal';

export default function FullPlayer() {
  const navigate = useNavigate();
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    isShuffle,
    repeatMode,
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

  const [lyricsData, setLyricsData] = useState({ available: false, lyrics: null, message: 'Lyrics not available' });
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [showFullLyrics, setShowFullLyrics] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  const trackId =
    currentTrack?.id || currentTrack?.track_id || currentTrack?.video_id || currentTrack?.song_id;
  const videoId = currentTrack?.video_id;

  useEffect(() => {
    let cancelled = false;
    if (!videoId) {
      setLyricsData({ available: false, lyrics: null, message: 'Lyrics not available' });
      return;
    }
    setLyricsLoading(true);
    getLyrics(videoId)
      .then((res) => {
        if (!cancelled) setLyricsData(res);
      })
      .catch(() => {
        if (!cancelled) {
          setLyricsData({ available: false, lyrics: null, message: 'Lyrics not available' });
        }
      })
      .finally(() => {
        if (!cancelled) setLyricsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [videoId]);

  if (!currentTrack) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[#100C15]">
        <div className="w-24 h-24 rounded-3xl bg-[#241B2A] flex items-center justify-center mb-5 border border-white/10">
          <ListMusic className="w-10 h-10 text-[#C5F45B]" />
        </div>
        <h2 className="text-xl font-semibold text-white">Nothing Playing Yet</h2>
        <p className="text-sm text-[#A9A1B0] mt-2 max-w-xs">
          Pick a track from Home or upload your own MP3/WAV/FLAC in My Music to start listening.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 px-6 py-3 rounded-full bg-[#C5F45B] text-[#100C15] font-semibold text-sm"
        >
          Browse Music
        </button>
      </div>
    );
  }

  const liked = isFavourite(trackId);
  const artworkUrl = currentTrack.artwork || FALLBACK_ARTWORK;
  const previewLines = lyricsData.available && lyricsData.lyrics
    ? lyricsData.lyrics.split('\n').filter((l) => l.trim()).slice(0, 3)
    : [];

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#100C15] flex flex-col">
      {/* Blurred artwork background */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-125 blur-3xl opacity-55 transition-all duration-700"
        style={{ backgroundImage: `url("${artworkUrl}")` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-[#100C15]/80 to-[#09060C]" />

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col max-w-2xl w-full mx-auto px-5 sm:px-8 pt-5 pb-8 justify-between">
        {/* Header */}
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-white/20 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h1 className="text-sm sm:text-base font-semibold text-white tracking-wide">
            Now Playing
          </h1>

          <button
            type="button"
            onClick={() => toggleFavourite(currentTrack)}
            aria-label={liked ? 'Remove from favourites' : 'Add to favourites'}
            className={`w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-center transition ${
              liked ? 'text-[#F05BBF]' : 'text-white hover:bg-white/20'
            }`}
          >
            <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
          </button>
        </header>

        {/* Centerpiece Album Artwork */}
        <div className="my-5 sm:my-7 flex justify-center">
          <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-3xl overflow-hidden shadow-2xl shadow-black/70 border border-white/15 bg-[#241B2A] transition-all duration-500">
            <img
              src={artworkUrl}
              alt={currentTrack.title}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_ARTWORK;
              }}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Song Info + Lyrics Preview */}
        <div className="text-center space-y-1.5 px-2">
          <h2 className="text-xl sm:text-2xl font-bold text-white truncate">
            {currentTrack.title}
          </h2>
          <p className="text-sm text-[#A9A1B0] truncate">
            {currentTrack.artist}
            {currentTrack.album ? ` • ${currentTrack.album}` : ''}
          </p>

          {/* Lyrics preview */}
          <div
            onClick={() => setShowFullLyrics(true)}
            className="mt-4 pt-2 cursor-pointer group"
          >
            {lyricsLoading ? (
              <p className="text-xs text-[#A9A1B0] animate-pulse">Loading lyrics...</p>
            ) : previewLines.length > 0 ? (
              <div className="space-y-1 text-xs sm:text-sm">
                {previewLines.map((line, i) => (
                  <p
                    key={i}
                    className={
                      i === 1
                        ? 'text-white font-medium'
                        : 'text-[#A9A1B0]/75 group-hover:text-[#A9A1B0] transition'
                    }
                  >
                    {line}
                  </p>
                ))}
                <span className="inline-flex items-center gap-1 text-[11px] text-[#C5F45B] mt-1">
                  <Mic2 className="w-3 h-3" /> Tap for full lyrics
                </span>
              </div>
            ) : (
              <p className="text-xs text-[#A9A1B0]/70">Lyrics not available</p>
            )}
          </div>
        </div>

        {/* Progress + Controls */}
        <div className="mt-6 space-y-5">
          <ProgressBar
            currentTime={currentTime}
            duration={duration}
            onSeek={seekTo}
            showRemaining
          />

          <div className="flex items-center justify-between px-1 sm:px-4">
            <button
              type="button"
              onClick={toggleShuffle}
              aria-label="Shuffle"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
                isShuffle ? 'text-[#C5F45B]' : 'text-[#A9A1B0] hover:text-white'
              }`}
            >
              <Shuffle className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={prevTrack}
              aria-label="Previous track"
              className="w-11 h-11 rounded-full flex items-center justify-center text-white hover:text-[#C5F45B] transition"
            >
              <SkipBack className="w-6 h-6 fill-current" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-16 h-16 rounded-full bg-[#C5F45B] text-[#100C15] flex items-center justify-center shadow-xl shadow-[#C5F45B]/30 hover:scale-105 active:scale-95 transition"
            >
              {isPlaying ? (
                <Pause className="w-7 h-7 fill-current" />
              ) : (
                <Play className="w-7 h-7 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={nextTrack}
              aria-label="Next track"
              className="w-11 h-11 rounded-full flex items-center justify-center text-white hover:text-[#C5F45B] transition"
            >
              <SkipForward className="w-6 h-6 fill-current" />
            </button>

            <button
              type="button"
              onClick={() => setIsQueueOpen(true)}
              aria-label="Playback queue"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#A9A1B0] hover:text-white transition"
            >
              <ListMusic className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-white/10">
            <button
              type="button"
              onClick={cycleRepeat}
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition ${
                repeatMode !== 'off'
                  ? 'bg-[#C5F45B]/15 text-[#C5F45B]'
                  : 'text-[#A9A1B0] hover:text-white'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>
                {repeatMode === 'off'
                  ? 'Repeat Off'
                  : repeatMode === 'all'
                  ? 'Repeat All'
                  : 'Repeat One'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowPlaylistModal(true)}
              aria-label="Add to playlist"
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full text-[#A9A1B0] hover:text-[#C5F45B] transition"
            >
              <ListPlus className="w-4 h-4" />
              <span>Add to Playlist</span>
            </button>

            <VolumeControl compact />
          </div>
        </div>
      </div>

      {showFullLyrics && (
        <LyricsPanel
          track={currentTrack}
          lyricsData={lyricsData}
          onClose={() => setShowFullLyrics(false)}
        />
      )}

      {showPlaylistModal && (
        <PlaylistModal song={currentTrack} onClose={() => setShowPlaylistModal(false)} />
      )}
    </div>
  );
}
