import type { CSSProperties } from 'react';
import { GlassCard } from './GlassCard';

export const Skeleton = ({ w = '100%', h = 14, r, style }: { w?: number | string; h?: number | string; r?: number; style?: CSSProperties }) => (
  <span className="skeleton" style={{ display: 'block', width: w, height: h, borderRadius: r, ...style }} aria-hidden />
);

/** Placeholder card mirroring a typical dashboard card while data loads. */
export const SkeletonCard = ({ lines = 3, ring = false, className }: { lines?: number; ring?: boolean; className?: string }) => (
  <GlassCard className={className} aria-busy="true" aria-label="Đang tải">
    <div className="row" style={{ gap: 16 }}>
      {ring ? <Skeleton w={96} h={96} r={999} /> : null}
      <div className="stack-sm grow">
        <Skeleton w="45%" h={16} />
        {Array.from({ length: lines }, (_, i) => <Skeleton key={i} w={`${85 - i * 12}%`} />)}
      </div>
    </div>
  </GlassCard>
);
