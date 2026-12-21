import { Fragment } from 'react';
import { Check } from 'lucide-react';
import type { Task } from '../data/types';
import { MODULES } from '../data/modules';
import { minutesOf, nowMinutes } from '../lib/date';
import { duration } from '../lib/format';
import { cx } from '../lib/cx';

export interface TimelineProps {
  items: Array<Task & { time: string }>;
  onToggle: (id: string) => void;
  /** show the "now" marker (only meaningful for today) */
  showNow?: boolean;
  compact?: boolean;
}

/** Vertical day schedule with module-colored rail, completion toggles and a live "now" marker. */
export function Timeline({ items, onToggle, showNow, compact }: TimelineProps) {
  const now = nowMinutes();
  const nowIndex = showNow ? items.findIndex((t) => minutesOf(t.time) > now) : -1;
  return (
    <ol className={cx('timeline', compact && 'timeline--compact')}>
      {items.map((t, i) => {
        const end = minutesOf(t.time) + (t.durationMin ?? 0);
        const current = showNow && minutesOf(t.time) <= now && now < end;
        const M = MODULES[t.module];
        return (
          <Fragment key={t.id}>
            {i === nowIndex ? <NowMarker /> : null}
            <li className={cx('tl-item', t.done && 'is-done', current && 'is-current')} data-module={t.module}>
              <span className="tl-time tabular">{t.time}</span>
              <span className="tl-rail" aria-hidden><span className="tl-node" /></span>
              <div className="tl-body">
                <div className="grow">
                  <p className="tl-title">{t.title}</p>
                  <p className="t-micro tl-meta">
                    <span className="nowrap"><M.icon size={12} aria-hidden /> {M.label}</span>
                    {t.durationMin ? <span className="nowrap">· {duration(t.durationMin)}</span> : null}
                    {current ? <span className="tl-live"> · Đang diễn ra</span> : null}
                  </p>
                </div>
                <button className={cx('check pressable', t.done && 'is-checked')} onClick={() => onToggle(t.id)} role="checkbox" aria-checked={t.done} aria-label={`Hoàn thành: ${t.title}`}>
                  <Check size={14} strokeWidth={3} aria-hidden />
                </button>
              </div>
            </li>
          </Fragment>
        );
      })}
      {showNow && nowIndex === -1 && items.length ? <NowMarker /> : null}
    </ol>
  );
}

const NowMarker = () => {
  const d = new Date();
  return (
    <li className="tl-now" aria-label="Bây giờ">
      <span className="tl-time tabular">{`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`}</span>
      <span className="tl-now-line" aria-hidden />
    </li>
  );
};
