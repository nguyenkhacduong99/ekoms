import { useEffect, useState } from 'react';
import { clamp01 } from '../lib/cx';

/** Horizontal goal bar; fills with the current module gradient. */
export function ProgressBar({ value, label, height = 10 }: { value: number; label: string; height?: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => { const r = requestAnimationFrame(() => setShown(clamp01(value))); return () => cancelAnimationFrame(r); }, [value]);
  return (
    <div className="pbar" style={{ height }} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(clamp01(value) * 100)}>
      <span className="pbar-fill" style={{ transform: `scaleX(${shown})` }} />
    </div>
  );
}
