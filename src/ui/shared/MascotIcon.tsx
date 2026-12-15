import { useId } from 'react';

interface MascotIconProps {
  size?: number;
  pose?: 'happy' | 'lookaway';
  tone?: 'brand' | 'muted';
}

export default function MascotIcon({ size = 22, pose = 'happy', tone = 'brand' }: MascotIconProps) {
  const uid = useId();
  const muted = tone === 'muted';
  const body = muted ? 'fill-current opacity-55' : 'fill-primary';
  const crown = muted ? 'fill-current opacity-80' : 'fill-violet-mid';
  const seam = muted ? 'fill-current opacity-25' : 'fill-lavender';
  const feature = muted ? 'fill-card stroke-card' : 'fill-lavender stroke-lavender';

  if (muted) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="20 50 160 120"
        width={size}
        height={Math.round((size * 120) / 160)}
        className="block shrink-0"
        aria-hidden="true"
      >
        <rect x="30" y="95" width="140" height="68" rx="5" className={body} />
        <path d="M30 95 L30 80 Q30 60, 100 60 Q170 60, 170 80 L170 95 Z" className={crown} />
        <rect x="30" y="93" width="140" height="3" className={seam} />
        {pose === 'lookaway' ? (
          <>
            <circle cx="80" cy="124" r="5" className={feature} strokeWidth="0" />
            <circle cx="128" cy="124" r="5" className={feature} strokeWidth="0" />
            <path
              d="M86 141 Q100 136 116 141"
              className={feature}
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <path d="M68 122 Q76 112 84 122" className={feature} strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M116 122 Q124 112 132 122" className={feature} strokeWidth="5" fill="none" strokeLinecap="round" />
            <path
              d="M84 138 Q100 148 116 138"
              className={feature}
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className="block shrink-0"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`${uid}-cc`}>
          <circle cx="100" cy="100" r="95" />
        </clipPath>
        <clipPath id={`${uid}-ds`}>
          <path d="M30 95 L170 60 L170 95 Z" />
        </clipPath>
        <linearGradient id={`${uid}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#C7D2FE" />
        </linearGradient>
        <linearGradient id={`${uid}-plus`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${uid}-cc)`}>
        <rect x="0" y="0" width="200" height="200" fill={`url(#${uid}-bg)`} />
        <circle cx="100" cy="100" r="76" fill="#EEF2FF" opacity="0.45" />
      </g>

      <g fill={`url(#${uid}-plus)`}>
        <rect x="75" y="15" width="50" height="170" rx="14" />
        <rect x="15" y="75" width="170" height="50" rx="14" />
      </g>

      <g transform="translate(100, 100) scale(0.80) translate(-100, -111.5)">
        <rect x="30" y="95" width="140" height="68" rx="6" className={body} />
        <path d="M30 95 L30 80 Q30 60, 100 60 Q170 60, 170 80 L170 95 Z" className={crown} />
        <path
          d="M30 95 L30 80 Q30 60, 100 60 Q170 60, 170 80 L170 95 Z"
          className="fill-accent"
          clipPath={`url(#${uid}-ds)`}
        />
        <rect x="30" y="93" width="140" height="3.5" className={seam} />
        <path d="M68 122 Q76 112 84 122" className={feature} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M116 122 Q124 112 132 122" className={feature} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M84 138 Q100 148 116 138" className={feature} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
