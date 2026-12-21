import { createContext, useContext, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import type { ModuleId } from '../data/types';
import { cx } from '../lib/cx';

/**
 * GlassCard — the single translucent surface of Ekoms.
 *
 * Rule: glass never nests. A GlassCard rendered inside another GlassCard
 * automatically becomes an `inset` well (tinted, no blur, no shadow), so
 * stacked blur layers — which hurt legibility and iPhone GPU performance —
 * cannot happen by accident.
 */
const GlassDepth = createContext(0);

export interface GlassCardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  module?: ModuleId;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** glass: frosted (default) · tinted: module-colored wash · inset: flat inner well */
  variant?: 'glass' | 'tinted' | 'inset';
  interactive?: boolean;
  /** stagger index for entrance animation */
  index?: number;
  children?: ReactNode;
  [key: string]: unknown;
}

export function GlassCard({
  as: As = 'section', module, padding = 'md', variant = 'glass', interactive, index, className, style, children, ...rest
}: GlassCardProps) {
  const depth = useContext(GlassDepth);
  const resolved = depth > 0 && variant !== 'inset' ? 'inset' : variant;
  return (
    <GlassDepth.Provider value={depth + 1}>
      <As
        data-module={module}
        className={cx('glass-card', `glass-card--${resolved}`, `pad-${padding}`, interactive && 'pressable', index !== undefined && 'enter', className)}
        style={index !== undefined ? ({ ...(style as CSSProperties), '--i': index } as CSSProperties) : style}
        {...rest}
      >
        {children}
      </As>
    </GlassDepth.Provider>
  );
}
