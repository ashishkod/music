import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useAudioPlayer } from '../hooks/useAudioPlayer';

export default function VolumeControl({ compact = false }) {
  const { volume, isMuted, setVolume, toggleMute } = useAudioPlayer();
  const displayVolume = isMuted ? 0 : volume;

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={toggleMute}
        aria-label={isMuted ? 'Unmute' : 'Mute'}
        className="text-[#A9A1B0] hover:text-white transition p-1"
      >
        {isMuted || volume === 0 ? (
          <VolumeX className="w-4 h-4" />
        ) : (
          <Volume2 className="w-4 h-4" />
        )}
      </button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={displayVolume}
        onChange={(e) => setVolume(parseFloat(e.target.value))}
        aria-label="Volume"
        className={`${
          compact ? 'w-20' : 'w-24 sm:w-28'
        } accent-[#C5F45B] h-1 bg-white/20 rounded-full cursor-pointer`}
      />
    </div>
  );
}
