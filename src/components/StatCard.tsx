import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { ModuleId } from '../data/types';
import { GlassCard } from './GlassCard';
import { Sparkline, type Point } from './ActivityChart';

export interface StatCardProps {
  label: string;
  value: ReactNode;
  unit?: string;
  icon?: LucideIcon;
  module?: ModuleId;
  /** usually a <MetricBadge/> */
  badge?: ReactNode;
  caption?: ReactNode;
  trend?: Point[];
  index?: number;
  className?: string;
}

/**
 * Compact statistic: label, prominent tabular number, optional delta badge and sparkline.
 * Nested inside another GlassCard it renders as a flat inset well.
 */
export function StatCard({ label, value, unit, icon: Icon, module, badge, caption, trend, index, className }: StatCardProps) {
  return (
    <GlassCard module={module} padding="sm" index={index} className={className}>
      <div className="stat">
        <span className="stat-label">
          {Icon ? (
            <span className="stat-icon" aria-hidden>
              <Icon size={15} strokeWidth={2.2} />
            </span>
          ) : null}
          {label}
        </span>
        <div className="stat-value-row">
          <span className="stat-value t-metric">
            {value}
            {unit ? <span className="t-unit">{unit}</span> : null}
          </span>
          {badge}
        </div>
        {trend && trend.length > 1 ? <Sparkline data={trend} height={28} /> : null}
        {caption ? <p className="t-caption">{caption}</p> : null}
      </div>
    </GlassCard>
  );
}
