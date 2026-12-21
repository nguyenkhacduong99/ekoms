import { CalendarPlus, CookingPot, Footprints, ListChecks, Scale, Search, Star, UtensilsCrossed } from 'lucide-react';
import { useStore, hydrate, continueWithoutSaving, actions } from '../data/store';
import { dailyRings, nextPlannedMeal, prioritiesOn, scheduleOn, transformation, weekRun, weightSeries } from '../data/selectors';
import { formatLongDate, greetingFor, minutesOf, todayKey } from '../lib/date';
import { duration, num1, pace } from '../lib/format';
import { clamp01 } from '../lib/cx';
import { GlassCard } from '../components/GlassCard';
import { ActivityRings } from '../components/ProgressRing';
import { ProgressBar } from '../components/ProgressBar';
import { SectionHeader } from '../components/SectionHeader';
import { Timeline } from '../components/Timeline';
import { TaskRow } from '../components/TaskRow';
import { MetricBadge } from '../components/MetricBadge';
import { BarChart, Sparkline } from '../components/ActivityChart';
import { EmptyState, ErrorState } from '../components/EmptyState';
import { SkeletonCard } from '../components/Skeleton';
import { CAPTURE_TYPES, useQuickCapture } from '../components/QuickCaptureSheet';
import { useCommandPalette } from '../components/AppShell';

const SLOT_LABEL = { breakfast: 'Bữa sáng', lunch: 'Bữa trưa', snack: 'Bữa phụ', dinner: 'Bữa tối' } as const;

export default function Today() {
  const { status, error, db } = useStore((s) => s);
  const qc = useQuickCapture();
  const palette = useCommandPalette();
  const today = todayKey();

  const header = (
    <header className="page-header">
      <div>
        <p className="eyebrow">{formatLongDate(today)}</p>
        <h1 className="t-display">Chào {db.settings.name}</h1>
        <p className="t-caption">{greetingFor()}.</p>
      </div>
      <button className="icon-btn icon-btn--glass pressable hide-desktop" onClick={palette.open} aria-label="Tìm kiếm">
        <Search size={20} />
      </button>
    </header>
  );

  if (status === 'loading') {
    return (
      <div className="page" aria-busy="true">
        {header}
        <div className="today-grid">
          <SkeletonCard ring className="a-hero" />
          <SkeletonCard lines={3} className="a-prio" />
          <SkeletonCard lines={4} className="a-sched" />
          <SkeletonCard lines={2} className="a-trans" />
        </div>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="page">
        {header}
        <GlassCard><ErrorState message={error} onRetry={hydrate} secondary={{ label: 'Dùng tạm, không lưu', onClick: continueWithoutSaving }} /></GlassCard>
      </div>
    );
  }

  const rings = dailyRings(db, today);
  const priorities = prioritiesOn(db, today);
  const schedule = scheduleOn(db, today);
  const tf = transformation(db);
  const wseries = weightSeries(db, 30);
  const run = weekRun(db, today);
  const meal = nextPlannedMeal(db, today);
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const next = schedule.find((t) => !t.done && minutesOf(t.time) + (t.durationMin ?? 0) > nowMin);
  const overall = Math.round(((clamp01(rings.tasks.ratio) + clamp01(rings.move.ratio) + clamp01(rings.focus.ratio)) / 3) * 100);

  return (
    <div className="page">
      {header}

      <div className="today-grid">
        {/* ---- Daily progress ---- */}
        <GlassCard module="today" className="a-hero hero-card" index={0} aria-labelledby="h-progress">
          <h2 id="h-progress" className="sr-only">Tiến độ hôm nay</h2>
          <div className="hero">
            <ActivityRings
              size={148}
              rings={[
                { value: rings.tasks.ratio, from: '#A8E6D5', to: '#35B8A0', label: `Việc: ${rings.tasks.value}/${rings.tasks.goal}` },
                { value: rings.move.ratio, from: '#FFD9C2', to: '#F58E7D', label: `Vận động: ${rings.move.value}/${rings.move.goal} phút` },
                { value: rings.focus.ratio, from: '#E2DAF5', to: '#9C8AD6', label: `Tập trung: ${rings.focus.value}/${rings.focus.goal} phút` },
              ]}
            >
              <span className="t-metric tabular">{overall}<span className="t-unit">%</span></span>
            </ActivityRings>
            <ul className="hero-legend">
              <Legend color="#35B8A0" label="Việc" value={`${rings.tasks.value}/${rings.tasks.goal}`} />
              <Legend color="#F58E7D" label="Vận động" value={`${rings.move.value}/${rings.move.goal}`} unit="phút" />
              <Legend color="#9C8AD6" label="Tập trung" value={`${num1(rings.focus.value / 60)}/${num1(rings.focus.goal / 60)}`} unit="giờ" />
            </ul>
          </div>
          {next ? (
            <p className="hero-next">
              <span className="t-micro">Tiếp theo · {next.time}</span>
              <span className="hero-next-title">{next.title}</span>
            </p>
          ) : rings.tasks.goal && rings.tasks.value === rings.tasks.goal ? (
            <p className="hero-next"><span className="hero-next-title">Bạn đã hoàn thành mọi việc hôm nay.</span></p>
          ) : null}
        </GlassCard>

        {/* ---- Quick capture ---- */}
        <div className="a-capture capture-row enter" style={{ ['--i' as string]: 1 }} role="group" aria-label="Ghi nhanh">
          {CAPTURE_TYPES.slice(0, 6).map((t) => (
            <button key={t.kind} className="capture-chip pressable" data-module={t.module} onClick={() => qc.open(t.kind)}>
              <span className="capture-chip-icon" aria-hidden><t.icon size={16} strokeWidth={2.2} /></span>
              {t.label}
            </button>
          ))}
        </div>

        {/* ---- Three priorities ---- */}
        <GlassCard className="a-prio" index={2} aria-labelledby="h-prio">
          <div className="stack">
            <SectionHeader id="h-prio" title="Ba điều quan trọng" subtitle={priorities.length ? `${priorities.filter((p) => p.done).length}/${priorities.length} đã xong` : undefined} />
            {priorities.length ? (
              <ul className="task-list">
                {priorities.map((t, i) => <TaskRow key={t.id} task={t} index={i} />)}
                {priorities.length < 3 ? (
                  <li><button className="add-line pressable" onClick={() => qc.open('task', {})}>+ Thêm ưu tiên ({3 - priorities.length} còn trống)</button></li>
                ) : null}
              </ul>
            ) : (
              <EmptyState compact icon={Star} title="Chọn ba việc cho hôm nay" description="Tập trung vào điều quan trọng nhất." action={{ label: 'Thêm ưu tiên', onClick: () => qc.open('task') }} />
            )}
          </div>
        </GlassCard>

        {/* ---- Schedule ---- */}
        <GlassCard className="a-sched" index={3} aria-labelledby="h-sched">
          <div className="stack">
            <SectionHeader id="h-sched" title="Lịch hôm nay" action={{ label: 'Kế hoạch', to: '/planner' }} />
            {schedule.length ? (
              <Timeline items={schedule} onToggle={actions.toggleTask} showNow compact />
            ) : (
              <EmptyState compact icon={CalendarPlus} title="Chưa có lịch nào" description="Thêm giờ cho một việc để thấy nó trên dòng thời gian." action={{ label: 'Thêm lịch', onClick: () => qc.open('task') }} />
            )}
          </div>
        </GlassCard>

        {/* ---- Transformation ---- */}
        <GlassCard module="transformation" variant="tinted" className="a-trans" index={4} aria-labelledby="h-trans">
          <div className="stack">
            <SectionHeader id="h-trans" title="Hành trình thay đổi" action={{ label: 'Chi tiết', to: '/m/transformation' }} />
            {tf.current !== undefined ? (
              <>
                <div className="row-between" style={{ alignItems: 'flex-end' }}>
                  <div>
                    <p className="t-micro">Cân nặng hiện tại</p>
                    <p className="t-metric-xl">{num1(tf.current)}<span className="t-unit">kg</span></p>
                  </div>
                  {tf.deltaWeek !== undefined ? (
                    <MetricBadge trend={tf.deltaWeek < 0 ? 'down' : tf.deltaWeek > 0 ? 'up' : 'flat'} tone={tf.deltaWeek < 0 ? 'positive' : tf.deltaWeek > 0 ? 'negative' : 'neutral'}>
                      {tf.deltaWeek > 0 ? '+' : tf.deltaWeek < 0 ? '−' : ''}{num1(Math.abs(tf.deltaWeek))} kg / tuần
                    </MetricBadge>
                  ) : null}
                </div>
                {wseries.length > 1 ? <Sparkline data={wseries} height={44} /> : null}
                {tf.progress !== undefined ? (
                  <div className="stack-sm">
                    <ProgressBar value={tf.progress} label="Tiến độ đến cân nặng mục tiêu" />
                    <div className="row-between t-micro tabular">
                      <span>Bắt đầu {num1(tf.start!)} kg</span>
                      <span className="mod-ink">{Math.round(tf.progress * 100)}%</span>
                      <span>Mục tiêu {num1(tf.target!)} kg</span>
                    </div>
                  </div>
                ) : (
                  <p className="t-caption">Đặt cân nặng mục tiêu trong mục Khác để theo dõi tiến độ.</p>
                )}
              </>
            ) : (
              <EmptyState compact icon={Scale} title="Ghi lần cân đầu tiên" description="Ekoms sẽ vẽ hành trình của bạn từ đây." action={{ label: 'Ghi cân nặng', onClick: () => qc.open('weight') }} />
            )}
          </div>
        </GlassCard>

        {/* ---- Activity summary ---- */}
        <GlassCard module="running" className="a-act" index={5} aria-labelledby="h-act">
          <div className="stack">
            <SectionHeader id="h-act" title="Vận động tuần này" action={{ label: 'Chạy bộ', to: '/m/running' }} />
            {run.count ? (
              <>
                <div className="stat-row">
                  <div><p className="t-micro">Quãng đường</p><p className="t-metric">{num1(run.km)}<span className="t-unit">/ {db.settings.weeklyRunKm} km</span></p></div>
                  <div><p className="t-micro">Số buổi</p><p className="t-metric">{run.count}</p></div>
                  <div><p className="t-micro">Pace TB</p><p className="t-metric">{pace(run.minutes, run.km)}</p></div>
                </div>
                <BarChart data={run.perDay} height={96} format={(v) => num1(v)} highlight={today} label={`Số km chạy mỗi ngày trong tuần, tổng ${num1(run.km)} km`} />
                <p className="t-caption">{duration(run.minutes)} chạy bộ trong tuần.</p>
              </>
            ) : (
              <EmptyState compact icon={Footprints} title="Chưa có buổi chạy tuần này" action={{ label: 'Ghi buổi chạy', onClick: () => qc.open('run') }} />
            )}
          </div>
        </GlassCard>

        {/* ---- Planned meal ---- */}
        <GlassCard module="cooking" padding="none" className="a-meal meal-card" index={6} aria-labelledby="h-meal">
          {meal ? (
            <>
              <div className="meal-media">
                {meal.photo ? (
                  <img src={meal.photo} alt={meal.title} loading="lazy" decoding="async" />
                ) : (
                  <div className="meal-art" aria-hidden><CookingPot size={40} strokeWidth={1.4} /></div>
                )}
                <span className="meal-slot">{SLOT_LABEL[meal.slot]}</span>
              </div>
              <div className="meal-body">
                <p className="t-micro">Bữa ăn đã lên kế hoạch</p>
                <h2 id="h-meal" className="t-section">{meal.title}</h2>
                {meal.kcal ? <p className="t-caption tabular">{meal.kcal} kcal</p> : null}
              </div>
            </>
          ) : (
            <div className="pad-md">
              <h2 id="h-meal" className="sr-only">Bữa ăn</h2>
              <EmptyState compact icon={UtensilsCrossed} title="Chưa lên thực đơn hôm nay" action={{ label: 'Lên kế hoạch bữa ăn', onClick: () => qc.open('meal') }} />
            </div>
          )}
        </GlassCard>

        {!db.tasks.length && !db.entries.length ? (
          <GlassCard className="a-welcome" index={1}>
            <EmptyState icon={ListChecks} title="Chào mừng đến với Ekoms" description="Mọi thứ được lưu riêng trên thiết bị của bạn. Bắt đầu bằng việc thêm điều quan trọng nhất hôm nay." action={{ label: 'Thêm việc đầu tiên', onClick: () => qc.open('task') }} />
          </GlassCard>
        ) : null}
      </div>
    </div>
  );
}

function Legend({ color, label, value, unit }: { color: string; label: string; value: string; unit?: string }) {
  return (
    <li className="legend-item">
      <span className="legend-dot" style={{ background: color }} aria-hidden />
      <span className="legend-text">
        <span className="t-micro">{label}</span>
        <span className="legend-value tabular">{value}{unit ? <span className="t-micro"> {unit}</span> : null}</span>
      </span>
    </li>
  );
}
