import React, { useEffect, useState } from 'react';
import { Disc3, Loader2, PartyPopper, Play, Shuffle } from 'lucide-react';
import Header from '../components/Header';
import CategoryTabs from '../components/CategoryTabs';
import SearchBar from '../components/SearchBar';
import SongRow from '../components/SongRow';
import PlaylistModal from '../components/PlaylistModal';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { getPartyCategories, getPartyCategorySongs } from '../services/musicService';

const PARTY_TABS = [
  { id: 'all', label: 'All' },
  { id: 'Hindi', label: 'Hindi' },
  { id: 'Punjabi', label: 'Punjabi' },
  { id: 'Vibes & Regional', label: 'Vibes & Regional' },
];

const CATEGORY_GRADIENTS = {
  'hindi-dance': 'from-[#C94CEB] to-[#F05BBF]',
  'hindi-retro': 'from-[#8E2DE2] to-[#4A00E0]',
  'hindi-romantic': 'from-[#F05BBF] to-[#FF6B6B]',
  'hindi-sufi': 'from-[#6D28D9] to-[#C026D3]',
  'hindi-desi-hiphop': 'from-[#C5F45B] to-[#22C55E]',
  'punjabi-party': 'from-[#EC4899] to-[#8B5CF6]',
  'punjabi-wedding': 'from-[#F59E0B] to-[#EC4899]',
  'punjabi-sad': 'from-[#6366F1] to-[#3B82F6]',
  'punjabi-gym-workout': 'from-[#C5F45B] to-[#10B981]',
  '20s-hollywood': 'from-[#F59E0B] to-[#EF4444]',
  'bhojpuri': 'from-[#EC4899] to-[#F43F5E]',
  'bus-driver': 'from-[#06B6D4] to-[#3B82F6]',
  'worker': 'from-[#84CC16] to-[#10B981]',
  'haryanvi': 'from-[#A855F7] to-[#EC4899]',
  'english': 'from-[#38BDF8] to-[#818CF8]',
};

export default function Party() {
  const { playTrack } = useAudioPlayer();
  const [categories, setCategories] = useState([]);
  const [activeGroup, setActiveGroup] = useState('all');
  const [selectedCat, setSelectedCat] = useState(null);
  const [catSongs, setCatSongs] = useState([]);
  const [filterQuery, setFilterQuery] = useState('');
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingSongs, setLoadingSongs] = useState(false);
  const [startingCatId, setStartingCatId] = useState(null);
  const [modalSong, setModalSong] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingCats(true);
    getPartyCategories()
      .then((cats) => {
        if (!cancelled) setCategories(cats);
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingCats(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const openCategory = async (cat) => {
    setSelectedCat(cat);
    setFilterQuery('');
    setLoadingSongs(true);
    try {
      const data = await getPartyCategorySongs(cat.id);
      setCatSongs(data.songs || []);
    } catch {
      setCatSongs([]);
    } finally {
      setLoadingSongs(false);
    }
  };

  const handlePlayCategory = async (cat, shuffle = false) => {
    setStartingCatId(cat.id);
    try {
      const songs =
        selectedCat?.id === cat.id && catSongs.length > 0
          ? catSongs
          : (await getPartyCategorySongs(cat.id)).songs || [];
      if (songs.length === 0) return;
      const list = shuffle ? [...songs].sort(() => Math.random() - 0.5) : songs;
      playTrack(list[0], list);
    } finally {
      setStartingCatId(null);
    }
  };

  const visibleCategories =
    activeGroup === 'all'
      ? categories
      : categories.filter((c) => c.group === activeGroup);

  const filteredSongs = filterQuery.trim()
    ? catSongs.filter(
        (s) =>
          s.title.toLowerCase().includes(filterQuery.trim().toLowerCase()) ||
          s.artist.toLowerCase().includes(filterQuery.trim().toLowerCase())
      )
    : catSongs;

  return (
    <div className="min-h-full pb-36 lg:pb-24 max-w-6xl mx-auto">
      <Header
        variant="subpage"
        title={selectedCat ? selectedCat.name : 'Party Mixes'}
      />

      <div className="px-4 sm:px-6 space-y-5 mt-1">
        {selectedCat ? (
          <div className="space-y-4">
            {/* Category Hero Banner */}
            <div className="rounded-3xl bg-[#1A1420] border border-white/10 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${
                    CATEGORY_GRADIENTS[selectedCat.id] || 'from-[#C94CEB] to-[#F05BBF]'
                  } flex items-center justify-center shrink-0 shadow-lg`}
                >
                  <PartyPopper className="w-7 h-7 text-[#100C15]" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-[#C5F45B]">
                    {selectedCat.group} Playlist
                  </span>
                  <h2 className="text-xl font-bold text-white truncate">
                    {selectedCat.name}
                  </h2>
                  <p className="text-xs text-[#A9A1B0]">
                    {selectedCat.song_count} songs • Plays line by line
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => handlePlayCategory(selectedCat, false)}
                  disabled={loadingSongs || catSongs.length === 0}
                  className="px-4 py-2.5 rounded-full bg-[#C5F45B] text-[#100C15] text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                >
                  <Play className="w-3.5 h-3.5 fill-current" /> Play All
                </button>
                <button
                  type="button"
                  onClick={() => handlePlayCategory(selectedCat, true)}
                  disabled={loadingSongs || catSongs.length === 0}
                  className="px-4 py-2.5 rounded-full bg-[#241B2A] text-white text-xs font-medium flex items-center gap-1.5 disabled:opacity-40"
                >
                  <Shuffle className="w-3.5 h-3.5" /> Shuffle
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCat(null)}
                  className="px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-xs text-[#A9A1B0] hover:text-white"
                >
                  All Categories
                </button>
              </div>
            </div>

            <SearchBar
              value={filterQuery}
              onChange={setFilterQuery}
              placeholder={`Search in ${selectedCat.name}...`}
            />

            {loadingSongs ? (
              <div className="space-y-2.5">
                {[...Array(8)].map((_, idx) => (
                  <div
                    key={idx}
                    className="h-16 rounded-2xl bg-[#1A1420] animate-pulse"
                  />
                ))}
              </div>
            ) : filteredSongs.length === 0 ? (
              <div className="py-14 text-center text-sm text-[#A9A1B0]">
                No matching songs in {selectedCat.name}.
              </div>
            ) : (
              <div className="space-y-1.5">
                {filteredSongs.slice(0, 150).map((song, idx) => (
                  <SongRow
                    key={song.id}
                    song={song}
                    subtitle={`${idx + 1}. ${song.artist}${song.year ? ` • ${song.year}` : ''}`}
                    onPlay={(s) => playTrack(s, filteredSongs)}
                    onAddToPlaylist={(s) => setModalSong(s)}
                  />
                ))}
                {filteredSongs.length > 150 && (
                  <p className="text-center text-xs text-[#A9A1B0] py-4">
                    Showing first 150 of {filteredSongs.length} songs. Use search above to filter, or press Play All to queue all {filteredSongs.length} tracks line by line.
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <>
            <CategoryTabs
              tabs={PARTY_TABS}
              activeTab={activeGroup}
              onSelect={setActiveGroup}
            />

            {loadingCats ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, idx) => (
                  <div
                    key={idx}
                    className="h-36 rounded-3xl bg-[#1A1420] animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-7">
                {['Hindi', 'Punjabi', 'Vibes & Regional']
                  .filter((grp) => activeGroup === 'all' || activeGroup === grp)
                  .map((grp) => {
                    const groupCats = visibleCategories.filter((c) => c.group === grp);
                    if (groupCats.length === 0) return null;
                    return (
                      <section key={grp} className="space-y-3.5">
                        <div className="flex items-center justify-between">
                          <h2 className="text-lg font-semibold text-white">
                            {grp} Party Playlists
                          </h2>
                          <span className="text-xs text-[#A9A1B0]">
                            {groupCats.length} categories
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                          {groupCats.map((cat) => {
                            const gradient =
                              CATEGORY_GRADIENTS[cat.id] || 'from-[#C94CEB] to-[#F05BBF]';
                            const isStarting = startingCatId === cat.id;
                            return (
                              <div
                                key={cat.id}
                                onClick={() => openCategory(cat)}
                                className="group cursor-pointer rounded-3xl bg-[#1A1420] hover:bg-[#241B2A] border border-white/10 p-4 flex items-center justify-between gap-3 transition"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <div
                                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0 shadow-md`}
                                  >
                                    <Disc3 className="w-7 h-7 text-[#100C15]" />
                                  </div>
                                  <div className="min-w-0">
                                    <h3 className="text-sm sm:text-base font-semibold text-white truncate">
                                      {cat.name}
                                    </h3>
                                    <p className="text-xs text-[#A9A1B0] mt-0.5">
                                      {cat.song_count} songs
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handlePlayCategory(cat, false);
                                  }}
                                  aria-label={`Play ${cat.name}`}
                                  className="w-11 h-11 rounded-full bg-[#C5F45B] text-[#100C15] flex items-center justify-center shrink-0 shadow-lg hover:scale-105 transition"
                                >
                                  {isStarting ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Play className="w-4 h-4 fill-current ml-0.5" />
                                  )}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })}
              </div>
            )}
          </>
        )}
      </div>

      {modalSong && <PlaylistModal song={modalSong} onClose={() => setModalSong(null)} />}
    </div>
  );
}
