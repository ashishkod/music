import React, { useState } from 'react';
import { ListPlus, Plus, X } from 'lucide-react';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { addSongToPlaylist, createPlaylist } from '../services/playlistService';

export default function PlaylistModal({ song, onClose }) {
  const { playlists, refreshLibraryData } = useAudioPlayer();
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  if (!song) return null;

  const handleAdd = async (playlistId) => {
    setSaving(true);
    try {
      await addSongToPlaylist(playlistId, {
        id: song.id || song.track_id || song.video_id || song.song_id,
        title: song.title,
        artist: song.artist || 'Unknown Artist',
        album: song.album || null,
        artwork: song.artwork || null,
        duration: song.duration || null,
        duration_text: song.duration_text || null,
        source_type: song.source_type || 'ytmusic',
        video_id: song.video_id || null,
        stream_url: song.stream_url || null,
      });
      await refreshLibraryData();
      setFeedback('Added to playlist!');
      setTimeout(() => onClose(), 600);
    } catch {
      setFeedback('Could not add song.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateAndAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSaving(true);
    try {
      const created = await createPlaylist({
        name: newName.trim(),
        artwork: song.artwork || null,
      });
      await handleAdd(created.id);
    } catch {
      setFeedback('Could not create playlist.');
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#1A1420] border border-white/10 p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <ListPlus className="w-5 h-5 text-[#C5F45B]" />
            <h3 className="text-base font-semibold text-white">Add to Playlist</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#A9A1B0] truncate mb-4">
          Track: <span className="text-white font-medium">{song.title}</span>
        </p>

        {feedback && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-[#C5F45B]/15 text-[#C5F45B] text-xs font-medium">
            {feedback}
          </div>
        )}

        <div className="max-h-52 overflow-y-auto space-y-2 mb-4">
          {playlists.length === 0 ? (
            <p className="text-xs text-[#A9A1B0] py-4 text-center">
              No playlists yet. Create one below.
            </p>
          ) : (
            playlists.map((pl) => (
              <button
                key={pl.id}
                type="button"
                disabled={saving}
                onClick={() => handleAdd(pl.id)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-[#241B2A] hover:bg-[#2F2338] text-left transition"
              >
                <span className="text-sm font-medium text-white truncate">{pl.name}</span>
                <span className="text-xs text-[#A9A1B0]">{pl.songs?.length || 0} songs</span>
              </button>
            ))
          )}
        </div>

        <form onSubmit={handleCreateAndAdd} className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New playlist name..."
            className="flex-1 bg-[#100C15] border border-white/10 focus:border-[#C5F45B] rounded-full px-4 py-2.5 text-sm text-white placeholder-[#A9A1B0] outline-none"
          />
          <button
            type="submit"
            disabled={saving || !newName.trim()}
            className="px-4 py-2.5 rounded-full bg-[#C5F45B] text-[#100C15] font-semibold text-sm flex items-center gap-1 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Create
          </button>
        </form>
      </div>
    </div>
  );
}
