import React, { useState } from 'react';
import { Disc3, Search as SearchIcon } from 'lucide-react';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import CategoryTabs from '../components/CategoryTabs';
import SongRow from '../components/SongRow';
import ArtistCard from '../components/ArtistCard';
import PlaylistCard from '../components/PlaylistCard';
import PlaylistModal from '../components/PlaylistModal';
import { useSearch } from '../hooks/useSearch';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { getAlbumDetails, getArtistDetails } from '../services/musicService';

const SEARCH_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'songs', label: 'Songs' },
  { id: 'artists', label: 'Artists' },
  { id: 'albums', label: 'Albums' },
  { id: 'playlists', label: 'Playlists' },
];

export default function Search() {
  const { playTrack } = useAudioPlayer();
  const [filter, setFilter] = useState('all');
  const { query, setQuery, results, loading, error } = useSearch('', filter, 400);
  const [detailView, setDetailView] = useState(null);
  const [modalSong, setModalSong] = useState(null);

  const openArtist = async (artist) => {
    try {
      const data = await getArtistDetails(artist.id);
      setDetailView({ type: 'artist', data });
    } catch {
      // Ignore
    }
  };

  const openAlbum = async (album) => {
    try {
      const data = await getAlbumDetails(album.id);
      setDetailView({ type: 'album', data });
    } catch {
      // Ignore
    }
  };

  const hasAnyResults =
    results.songs.length > 0 ||
    results.artists.length > 0 ||
    results.albums.length > 0 ||
    results.playlists.length > 0;

  return (
    <div className="min-h-full pb-36 lg:pb-24 max-w-6xl mx-auto">
      <Header variant="subpage" title="Search" />

      <div className="px-4 sm:px-6 space-y-4 mt-1">
        <SearchBar value={query} onChange={setQuery} autoFocus />

        <CategoryTabs tabs={SEARCH_FILTERS} activeTab={filter} onSelect={setFilter} />

        {error && (
          <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-4 text-sm text-red-200">
            {error}
          </div>
        )}

        {detailView ? (
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {detailView.data.title || detailView.data.name}
                </h2>
                <p className="text-xs text-[#A9A1B0]">
                  {detailView.type === 'album'
                    ? `${detailView.data.artist} • ${detailView.data.year || ''}`
                    : detailView.data.subscribers || 'Artist'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailView(null)}
                className="px-4 py-2 rounded-full bg-[#241B2A] text-xs font-medium text-white hover:bg-[#2F2438]"
              >
                Back to results
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {(detailView.data.tracks || detailView.data.songs || []).map((song) => (
                <SongRow
                  key={song.id}
                  song={song}
                  onPlay={(s) =>
                    playTrack(s, detailView.data.tracks || detailView.data.songs)
                  }
                  onAddToPlaylist={(s) => setModalSong(s)}
                />
              ))}
            </div>
          </div>
        ) : !query.trim() ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-[#1A1420] border border-white/10 flex items-center justify-center mx-auto">
              <SearchIcon className="w-7 h-7 text-[#C5F45B]" />
            </div>
            <h2 className="text-base font-semibold text-white">Discover Music Metadata</h2>
            <p className="text-xs text-[#A9A1B0] max-w-xs mx-auto">
              Search songs, artists, albums, and playlists powered by YouTube Music discovery.
            </p>
          </div>
        ) : loading ? (
          <div className="space-y-3 pt-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-16 rounded-2xl bg-[#1A1420] animate-pulse" />
            ))}
          </div>
        ) : !hasAnyResults ? (
          <div className="py-16 text-center space-y-2">
            <Disc3 className="w-9 h-9 text-[#A9A1B0] mx-auto" />
            <p className="text-sm font-medium text-white">No results found for "{query}"</p>
            <p className="text-xs text-[#A9A1B0]">Try a different song title or artist name.</p>
          </div>
        ) : (
          <div className="space-y-7 pt-2">
            {results.songs.length > 0 && (
              <section>
                <h2 className="text-base font-semibold text-white mb-3">Songs</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {results.songs.map((song) => (
                    <SongRow
                      key={song.id}
                      song={song}
                      onPlay={(s) => playTrack(s, results.songs)}
                      onAddToPlaylist={(s) => setModalSong(s)}
                    />
                  ))}
                </div>
              </section>
            )}

            {results.artists.length > 0 && (
              <section>
                <h2 className="text-base font-semibold text-white mb-3">Artists</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
                  {results.artists.map((artist) => (
                    <ArtistCard key={artist.id} artist={artist} onClick={openArtist} />
                  ))}
                </div>
              </section>
            )}

            {results.albums.length > 0 && (
              <section>
                <h2 className="text-base font-semibold text-white mb-3">Albums</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {results.albums.map((album) => (
                    <PlaylistCard
                      key={album.id}
                      playlist={{
                        ...album,
                        name: album.title,
                        item_count: album.year || 'Album',
                      }}
                      onClick={() => openAlbum(album)}
                    />
                  ))}
                </div>
              </section>
            )}

            {results.playlists.length > 0 && (
              <section>
                <h2 className="text-base font-semibold text-white mb-3">Playlists</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {results.playlists.map((pl) => (
                    <PlaylistCard key={pl.id} playlist={pl} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {modalSong && <PlaylistModal song={modalSong} onClose={() => setModalSong(null)} />}
    </div>
  );
}
