import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Edit2, Link2, ListMusic, ListPlus, Loader2, Play, Plus, Shuffle, Trash2, X } from 'lucide-react';
import Header from '../components/Header';
import PlaylistCard from '../components/PlaylistCard';
import SongRow from '../components/SongRow';
import SearchBar from '../components/SearchBar';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { useSearch } from '../hooks/useSearch';
import {
  addSongToPlaylist,
  createPlaylist,
  deletePlaylist,
  importPlaylistByUrl,
  removeSongFromPlaylist,
  updatePlaylist,
} from '../services/playlistService';

export default function Playlists() {
  const { playlists, favourites, localTracks, playTrack, refreshLibraryData } = useAudioPlayer();
  const [selectedId, setSelectedId] = useState(null);
  const [newName, setNewName] = useState('');
  const [importUrl, setImportUrl] = useState('');
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);
  const [showAddSongs, setShowAddSongs] = useState(false);
  const [addedIds, setAddedIds] = useState({});
  const { query: addQuery, setQuery: setAddQuery, results: addResults, loading: addLoading } = useSearch('', 'songs', 350);

  const selected = playlists.find((p) => p.id === selectedId) || null;

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = await createPlaylist({ name: newName.trim() });
    setNewName('');
    await refreshLibraryData();
    setSelectedId(created.id);
  };

  const handleImportLink = async (e) => {
    e.preventDefault();
    if (!importUrl.trim()) return;
    setImporting(true);
    setImportError(null);
    try {
      const imported = await importPlaylistByUrl(importUrl.trim());
      setImportUrl('');
      await refreshLibraryData();
      setSelectedId(imported.id);
    } catch (err) {
      setImportError(
        err?.response?.data?.detail || 'Could not import playlist. Check the link and ensure it is public.'
      );
    } finally {
      setImporting(false);
    }
  };

  const handleRename = async (e) => {
    e.preventDefault();
    if (!selected || !editingName.trim()) return;
    await updatePlaylist(selected.id, { name: editingName.trim() });
    setIsRenaming(false);
    await refreshLibraryData();
  };

  const handleDelete = async (id) => {
    await deletePlaylist(id);
    if (selectedId === id) setSelectedId(null);
    await refreshLibraryData();
  };

  const handleRemoveSong = async (songId) => {
    if (!selected) return;
    await removeSongFromPlaylist(selected.id, songId);
    await refreshLibraryData();
  };

  const handleReorder = async (index, direction) => {
    if (!selected) return;
    const songs = [...(selected.songs || [])];
    const target = index + direction;
    if (target < 0 || target >= songs.length) return;
    [songs[index], songs[target]] = [songs[target], songs[index]];
    await updatePlaylist(selected.id, { songs });
    await refreshLibraryData();
  };

  const handleShufflePlay = (pl) => {
    if (!pl.songs?.length) return;
    const shuffled = [...pl.songs].sort(() => Math.random() - 0.5);
    playTrack(shuffled[0], shuffled);
  };

  const handleAddSongDirect = async (song) => {
    if (!selected) return;
    const songId = song.id || song.track_id || song.video_id || song.song_id;
    await addSongToPlaylist(selected.id, {
      id: songId,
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
    setAddedIds((prev) => ({ ...prev, [songId]: true }));
    await refreshLibraryData();
  };

  return (
    <div className="min-h-full pb-36 lg:pb-24 max-w-6xl mx-auto">
      <Header variant="subpage" title="Playlists" />

      <div className="px-4 sm:px-6 space-y-6 mt-2">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Create empty playlist */}
          <form
            onSubmit={handleCreate}
            className="rounded-3xl bg-[#1A1420] border border-white/10 p-4 space-y-3"
          >
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#C5F45B]" /> Create Playlist
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="New playlist name..."
                className="flex-1 min-w-0 bg-[#100C15] border border-white/10 focus:border-[#C5F45B] rounded-full px-4 py-2.5 text-sm text-white placeholder-[#A9A1B0] outline-none"
              />
              <button
                type="submit"
                disabled={!newName.trim()}
                className="shrink-0 px-5 py-2.5 rounded-full bg-[#C5F45B] text-[#100C15] font-semibold text-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" /> Create
              </button>
            </div>
          </form>

          {/* Import playlist by YouTube / YT Music link */}
          <form
            onSubmit={handleImportLink}
            className="rounded-3xl bg-[#1A1420] border border-white/10 p-4 space-y-3"
          >
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Link2 className="w-4 h-4 text-[#C94CEB]" /> Import Playlist by Link
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={importUrl}
                onChange={(e) => setImportUrl(e.target.value)}
                placeholder="Paste YouTube / YT Music playlist link..."
                className="flex-1 min-w-0 bg-[#100C15] border border-white/10 focus:border-[#C94CEB] rounded-full px-4 py-2.5 text-sm text-white placeholder-[#A9A1B0] outline-none"
              />
              <button
                type="submit"
                disabled={importing || !importUrl.trim()}
                className="shrink-0 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#C94CEB] to-[#F05BBF] text-white font-semibold text-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                {importing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Importing
                  </>
                ) : (
                  <>
                    <Link2 className="w-4 h-4" /> Import
                  </>
                )}
              </button>
            </div>
            {importError && (
              <p className="text-xs text-red-400 px-1">{importError}</p>
            )}
          </form>
        </div>

        {selected ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1A1420] border border-white/10 rounded-3xl p-5">
              <div>
                {isRenaming ? (
                  <form onSubmit={handleRename} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="bg-[#100C15] border border-[#C5F45B] rounded-full px-3 py-1.5 text-sm text-white outline-none"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-full bg-[#C5F45B] text-[#100C15] text-xs font-semibold"
                    >
                      Save
                    </button>
                  </form>
                ) : (
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    {selected.name}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingName(selected.name);
                        setIsRenaming(true);
                      }}
                      aria-label="Rename playlist"
                      className="p-1 text-[#A9A1B0] hover:text-white"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </h2>
                )}
                <p className="text-xs text-[#A9A1B0] mt-1">
                  {selected.songs?.length || 0} tracks
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddSongs((v) => !v);
                    setAddedIds({});
                  }}
                  className="px-4 py-2 rounded-full bg-[#C94CEB] text-white text-xs font-semibold flex items-center gap-1.5 hover:opacity-90"
                >
                  <ListPlus className="w-3.5 h-3.5" /> Add Songs
                </button>
                <button
                  type="button"
                  onClick={() =>
                    selected.songs?.length && playTrack(selected.songs[0], selected.songs)
                  }
                  disabled={!selected.songs?.length}
                  className="px-4 py-2 rounded-full bg-[#C5F45B] text-[#100C15] text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                >
                  <Play className="w-3.5 h-3.5 fill-current" /> Play All
                </button>
                <button
                  type="button"
                  onClick={() => handleShufflePlay(selected)}
                  disabled={!selected.songs?.length}
                  className="px-4 py-2 rounded-full bg-[#241B2A] text-white text-xs font-medium flex items-center gap-1.5 disabled:opacity-40"
                >
                  <Shuffle className="w-3.5 h-3.5" /> Shuffle
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(selected.id)}
                  aria-label="Delete playlist"
                  className="p-2 rounded-full bg-red-500/10 text-red-400 hover:bg-red-500/20"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="px-3 py-2 rounded-full bg-white/5 text-xs text-[#A9A1B0] hover:text-white"
                >
                  All Playlists
                </button>
              </div>
            </div>

            {showAddSongs && (
              <div className="rounded-3xl bg-[#1A1420] border border-[#C94CEB]/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">
                    Add Songs to {selected.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowAddSongs(false)}
                    aria-label="Close add songs"
                    className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <SearchBar
                  value={addQuery}
                  onChange={setAddQuery}
                  placeholder="Search songs to add..."
                />

                <div className="max-h-64 overflow-y-auto space-y-1.5">
                  {addLoading ? (
                    <p className="text-xs text-[#A9A1B0] py-4 text-center">Searching...</p>
                  ) : (
                    (addQuery.trim()
                      ? addResults.songs
                      : [...localTracks, ...favourites]
                    )
                      .slice(0, 20)
                      .map((song) => {
                        const sid = song.id || song.track_id || song.video_id || song.song_id;
                        const alreadyIn =
                          addedIds[sid] || selected.songs?.some((s) => s.id === sid);
                        return (
                          <div
                            key={sid}
                            className="flex items-center justify-between gap-3 px-3 py-2 rounded-2xl bg-[#241B2A]/70"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-xs sm:text-sm font-medium text-white truncate">
                                {song.title}
                              </p>
                              <p className="text-[11px] text-[#A9A1B0] truncate">
                                {song.artist}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={alreadyIn}
                              onClick={() => handleAddSongDirect(song)}
                              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 ${
                                alreadyIn
                                  ? 'bg-white/10 text-[#C5F45B]'
                                  : 'bg-[#C5F45B] text-[#100C15] hover:scale-105 transition'
                              }`}
                            >
                              {alreadyIn ? (
                                <>
                                  <Check className="w-3.5 h-3.5" /> Added
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" /> Add
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })
                  )}
                  {!addQuery.trim() && localTracks.length === 0 && favourites.length === 0 && (
                    <p className="text-xs text-[#A9A1B0] py-4 text-center">
                      Type a song name above to search and add tracks.
                    </p>
                  )}
                </div>
              </div>
            )}

            {selected.songs?.length === 0 ? (
              <div className="py-12 text-center text-sm text-[#A9A1B0]">
                This playlist has no songs yet. Add songs from Home, Search, or My Music.
              </div>
            ) : (
              <div className="space-y-1.5">
                {selected.songs.map((song, idx) => (
                  <div key={`${song.id}-${idx}`} className="flex items-center gap-1">
                    <div className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => handleReorder(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="p-1 text-[#A9A1B0] hover:text-white disabled:opacity-20"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReorder(idx, 1)}
                        disabled={idx === selected.songs.length - 1}
                        aria-label="Move down"
                        className="p-1 text-[#A9A1B0] hover:text-white disabled:opacity-20"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex-1 min-w-0">
                      <SongRow
                        song={song}
                        onPlay={(s) => playTrack(s, selected.songs)}
                        onDelete={() => handleRemoveSong(song.id)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : playlists.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <ListMusic className="w-10 h-10 text-[#A9A1B0]/60 mx-auto" />
            <p className="text-sm font-medium text-white">No playlists created yet</p>
            <p className="text-xs text-[#A9A1B0]">Create your first playlist above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {playlists.map((pl) => (
              <PlaylistCard
                key={pl.id}
                playlist={pl}
                onClick={(p) => setSelectedId(p.id)}
                onPlay={(p) => p.songs?.length && playTrack(p.songs[0], p.songs)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
