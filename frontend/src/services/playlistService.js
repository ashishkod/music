import api from './api';

export const getPlaylists = async () => {
  const { data } = await api.get('/playlists');
  return data.playlists || [];
};

export const createPlaylist = async (payload) => {
  const { data } = await api.post('/playlists', payload);
  return data;
};

export const importPlaylistByUrl = async (url, name = '') => {
  const { data } = await api.post('/playlists/import', {
    url,
    name: name.trim() || undefined,
  });
  return data;
};

export const updatePlaylist = async (id, payload) => {
  const { data } = await api.put(`/playlists/${id}`, payload);
  return data;
};

export const deletePlaylist = async (id) => {
  const { data } = await api.delete(`/playlists/${id}`);
  return data;
};

export const addSongToPlaylist = async (playlistId, song) => {
  const { data } = await api.post(`/playlists/${playlistId}/songs`, song);
  return data;
};

export const removeSongFromPlaylist = async (playlistId, songId) => {
  const { data } = await api.delete(`/playlists/${playlistId}/songs/${songId}`);
  return data;
};

export const getFavourites = async () => {
  const { data } = await api.get('/favourites');
  return data.favourites || [];
};

export const addFavourite = async (song) => {
  const { data } = await api.post('/favourites', {
    song_id: song.id || song.song_id || song.video_id,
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
  return data;
};

export const removeFavourite = async (songId) => {
  const { data } = await api.delete(`/favourites/${songId}`);
  return data;
};

export const getHistory = async () => {
  const { data } = await api.get('/history');
  return data.history || [];
};

export const addHistoryItem = async (song) => {
  const { data } = await api.post('/history', {
    song_id: song.id || song.song_id || song.video_id,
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
  return data;
};

export const clearHistory = async () => {
  const { data } = await api.delete('/history');
  return data;
};
