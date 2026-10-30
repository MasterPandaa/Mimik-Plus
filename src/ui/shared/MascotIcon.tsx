interface MascotIconProps {
  size?: number;
  pose?: 'happy' | 'lookaway';
  tone?: 'brand' | 'muted';
}

export default function MascotIcon({ size = 22, pose = 'happy', tone = 'brand' }: MascotIconProps) {
  const muted = tone === 'muted';
  const body = muted ? 'fill-current opacity-55' : 'fill-primary';
  const crown = muted ? 'fill-current opacity-80' : 'fill-violet-mid';
  const seam = muted ? 'fill-current opacity-25' : 'fill-lavender';
  const feature = muted ? 'fill-card stroke-card' : 'fill-lavender stroke-lavender';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="20 50 160 120"
      width={size}
      height={Math.round((size * 120) / 160)}
      className="block shrink-0"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="mascot-crown-split">
          <path d="M30 95 L170 60 L170 95 Z" />
        </clipPath>
      </defs>
      <rect x="30" y="95" width="140" height="68" rx="5" className={body} />
      <path d="M30 95 L30 80 Q30 60, 100 60 Q170 60, 170 80 L170 95 Z" className={crown} />
      {!muted && (
        <path
          d="M30 95 L30 80 Q30 60, 100 60 Q170 60, 170 80 L170 95 Z"
          className="fill-accent"
          clipPath="url(#mascot-crown-split)"
        />
      )}
      <rect x="30" y="93" width="140" height="3" className={seam} />

      {/* Center Plus-Lock Latch (Mimik-plus signature) */}
      <rect
        x="91"
        y="86"
        width="18"
        height="18"
        rx="4"
        fill={muted ? 'currentColor' : '#F59E0B'}
        stroke={muted ? 'none' : '#1E1B4B'}
        strokeWidth={muted ? 0 : 1.5}
        opacity={muted ? 0.4 : 1}
      />
      <path
        d="M100 89.5 L100 100.5 M94.5 95 L105.5 95"
        stroke={muted ? 'currentColor' : '#1E1B4B'}
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {!muted && (
        <>
          {/* Metallic Corner Reinforcements */}
          <path d="M30 148 L30 163 L45 163 L45 157 L36 157 L36 148 Z" fill="#F59E0B" opacity="0.9" />
          <path d="M170 148 L170 163 L155 163 L155 157 L164 157 L164 148 Z" fill="#F59E0B" opacity="0.9" />
          {/* Rosy Cheeks */}
          <ellipse cx="58" cy="128" rx="6" ry="3.5" fill="#F43F5E" opacity="0.35" />
          <ellipse cx="142" cy="128" rx="6" ry="3.5" fill="#F43F5E" opacity="0.35" />
        </>
      )}

      {pose === 'lookaway' ? (
        <>
          <circle cx="80" cy="124" r="5" className={feature} strokeWidth="0" />
          <circle cx="128" cy="124" r="5" className={feature} strokeWidth="0" />
          <path d="M86 141 Q100 136 116 141" className={feature} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M68 122 Q76 112 84 122" className={feature} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M116 122 Q124 112 132 122" className={feature} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M84 138 Q100 148 116 138" className={feature} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
