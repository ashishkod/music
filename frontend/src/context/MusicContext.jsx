import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getLocalLibrary, getPlaybackSource, resolvePartyTrack } from '../services/musicService';
import {
  addFavourite,
  addHistoryItem,
  clearHistory as apiClearHistory,
  getFavourites,
  getHistory,
  getPlaylists,
  removeFavourite,
} from '../services/playlistService';
import { useAuth } from './AuthContext';

const MusicContext = createContext(null);

export function MusicProvider({ children }) {
  const { user, preferences } = useAuth();
  const audioRef = useRef(null);
  if (!audioRef.current) {
    audioRef.current = new Audio();
    audioRef.current.preload = 'metadata';
  }

  // Hidden YouTube IFrame Player refs
  const ytPlayerRef = useRef(null);
  const ytReadyRef = useRef(false);
  const pendingVideoIdRef = useRef(null);
  const activeEngineRef = useRef('html5'); // 'html5' | 'youtube'

  const [currentTrack, setCurrentTrack] = useState(null);
  const [queue, setQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(preferences?.default_volume ?? 0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(preferences?.shuffle_default ?? false);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off' | 'all' | 'one'
  const [playbackError, setPlaybackError] = useState(null);
  const [isQueueOpen, setIsQueueOpen] = useState(false);

  const [favourites, setFavourites] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [history, setHistory] = useState([]);
  const [localTracks, setLocalTracks] = useState([]);

  // Refs to avoid stale closures in YouTube IFrame callbacks
  const nextTrackRef = useRef(() => { });
  const repeatModeRef = useRef(repeatMode);
  const autoplayRef = useRef(preferences?.autoplay_next !== false);
  const currentTrackRef = useRef(currentTrack);
  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);

  useEffect(() => {
    repeatModeRef.current = repeatMode;
  }, [repeatMode]);

  useEffect(() => {
    autoplayRef.current = preferences?.autoplay_next !== false;
  }, [preferences?.autoplay_next]);

  useEffect(() => {
    currentTrackRef.current = currentTrack;
  }, [currentTrack]);

  useEffect(() => {
    volumeRef.current = volume;
    isMutedRef.current = isMuted;
  }, [volume, isMuted]);

  const refreshLibraryData = useCallback(async () => {
    const [favsRes, plsRes, histRes, libRes] = await Promise.allSettled([
      getFavourites(),
      getPlaylists(),
      getHistory(),
      getLocalLibrary(),
    ]);
    if (favsRes.status === 'fulfilled') setFavourites(favsRes.value);
    if (plsRes.status === 'fulfilled') setPlaylists(plsRes.value);
    if (histRes.status === 'fulfilled') setHistory(histRes.value);
    if (libRes.status === 'fulfilled') setLocalTracks(libRes.value.tracks || []);
  }, []);

  useEffect(() => {
    refreshLibraryData();
  }, [user?.id, refreshLibraryData]);

  const recordHistory = useCallback(async (track) => {
    if (!track) return;
    try {
      await addHistoryItem(track);
      const hist = await getHistory();
      setHistory(hist);
    } catch {
      // Ignore history sync errors
    }
  }, []);

  // Load YouTube IFrame Player API once
  useEffect(() => {
    const initYTPlayer = () => {
      if (ytPlayerRef.current || !window.YT?.Player) return;
      ytPlayerRef.current = new window.YT.Player('yt-audio-player-container', {
        height: '1',
        width: '1',
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            ytReadyRef.current = true;
            event.target.setVolume(Math.round(volumeRef.current * 100));
            if (isMutedRef.current) event.target.mute();
            if (pendingVideoIdRef.current) {
              const vid = pendingVideoIdRef.current;
              pendingVideoIdRef.current = null;
              event.target.loadVideoById(vid);
            }
          },
          onStateChange: (event) => {
            if (activeEngineRef.current !== 'youtube') return;
            const YTState = window.YT?.PlayerState;
            if (!YTState) return;

            if (event.data === YTState.PLAYING) {
              setIsPlaying(true);
              setPlaybackError(null);
              const d = event.target.getDuration?.();
              if (Number.isFinite(d) && d > 0) setDuration(d);
              if (currentTrackRef.current) {
                recordHistory(currentTrackRef.current);
              }
            } else if (event.data === YTState.PAUSED) {
              setIsPlaying(false);
            } else if (event.data === YTState.ENDED) {
              if (repeatModeRef.current === 'one') {
                event.target.seekTo(0, true);
                event.target.playVideo();
              } else if (autoplayRef.current) {
                nextTrackRef.current();
              } else {
                setIsPlaying(false);
              }
            }
          },
          onError: (event) => {
            if (activeEngineRef.current !== 'youtube') return;
            setIsPlaying(false);
            const code = event?.data;
            if (code === 101 || code === 150) {
              setPlaybackError(
                'This track has embedding disabled by the rights holder. Try another song or upload local audio.'
              );
            } else {
              setPlaybackError('Unable to play this track via YouTube audio player.');
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initYTPlayer();
    } else {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevCallback === 'function') prevCallback();
        initYTPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }
    }
  }, [recordHistory]);

  // Poll YouTube player progress while playing
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      if (activeEngineRef.current === 'youtube' && ytReadyRef.current && ytPlayerRef.current) {
        try {
          const t = ytPlayerRef.current.getCurrentTime?.();
          const d = ytPlayerRef.current.getDuration?.();
          if (Number.isFinite(t)) setCurrentTime(t);
          if (Number.isFinite(d) && d > 0) setDuration(d);
        } catch {
          // Ignore transient player reads
        }
      }
    }, 250);
    return () => clearInterval(timer);
  }, [isPlaying]);

  // Sync volume & mute to both engines
  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = isMuted ? 0 : volume;
    if (ytReadyRef.current && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.setVolume(Math.round(volume * 100));
        if (isMuted) {
          ytPlayerRef.current.mute();
        } else {
          ytPlayerRef.current.unMute();
        }
      } catch {
        // Ignore if player not ready
      }
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (preferences?.default_volume !== undefined) {
      setVolumeState(preferences.default_volume);
    }
  }, [preferences?.default_volume]);

  const stopOtherEngine = useCallback((targetEngine) => {
    if (targetEngine !== 'html5') {
      audioRef.current.pause();
    }
    if (targetEngine !== 'youtube' && ytReadyRef.current && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // Ignore
      }
    }
  }, []);

  const startPlaybackForTrack = useCallback(
    async (track) => {
      const audio = audioRef.current;
      setPlaybackError(null);
      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(track.duration || 0);

      const trackId = track.track_id || track.id || track.video_id;
      let streamUrl = track.stream_url || null;

      // 1. Check for local / authorised audio stream first
      if (!streamUrl && track.source_type === 'local' && trackId) {
        try {
          const res = await getPlaybackSource(trackId);
          if (res.playable && res.stream_url) {
            streamUrl = res.stream_url;
          }
        } catch {
          // Fall through
        }
      }

      if (streamUrl) {
        activeEngineRef.current = 'html5';
        stopOtherEngine('html5');
        audio.src = streamUrl;
        audio.load();
        try {
          await audio.play();
          setIsPlaying(true);
          recordHistory(track);
        } catch (err) {
          setIsPlaying(false);
          setPlaybackError(
            err?.name === 'NotAllowedError'
              ? 'Playback blocked by browser autoplay policy. Click Play to start.'
              : 'Audio source failed to load or play.'
          );
        }
        return;
      }

      // 2. Resolve Excel Party catalogue tracks by song name + artist if needed
      let activeTrack = track;
      let videoId =
        track.video_id ||
        (track.source_type !== 'local' && track.source_type !== 'party_catalogue' ? trackId : null);

      if (!videoId && track.source_type === 'party_catalogue') {
        try {
          const resolved = await resolvePartyTrack(track.title, track.artist);
          videoId = resolved.video_id;
          activeTrack = {
            ...track,
            video_id: resolved.video_id,
            artwork: track.artwork || resolved.artwork,
            duration: track.duration || resolved.duration,
            duration_text: track.duration_text || resolved.duration_text,
          };
          setCurrentTrack(activeTrack);
          if (resolved.duration) setDuration(resolved.duration);
          setQueue((prev) =>
            prev.map((item) => (item.id === track.id ? activeTrack : item))
          );
        } catch {
          setIsPlaying(false);
          setPlaybackError(`Could not find playable audio for "${track.title}".`);
          return;
        }
      }

      // 3. Use hidden YouTube IFrame Player for ytmusic / party tracks
      if (videoId) {
        activeEngineRef.current = 'youtube';
        stopOtherEngine('youtube');
        if (ytReadyRef.current && ytPlayerRef.current) {
          try {
            ytPlayerRef.current.loadVideoById(videoId);
            setIsPlaying(true);
          } catch {
            setIsPlaying(false);
            setPlaybackError('Could not load track in audio iframe.');
          }
        } else {
          pendingVideoIdRef.current = videoId;
          setIsPlaying(true);
        }
        return;
      }

      setIsPlaying(false);
      setPlaybackError('No playable audio source found for this track.');
    },
    [recordHistory, stopOtherEngine]
  );

  const playTrack = useCallback(
    (track, trackList = null) => {
      if (!track) return;
      if (Array.isArray(trackList) && trackList.length > 0) {
        setQueue(trackList);
        const idx = trackList.findIndex(
          (t) =>
            (t.id || t.track_id || t.video_id) ===
            (track.id || track.track_id || track.video_id)
        );
        setQueueIndex(idx >= 0 ? idx : 0);
      } else {
        setQueue((prev) => {
          const existingIdx = prev.findIndex(
            (t) =>
              (t.id || t.track_id || t.video_id) ===
              (track.id || track.track_id || track.video_id)
          );
          if (existingIdx >= 0) {
            setQueueIndex(existingIdx);
            return prev;
          }
          const next = [...prev, track];
          setQueueIndex(next.length - 1);
          return next;
        });
      }
      startPlaybackForTrack(track);
    },
    [startPlaybackForTrack]
  );

  const togglePlay = useCallback(async () => {
    if (!currentTrack) return;

    if (activeEngineRef.current === 'youtube') {
      if (!ytReadyRef.current || !ytPlayerRef.current) return;
      if (isPlaying) {
        ytPlayerRef.current.pauseVideo();
        setIsPlaying(false);
      } else {
        ytPlayerRef.current.playVideo();
        setIsPlaying(true);
        setPlaybackError(null);
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio.src) {
      await startPlaybackForTrack(currentTrack);
      return;
    }
    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
        setPlaybackError(null);
      } catch {
        setPlaybackError('Unable to resume playback.');
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentTrack, isPlaying, startPlaybackForTrack]);

  const pause = useCallback(() => {
    if (activeEngineRef.current === 'youtube' && ytReadyRef.current && ytPlayerRef.current) {
      ytPlayerRef.current.pauseVideo();
    } else {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  }, []);

  const nextTrack = useCallback(() => {
    if (queue.length === 0) return;
    if (repeatMode === 'one' && currentTrack) {
      if (activeEngineRef.current === 'youtube' && ytReadyRef.current && ytPlayerRef.current) {
        ytPlayerRef.current.seekTo(0, true);
        ytPlayerRef.current.playVideo();
      } else {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => { });
      }
      return;
    }
    let nextIdx = queueIndex + 1;
    if (isShuffle && queue.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * queue.length);
      } while (nextIdx === queueIndex);
    } else if (nextIdx >= queue.length) {
      if (repeatMode === 'all') {
        nextIdx = 0;
      } else {
        setIsPlaying(false);
        return;
      }
    }
    setQueueIndex(nextIdx);
    startPlaybackForTrack(queue[nextIdx]);
  }, [queue, queueIndex, isShuffle, repeatMode, currentTrack, startPlaybackForTrack]);

  useEffect(() => {
    nextTrackRef.current = nextTrack;
  }, [nextTrack]);

  const prevTrack = useCallback(() => {
    if (currentTime > 3) {
      if (activeEngineRef.current === 'youtube' && ytReadyRef.current && ytPlayerRef.current) {
        ytPlayerRef.current.seekTo(0, true);
      } else {
        audioRef.current.currentTime = 0;
      }
      setCurrentTime(0);
      return;
    }
    if (queue.length === 0) return;
    const prevIdx =
      queueIndex - 1 >= 0 ? queueIndex - 1 : repeatMode === 'all' ? queue.length - 1 : 0;
    setQueueIndex(prevIdx);
    startPlaybackForTrack(queue[prevIdx]);
  }, [currentTime, queue, queueIndex, repeatMode, startPlaybackForTrack]);

  const seekTo = useCallback(
    (seconds) => {
      if (!Number.isFinite(seconds)) return;
      const maxDur = duration > 0 ? duration : seconds;
      const clamped = Math.max(0, Math.min(seconds, maxDur));

      if (activeEngineRef.current === 'youtube' && ytReadyRef.current && ytPlayerRef.current) {
        ytPlayerRef.current.seekTo(clamped, true);
        setCurrentTime(clamped);
      } else {
        const audio = audioRef.current;
        audio.currentTime = clamped;
        setCurrentTime(clamped);
      }
    },
    [duration]
  );

  const setVolume = useCallback((val) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolumeState(clamped);
    if (clamped > 0) setIsMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((m) => !m);
  }, []);

  const toggleShuffle = useCallback(() => {
    setIsShuffle((s) => !s);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((m) => (m === 'off' ? 'all' : m === 'all' ? 'one' : 'off'));
  }, []);

  const addToQueue = useCallback((track) => {
    setQueue((prev) => {
      if (prev.some((t) => (t.id || t.track_id) === (track.id || track.track_id))) return prev;
      return [...prev, track];
    });
  }, []);

  const removeFromQueue = useCallback(
    (index) => {
      setQueue((prev) => prev.filter((_, idx) => idx !== index));
      if (index < queueIndex) {
        setQueueIndex((i) => Math.max(0, i - 1));
      }
    },
    [queueIndex]
  );

  const clearQueue = useCallback(() => {
    setQueue([]);
    setQueueIndex(-1);
  }, []);

  // HTML5 Audio element event listeners
  useEffect(() => {
    const audio = audioRef.current;

    const onTimeUpdate = () => {
      if (activeEngineRef.current === 'html5') setCurrentTime(audio.currentTime || 0);
    };
    const onLoadedMetadata = () => {
      if (activeEngineRef.current === 'html5' && Number.isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };
    const onPlay = () => {
      if (activeEngineRef.current === 'html5') setIsPlaying(true);
    };
    const onPause = () => {
      if (activeEngineRef.current === 'html5') setIsPlaying(false);
    };
    const onError = () => {
      if (activeEngineRef.current === 'html5') {
        setIsPlaying(false);
        setPlaybackError('Audio stream encountered a playback error.');
      }
    };
    const onEnded = () => {
      if (activeEngineRef.current !== 'html5') return;
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => { });
      } else if (preferences?.autoplay_next !== false) {
        nextTrack();
      } else {
        setIsPlaying(false);
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
    };
  }, [nextTrack, repeatMode, preferences?.autoplay_next]);

  // Media Session API
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentTrack) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentTrack.title || 'MrMusic',
      artist: currentTrack.artist || 'Unknown Artist',
      album: currentTrack.album || 'MrMusic',
      artwork: currentTrack.artwork
        ? [{ src: currentTrack.artwork, sizes: '512x512', type: 'image/jpeg' }]
        : [],
    });

    navigator.mediaSession.setActionHandler('play', () => togglePlay());
    navigator.mediaSession.setActionHandler('pause', () => pause());
    navigator.mediaSession.setActionHandler('previoustrack', () => prevTrack());
    navigator.mediaSession.setActionHandler('nexttrack', () => nextTrack());
    navigator.mediaSession.setActionHandler('seekto', (details) => {
      if (details.seekTime !== undefined) seekTo(details.seekTime);
    });
  }, [currentTrack, togglePlay, pause, prevTrack, nextTrack, seekTo]);

  const isFavourite = useCallback(
    (songId) => favourites.some((f) => (f.song_id || f.id) === songId),
    [favourites]
  );

  const toggleFavourite = useCallback(
    async (track) => {
      const songId = track.song_id || track.id || track.video_id;
      if (!songId) return;
      const exists = isFavourite(songId);
      if (exists) {
        setFavourites((prev) => prev.filter((f) => (f.song_id || f.id) !== songId));
        try {
          await removeFavourite(songId);
        } catch {
          refreshLibraryData();
        }
      } else {
        const optimistic = { ...track, id: songId, song_id: songId };
        setFavourites((prev) => [optimistic, ...prev]);
        try {
          await addFavourite(track);
        } catch {
          refreshLibraryData();
        }
      }
    },
    [isFavourite, refreshLibraryData]
  );

  const clearHistory = useCallback(async () => {
    setHistory([]);
    await apiClearHistory();
  }, []);

  return (
    <MusicContext.Provider
      value={{
        currentTrack,
        queue,
        queueIndex,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        isShuffle,
        repeatMode,
        playbackError,
        setPlaybackError,
        isQueueOpen,
        setIsQueueOpen,
        favourites,
        playlists,
        history,
        localTracks,
        playTrack,
        togglePlay,
        pause,
        nextTrack,
        prevTrack,
        seekTo,
        setVolume,
        toggleMute,
        toggleShuffle,
        cycleRepeat,
        addToQueue,
        removeFromQueue,
        clearQueue,
        isFavourite,
        toggleFavourite,
        refreshLibraryData,
        clearHistory,
      }}
    >
      {/* Hidden 1x1 YouTube IFrame container — audio-only, no visuals shown */}
      <div
        aria-hidden="true"
        className="fixed bottom-0 right-0 w-px h-px opacity-0 pointer-events-none overflow-hidden -z-50"
      >
        <div id="yt-audio-player-container" />
      </div>
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  return useContext(MusicContext);
}
