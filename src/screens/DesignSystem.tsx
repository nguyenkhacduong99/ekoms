import { useState } from 'react';
import { ArrowLeft, Footprints, Plus, Sparkles } from 'lucide-react';
import { MODULES } from '../data/modules';
import type { ModuleId, Task } from '../data/types';
import { lastNDays, todayKey } from '../lib/date';
import { GlassCard } from '../components/GlassCard';
import { GradientButton } from '../components/GradientButton';
import { ProgressRing, ActivityRings } from '../components/ProgressRing';
import { ProgressBar } from '../components/ProgressBar';
import { StatCard } from '../components/StatCard';
import { BarChart, LineChart, Sparkline } from '../components/ActivityChart';
import { SectionHeader } from '../components/SectionHeader';
import { CalendarStrip } from '../components/CalendarStrip';
import { Timeline } from '../components/Timeline';
import { MetricBadge } from '../components/MetricBadge';
import { EmptyState } from '../components/EmptyState';
import { BottomSheet } from '../components/BottomSheet';
import { Skeleton, SkeletonCard } from '../components/Skeleton';
import { Segmented, Toggle } from '../components/QuickCaptureSheet';

/**
 * Living component gallery. Specimen values below are illustrative props for
 * the components themselves — they never touch the user's data store.
 */
const specimen = lastNDays(14).map((date, i) => ({ date, value: [3, 0, 5.2, 4, 0, 8.4, 6, 0, 5, 7.1, 0, 4.4, 10, 5.5][i] }));
const line = lastNDays(14).map((date, i) => ({ date, value: 74.6 - i * 0.12 + Math.sin(i) * 0.3 }));
const tl: Array<Task & { time: string }> = [
  { id: 'a', title: 'Họp nhóm', time: '09:00', durationMin: 45, module: 'work', done: true, priority: false, date: todayKey(), createdAt: 0 },
  { id: 'b', title: 'Học IELTS', time: '14:00', durationMin: 60, module: 'learning', done: false, priority: false, date: todayKey(), createdAt: 0 },
];
const IDS = Object.keys(MODULES) as ModuleId[];

export default function DesignSystem() {
  const [sheet, setSheet] = useState(false);
  const [seg, setSeg] = useState('a');
  const [tog, setTog] = useState(true);
  const [sel, setSel] = useState(todayKey());
  const [done, setDone] = useState<Record<string, boolean>>({ a: true });

  return (
    <div className="page ds">
      <header className="page-header">
        <div>
          <GradientButton to="/more" variant="ghost" size="sm" icon={<ArrowLeft size={16} />}>Khác</GradientButton>
          <h1 className="t-title">Hệ thống thiết kế</h1>
          <p className="t-caption">Ekoms · Soft Glass. Xem đầy đủ tại docs/design-system.md</p>
        </div>
      </header>

      <Spec title="Typography">
        <GlassCard>
          <div className="stack">
            <p className="t-display">Display 32 — Chào Dương</p>
            <p className="t-title">Page title 26 — Kế hoạch tuần</p>
            <p className="t-section">Section 18 — Ba điều quan trọng</p>
            <p className="t-body">Body 16 — Tiếng Việt cần khoảng cách dòng rộng: ệ ẫ ự ổ ỡ.</p>
            <p className="t-body-sm">Body 15 — Mô tả phụ, nội dung thứ cấp.</p>
            <p className="t-caption">Caption 13 — Nhãn, chú thích.</p>
            <p className="t-micro">Micro 12 — Trục biểu đồ</p>
            <p className="t-metric-xl">72,4<span className="t-unit">kg</span></p>
          </div>
        </GlassCard>
      </Spec>

      <Spec title="Module identities">
        <div className="module-grid">
          {IDS.map((id) => {
            const M = MODULES[id];
            return (
              <div key={id} className="module-tile" data-module={id}>
                <span className="module-tile-icon" aria-hidden><M.icon size={20} /></span>
                <span className="module-tile-label">{M.label}</span>
                <span className="swatch" aria-hidden />
                <code className="t-micro">{id}</code>
              </div>
            );
          })}
        </div>
      </Spec>

      <Spec title="GlassCard">
        <div className="dash">
          <GlassCard><p className="t-body-sm">variant="glass" — mặc định.</p><GlassCard><p className="t-caption">Thẻ lồng tự chuyển thành inset (không blur chồng).</p></GlassCard></GlassCard>
          <GlassCard module="transformation" variant="tinted"><p className="t-body-sm">variant="tinted" module="transformation"</p></GlassCard>
        </div>
      </Spec>

      <Spec title="GradientButton">
        <GlassCard>
          <div className="row wrap">
            <GradientButton icon={<Plus size={16} />}>Primary</GradientButton>
            <span data-module="running"><GradientButton variant="module" icon={<Footprints size={16} />}>Module</GradientButton></span>
            <GradientButton variant="soft">Soft</GradientButton>
            <GradientButton variant="ghost">Ghost</GradientButton>
            <GradientButton variant="danger">Danger</GradientButton>
            <GradientButton loading>Đang lưu</GradientButton>
            <GradientButton iconOnly icon={<Sparkles size={18} />} aria-label="Icon only" variant="soft" />
          </div>
        </GlassCard>
      </Spec>

      <Spec title="ProgressRing · ActivityRings · ProgressBar">
        <GlassCard>
          <div className="row wrap" style={{ gap: 28 }}>
            <ProgressRing value={0.68} label="68%"><span className="t-metric">68<span className="t-unit">%</span></span></ProgressRing>
            <span data-module="learning"><ProgressRing value={0.4} size={88} stroke={9} label="40%"><span className="t-section">40%</span></ProgressRing></span>
            <ActivityRings rings={[{ value: 0.8, from: '#A8E6D5', to: '#35B8A0', label: 'a' }, { value: 0.55, from: '#FFD9C2', to: '#F58E7D', label: 'b' }, { value: 0.3, from: '#E2DAF5', to: '#9C8AD6', label: 'c' }]} size={120} stroke={10} />
            <div className="grow stack-sm" style={{ minWidth: 180 }} data-module="finance"><ProgressBar value={0.62} label="62%" /><span className="t-micro">62% ngân sách</span></div>
          </div>
        </GlassCard>
      </Spec>

      <Spec title="StatCard · MetricBadge">
        <div className="stat-grid">
          <StatCard module="running" icon={Footprints} label="Tuần này" value="24,6" unit="km" badge={<MetricBadge trend="up" tone="positive">+12%</MetricBadge>} trend={specimen} />
          <StatCard module="transformation" label="Cân nặng" value="72,4" unit="kg" badge={<MetricBadge trend="down" tone="positive">−0,6</MetricBadge>} />
          <StatCard module="finance" label="Chi tiêu" value="4,2" unit="tr" badge={<MetricBadge trend="up" tone="negative">+8%</MetricBadge>} />
          <StatCard module="learning" label="Học" value="5,5" unit="giờ" badge={<MetricBadge trend="flat">0%</MetricBadge>} />
        </div>
      </Spec>

      <Spec title="ActivityChart">
        <div className="dash">
          <GlassCard module="running"><SectionHeader title="BarChart" as="h3" /><BarChart data={specimen.slice(-7)} format={(v) => String(v).replace('.', ',')} goal={6} label="Bar specimen" /></GlassCard>
          <GlassCard module="transformation"><SectionHeader title="LineChart" as="h3" /><LineChart data={line} format={(v) => v.toFixed(1).replace('.', ',')} target={72.8} label="Line specimen" /></GlassCard>
          <GlassCard module="learning"><SectionHeader title="Sparkline" as="h3" /><Sparkline data={line} height={40} /></GlassCard>
        </div>
      </Spec>

      <Spec title="CalendarStrip · Timeline">
        <div className="dash">
          <GlassCard><CalendarStrip selected={sel} onSelect={setSel} dayProgress={(d) => (d < todayKey() ? 1 : d === todayKey() ? 0.5 : undefined)} /></GlassCard>
          <GlassCard><Timeline items={tl.map((t) => ({ ...t, done: !!done[t.id] }))} onToggle={(id) => setDone((s) => ({ ...s, [id]: !s[id] }))} /></GlassCard>
        </div>
      </Spec>

      <Spec title="Controls · BottomSheet">
        <GlassCard>
          <div className="stack">
            <Segmented value={seg} onChange={setSeg} options={[['a', 'Ngày'], ['b', 'Tuần'], ['c', 'Tháng']]} label="Segmented specimen" />
            <Toggle checked={tog} onChange={setTog} label="Toggle" />
            <input className="input" placeholder="Input" aria-label="Input specimen" />
            <div><GradientButton variant="soft" onClick={() => setSheet(true)}>Mở BottomSheet</GradientButton></div>
          </div>
        </GlassCard>
      </Spec>

      <Spec title="EmptyState · Skeleton">
        <div className="dash">
          <GlassCard><EmptyState icon={Sparkles} title="Chưa có dữ liệu" description="Mỗi trạng thái trống đi kèm hành động lấp đầy nó." action={{ label: 'Hành động', onClick: () => setSheet(true) }} /></GlassCard>
          <div className="stack"><SkeletonCard ring /><Skeleton h={12} w="60%" /></div>
        </div>
      </Spec>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="BottomSheet">
        <p className="t-body-sm t-muted">Vuốt thanh kéo xuống, nhấn Esc hoặc chạm nền để đóng. Focus được giữ trong sheet.</p>
      </BottomSheet>
    </div>
  );
}

const Spec = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="stack" aria-label={title}>
    <h2 className="t-micro ds-label">{title}</h2>
    {children}
  </section>
);
