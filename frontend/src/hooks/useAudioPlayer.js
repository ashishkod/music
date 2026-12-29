import { useMusic } from '../context/MusicContext';

export function useAudioPlayer() {
  return useMusic();
}
