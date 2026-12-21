import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface SectionHeaderProps {
  title: string;
  subtitle?: ReactNode;
  /** Link shortcut: renders "label ›" */
  action?: { label: string; to?: string; onClick?: () => void };
  /** Arbitrary trailing element (overrides action) */
  trailing?: ReactNode;
  as?: 'h2' | 'h3';
  id?: string;
}

export function SectionHeader({ title, subtitle, action, trailing, as: H = 'h2', id }: SectionHeaderProps) {
  return (
    <div className="section-header">
      <div className="grow">
        <H className="t-section" id={id}>{title}</H>
        {subtitle ? <p className="t-caption">{subtitle}</p> : null}
      </div>
      {trailing ??
        (action ? (
          action.to ? (
            <Link className="section-action pressable" to={action.to}>
              {action.label}
              <ChevronRight size={16} aria-hidden />
            </Link>
          ) : (
            <button className="section-action pressable" onClick={action.onClick}>
              {action.label}
              <ChevronRight size={16} aria-hidden />
            </button>
          )
        ) : null)}
    </div>
  );
}
