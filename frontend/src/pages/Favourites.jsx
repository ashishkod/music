import React, { useState } from 'react';
import { Heart, Play, Shuffle } from 'lucide-react';
import Header from '../components/Header';
import SongRow from '../components/SongRow';
import PlaylistModal from '../components/PlaylistModal';
import { useAudioPlayer } from '../hooks/useAudioPlayer';

export default function Favourites() {
  const { favourites, playTrack } = useAudioPlayer();
  const [modalSong, setModalSong] = useState(null);

  const handleShuffle = () => {
    if (!favourites.length) return;
    const shuffled = [...favourites].sort(() => Math.random() - 0.5);
    playTrack(shuffled[0], shuffled);
  };

  return (
    <div className="min-h-full pb-36 lg:pb-24 max-w-6xl mx-auto">
      <Header variant="subpage" title="Liked Songs" />

      <div className="px-4 sm:px-6 space-y-5 mt-2">
        <div className="rounded-3xl bg-gradient-to-r from-[#C94CEB]/30 via-[#F05BBF]/20 to-[#1A1420] border border-white/10 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#C94CEB] to-[#F05BBF] flex items-center justify-center shadow-lg">
              <Heart className="w-7 h-7 text-white fill-current" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Your Favourites</h2>
              <p className="text-xs text-[#A9A1B0]">{favourites.length} liked tracks</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!favourites.length}
              onClick={() => favourites.length && playTrack(favourites[0], favourites)}
              className="px-4 py-2.5 rounded-full bg-[#C5F45B] text-[#100C15] text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Play All
            </button>
            <button
              type="button"
              disabled={!favourites.length}
              onClick={handleShuffle}
              className="px-4 py-2.5 rounded-full bg-[#241B2A] text-white text-xs font-medium flex items-center gap-1.5 disabled:opacity-40"
            >
              <Shuffle className="w-3.5 h-3.5" /> Shuffle
            </button>
          </div>
        </div>

        {favourites.length === 0 ? (
          <div className="py-14 text-center text-sm text-[#A9A1B0]">
            Tap the heart icon on any track to save it to your Liked Songs.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {favourites.map((song) => (
              <SongRow
                key={song.song_id || song.id}
                song={{ ...song, id: song.song_id || song.id }}
                onPlay={(s) => playTrack(s, favourites)}
                onAddToPlaylist={(s) => setModalSong(s)}
              />
            ))}
          </div>
        )}
      </div>

      {modalSong && <PlaylistModal song={modalSong} onClose={() => setModalSong(null)} />}
    </div>
  );
}
