import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Music, Trash2 } from 'lucide-react';
import Header from '../components/Header';
import CategoryTabs from '../components/CategoryTabs';
import SongRow from '../components/SongRow';
import PlaylistCard from '../components/PlaylistCard';
import SearchBar from '../components/SearchBar';
import PlaylistModal from '../components/PlaylistModal';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { deleteUploadedTrack } from '../services/musicService';

const MY_MUSIC_TABS = [
  { id: 'all', label: 'All' },
  { id: 'playlists', label: 'Playlists' },
  { id: 'liked', label: 'Liked Songs' },
  { id: 'downloads', label: 'Downloads' },
];

export default function MyMusic() {
  const navigate = useNavigate();
  const {
    localTracks,
    favourites,
    playlists,
    history,
    playTrack,
    refreshLibraryData,
    clearHistory,
  } = useAudioPlayer();

  const [activeTab, setActiveTab] = useState('all');
  const [filterQuery, setFilterQuery] = useState('');
  const [modalSong, setModalSong] = useState(null);

  const handleDeleteLocal = async (track) => {
    try {
      await deleteUploadedTrack(track.track_id || track.id);
      await refreshLibraryData();
    } catch {
      // Ignore
    }
  };

  const q = filterQuery.trim().toLowerCase();
  const filterTracks = (list) =>
    !q
      ? list
      : list.filter(
          (t) =>
            (t.title || '').toLowerCase().includes(q) ||
            (t.artist || '').toLowerCase().includes(q) ||
            (t.album || '').toLowerCase().includes(q)
        );

  const allCombined = filterTracks([...localTracks, ...favourites, ...history]).filter(
    (item, index, arr) =>
      arr.findIndex((x) => (x.id || x.song_id) === (item.id || item.song_id)) === index
  );

  return (
    <div className="min-h-full pb-36 lg:pb-24 max-w-6xl mx-auto">
      <Header variant="subpage" title="My Music" />

      <div className="px-4 sm:px-6 space-y-4 mt-1">
        <CategoryTabs tabs={MY_MUSIC_TABS} activeTab={activeTab} onSelect={setActiveTab} />

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex-1">
            <SearchBar
              value={filterQuery}
              onChange={setFilterQuery}
              placeholder="Filter your library..."
            />
          </div>
          <button
            type="button"
            onClick={clearHistory}
            disabled={history.length === 0}
            className="shrink-0 px-4 py-3 rounded-full bg-[#241B2A] hover:bg-red-500/20 border border-white/10 text-xs sm:text-sm font-medium text-white flex items-center justify-center gap-1.5 transition disabled:opacity-40"
          >
            <Trash2 className="w-4 h-4 text-[#F05BBF]" />
            <span>Clear History</span>
          </button>
        </div>

        {activeTab === 'playlists' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 pt-1">
            {playlists.length === 0 ? (
              <div className="col-span-full py-12 text-center text-sm text-[#A9A1B0]">
                No playlists yet.{' '}
                <button
                  type="button"
                  onClick={() => navigate('/playlists')}
                  className="text-[#C5F45B] underline"
                >
                  Create one
                </button>
              </div>
            ) : (
              playlists.map((pl) => (
                <PlaylistCard
                  key={pl.id}
                  playlist={pl}
                  onClick={() => navigate('/playlists')}
                  onPlay={(p) => p.songs?.length && playTrack(p.songs[0], p.songs)}
                />
              ))
            )}
          </div>
        ) : (
          <div className="space-y-1.5 pt-1">
            {(activeTab === 'liked'
              ? filterTracks(favourites)
              : activeTab === 'downloads'
              ? filterTracks(localTracks)
              : allCombined
            ).length === 0 ? (
              <div className="py-16 text-center space-y-2.5">
                <Music className="w-10 h-10 text-[#A9A1B0]/60 mx-auto" />
                <p className="text-sm font-medium text-white">Your library is empty here</p>
                <p className="text-xs text-[#A9A1B0]">
                  Upload your own MP3/WAV/FLAC tracks or like songs to build your collection.
                </p>
              </div>
            ) : (
              (activeTab === 'liked'
                ? filterTracks(favourites)
                : activeTab === 'downloads'
                ? filterTracks(localTracks)
                : allCombined
              ).map((song) => (
                <SongRow
                  key={song.id || song.track_id || song.song_id}
                  song={song}
                  onPlay={(s) =>
                    playTrack(
                      s,
                      activeTab === 'liked'
                        ? favourites
                        : activeTab === 'downloads'
                        ? localTracks
                        : allCombined
                    )
                  }
                  onAddToPlaylist={(s) => setModalSong(s)}
                  onDelete={song.source_type === 'local' ? handleDeleteLocal : undefined}
                />
              ))
            )}
          </div>
        )}
      </div>

      {modalSong && <PlaylistModal song={modalSong} onClose={() => setModalSong(null)} />}
    </div>
  );
}
