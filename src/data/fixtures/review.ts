/**
 * DEV-ONLY visual review fixture. Loaded with `?fixture=review` in `npm run dev`
 * (or `?fixture=empty` for empty states). It is held in memory only — never
 * written to the user's IndexedDB — and is excluded from production builds
 * because store.ts guards the import with import.meta.env.DEV.
 */
import { addDays, lastNDays, todayKey } from '../../lib/date';
import { emptyDb, type Db, type Entry, type Task } from '../types';

let n = 0;
const id = () => `fx-${++n}`;

export function buildReviewFixture(): Db {
  const db = emptyDb();
  const today = todayKey();
  db.settings = { ...db.settings, startWeightKg: 78.4, targetWeightKg: 70 };

  const t = (p: Partial<Task> & Pick<Task, 'title'>): Task => ({
    id: id(), date: today, priority: false, done: false, module: 'today', createdAt: n, ...p,
  });
  db.tasks = [
    t({ title: 'Hoàn thiện bản thiết kế Ekoms', priority: true, module: 'studio', done: true }),
    t({ title: 'Chạy nhẹ 6 km quanh hồ', priority: true, module: 'running' }),
    t({ title: 'Ôn 2 chương tiếng Anh IELTS', priority: true, module: 'learning' }),
    t({ title: 'Cầu nguyện buổi sáng', time: '06:00', durationMin: 15, module: 'faith', done: true }),
    t({ title: 'Họp kế hoạch tuần', time: '09:00', durationMin: 60, module: 'work', done: true }),
    t({ title: 'Viết tài liệu kỹ thuật', time: '10:30', durationMin: 90, module: 'work' }),
    t({ title: 'Bữa trưa: bún chả', time: '12:15', durationMin: 45, module: 'cooking' }),
    t({ title: 'Tập gym — thân trên', time: '17:30', durationMin: 60, module: 'transformation' }),
    t({ title: 'Viết nhật ký', time: '21:30', durationMin: 20, module: 'journal' }),
    t({ title: 'Đặt lịch khám răng', date: null }),
    t({ title: 'Mua giày chạy trail mới', date: null, module: 'running' }),
    t({ title: 'Gửi báo cáo tháng', date: addDays(today, 1), time: '09:30', module: 'work' }),
  ];

  const e: Entry[] = [];
  const days = lastNDays(60);
  days.forEach((d, i) => {
    // gentle downward weight trend with day-to-day noise
    if (i % 2 === 0 || i > 50) e.push({ id: id(), kind: 'weight', date: d, createdAt: n, kg: +(78.2 - i * 0.075 + Math.sin(i * 1.7) * 0.25).toFixed(1) });
    if (i % 3 === 0 || i % 7 === 5) e.push({ id: id(), kind: 'run', date: d, createdAt: n, km: +(4 + ((i * 7) % 6) + (i % 7 === 5 ? 6 : 0)).toFixed(1), minutes: 0 });
    if (i % 2 === 1) e.push({ id: id(), kind: 'workout', date: d, createdAt: n, title: 'Gym', minutes: 45 + (i % 3) * 10 });
    e.push({ id: id(), kind: 'focus', module: 'work', date: d, createdAt: n, minutes: 120 + ((i * 37) % 120) });
    if (i % 2 === 0) e.push({ id: id(), kind: 'focus', module: 'learning', date: d, createdAt: n, minutes: 30 + ((i * 13) % 60), title: 'IELTS' });
    if (i % 4 === 0) e.push({ id: id(), kind: 'focus', module: 'studio', date: d, createdAt: n, minutes: 60 });
    e.push({ id: id(), kind: 'focus', module: 'faith', date: d, createdAt: n, minutes: 15 });
    e.push({ id: id(), kind: 'money', direction: 'out', date: d, createdAt: n, amount: 60_000 + ((i * 53_000) % 280_000), category: ['Ăn uống', 'Di chuyển', 'Cà phê', 'Mua sắm'][i % 4] });
  });
  e.forEach((x) => { if (x.kind === 'run') x.minutes = Math.round(x.km * (5.6 + (x.km % 1))); });
  e.push({ id: id(), kind: 'run', date: today, createdAt: n, km: 6.2, minutes: 35 });
  e.push({ id: id(), kind: 'workout', date: today, createdAt: n, title: 'Giãn cơ', minutes: 15 });
  const month = today.slice(0, 7);
  e.push({ id: id(), kind: 'money', direction: 'in', date: `${month}-01`, createdAt: n, amount: 32_000_000, category: 'Lương' });
  e.push({ id: id(), kind: 'meal', date: today, createdAt: n, title: 'Phở gà ít bánh', slot: 'breakfast', planned: true, kcal: 420 });
  e.push({ id: id(), kind: 'meal', date: today, createdAt: n, title: 'Bún chả Hà Nội', slot: 'lunch', planned: true, kcal: 560 });
  e.push({ id: id(), kind: 'meal', date: today, createdAt: n, title: 'Cá hồi áp chảo & rau củ', slot: 'dinner', planned: true, kcal: 520 });
  e.push({ id: id(), kind: 'journal', date: addDays(today, -1), createdAt: n, text: 'Một ngày yên bình. Chạy buổi sáng giúp đầu óc rõ ràng hơn hẳn.', mood: 4 });
  db.entries = e;
  return db;
}
