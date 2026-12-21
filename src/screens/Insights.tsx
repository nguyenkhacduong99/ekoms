import { useState } from 'react';
import { BookOpen, Dumbbell, Footprints, Scale, Wallet } from 'lucide-react';
import { useStore } from '../data/store';
import { dailySpend, focusSeries, moveSeries, runKmOn, tasksOn, weightSeries } from '../data/selectors';
import { addDays, lastNDays, todayKey } from '../lib/date';
import { hours1, num0, num1, vndCompact } from '../lib/format';
import { GlassCard } from '../components/GlassCard';
import { SectionHeader } from '../components/SectionHeader';
import { BarChart, LineChart } from '../components/ActivityChart';
import { StatCard } from '../components/StatCard';
import { EmptyState } from '../components/EmptyState';
import { SkeletonCard } from '../components/Skeleton';
import { Segmented, useQuickCapture } from '../components/QuickCaptureSheet';
import { MetricBadge } from '../components/MetricBadge';

const sum = (xs: { value: number }[]) => xs.reduce((s, x) => s + x.value, 0);

export default function Insights() {
  const [range, setRange] = useState<'7' | '30'>('7');
  const { status, db } = useStore((s) => s);
  const qc = useQuickCapture();
  const n = Number(range);
  const days = lastNDays(n);
  const prevDays = lastNDays(n, addDays(days[0], -1)); // previous window of equal length
  const today = todayKey();

  const weight = weightSeries(db, n === 7 ? 30 : 90);
  const move = moveSeries(db, days);
  const runs = days.map((d) => ({ date: d, value: runKmOn(db, d) }));
  const study = focusSeries(db, 'learning', days);
  const spend = dailySpend(db, days);
  const tasks = days.map((d) => tasksOn(db, d));
  const taskTotal = tasks.reduce((s, t) => s + t.length, 0);
  const taskDone = tasks.reduce((s, t) => s + t.filter((x) => x.done).length, 0);

  const prevMove = sum(moveSeries(db, prevDays));
  const curMove = sum(move);
  const moveDelta = prevMove ? (curMove - prevMove) / prevMove : undefined;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">{n} ngày gần nhất</p>
          <h1 className="t-title">Thống kê</h1>
        </div>
        <Segmented value={range} onChange={(v) => setRange(v as '7' | '30')} options={[['7', '7 ngày'], ['30', '30 ngày']]} label="Khoảng thời gian" />
      </header>

      {status === 'loading' ? (
        <div className="dash"><SkeletonCard lines={4} /><SkeletonCard lines={4} /><SkeletonCard lines={4} /></div>
      ) : (
        <div className="dash">
          <div className="span-full stat-grid">
            <StatCard index={0} module="today" label="Hoàn thành" value={taskTotal ? Math.round((taskDone / taskTotal) * 100) : '—'} unit={taskTotal ? '%' : undefined} caption={`${taskDone}/${taskTotal} việc`} />
            <StatCard index={1} module="running" icon={Footprints} label="Chạy bộ" value={num1(sum(runs))} unit="km" />
            <StatCard index={2} module="transformation" icon={Dumbbell} label="Vận động" value={num0(curMove)} unit="phút"
              badge={moveDelta !== undefined ? <MetricBadge trend={moveDelta >= 0 ? 'up' : 'down'} tone={moveDelta >= 0 ? 'positive' : 'negative'}>{moveDelta >= 0 ? '+' : '−'}{Math.abs(Math.round(moveDelta * 100))}%</MetricBadge> : undefined} />
            <StatCard index={3} module="learning" icon={BookOpen} label="Học tập" value={hours1(sum(study))} unit="giờ" />
          </div>

          <GlassCard module="transformation" index={4} aria-labelledby="i-w">
            <div className="stack">
              <SectionHeader id="i-w" title="Cân nặng" subtitle={n === 7 ? '30 ngày' : '90 ngày'} />
              {weight.length > 1 ? (
                <LineChart data={weight} format={(v) => num1(v)} target={db.settings.targetWeightKg} label={`Cân nặng từ ${num1(weight[0].value)} đến ${num1(weight.at(-1)!.value)} kg`} />
              ) : (
                <EmptyState compact icon={Scale} title="Cần ít nhất hai lần cân" action={{ label: 'Ghi cân nặng', onClick: () => qc.open('weight') }} />
              )}
            </div>
          </GlassCard>

          <GlassCard module="transformation" index={5} aria-labelledby="i-m">
            <div className="stack">
              <SectionHeader id="i-m" title="Phút vận động" subtitle={`Mục tiêu ${db.settings.dailyMoveMin} phút/ngày`} />
              {curMove ? (
                <BarChart data={move} format={num0} goal={db.settings.dailyMoveMin} highlight={today} xLabel={n === 7 ? 'weekday' : 'date'} label={`Tổng ${curMove} phút vận động`} />
              ) : (
                <EmptyState compact icon={Dumbbell} title="Chưa có dữ liệu vận động" action={{ label: 'Ghi buổi tập', onClick: () => qc.open('workout') }} />
              )}
            </div>
          </GlassCard>

          <GlassCard module="running" index={6} aria-labelledby="i-r">
            <div className="stack">
              <SectionHeader id="i-r" title="Quãng đường chạy" subtitle="km mỗi ngày" />
              {sum(runs) ? (
                <BarChart data={runs} format={(v) => num1(v)} highlight={today} xLabel={n === 7 ? 'weekday' : 'date'} label={`Tổng ${num1(sum(runs))} km`} />
              ) : (
                <EmptyState compact icon={Footprints} title="Chưa có buổi chạy" action={{ label: 'Ghi buổi chạy', onClick: () => qc.open('run') }} />
              )}
            </div>
          </GlassCard>

          <GlassCard module="learning" index={7} aria-labelledby="i-s">
            <div className="stack">
              <SectionHeader id="i-s" title="Giờ học" subtitle={`Mục tiêu ${db.settings.weeklyStudyHours} giờ/tuần`} />
              {sum(study) ? (
                <BarChart data={study} format={(v) => hours1(v)} highlight={today} xLabel={n === 7 ? 'weekday' : 'date'} label={`Tổng ${hours1(sum(study))} giờ học`} />
              ) : (
                <EmptyState compact icon={BookOpen} title="Chưa ghi giờ học" action={{ label: 'Ghi giờ học', onClick: () => qc.open('focus') }} />
              )}
            </div>
          </GlassCard>

          <GlassCard module="finance" className="span-full" index={8} aria-labelledby="i-f">
            <div className="stack">
              <SectionHeader id="i-f" title="Chi tiêu" subtitle={`Tổng ${vndCompact(sum(spend))}`} />
              {sum(spend) ? (
                <BarChart data={spend} format={vndCompact} highlight={today} xLabel={n === 7 ? 'weekday' : 'date'} height={150} label={`Tổng chi ${vndCompact(sum(spend))}`} />
              ) : (
                <EmptyState compact icon={Wallet} title="Chưa ghi khoản chi nào" action={{ label: 'Ghi thu chi', onClick: () => qc.open('money') }} />
              )}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
