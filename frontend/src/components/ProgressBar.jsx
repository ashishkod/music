import React, { useRef } from 'react';
import { formatTime } from '../utils/formatTime';

export default function ProgressBar({ currentTime, duration, onSeek, showRemaining = false }) {
  const barRef = useRef(null);
  const safeDuration = duration > 0 ? duration : 0;
  const pct = safeDuration > 0 ? Math.min(100, Math.max(0, (currentTime / safeDuration) * 100)) : 0;

  const calculateSeek = (clientX) => {
    if (!barRef.current || safeDuration <= 0) return;
    const rect = barRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onSeek(ratio * safeDuration);
  };

  const handlePointerDown = (e) => {
    calculateSeek(e.clientX);
    const onMove = (moveEvt) => calculateSeek(moveEvt.clientX);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const rightLabel = showRemaining && safeDuration > 0
    ? `-${formatTime(Math.max(0, safeDuration - currentTime))}`
    : formatTime(safeDuration);

  return (
    <div className="w-full select-none">
      <div
        ref={barRef}
        onPointerDown={handlePointerDown}
        role="slider"
        aria-label="Seek progress"
        aria-valuemin={0}
        aria-valuemax={safeDuration}
        aria-valuenow={Math.floor(currentTime)}
        tabIndex={0}
        className="relative h-5 flex items-center cursor-pointer group"
      >
        <div className="w-full h-1 rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full bg-[#C5F45B] rounded-full transition-[width] duration-75"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div
          className="absolute w-3.5 h-3.5 rounded-full bg-[#C5F45B] shadow-md shadow-[#C5F45B]/50 -translate-x-1/2 transition-transform group-hover:scale-125"
          style={{ left: `${pct}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-[11px] text-[#A9A1B0] tabular-nums -mt-0.5">
        <span>{formatTime(currentTime)}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  );
}
