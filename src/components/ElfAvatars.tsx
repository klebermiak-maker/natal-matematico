import React from 'react';

interface ElfAvatarProps {
  name: 'Tico' | 'Teco';
  value?: number;
  celebrating?: boolean;
  onClick?: () => void;
}

export const ElfAvatar: React.FC<ElfAvatarProps> = ({
  name,
  value,
  celebrating = false,
  onClick,
}) => {
  const isTico = name === 'Tico';
  const hatColor = isTico ? '#dc2626' : '#f59e0b';
  const hatShade = isTico ? '#b91c1c' : '#d97706';
  const tunicColor = isTico ? '#16a34a' : '#0284c7';
  const accentRing = isTico ? 'border-emerald-500/45 bg-emerald-950/60' : 'border-sky-500/45 bg-sky-950/60';
  const labelColor = isTico ? 'text-emerald-300' : 'text-sky-300';
  const animClass = celebrating
    ? 'animate-elf-celebrate'
    : isTico
    ? 'animate-elf-sway-left'
    : 'animate-elf-sway-right';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex items-center gap-2 rounded-xl border px-2.5 py-1.5 transition-colors hover:border-amber-400/70 cursor-pointer shrink-0 ${accentRing}`}
      title={`Focar câmera nos duendes · ${name}${value !== undefined ? ` (${value})` : ''}`}
    >
      <div className={`w-10 h-10 shrink-0 origin-bottom ${animClass}`}>
        <svg
          viewBox="0 0 64 64"
          className="w-full h-full drop-shadow-sm"
          aria-hidden="true"
        >
          {/* Pointy Elf Ears */}
          <path d="M15 36 L6 32 L15 41 Z" fill="#fde68a" />
          <path d="M49 36 L58 32 L49 41 Z" fill="#fde68a" />

          {/* Tunic Shoulders */}
          <path
            d="M16 58 C16 49 23 46 32 46 C41 46 48 49 48 58 Z"
            fill={tunicColor}
          />
          {/* Collar trim */}
          <path
            d="M23 47 L32 52 L41 47"
            fill="none"
            stroke="#f8fafc"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Head */}
          <circle cx="32" cy="36" r="13.5" fill="#fde68a" />

          {/* Rosy Cheeks */}
          <circle cx="24" cy="39" r="2.2" fill="#fda4af" opacity="0.7" />
          <circle cx="40" cy="39" r="2.2" fill="#fda4af" opacity="0.7" />

          {/* Eyes */}
          <circle cx="27" cy="35" r="2" fill="#1e293b" />
          <circle cx="37" cy="35" r="2" fill="#1e293b" />
          <circle cx="27.7" cy="34.3" r="0.7" fill="#ffffff" />
          <circle cx="37.7" cy="34.3" r="0.7" fill="#ffffff" />

          {/* Cute Nose */}
          <circle cx="32" cy="38" r="2" fill="#f87171" />

          {/* Happy Smile */}
          <path
            d="M27.5 41.5 Q32 45.2 36.5 41.5"
            fill="none"
            stroke="#7c2d12"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Elf Hat Cone */}
          <path d="M17 27 Q30 4 46 12 L47 27 Z" fill={hatColor} />
          <path d="M32 10 Q40 8 46 12 L47 27 L34 27 Z" fill={hatShade} opacity="0.35" />

          {/* White Fluffy Hat Rim */}
          <rect x="14.5" y="23.5" width="35" height="6.5" rx="3.25" fill="#f8fafc" />

          {/* Hat Pom-Pom */}
          <circle cx="47" cy="12" r="4.2" fill="#ffffff" />
        </svg>
      </div>

      <div className="text-left leading-tight">
        <span className={`block text-xs font-bold ${labelColor}`}>{name}</span>
        {value !== undefined && (
          <span className="block font-mono-num text-sm font-extrabold text-white">
            {value}
          </span>
        )}
      </div>
    </button>
  );
};
