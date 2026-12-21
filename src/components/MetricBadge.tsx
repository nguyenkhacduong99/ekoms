import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { cx } from '../lib/cx';

export interface MetricBadgeProps {
  /** Pre-formatted text, e.g. "−0,6 kg" */
  children: React.ReactNode;
  trend?: 'up' | 'down' | 'flat';
  /** Whether the change is good for the user — color follows meaning, not direction. */
  tone?: 'positive' | 'negative' | 'neutral';
  className?: string;
}

export function MetricBadge({ children, trend, tone = 'neutral', className }: MetricBadgeProps) {
  const Icon = trend === 'up' ? ArrowUpRight : trend === 'down' ? ArrowDownRight : trend === 'flat' ? Minus : null;
  return (
    <span className={cx('badge', `badge--${tone}`, className)}>
      {Icon ? <Icon size={14} strokeWidth={2.4} aria-hidden /> : null}
      <span>{children}</span>
    </span>
  );
}
