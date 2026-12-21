import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, fromKey, todayKey, weekOf, weekdayShort } from '../lib/date';
import type { DateKey } from '../data/types';
import { cx } from '../lib/cx';

export interface CalendarStripProps {
  selected: DateKey;
  onSelect: (d: DateKey) => void;
  /** returns 0–1 completion for a day, or undefined when the day has nothing planned */
  dayProgress?: (d: DateKey) => number | undefined;
}

/** Week strip (Mon–Sun) with prev/next week, today marker and per-day progress dots. */
export function CalendarStrip({ selected, onSelect, dayProgress }: CalendarStripProps) {
  const days = weekOf(selected);
  const today = todayKey();
  const month = new Intl.DateTimeFormat('vi-VN', { month: 'long', year: 'numeric' }).format(fromKey(selected));
  return (
    <div className="calstrip">
      <div className="row-between">
        <p className="t-body-sm calstrip-month">{month}</p>
        <div className="row" style={{ gap: 4 }}>
          {selected !== today ? (
            <button className="chip pressable" onClick={() => onSelect(today)}>Hôm nay</button>
          ) : null}
          <button className="icon-btn pressable" onClick={() => onSelect(addDays(selected, -7))} aria-label="Tuần trước"><ChevronLeft size={18} /></button>
          <button className="icon-btn pressable" onClick={() => onSelect(addDays(selected, 7))} aria-label="Tuần sau"><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="calstrip-days" role="group" aria-label="Chọn ngày">
        {days.map((d) => {
          const p = dayProgress?.(d);
          return (
            <button
              key={d}
              className={cx('calday pressable', d === selected && 'is-selected', d === today && 'is-today')}
              onClick={() => onSelect(d)}
              aria-pressed={d === selected}
              aria-label={new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }).format(fromKey(d))}
            >
              <span className="calday-wd">{weekdayShort(d)}</span>
              <span className="calday-num tabular">{fromKey(d).getDate()}</span>
              <span className={cx('calday-dot', p === undefined && 'is-none', p === 1 && 'is-full')} aria-hidden />
            </button>
          );
        })}
      </div>
    </div>
  );
}
