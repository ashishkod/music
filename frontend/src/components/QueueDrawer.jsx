import React from 'react';
import { ListMusic, Trash2, X } from 'lucide-react';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { FALLBACK_ARTWORK } from '../utils/formatTime';

export default function QueueDrawer() {
  const {
    queue,
    queueIndex,
    isQueueOpen,
    setIsQueueOpen,
    playTrack,
    removeFromQueue,
    clearQueue,
  } = useAudioPlayer();

  if (!isQueueOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-md bg-[#16101E] border-l border-white/10 h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <ListMusic className="w-5 h-5 text-[#C5F45B]" />
            <h2 className="text-base font-semibold text-white">Playback Queue</h2>
            <span className="text-xs text-[#A9A1B0]">({queue.length})</span>
          </div>
          <div className="flex items-center gap-2">
            {queue.length > 0 && (
              <button
                type="button"
                onClick={clearQueue}
                className="text-xs text-[#A9A1B0] hover:text-white px-2.5 py-1 rounded-full bg-white/5"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsQueueOpen(false)}
              aria-label="Close queue"
              className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {queue.length === 0 ? (
            <div className="text-center py-16 text-sm text-[#A9A1B0]">
              Your queue is empty. Select any track to start playing.
            </div>
          ) : (
            queue.map((track, idx) => {
              const active = idx === queueIndex;
              return (
                <div
                  key={`${track.id || track.track_id}-${idx}`}
                  onClick={() => playTrack(track, queue)}
                  className={`flex items-center gap-3 p-2.5 rounded-2xl cursor-pointer transition ${
                    active
                      ? 'bg-[#241B2A] border border-[#C5F45B]/30'
                      : 'hover:bg-[#1E1726]'
                  }`}
                >
                  <img
                    src={track.artwork || FALLBACK_ARTWORK}
                    alt={track.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_ARTWORK;
                    }}
                    className="w-11 h-11 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium truncate ${
                        active ? 'text-[#C5F45B]' : 'text-white'
                      }`}
                    >
                      {track.title}
                    </p>
                    <p className="text-xs text-[#A9A1B0] truncate">{track.artist}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromQueue(idx);
                    }}
                    aria-label="Remove from queue"
                    className="p-1.5 text-[#A9A1B0] hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
