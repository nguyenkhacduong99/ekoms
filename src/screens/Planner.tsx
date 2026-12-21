import { useSearchParams } from 'react-router-dom';
import { CalendarPlus, Inbox, Plus } from 'lucide-react';
import { actions, useStore } from '../data/store';
import { inbox, scheduleOn, tasksOn } from '../data/selectors';
import { formatLongDate, todayKey } from '../lib/date';
import { GlassCard } from '../components/GlassCard';
import { CalendarStrip } from '../components/CalendarStrip';
import { Timeline } from '../components/Timeline';
import { TaskRow } from '../components/TaskRow';
import { SectionHeader } from '../components/SectionHeader';
import { EmptyState } from '../components/EmptyState';
import { GradientButton } from '../components/GradientButton';
import { SkeletonCard } from '../components/Skeleton';
import { ProgressRing } from '../components/ProgressRing';
import { useQuickCapture } from '../components/QuickCaptureSheet';

export default function Planner() {
  const [params, setParams] = useSearchParams();
  const date = params.get('date') ?? todayKey();
  const { status, db } = useStore((s) => s);
  const qc = useQuickCapture();
  const select = (d: string) => setParams(d === todayKey() ? {} : { date: d }, { replace: true });

  const day = tasksOn(db, date);
  const schedule = scheduleOn(db, date);
  const loose = day.filter((t) => !t.time).sort((a, b) => Number(b.priority) - Number(a.priority));
  const box = inbox(db);
  const done = day.filter((t) => t.done).length;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">{formatLongDate(date)}</p>
          <h1 className="t-title">Kế hoạch</h1>
        </div>
        <GradientButton size="sm" icon={<Plus size={16} />} onClick={() => qc.open('task', { date })}>Thêm việc</GradientButton>
      </header>

      <GlassCard module="today" index={0}>
        <CalendarStrip
          selected={date}
          onSelect={select}
          dayProgress={(d) => {
            const ts = tasksOn(db, d);
            return ts.length ? ts.filter((t) => t.done).length / ts.length : undefined;
          }}
        />
      </GlassCard>

      {status === 'loading' ? (
        <div className="dash"><SkeletonCard lines={5} className="span-7" /><SkeletonCard lines={3} className="span-5" /></div>
      ) : (
        <div className="dash">
          <GlassCard className="span-7" index={1} aria-labelledby="h-tl">
            <div className="stack">
              <SectionHeader
                id="h-tl"
                title="Dòng thời gian"
                trailing={day.length ? (
                  <ProgressRing value={done / day.length} size={40} stroke={5} label={`Đã xong ${done} trên ${day.length} việc`}>
                    <span className="t-micro tabular">{done}/{day.length}</span>
                  </ProgressRing>
                ) : undefined}
              />
              {schedule.length ? (
                <Timeline items={schedule} onToggle={actions.toggleTask} showNow={date === todayKey()} />
              ) : (
                <EmptyState compact icon={CalendarPlus} title="Ngày này còn trống" description="Thêm việc kèm giờ để sắp xếp ngày của bạn." action={{ label: 'Thêm lịch', onClick: () => qc.open('task', { date }) }} />
              )}
            </div>
          </GlassCard>

          <div className="span-5 stack">
            <GlassCard index={2} aria-labelledby="h-loose">
              <div className="stack">
                <SectionHeader id="h-loose" title="Việc trong ngày" subtitle="Không cố định giờ" />
                {loose.length ? (
                  <ul className="task-list">{loose.map((t) => <TaskRow key={t.id} task={t} allowDelete />)}</ul>
                ) : (
                  <p className="t-caption">Không có việc nào chưa xếp giờ.</p>
                )}
              </div>
            </GlassCard>

            <GlassCard index={3} aria-labelledby="h-inbox">
              <div className="stack">
                <SectionHeader id="h-inbox" title="Hộp thư" subtitle="Việc chưa có ngày" />
                {box.length ? (
                  <ul className="task-list">
                    {box.map((t) => (
                      <TaskRow key={t.id} task={t} allowDelete extra={
                        <button className="chip chip--inline pressable" onClick={() => actions.updateTask(t.id, { date })}>Chuyển vào {date === todayKey() ? 'hôm nay' : 'ngày này'}</button>
                      } />
                    ))}
                  </ul>
                ) : (
                  <EmptyState compact icon={Inbox} title="Hộp thư trống" description="Ghi lại ý tưởng, xếp lịch sau." />
                )}
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
