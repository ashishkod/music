import React from 'react';
import { Mic2, X } from 'lucide-react';

export default function LyricsPanel({ track, lyricsData, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-[#100C15]/95 backdrop-blur-2xl flex flex-col">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 max-w-2xl w-full mx-auto">
        <div className="flex items-center gap-2.5 min-w-0">
          <Mic2 className="w-5 h-5 text-[#C5F45B] shrink-0" />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-white truncate">{track?.title}</h2>
            <p className="text-xs text-[#A9A1B0] truncate">{track?.artist}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lyrics"
          className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 max-w-2xl w-full mx-auto">
        {lyricsData?.available && lyricsData?.lyrics ? (
          <div className="space-y-4">
            <pre className="whitespace-pre-wrap font-sans text-base sm:text-lg leading-relaxed text-white/90">
              {lyricsData.lyrics}
            </pre>
            {lyricsData.source && (
              <p className="text-xs text-[#A9A1B0] pt-4 border-t border-white/10">
                Source: {lyricsData.source}
              </p>
            )}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center py-20">
            <Mic2 className="w-10 h-10 text-[#A9A1B0]/50 mb-3" />
            <p className="text-base font-medium text-white">Lyrics not available</p>
            <p className="text-xs text-[#A9A1B0] mt-1">
              Lyrics could not be found for this track.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
