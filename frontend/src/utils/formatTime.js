export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const FALLBACK_ARTWORK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2D1B3D"/>
          <stop offset="100%" stop-color="#171020"/>
        </linearGradient>
      </defs>
      <rect width="300" height="300" fill="url(#g)"/>
      <circle cx="150" cy="150" r="46" fill="none" stroke="#C5F45B" stroke-width="6" opacity="0.7"/>
      <circle cx="150" cy="150" r="14" fill="#C94CEB" opacity="0.85"/>
    </svg>`
  );

export const DEFAULT_AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#C94CEB"/>
          <stop offset="100%" stop-color="#F05BBF"/>
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="60" fill="url(#a)"/>
      <circle cx="60" cy="46" r="19" fill="#100C15" opacity="0.85"/>
      <path d="M26 104 C26 80, 94 80, 94 104" fill="#100C15" opacity="0.85"/>
    </svg>`
  );
