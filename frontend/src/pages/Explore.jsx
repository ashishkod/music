import React, { useEffect, useState } from 'react';
import { Flame, Compass } from 'lucide-react';
import Header from '../components/Header';
import SongRow from '../components/SongRow';
import ArtistCard from '../components/ArtistCard';
import PlaylistModal from '../components/PlaylistModal';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { getArtistDetails, getTrending } from '../services/musicService';

export default function Explore() {
  const { playTrack } = useAudioPlayer();
  const [songs, setSongs] = useState([]);
  const [artists, setArtists] = useState([]);
  const [selectedArtist, setSelectedArtist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalSong, setModalSong] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getTrending()
      .then((data) => {
        if (!cancelled) {
          setSongs(data.songs || []);
          setArtists(data.artists || []);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err?.response?.data?.detail || 'Failed to load trending music.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleOpenArtist = async (artist) => {
    try {
      const details = await getArtistDetails(artist.id);
      setSelectedArtist(details);
    } catch {
      // Ignore error
    }
  };

  return (
    <div className="min-h-full pb-36 lg:pb-24 max-w-6xl mx-auto">
      <Header variant="subpage" title="Explore" />

      <div className="px-4 sm:px-6 space-y-7 mt-2">
        {error && (
          <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-4 text-sm text-red-200">
            {error}
          </div>
        )}

        {selectedArtist ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">{selectedArtist.name}</h2>
                {selectedArtist.subscribers && (
                  <p className="text-xs text-[#A9A1B0]">{selectedArtist.subscribers}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedArtist(null)}
                className="px-4 py-2 rounded-full bg-[#241B2A] text-xs font-medium text-white hover:bg-[#2F2438]"
              >
                Back to Explore
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {(selectedArtist.songs || []).map((song) => (
                <SongRow
                  key={song.id}
                  song={song}
                  onPlay={(s) => playTrack(s, selectedArtist.songs)}
                  onAddToPlaylist={(s) => setModalSong(s)}
                />
              ))}
            </div>
          </section>
        ) : (
          <>
            {/* Trending Artists */}
            <section>
              <div className="flex items-center gap-2 mb-3.5">
                <Compass className="w-5 h-5 text-[#C5F45B]" />
                <h2 className="text-lg font-semibold text-white">Trending Artists</h2>
              </div>

              {loading ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-40 rounded-2xl bg-[#1A1420] animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
                  {artists.map((artist) => (
                    <ArtistCard
                      key={artist.id}
                      artist={artist}
                      onClick={handleOpenArtist}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Trending Songs */}
            <section>
              <div className="flex items-center gap-2 mb-3.5">
                <Flame className="w-5 h-5 text-[#F05BBF]" />
                <h2 className="text-lg font-semibold text-white">Trending Tracks</h2>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-16 rounded-2xl bg-[#1A1420] animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {songs.map((song) => (
                    <SongRow
                      key={song.id}
                      song={song}
                      onPlay={(s) => playTrack(s, songs)}
                      onAddToPlaylist={(s) => setModalSong(s)}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {modalSong && <PlaylistModal song={modalSong} onClose={() => setModalSong(null)} />}
    </div>
  );
}
