import React from 'react';
import { ArisanGroup, ArisanMember } from '../types/arisan';

export const ArisanKitaLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 40,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);

  if (!imgFailed) {
    return (
      <img
        src="/arisankita-logo.png"
        alt="Logo ArisanKita"
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`block object-contain rounded-lg shrink-0 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="11" r="4.5" fill="#0B8E4C" />
      <path
        d="M20 20C23.5 16.5 40.5 16.5 44 20"
        stroke="#0B8E4C"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="53" cy="32" r="4.5" fill="#2563EB" />
      <path
        d="M44 20C47.5 23.5 47.5 40.5 44 44"
        stroke="#2563EB"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="53" r="4.5" fill="#E11D48" />
      <path
        d="M44 44C40.5 47.5 23.5 47.5 20 44"
        stroke="#E11D48"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="11" cy="32" r="4.5" fill="#F59E0B" />
      <path
        d="M20 44C16.5 40.5 16.5 23.5 20 20"
        stroke="#F59E0B"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="11" fill="#F59E0B" />
      <circle cx="32" cy="32" r="8.5" fill="#FBBF24" />
      <text
        x="32"
        y="36"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="10.5"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        Rp
      </text>
    </svg>
  );
};

const AVATAR_CONFIG: Record<
  ArisanMember['avatarVariant'],
  { bg: string; skin: string; hair: string; shirt: string; hijab?: string; glasses?: boolean }
> = {
  sinta: {
    bg: '#FCE7F3',
    skin: '#F3C6A5',
    hair: '#3B2314',
    shirt: '#0B8E4C',
    hijab: '#D8B4C8',
  },
  budi: {
    bg: '#E0F2FE',
    skin: '#E6B48F',
    hair: '#1E293B',
    shirt: '#2563EB',
  },
  dewi: {
    bg: '#FEF3C7',
    skin: '#F4C9A8',
    hair: '#2B1B12',
    shirt: '#0D9488',
  },
  rina: {
    bg: '#DCFCE7',
    skin: '#F5CBA7',
    hair: '#3F2718',
    shirt: '#F59E0B',
    glasses: true,
  },
  andi: {
    bg: '#EDE9FE',
    skin: '#DFA982',
    hair: '#18181B',
    shirt: '#0F766E',
  },
  hendra: {
    bg: '#FFEDD5',
    skin: '#E8B894',
    hair: '#27272A',
    shirt: '#EA580C',
    glasses: true,
  },
  maya: {
    bg: '#FFE4E6',
    skin: '#F3C6A5',
    hair: '#2D1A12',
    shirt: '#DB2777',
    hijab: '#10B981',
  },
  fajar: {
    bg: '#E0E7FF',
    skin: '#DDA882',
    hair: '#1F2937',
    shirt: '#4338CA',
  },
};

export const MemberAvatar: React.FC<{
  variant: ArisanMember['avatarVariant'];
  name: string;
  size?: number;
  className?: string;
}> = ({ variant, name, size = 40, className = '' }) => {
  const cfg = AVATAR_CONFIG[variant] || AVATAR_CONFIG.budi;
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full border border-black/5 ${className}`}
      style={{ width: size, height: size, backgroundColor: cfg.bg }}
      aria-label={name}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        {/* Shoulders */}
        <path d="M12 64C12 49 20 43 32 43C44 43 52 49 52 64H12Z" fill={cfg.shirt} />
        {cfg.hijab ? (
          <>
            <path d="M16 32C16 17 23 11 32 11C41 11 48 17 48 32L50 56H14L16 32Z" fill={cfg.hijab} />
            <circle cx="32" cy="29" r="11" fill={cfg.skin} />
          </>
        ) : (
          <>
            <circle cx="32" cy="26" r="13.5" fill={cfg.hair} />
            <circle cx="32" cy="29" r="11.5" fill={cfg.skin} />
            <path d="M20 25C22 17 42 17 44 25C40 21 24 21 20 25Z" fill={cfg.hair} />
          </>
        )}
        {/* Eyes & Smile */}
        <circle cx="27.5" cy="29" r="1.4" fill="#1F2937" />
        <circle cx="36.5" cy="29" r="1.4" fill="#1F2937" />
        {cfg.glasses && (
          <>
            <circle cx="27.5" cy="29" r="3.6" stroke="#334155" strokeWidth="1.2" fill="none" />
            <circle cx="36.5" cy="29" r="3.6" stroke="#334155" strokeWidth="1.2" fill="none" />
            <line x1="31.1" y1="29" x2="32.9" y2="29" stroke="#334155" strokeWidth="1.2" />
          </>
        )}
        <path
          d="M28.5 33.8C29.6 35.2 34.4 35.2 35.5 33.8"
          stroke="#8B4513"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  );
};

export const GroupIllustration: React.FC<{
  variant: ArisanGroup['illustrationVariant'];
  size?: number;
  className?: string;
}> = ({ variant, size = 56, className = '' }) => {
  const palette: Record<
    ArisanGroup['illustrationVariant'],
    { bg: string; a: string; b: string; c: string }
  > = {
    keluarga: { bg: '#EAF5EE', a: '#0B8E4C', b: '#F59E0B', c: '#2563EB' },
    sahabat: { bg: '#FEF3C7', a: '#EA580C', b: '#0B8E4C', c: '#D97706' },
    rt: { bg: '#FCE7F3', a: '#DB2777', b: '#0B8E4C', c: '#7C3AED' },
    karyawan: { bg: '#E0F2FE', a: '#0284C7', b: '#0B8E4C', c: '#F59E0B' },
    komunitas: { bg: '#EDE9FE', a: '#7C3AED', b: '#0B8E4C', c: '#EA580C' },
  };
  const p = palette[variant] || palette.keluarga;

  return (
    <div
      className={`shrink-0 overflow-hidden rounded-xl border border-black/5 flex items-center justify-center ${className}`}
      style={{ width: size, height: size, backgroundColor: p.bg }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        {/* Background leaves */}
        <path d="M8 52C10 40 16 36 20 44C14 48 12 52 8 52Z" fill="#A7F3D0" opacity="0.7" />
        <path d="M56 52C54 40 48 36 44 44C50 48 52 52 56 52Z" fill="#A7F3D0" opacity="0.7" />
        {/* Left person */}
        <circle cx="19" cy="27" r="6" fill="#F3C6A5" />
        <path d="M13 25C13 20 25 20 25 25" fill="#2B1B12" />
        <path d="M9 52C9 40 13 36 19 36C25 36 29 40 29 52H9Z" fill={p.b} />
        {/* Right person */}
        <circle cx="45" cy="27" r="6" fill="#E6B48F" />
        <path d="M39 25C39 20 51 20 51 25" fill="#1E293B" />
        <path d="M35 52C35 40 39 36 45 36C51 36 55 40 55 52H35Z" fill={p.c} />
        {/* Center person (slightly forward) */}
        <circle cx="32" cy="23" r="6.8" fill="#F5CBA7" />
        <path d="M25 23C25 16 39 16 39 23L40 34H24L25 23Z" fill="#D8B4C8" opacity="0.35" />
        <path d="M21 54C21 40 25 34 32 34C39 34 43 40 43 54H21Z" fill={p.a} />
        {/* Mini phone / heart detail */}
        <rect x="29" y="40" width="6" height="9" rx="1.5" fill="#FFFFFF" opacity="0.9" />
      </svg>
    </div>
  );
};

export const BotanicalCorner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 80 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 54C12 34 24 18 44 10C38 28 28 42 12 54Z"
      fill="#0B8E4C"
      fillOpacity="0.85"
    />
    <path
      d="M12 54C22 40 38 30 58 28C48 44 32 52 12 54Z"
      fill="#22C55E"
      fillOpacity="0.65"
    />
    <path
      d="M8 54C8 42 10 26 6 14C16 24 18 38 8 54Z"
      fill="#16A34A"
      fillOpacity="0.7"
    />
  </svg>
);
