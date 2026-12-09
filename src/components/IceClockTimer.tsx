import React from 'react';
import { Snowflake, Timer, TimerOff } from 'lucide-react';

interface IceClockTimerProps {
  enabled: boolean;
  secondsLeft: number;
  totalSeconds?: number;
  isFrozen: boolean;
  isExpired: boolean;
  onToggle: () => void;
}

export const IceClockTimer: React.FC<IceClockTimerProps> = ({
  enabled,
  secondsLeft,
  totalSeconds = 60,
  isFrozen,
  isExpired,
  onToggle,
}) => {
  const clamped = Math.max(0, Math.min(totalSeconds, secondsLeft));
  const progressRatio = clamped / totalSeconds;
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progressRatio);
  const handAngle = ((totalSeconds - clamped) / totalSeconds) * 360;

  const isWarning = enabled && !isFrozen && !isExpired && clamped <= 20 && clamped > 10;
  const isUrgent = enabled && !isFrozen && !isExpired && clamped <= 10 && clamped > 0;

  const formattedTime = `00:${String(clamped).padStart(2, '0')}`;

  const strokeColor = isExpired
    ? '#fb7185'
    : isUrgent
    ? '#fb7185'
    : isWarning
    ? '#fbbf24'
    : '#38bdf8';

  const barGradient = isExpired
    ? 'from-rose-500 via-rose-400 to-rose-300'
    : isUrgent
    ? 'from-rose-500 via-amber-400 to-rose-300'
    : isWarning
    ? 'from-amber-400 via-yellow-300 to-sky-300'
    : 'from-sky-400 via-cyan-300 to-white';

  const statusText = isExpired
    ? 'O gelo derreteu! Tempo esgotado'
    : isFrozen
    ? 'Tempo congelado no gelo'
    : isUrgent
    ? 'Últimos segundos no relógio de gelo!'
    : 'Relógio de Gelo · Desafio 60s';

  if (!enabled) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-900/75 border border-sky-900/70 px-3 py-2 text-xs">
        <div className="flex items-center gap-2 text-sky-200/85">
          <Snowflake className="w-4 h-4 text-sky-400 shrink-0" />
          <span className="font-medium">Relógio de Gelo (60s opcional)</span>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/50 text-sky-200 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          title="Ativar temporizador festivo de 60 segundos"
        >
          <Timer className="w-3.5 h-3.5 text-sky-300" />
          <span>Ativar 60s</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-xl border px-3 py-2 transition-colors ${
        isExpired
          ? 'bg-rose-950/65 border-rose-500/60'
          : isUrgent
          ? 'bg-slate-900/95 border-rose-400/70 ice-clock-urgent-card'
          : isWarning
          ? 'bg-slate-900/90 border-amber-400/60'
          : 'bg-sky-950/55 border-sky-400/50 ice-clock-frost-card'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Animated Festive Ice Clock SVG */}
        <div
          className={`relative shrink-0 w-12 h-12 flex items-center justify-center ${
            isUrgent ? 'ice-clock-wiggle' : !isFrozen && !isExpired ? 'ice-clock-crystal-pulse' : ''
          }`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 56 56" className="w-12 h-12 overflow-visible">
            <defs>
              <radialGradient id="iceDialGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#f0f9ff" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#7dd3fc" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0.9" />
              </radialGradient>
              <linearGradient id="icicleGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e0f2fe" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.7" />
              </linearGradient>
            </defs>

            {/* Festive golden bell-top crown */}
            <path
              d="M23 7 Q28 2 33 7 L31 10 L25 10 Z"
              fill="#fbbf24"
              stroke="#fef08a"
              strokeWidth="0.8"
            />
            <circle cx="28" cy="4.2" r="1.7" fill="#fef08a" />

            {/* Hanging icicles along bottom rim */}
            <path
              d="M17 45 L19 52 L21 46 M26 47 L28 54.5 L30 47 M35 46 L37 52 L39 45"
              fill="url(#icicleGrad)"
              opacity="0.9"
            />

            {/* Frosty octagonal crystal halo */}
            <circle
              cx="28"
              cy="28"
              r="21.5"
              fill="url(#iceDialGrad)"
              stroke="#bae6fd"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />

            {/* Background track */}
            <circle
              cx="28"
              cy="28"
              r={radius}
              fill="none"
              stroke="#0f172a"
              strokeOpacity="0.55"
              strokeWidth="3.5"
            />

            {/* Melting icy progress arc */}
            <circle
              cx="28"
              cy="28"
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 28 28)"
              style={{ transition: 'stroke-dashoffset 0.85s linear, stroke 0.3s ease' }}
            />

            {/* 4 icy cardinal ticks */}
            <line x1="28" y1="12" x2="28" y2="14.6" stroke="#e0f2fe" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="28" y1="41.4" x2="28" y2="44" stroke="#e0f2fe" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="12" y1="28" x2="14.6" y2="28" stroke="#e0f2fe" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="41.4" y1="28" x2="44" y2="28" stroke="#e0f2fe" strokeWidth="1.5" strokeLinecap="round" />

            {/* Rotating crystalline hand */}
            <g
              transform={`rotate(${handAngle} 28 28)`}
              style={{ transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
            >
              <line
                x1="28"
                y1="28"
                x2="28"
                y2="14.5"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <polygon points="28,12.5 26.2,16.2 29.8,16.2" fill="#fde047" />
            </g>

            {/* Center snowflake hub */}
            <circle cx="28" cy="28" r="2.6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1" />
          </svg>
        </div>

        {/* Readout & Icy Shimmer Progress Bar */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-xs font-semibold truncate ${
                isExpired
                  ? 'text-rose-300'
                  : isUrgent
                  ? 'text-rose-200'
                  : isWarning
                  ? 'text-amber-200'
                  : 'text-sky-200'
              }`}
            >
              {statusText}
            </span>
            <span
              className={`font-mono-num text-base font-extrabold tracking-tight shrink-0 ${
                isExpired
                  ? 'text-rose-400'
                  : isUrgent
                  ? 'text-rose-300'
                  : isWarning
                  ? 'text-amber-300'
                  : 'text-cyan-200'
              }`}
            >
              {formattedTime}
            </span>
          </div>

          <div className="relative h-2 w-full rounded-full bg-slate-950/85 border border-sky-800/60 overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${barGradient} ice-bar-shimmer transition-all duration-700 ease-linear`}
              style={{ width: `${Math.max(0, progressRatio * 100)}%` }}
            />
          </div>
        </div>

        {/* Optional Disable Button */}
        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
          title="Desativar o Relógio de Gelo"
        >
          <TimerOff className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden sm:inline">Off</span>
        </button>
      </div>
    </div>
  );
};
