import api from './api';

export const searchMusic = async (query, filter = 'all', limit = 20) => {
  const { data } = await api.get('/search', {
    params: { q: query, filter, limit },
  });
  return data;
};

export const getTrending = async () => {
  const { data } = await api.get('/trending');
  return data;
};

export const getSongDetails = async (videoId) => {
  const { data } = await api.get(`/songs/${videoId}`);
  return data;
};

export const getArtistDetails = async (artistId) => {
  const { data } = await api.get(`/artists/${artistId}`);
  return data;
};

export const getAlbumDetails = async (albumId) => {
  const { data } = await api.get(`/albums/${albumId}`);
  return data;
};

export const getLyrics = async (videoId) => {
  const { data } = await api.get(`/lyrics/${videoId}`);
  return data;
};

export const getPlaybackSource = async (trackId) => {
  const { data } = await api.get(`/playback/${trackId}`);
  return data;
};

export const getLocalLibrary = async (q = '') => {
  const { data } = await api.get('/library', { params: q ? { q } : {} });
  return data;
};

export const uploadAudioFile = async (file, metadata = {}, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  if (metadata.title) formData.append('title', metadata.title);
  if (metadata.artist) formData.append('artist', metadata.artist);
  if (metadata.album) formData.append('album', metadata.album);

  const { data } = await api.post('/uploads', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(Math.round((evt.loaded * 100) / evt.total));
      }
    },
  });
  return data;
};

export const deleteUploadedTrack = async (trackId) => {
  const { data } = await api.delete(`/uploads/${trackId}`);
  return data;
};

export const getPartyCategories = async () => {
  const { data } = await api.get('/party/categories');
  return data.categories || [];
};

export const getPartyCategorySongs = async (categoryId, q = '') => {
  const { data } = await api.get(`/party/categories/${categoryId}`, {
    params: q ? { q } : {},
  });
  return data;
};

export const resolvePartyTrack = async (title, artist = '') => {
  const { data } = await api.get('/party/resolve', {
    params: { title, artist },
  });
  return data;
};
