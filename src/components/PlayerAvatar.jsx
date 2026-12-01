import React, { useState, useEffect } from 'react';

export const AVATAR_PRESETS = [
  { id: '', label: 'Mặc định (Hologram)', accent: '#38bdf8' },
  { id: 'preset:monarch', label: 'Shadow Monarch', accent: '#a855f7' },
  { id: 'preset:assassin', label: 'Assassin', accent: '#ef4444' },
  { id: 'preset:sword', label: 'Sword Dancer', accent: '#fbbf24' },
  { id: 'preset:tanker', label: 'Tanker', accent: '#fb923c' },
  { id: 'preset:healer', label: 'Healer', accent: '#34d399' },
  { id: 'preset:mage', label: 'Arcane Mage', accent: '#22d3ee' },
];

export function compressImageToDataUrl(file, maxSize = 280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc file ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File ảnh không hợp lệ.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/webp', 0.86));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function getPresetPalette(avatar, rank) {
  switch (avatar) {
    case 'preset:monarch':
      return { primary: '#a855f7', secondary: '#38bdf8', glow: 'rgba(168, 85, 247, 0.55)', emblem: 'crown' };
    case 'preset:assassin':
      return { primary: '#ef4444', secondary: '#fb7185', glow: 'rgba(239, 68, 68, 0.5)', emblem: 'daggers' };
    case 'preset:sword':
      return { primary: '#fbbf24', secondary: '#fef08a', glow: 'rgba(251, 191, 36, 0.5)', emblem: 'sword' };
    case 'preset:tanker':
      return { primary: '#fb923c', secondary: '#fde047', glow: 'rgba(251, 146, 60, 0.45)', emblem: 'shield' };
    case 'preset:healer':
      return { primary: '#34d399', secondary: '#67e8f9', glow: 'rgba(52, 211, 153, 0.45)', emblem: 'cross' };
    case 'preset:mage':
      return { primary: '#22d3ee', secondary: '#818cf8', glow: 'rgba(34, 211, 238, 0.5)', emblem: 'orb' };
    default: {
      const rankColor =
        rank === 'S' || rank === 'NATIONAL'
          ? '#f87171'
          : rank === 'A'
            ? '#fb923c'
            : rank === 'B'
              ? '#c084fc'
              : '#00d9ff';
      return { primary: rankColor, secondary: '#7dd3fc', glow: 'rgba(0, 217, 255, 0.4)', emblem: 'hunter' };
    }
  }
}

function PresetSvgPortrait({ avatar, rank, name }) {
  const { primary, secondary, emblem } = getPresetPalette(avatar, rank);
  const initials = String(name || 'SL')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <svg
      viewBox="0 0 120 120"
      style={{ width: '100%', height: '100%', display: 'block', background: '#030b1c' }}
    >
      <defs>
        <radialGradient id={`bg-${emblem}-${rank}`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor={primary} stopOpacity="0.32" />
          <stop offset="65%" stopColor="#07132b" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#020611" stopOpacity="1" />
        </radialGradient>
      </defs>

      <rect width="120" height="120" fill={`url(#bg-${emblem}-${rank})`} />
      {/* Hex/Tech Ring */}
      <circle cx="60" cy="56" r="44" fill="none" stroke={primary} strokeWidth="0.9" strokeOpacity="0.4" strokeDasharray="4 3" />
      <circle cx="60" cy="56" r="36" fill="none" stroke={secondary} strokeWidth="0.7" strokeOpacity="0.28" />

      {/* Hunter Silhouette */}
      <path
        d="M24 118 C25 89 41 79 60 79 C79 79 95 89 96 118 Z"
        fill="#0b1d3d"
        stroke={primary}
        strokeWidth="1.4"
        strokeOpacity="0.75"
      />
      <circle
        cx="60"
        cy="49"
        r="18"
        fill="#0b1d3d"
        stroke={primary}
        strokeWidth="1.5"
        strokeOpacity="0.85"
      />

      {/* Glowing Solo Leveling Eyes / Emblem Accent */}
      {emblem === 'monarch' && (
        <>
          <path d="M51 48 L56 50 L52 52 Z" fill="#c084fc" />
          <path d="M69 48 L64 50 L68 52 Z" fill="#c084fc" />
          <path d="M44 28 L52 20 L60 27 L68 20 L76 28" fill="none" stroke="#c084fc" strokeWidth="2" />
        </>
      )}
      {emblem === 'assassin' && (
        <>
          <path d="M50 48 L56 51 L51 52 Z" fill="#f87171" />
          <path d="M70 48 L64 51 L69 52 Z" fill="#f87171" />
          <path d="M36 74 L48 92 M84 74 L72 92" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {emblem === 'sword' && (
        <>
          <path d="M60 16 L60 88 M52 72 L68 72" stroke="#fde047" strokeWidth="1.8" strokeOpacity="0.75" />
          <circle cx="54" cy="49" r="2" fill="#fde047" />
          <circle cx="66" cy="49" r="2" fill="#fde047" />
        </>
      )}
      {emblem === 'tanker' && (
        <path
          d="M46 86 L60 80 L74 86 L71 104 L60 112 L49 104 Z"
          fill="rgba(251,146,60,0.22)"
          stroke="#fb923c"
          strokeWidth="1.6"
        />
      )}
      {emblem === 'healer' && (
        <path d="M60 87 L60 107 M50 97 L70 97" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
      )}
      {emblem === 'orb' && (
        <circle cx="60" cy="96" r="9" fill="rgba(34,211,238,0.28)" stroke="#22d3ee" strokeWidth="1.6" />
      )}
      {emblem === 'hunter' && (
        <text
          x="60"
          y="54"
          textAnchor="middle"
          fill={secondary}
          fontSize="13"
          fontWeight="800"
          fontFamily="Orbitron, sans-serif"
          opacity="0.9"
        >
          {initials}
        </text>
      )}
    </svg>
  );
}

export function PlayerAvatar({ avatar, name, rank = 'E', size = 'lg', onClick }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [avatar]);

  const dims =
    size === 'sm' ? 42 : size === 'md' ? 68 : 112;

  const isCustomImage =
    Boolean(avatar) && !avatar.startsWith('preset:') && !imgError;

  const { primary, glow } = getPresetPalette(avatar, rank);

  return (
    <div
      onClick={onClick}
      style={{
        position: 'relative',
        width: dims,
        height: dims,
        flexShrink: 0,
        border: `1px solid ${primary}`,
        boxShadow: `0 0 ${size === 'lg' ? 18 : 10}px ${glow}, inset 0 0 12px rgba(0, 217, 255, 0.14)`,
        background: '#030b1c',
        overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      {isCustomImage ? (
        <img
          src={avatar}
          alt={name || 'Player Avatar'}
          onError={() => setImgError(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        <PresetSvgPortrait avatar={avatar} rank={rank} name={name} />
      )}

      {/* Holographic corner ticks */}
      <span
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: size === 'sm' ? 6 : 10,
          height: size === 'sm' ? 6 : 10,
          borderTop: `2px solid ${primary}`,
          borderLeft: `2px solid ${primary}`,
          pointerEvents: 'none',
        }}
      />
      <span
        style={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          width: size === 'sm' ? 6 : 10,
          height: size === 'sm' ? 6 : 10,
          borderBottom: `2px solid ${primary}`,
          borderRight: `2px solid ${primary}`,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
