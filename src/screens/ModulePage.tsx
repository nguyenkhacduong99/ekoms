import { Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, CookingPot, Plus, Trash2 } from 'lucide-react';
import { actions, useStore } from '../data/store';
import { MODULES } from '../data/modules';
import type { Db, Entry, ModuleId } from '../data/types';
import { entriesOf, focusSeries, monthMoney, recentEntries, transformation, weekRun, weightSeries, dailySpend, runKmOn } from '../data/selectors';
import { formatShortDate, lastNDays, todayKey, weekOf } from '../lib/date';
import { duration, hours1, num1, pace, vnd, vndCompact } from '../lib/format';
import { GlassCard } from '../components/GlassCard';
import { GradientButton } from '../components/GradientButton';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { BarChart, LineChart } from '../components/ActivityChart';
import { ProgressBar } from '../components/ProgressBar';
import { ProgressRing } from '../components/ProgressRing';
import { EmptyState } from '../components/EmptyState';
import { SkeletonCard } from '../components/Skeleton';
import { TaskRow } from '../components/TaskRow';
import { MetricBadge } from '../components/MetricBadge';
import { useQuickCapture, type CaptureKind } from '../components/QuickCaptureSheet';
import { useToast } from '../components/Toast';

const CAPTURE_FOR: Partial<Record<ModuleId, CaptureKind>> = {
  transformation: 'weight', running: 'run', cooking: 'meal', finance: 'money', learning: 'focus', work: 'focus', studio: 'focus', faith: 'focus', journal: 'journal',
};
const SLOT = { breakfast: 'Sáng', lunch: 'Trưa', snack: 'Phụ', dinner: 'Tối' } as const;
const MOOD = ['', '😞', '😕', '😐', '🙂', '😄'];

/**
 * One page template for every life area. Identity comes from [data-module]
 * tokens; layout, components and type scale are shared.
 */
export default function ModulePage() {
  const { id } = useParams();
  const { status, db } = useStore((s) => s);
  const qc = useQuickCapture();
  if (!id || !(id in MODULES) || id === 'today') return <Navigate to="/more" replace />;
  const mod = MODULES[id as ModuleId];
  const capture = CAPTURE_FOR[mod.id];

  return (
    <div className="page" data-module={mod.id}>
      <GlassCard variant="tinted" module={mod.id} className="module-hero" index={0}>
        <GradientButton to="/more" variant="ghost" size="sm" icon={<ArrowLeft size={16} />} className="module-back">Lĩnh vực</GradientButton>
        <div className="row-between" style={{ alignItems: 'flex-end' }}>
          <div className="row">
            <span className="module-hero-icon" aria-hidden><mod.icon size={26} /></span>
            <div>
              <h1 className="t-title">{mod.label}</h1>
              <p className="t-caption">{mod.blurb}</p>
            </div>
          </div>
          {capture ? (
            <GradientButton variant="module" size="sm" icon={<Plus size={16} />} onClick={() => qc.open(capture)}>Ghi</GradientButton>
          ) : null}
        </div>
      </GlassCard>

      {status === 'loading' ? (
        <div className="dash"><SkeletonCard lines={4} /><SkeletonCard lines={4} /></div>
      ) : (
        <ModuleBody id={mod.id} db={db} />
      )}
    </div>
  );
}

function ModuleBody({ id, db }: { id: ModuleId; db: Db }) {
  const qc = useQuickCapture();
  const today = todayKey();
  const tasks = db.tasks.filter((t) => t.module === id && !t.done).slice(0, 6);
  const taskCard = (
    <GlassCard index={9} aria-labelledby="m-tasks">
      <div className="stack">
        <SectionHeader id="m-tasks" title="Việc liên quan" />
        {tasks.length ? <ul className="task-list">{tasks.map((t) => <TaskRow key={t.id} task={t} showModule={false} allowDelete />)}</ul> : <p className="t-caption">Không có việc đang mở.</p>}
        <button className="add-line pressable" onClick={() => qc.open('task', { module: id })}>+ Thêm việc cho {MODULES[id].label.toLowerCase()}</button>
      </div>
    </GlassCard>
  );

  switch (id) {
    case 'transformation': {
      const tf = transformation(db);
      const series = weightSeries(db, 90);
      const workouts = entriesOf(db, 'workout').filter((w) => weekOf(today).includes(w.date));
      return (
        <div className="dash">
          <div className="span-full stat-grid">
            <StatCard index={1} label="Hiện tại" value={tf.current !== undefined ? num1(tf.current) : '—'} unit="kg"
              badge={tf.deltaWeek !== undefined ? <MetricBadge trend={tf.deltaWeek <= 0 ? 'down' : 'up'} tone={tf.deltaWeek <= 0 ? 'positive' : 'negative'}>{num1(tf.deltaWeek)} kg</MetricBadge> : undefined} />
            <StatCard index={2} label="Mục tiêu" value={tf.target !== undefined ? num1(tf.target) : '—'} unit="kg" caption={tf.target === undefined ? 'Đặt trong mục Khác' : undefined} />
            <StatCard index={3} label="Đã giảm" value={tf.current !== undefined && tf.start !== undefined ? num1(tf.start - tf.current) : '—'} unit="kg" />
            <StatCard index={4} label="Buổi tập tuần" value={workouts.length} caption={duration(workouts.reduce((s, w) => s + w.minutes, 0))} />
          </div>
          <GlassCard className="span-8" index={5} aria-labelledby="m-w">
            <div className="stack">
              <SectionHeader id="m-w" title="Cân nặng 90 ngày" />
              {series.length > 1 ? <LineChart data={series} height={200} format={(v) => num1(v)} target={tf.target} label="Biểu đồ cân nặng 90 ngày" /> : <EmptyState compact icon={MODULES.transformation.icon} title="Ghi thêm cân nặng để thấy xu hướng" action={{ label: 'Ghi cân nặng', onClick: () => qc.open('weight') }} />}
              {tf.progress !== undefined ? <ProgressBar value={tf.progress} label="Tiến độ mục tiêu" /> : null}
            </div>
          </GlassCard>
          <EntryList className="span-4" title="Nhật ký cân & tập" db={db} filter={(e) => e.kind === 'weight' || e.kind === 'workout'} />
          {taskCard}
        </div>
      );
    }
    case 'running': {
      const wk = weekRun(db, today);
      const runs = entriesOf(db, 'run');
      const month = runs.filter((r) => r.date.startsWith(today.slice(0, 7)));
      const longest = runs.reduce((m, r) => Math.max(m, r.km), 0);
      const days = lastNDays(30).map((d) => ({ date: d, value: runKmOn(db, d) }));
      return (
        <div className="dash">
          <GlassCard className="span-5" index={1} aria-labelledby="m-goal">
            <div className="row" style={{ gap: 20 }}>
              <ProgressRing value={wk.km / db.settings.weeklyRunKm} size={120} stroke={12} label={`${num1(wk.km)} trên ${db.settings.weeklyRunKm} km tuần này`}>
                <span className="t-metric tabular">{num1(wk.km)}</span>
                <span className="t-micro">/ {db.settings.weeklyRunKm} km</span>
              </ProgressRing>
              <div className="stack-sm">
                <h2 id="m-goal" className="t-section">Mục tiêu tuần</h2>
                <p className="t-caption">{wk.count} buổi · {duration(wk.minutes)}</p>
                <p className="t-caption">Pace TB <strong className="tabular">{pace(wk.minutes, wk.km)}</strong>/km</p>
              </div>
            </div>
          </GlassCard>
          <div className="span-7 stat-grid stat-grid--3">
            <StatCard index={2} label="Tháng này" value={num1(month.reduce((s, r) => s + r.km, 0))} unit="km" />
            <StatCard index={3} label="Dài nhất" value={num1(longest)} unit="km" />
            <StatCard index={4} label="Tổng buổi" value={runs.length} />
          </div>
          <GlassCard className="span-8" index={5} aria-labelledby="m-r30">
            <div className="stack">
              <SectionHeader id="m-r30" title="30 ngày" subtitle="km mỗi ngày" />
              {runs.length ? <BarChart data={days} format={(v) => num1(v)} xLabel="date" highlight={today} label="Số km chạy 30 ngày" /> : <EmptyState compact icon={MODULES.running.icon} title="Chưa có buổi chạy" action={{ label: 'Ghi buổi chạy', onClick: () => qc.open('run') }} />}
            </div>
          </GlassCard>
          <EntryList className="span-4" title="Các buổi chạy" db={db} filter={(e) => e.kind === 'run'} />
        </div>
      );
    }
    case 'cooking': {
      const todayMeals = entriesOf(db, 'meal').filter((m) => m.date === today).sort((a, b) => Object.keys(SLOT).indexOf(a.slot) - Object.keys(SLOT).indexOf(b.slot));
      return (
        <div className="dash">
          <GlassCard className="span-full" index={1} aria-labelledby="m-menu">
            <div className="stack">
              <SectionHeader id="m-menu" title="Thực đơn hôm nay" subtitle={todayMeals.some((m) => m.kcal) ? `${todayMeals.reduce((s, m) => s + (m.kcal ?? 0), 0)} kcal` : undefined} />
              {todayMeals.length ? (
                <div className="meal-grid">
                  {todayMeals.map((m) => (
                    <article key={m.id} className="meal-tile">
                      <div className="meal-media meal-media--sm">
                        {m.photo ? <img src={m.photo} alt={m.title} loading="lazy" decoding="async" /> : <div className="meal-art" aria-hidden><CookingPot size={28} strokeWidth={1.4} /></div>}
                        <span className="meal-slot">{SLOT[m.slot]}</span>
                      </div>
                      <div className="meal-body">
                        <p className="t-body-sm" style={{ fontWeight: 600 }}>{m.title}</p>
                        <p className="t-micro">{m.planned ? 'Kế hoạch' : 'Đã ăn'}{m.kcal ? ` · ${m.kcal} kcal` : ''}</p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState compact icon={CookingPot} title="Chưa có bữa nào hôm nay" action={{ label: 'Thêm bữa ăn', onClick: () => qc.open('meal') }} />
              )}
            </div>
          </GlassCard>
          <EntryList title="Bữa ăn gần đây" db={db} filter={(e) => e.kind === 'meal'} />
          {taskCard}
        </div>
      );
    }
    case 'finance': {
      const m = monthMoney(db, today);
      const spend = dailySpend(db, lastNDays(30));
      const top = m.byCategory.slice(0, 5);
      return (
        <div className="dash">
          <GlassCard className="span-5" index={1} aria-labelledby="m-bal">
            <div className="stack">
              <h2 id="m-bal" className="t-micro">Số dư tháng này</h2>
              <p className="t-metric-xl" style={{ color: m.balance < 0 ? 'var(--danger-ink)' : undefined }}>{vndCompact(m.balance)}</p>
              <p className="t-caption tabular">Thu {vnd(m.income)} · Chi {vnd(m.spent)}</p>
              <ProgressBar value={m.spent / m.budget} label="Đã dùng ngân sách" />
              <p className="t-micro">Đã dùng {Math.round((m.spent / m.budget) * 100)}% ngân sách {vndCompact(m.budget)}</p>
            </div>
          </GlassCard>
          <GlassCard className="span-7" index={2} aria-labelledby="m-cat">
            <div className="stack">
              <SectionHeader id="m-cat" title="Theo danh mục" />
              {top.length ? (
                <ul className="hbars">
                  {top.map(([cat, v]) => (
                    <li key={cat}>
                      <div className="row-between t-body-sm"><span>{cat}</span><span className="tabular">{vndCompact(v)}</span></div>
                      <ProgressBar value={v / top[0][1]} height={8} label={`${cat}: ${vnd(v)}`} />
                    </li>
                  ))}
                </ul>
              ) : <EmptyState compact icon={MODULES.finance.icon} title="Chưa có khoản chi tháng này" action={{ label: 'Ghi thu chi', onClick: () => qc.open('money') }} />}
            </div>
          </GlassCard>
          <GlassCard className="span-8" index={3} aria-labelledby="m-s30">
            <div className="stack">
              <SectionHeader id="m-s30" title="Chi tiêu 30 ngày" />
              <BarChart data={spend} format={vndCompact} xLabel="date" highlight={today} label="Chi tiêu mỗi ngày trong 30 ngày" />
            </div>
          </GlassCard>
          <EntryList className="span-4" title="Giao dịch" db={db} filter={(e) => e.kind === 'money'} />
        </div>
      );
    }
    case 'journal':
      return (
        <div className="dash">
          <EntryList className="span-full" title="Các trang nhật ký" db={db} filter={(e) => e.kind === 'journal'} limit={50} />
        </div>
      );
    default: {
      // work · learning · studio · faith — focus-time modules
      const focusId = id as 'work' | 'learning' | 'studio' | 'faith';
      const series = focusSeries(db, focusId, lastNDays(14));
      const week = focusSeries(db, focusId, weekOf(today)).reduce((s, d) => s + d.value, 0);
      const goal = focusId === 'learning' ? db.settings.weeklyStudyHours * 60 : undefined;
      return (
        <div className="dash">
          <GlassCard className="span-5" index={1} aria-labelledby="m-fw">
            <div className="row" style={{ gap: 20 }}>
              {goal ? (
                <ProgressRing value={week / goal} size={112} stroke={11} label={`${hours1(week)} trên ${hours1(goal)} giờ`}>
                  <span className="t-metric tabular">{hours1(week)}</span>
                  <span className="t-micro">/ {hours1(goal)} giờ</span>
                </ProgressRing>
              ) : (
                <p className="t-metric-xl">{hours1(week)}<span className="t-unit">giờ</span></p>
              )}
              <div className="stack-sm">
                <h2 id="m-fw" className="t-section">Tuần này</h2>
                <p className="t-caption">Hôm nay {duration(series.at(-1)?.value ?? 0)}</p>
              </div>
            </div>
          </GlassCard>
          <GlassCard className="span-7" index={2} aria-labelledby="m-f14">
            <div className="stack">
              <SectionHeader id="m-f14" title="14 ngày" subtitle="giờ mỗi ngày" />
              {series.some((d) => d.value) ? <BarChart data={series} format={(v) => hours1(v)} xLabel="date" highlight={today} label="Giờ tập trung 14 ngày" /> : <EmptyState compact icon={MODULES[id].icon} title="Chưa ghi thời gian" action={{ label: 'Ghi thời gian', onClick: () => qc.open('focus') }} />}
            </div>
          </GlassCard>
          <EntryList title="Phiên gần đây" db={db} filter={(e) => e.kind === 'focus' && e.module === focusId} />
          {taskCard}
        </div>
      );
    }
  }
}

function describe(e: Entry): { title: string; value: string } {
  switch (e.kind) {
    case 'weight': return { title: 'Cân nặng', value: `${num1(e.kg)} kg` };
    case 'run': return { title: `Chạy ${num1(e.km)} km`, value: `${duration(e.minutes)} · ${pace(e.minutes, e.km)}/km` };
    case 'workout': return { title: e.title, value: duration(e.minutes) };
    case 'focus': return { title: e.title ?? MODULES[e.module].label, value: duration(e.minutes) };
    case 'money': return { title: e.category, value: `${e.direction === 'out' ? '−' : '+'}${vnd(e.amount)}` };
    case 'meal': return { title: e.title, value: `${SLOT[e.slot]}${e.kcal ? ` · ${e.kcal} kcal` : ''}` };
    case 'journal': return { title: `${e.mood ? MOOD[e.mood] + ' ' : ''}${e.text}`, value: '' };
  }
}

function EntryList({ title, db, filter, className, limit = 12 }: { title: string; db: Db; filter: (e: Entry) => boolean; className?: string; limit?: number }) {
  const toast = useToast();
  const items = recentEntries(db, filter, limit);
  return (
    <GlassCard className={className} index={6} aria-label={title}>
      <div className="stack">
        <SectionHeader title={title} />
        {items.length ? (
          <ul className="entry-list">
            {items.map((e) => {
              const d = describe(e);
              return (
                <li key={e.id} className={e.kind === 'journal' ? 'entry entry--journal' : 'entry'}>
                  <div className="grow">
                    <p className="entry-title">{d.title}</p>
                    <p className="t-micro tabular">{formatShortDate(e.date)}{d.value ? ` · ${d.value}` : ''}</p>
                  </div>
                  <button className="icon-btn icon-btn--sm pressable" aria-label={`Xóa ${d.title}`} onClick={() => { actions.deleteEntry(e.id); toast('Đã xóa', () => actions.restoreEntry(e)); }}>
                    <Trash2 size={15} />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="t-caption">Chưa có mục nào.</p>
        )}
      </div>
    </GlassCard>
  );
}
