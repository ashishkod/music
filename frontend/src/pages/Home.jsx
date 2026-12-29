import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDownToLine, Heart, MoreHorizontal, Play, Sparkles } from 'lucide-react';
import Header from '../components/Header';
import CategoryTabs from '../components/CategoryTabs';
import SongRow from '../components/SongRow';
import PlaylistModal from '../components/PlaylistModal';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { getTrending } from '../services/musicService';
import { FALLBACK_ARTWORK } from '../utils/formatTime';

const HOME_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'new-release', label: 'New Release' },
  { id: 'trending', label: 'Trending' },
  { id: 'top-charts', label: 'Top Charts' },
];

export default function Home() {
  const navigate = useNavigate();
  const { history, localTracks, playlists, playTrack } = useAudioPlayer();
  const [activeCat, setActiveCat] = useState('all');
  const [trendingSongs, setTrendingSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalSong, setModalSong] = useState(null);
  const [likedDiscover, setLikedDiscover] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getTrending()
      .then((data) => {
        if (!cancelled) setTrendingSongs(data.songs || []);
      })
      .catch(() => {
        if (!cancelled) setTrendingSongs([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Combine local playable tracks & trending discovery tracks cleanly
  const topList =
    activeCat === 'new-release'
      ? [...localTracks, ...trendingSongs.slice(6, 12)]
      : activeCat === 'trending'
      ? trendingSongs.slice(0, 8)
      : activeCat === 'top-charts'
      ? trendingSongs.slice(4, 12)
      : [...localTracks, ...trendingSongs.slice(0, 8)];

  const handlePlayDiscover = () => {
    const playableFirst = localTracks[0] || trendingSongs[0];
    if (playableFirst) {
      playTrack(playableFirst, localTracks.length > 0 ? localTracks : trendingSongs);
    } else {
      navigate('/my-music');
    }
  };

  return (
    <div className="relative min-h-full pb-36 lg:pb-24 overflow-x-hidden">
      {/* Subtle top-left magenta ambient glow matching reference */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#C94CEB]/25 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto">
        <Header variant="home" />

        <div className="px-4 sm:px-6 mt-2">
          <CategoryTabs
            tabs={HOME_CATEGORIES}
            activeTab={activeCat}
            onSelect={setActiveCat}
          />
        </div>

        {/* Curated & Trending */}
        <section className="mt-6 px-4 sm:px-6">
          <h2 className="text-lg font-semibold text-white mb-3.5">Curated & Trending</h2>

          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
            {/* Primary Discover Weekly Promo Card */}
            <div className="shrink-0 w-[88%] sm:w-[420px] rounded-3xl bg-gradient-to-br from-[#DF7BFF] via-[#D95CE0] to-[#F05BBF] p-5 text-[#100C15] relative overflow-hidden flex items-center justify-between shadow-xl shadow-[#C94CEB]/20">
              <div className="relative z-10 max-w-[62%] flex flex-col justify-between h-full">
                <div>
                  <h3 className="text-xl font-bold tracking-tight">Discover Weekly</h3>
                  <p className="text-xs text-[#100C15]/80 mt-1.5 leading-relaxed">
                    The original slow instrumental &amp; curated audio-only playlists.
                  </p>
                </div>

                <div className="flex items-center gap-3 mt-5">
                  <button
                    type="button"
                    onClick={handlePlayDiscover}
                    aria-label="Play Discover Weekly"
                    className="w-10 h-10 rounded-full bg-[#100C15] text-white flex items-center justify-center hover:scale-105 transition shadow-md"
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLikedDiscover((v) => !v)}
                    aria-label="Favourite Discover Weekly"
                    className="p-1.5 rounded-full hover:bg-black/10 transition"
                  >
                    <Heart className={`w-4 h-4 ${likedDiscover ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/my-music')}
                    aria-label="Local library"
                    className="p-1.5 rounded-full hover:bg-black/10 transition"
                  >
                    <ArrowDownToLine className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/explore')}
                    aria-label="More options"
                    className="p-1.5 rounded-full hover:bg-black/10 transition"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="w-28 h-32 sm:w-32 sm:h-36 rounded-2xl overflow-hidden shadow-lg shrink-0 bg-[#100C15]/20 border border-white/20">
                <img
                  src={trendingSongs[0]?.artwork || localTracks[0]?.artwork || FALLBACK_ARTWORK}
                  alt="Discover Weekly"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Secondary Lime-accented Card peeking in like reference */}
            <div
              onClick={() => navigate('/my-music')}
              className="shrink-0 w-[78%] sm:w-[360px] rounded-3xl bg-gradient-to-br from-[#C5F45B] to-[#8CE03A] p-5 text-[#100C15] cursor-pointer flex items-center justify-between shadow-xl shadow-[#C5F45B]/15"
            >
              <div className="max-w-[65%]">
                <div className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-[#100C15]/10 px-2.5 py-0.5 rounded-full mb-2">
                  <Sparkles className="w-3 h-3" /> Local Audio
                </div>
                <h3 className="text-xl font-bold tracking-tight">Your Studio Mix</h3>
                <p className="text-xs text-[#100C15]/80 mt-1">
                  {localTracks.length} uploaded {localTracks.length === 1 ? 'track' : 'tracks'} ready for lossless playback.
                </p>
              </div>
              <div className="w-11 h-11 rounded-full bg-[#100C15] text-[#C5F45B] flex items-center justify-center shrink-0">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </div>
            </div>
          </div>
        </section>

        {/* Trending Songs */}
        <section className="mt-7 px-4 sm:px-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-white">Trending Songs</h2>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="text-xs font-medium text-[#A9A1B0] hover:text-[#C5F45B] transition"
            >
              See all
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[...Array(4)].map((_, idx) => (
                <div
                  key={idx}
                  className="h-16 rounded-2xl bg-[#1A1420] animate-pulse border border-white/5"
                />
              ))}
            </div>
          ) : (activeCat === 'all' ? trendingSongs : topList).length === 0 ? (
            <div className="rounded-2xl bg-[#1A1420] border border-white/5 p-6 text-center text-sm text-[#A9A1B0]">
              No tracks available yet. Search YouTube Music or upload local audio in My Music.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {(activeCat === 'all' ? trendingSongs : topList).slice(0, 6).map((song) => (
                <SongRow
                  key={song.id || song.track_id}
                  song={song}
                  onPlay={(s) => playTrack(s, activeCat === 'all' ? trendingSongs : topList)}
                  onAddToPlaylist={(s) => setModalSong(s)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Recently Played */}
        <section className="mt-7 px-4 sm:px-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-white">Recently Played</h2>
            {playlists.length > 0 && (
              <button
                type="button"
                onClick={() => navigate('/playlists')}
                className="text-xs font-medium text-[#A9A1B0] hover:text-[#C5F45B] transition"
              >
                {playlists.length} Playlists
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="rounded-2xl bg-[#1A1420] border border-white/5 p-5 text-sm text-[#A9A1B0]">
              Tracks you play will appear here for quick replay.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {history.slice(0, 6).map((item) => (
                <SongRow
                  key={`${item.song_id}-${item.played_at}`}
                  song={{ ...item, id: item.song_id }}
                  onPlay={(s) => playTrack(s, history)}
                  onAddToPlaylist={(s) => setModalSong(s)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {modalSong && <PlaylistModal song={modalSong} onClose={() => setModalSong(null)} />}
    </div>
  );
}
