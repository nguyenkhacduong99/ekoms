import { useId, useMemo } from 'react';
import { weekdayShort, formatShortDate } from '../lib/date';
import { cx } from '../lib/cx';

export interface Point { date: string; value: number }

/* ------------------------------------------------------------------------
   Smooth path (monotone-ish Catmull–Rom → cubic Bézier, tension 0.5).
   Coordinates are in a 0–100 × 0–100 viewBox; strokes use
   vector-effect: non-scaling-stroke so the chart stays crisp at any width.
   ------------------------------------------------------------------------ */
function smoothPath(pts: Array<[number, number]>) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const t = 0.18;
    const c1y = Math.min(100, Math.max(0, p1[1] + (p2[1] - p0[1]) * t));
    const c2y = Math.min(100, Math.max(0, p2[1] - (p3[1] - p1[1]) * t));
    d += ` C${p1[0] + (p2[0] - p0[0]) * t},${c1y} ${p2[0] - (p3[0] - p1[0]) * t},${c2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}

function useScale(data: Point[], zeroBased: boolean) {
  return useMemo(() => {
    const vals = data.map((d) => d.value);
    const max = Math.max(...vals, 0);
    const min = zeroBased ? 0 : Math.min(...vals);
    // Line charts (e.g. weight) use a padded domain — values are labeled directly
    // so the non-zero baseline cannot mislead.
    const pad = zeroBased ? 0 : Math.max((max - min) * 0.2, 0.5);
    return { lo: min - pad, hi: max + pad || 1, min, max };
  }, [data, zeroBased]);
}

/* --------------------------------- Sparkline --------------------------------- */
export function Sparkline({ data, height = 32, className }: { data: Point[]; height?: number; className?: string }) {
  const gid = useId().replace(/:/g, '');
  const { lo, hi } = useScale(data, false);
  const pts = data.map((d, i): [number, number] => [(i / Math.max(1, data.length - 1)) * 100, 100 - ((d.value - lo) / (hi - lo)) * 100]);
  const line = smoothPath(pts);
  return (
    <svg className={cx('spark', className)} viewBox="0 0 100 100" preserveAspectRatio="none" style={{ height }} aria-hidden>
      <defs>
        <linearGradient id={`sf-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--mod-solid, var(--accent))" stopOpacity="0.28" />
          <stop offset="1" stopColor="var(--mod-solid, var(--accent))" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L100,100 L0,100 Z`} fill={`url(#sf-${gid})`} />
      <path d={line} fill="none" stroke="var(--mod-solid, var(--accent))" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  );
}

/* --------------------------------- Bar chart --------------------------------- */
export interface BarChartProps {
  data: Point[];
  height?: number;
  format?: (v: number) => string;
  /** optional dashed goal line, same unit as values */
  goal?: number;
  /** x labels: weekday (T2…CN) or short date */
  xLabel?: 'weekday' | 'date' | 'none';
  highlight?: string;
  label: string;
}

export function BarChart({ data, height = 140, format = String, goal, xLabel = 'weekday', highlight, label }: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), goal ?? 0) || 1;
  const dense = data.length > 14;
  return (
    <figure className="chart" aria-label={label} role="img">
      <div className={cx('bars', goal && 'has-goal')} style={{ height }}>
        {goal ? <div className="chart-goal" style={{ bottom: `${(goal / max) * 100}%` }}><span>{format(goal)}</span></div> : null}
        {data.map((d) => {
          const h = (d.value / max) * 100;
          const isHi = highlight ? d.date === highlight : false;
          return (
            <div key={d.date} className={cx('bar-col', isHi && 'is-hi')} title={`${formatShortDate(d.date)}: ${format(d.value)}`}>
              {!dense && d.value > 0 ? <span className="bar-val tabular">{format(d.value)}</span> : null}
              <div className={cx('bar', d.value === 0 && 'bar--zero')} style={{ height: d.value > 0 ? `max(${h}%, 6px)` : undefined }} />
            </div>
          );
        })}
      </div>
      {xLabel !== 'none' ? (
        <div className={cx('bars-x', goal && 'has-goal')} aria-hidden>
          {data.map((d, i) => (
            <span key={d.date} className={cx(highlight === d.date && 'is-hi')}>
              {dense ? ((data.length - 1 - i) % 7 === 0 ? formatShortDate(d.date) : '') : xLabel === 'weekday' ? weekdayShort(d.date) : formatShortDate(d.date)}
            </span>
          ))}
        </div>
      ) : null}
    </figure>
  );
}

/* --------------------------------- Line chart -------------------------------- */
export interface LineChartProps {
  data: Point[];
  height?: number;
  format?: (v: number) => string;
  /** optional target line (e.g. target weight), drawn only when inside the domain */
  target?: number;
  label: string;
}

export function LineChart({ data, height = 160, format = String, target, label }: LineChartProps) {
  const gid = useId().replace(/:/g, '');
  const { lo, hi, min, max } = useScale(data, false);
  const y = (v: number) => 100 - ((v - lo) / (hi - lo)) * 100;
  const pts = data.map((d, i): [number, number] => [(i / Math.max(1, data.length - 1)) * 100, y(d.value)]);
  const line = smoothPath(pts);
  const last = data.at(-1);
  const minIdx = data.findIndex((d) => d.value === min);
  const maxIdx = data.findIndex((d) => d.value === max);
  const showTarget = target !== undefined && target >= lo && target <= hi;

  if (data.length < 2) return null;
  return (
    <figure className="chart" aria-label={label} role="img">
      <div className="line-wrap" style={{ height }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="line-svg" aria-hidden>
          <defs>
            <linearGradient id={`lf-${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--mod-solid, var(--accent))" stopOpacity="0.22" />
              <stop offset="1" stopColor="var(--mod-solid, var(--accent))" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[25, 50, 75].map((g) => <line key={g} x1="0" x2="100" y1={g} y2={g} stroke="var(--chart-grid)" vectorEffect="non-scaling-stroke" />)}
          {showTarget ? <line x1="0" x2="100" y1={y(target!)} y2={y(target!)} stroke="var(--fg-subtle)" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" /> : null}
          <path d={`${line} L100,100 L0,100 Z`} fill={`url(#lf-${gid})`} />
          <path d={line} fill="none" stroke="var(--mod-solid, var(--accent))" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {/* Direct labels as HTML so text is never distorted by the stretched viewBox */}
        {showTarget ? <span className="line-tag line-tag--target" style={{ top: `${y(target!)}%` }}>Mục tiêu {format(target!)}</span> : null}
        {[maxIdx, minIdx].filter((i, k, a) => i >= 0 && i !== data.length - 1 && a.indexOf(i) === k).map((i) => (
          <span key={i} className="line-dot line-dot--minor" style={{ left: `${pts[i][0]}%`, top: `${pts[i][1]}%` }}>
            <span className="line-dot-label tabular">{format(data[i].value)}</span>
          </span>
        ))}
        {last ? (
          <span className="line-dot" style={{ left: '100%', top: `${pts.at(-1)![1]}%` }}>
            <span className="line-dot-label line-dot-label--strong tabular">{format(last.value)}</span>
          </span>
        ) : null}
      </div>
      <div className="line-x t-micro" aria-hidden>
        <span>{formatShortDate(data[0].date)}</span>
        <span>{formatShortDate(data.at(-1)!.date)}</span>
      </div>
    </figure>
  );
}

/* ------------------------------- ActivityChart ------------------------------- */
export type ActivityChartProps =
  | ({ type: 'bar' } & BarChartProps)
  | ({ type: 'line' } & LineChartProps)
  | { type: 'sparkline'; data: Point[]; height?: number };

/** Single entry point for all charts so screens share one visualization language. */
export function ActivityChart(props: ActivityChartProps) {
  if (props.type === 'bar') return <BarChart {...props} />;
  if (props.type === 'line') return <LineChart {...props} />;
  return <Sparkline data={props.data} height={props.height} />;
}
