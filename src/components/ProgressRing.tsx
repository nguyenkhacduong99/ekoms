import { useEffect, useId, useState, type ReactNode } from 'react';
import { clamp01, cx } from '../lib/cx';

export interface ProgressRingProps {
  /** 0–1. Values above 1 are drawn full; pass the real number in `label`. */
  value: number;
  size?: number;
  stroke?: number;
  /** CSS colors for the gradient stroke. Defaults to the current module tokens. */
  from?: string;
  to?: string;
  /** Accessible description, e.g. "Hoàn thành 4 trên 6 việc" */
  label: string;
  children?: ReactNode;
  className?: string;
}

/** Animated circular progress. Animates from 0 on mount; instant under reduced motion (via token). */
export function ProgressRing({ value, size = 120, stroke = 12, from = 'var(--mod-a, var(--ek-mint))', to = 'var(--mod-solid, var(--accent))', label, children, className }: ProgressRingProps) {
  const gid = useId().replace(/:/g, '');
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(clamp01(value)));
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <div className={cx('ring', className)} style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <defs>
          <linearGradient id={`rg-${gid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth={stroke} />
        <circle
          className="ring-arc"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#rg-${gid})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - shown)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          opacity={shown === 0 ? 0 : 1}
        />
      </svg>
      {children ? <div className="ring-center">{children}</div> : null}
    </div>
  );
}

export interface ActivityRingsProps {
  rings: Array<{ value: number; from: string; to: string; label: string }>;
  size?: number;
  stroke?: number;
  gap?: number;
  children?: ReactNode;
}

/** Concentric rings (outer → inner) for multi-goal days. */
export function ActivityRings({ rings, size = 148, stroke = 12, gap = 4, children }: ActivityRingsProps) {
  return (
    <div className="rings" style={{ width: size, height: size }} role="img" aria-label={rings.map((r) => r.label).join('. ')}>
      {rings.map((r, i) => {
        const s = size - i * 2 * (stroke + gap);
        return (
          <div key={i} className="rings-layer" style={{ inset: i * (stroke + gap) }} aria-hidden>
            <ProgressRing value={r.value} size={s} stroke={stroke} from={r.from} to={r.to} label="" />
          </div>
        );
      })}
      {children ? <div className="ring-center">{children}</div> : null}
    </div>
  );
}
