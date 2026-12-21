import { createContext, useCallback, useContext, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowLeft, BookOpen, Camera, CheckSquare, Dumbbell, Footprints, PenLine, Scale, UtensilsCrossed, Wallet, type LucideIcon } from 'lucide-react';
import { BottomSheet } from './BottomSheet';
import { GradientButton } from './GradientButton';
import { useToast } from './Toast';
import { actions, getState } from '../data/store';
import type { MealSlot, ModuleId } from '../data/types';
import { todayKey } from '../lib/date';
import { cx } from '../lib/cx';

export type CaptureKind = 'task' | 'weight' | 'run' | 'workout' | 'money' | 'meal' | 'focus' | 'journal';

export const CAPTURE_TYPES: Array<{ kind: CaptureKind; label: string; icon: LucideIcon; module: ModuleId }> = [
  { kind: 'task',    label: 'Việc cần làm', icon: CheckSquare,     module: 'today' },
  { kind: 'weight',  label: 'Cân nặng',     icon: Scale,           module: 'transformation' },
  { kind: 'run',     label: 'Chạy bộ',      icon: Footprints,      module: 'running' },
  { kind: 'workout', label: 'Tập luyện',    icon: Dumbbell,        module: 'transformation' },
  { kind: 'money',   label: 'Thu chi',      icon: Wallet,          module: 'finance' },
  { kind: 'meal',    label: 'Bữa ăn',       icon: UtensilsCrossed, module: 'cooking' },
  { kind: 'focus',   label: 'Giờ học',      icon: BookOpen,        module: 'learning' },
  { kind: 'journal', label: 'Nhật ký',      icon: PenLine,         module: 'journal' },
];

/* ---------------------------------- Context ---------------------------------- */
interface QuickCaptureApi { open: (kind?: CaptureKind, preset?: Preset) => void }
interface Preset { date?: string; module?: ModuleId }
const Ctx = createContext<QuickCaptureApi>({ open: () => {} });
export const useQuickCapture = () => useContext(Ctx);

export function QuickCaptureProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; kind?: CaptureKind; preset?: Preset }>({ open: false });
  const open = useCallback((kind?: CaptureKind, preset?: Preset) => setState({ open: true, kind, preset }), []);
  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <QuickCaptureSheet open={state.open} initialKind={state.kind} preset={state.preset} onClose={() => setState((s) => ({ ...s, open: false }))} />
    </Ctx.Provider>
  );
}

/* ---------------------------------- Sheet ------------------------------------ */
async function downscale(file: File, max = 1024): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

const parseNum = (s: string) => Number(s.replace(/\s/g, '').replace(',', '.'));

export function QuickCaptureSheet({ open, onClose, initialKind, preset }: { open: boolean; onClose: () => void; initialKind?: CaptureKind; preset?: Preset }) {
  const [kind, setKind] = useState<CaptureKind | undefined>(initialKind);
  const [f, setF] = useState<Record<string, string>>({});
  const [photo, setPhoto] = useState<string>();
  const [error, setError] = useState<string>();
  const toast = useToast();

  useEffect(() => {
    if (!open) return;
    setKind(initialKind);
    setF({ date: preset?.date ?? todayKey(), slot: defaultSlot(), direction: 'out', subject: 'learning' });
    setPhoto(undefined);
    setError(undefined);
  }, [open, initialKind, preset?.date]);

  const set = (k: string) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));
  const meta = CAPTURE_TYPES.find((t) => t.kind === kind);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(undefined);
    const date = f.date || todayKey();
    const need = (cond: boolean, msg: string) => { if (!cond) throw new Error(msg); };
    try {
      let undo: () => void;
      let msg = 'Đã lưu';
      switch (kind) {
        case 'task': {
          need(!!f.title?.trim(), 'Hãy nhập tên việc cần làm.');
          const today = getState().db.tasks.filter((t) => t.date === date && t.priority).length;
          const t = actions.addTask({ title: f.title.trim(), date: f.unscheduled === '1' ? null : date, time: f.time || undefined, priority: f.priority === '1' && today < 3, module: preset?.module ?? 'today' });
          undo = () => actions.deleteTask(t.id);
          msg = 'Đã thêm việc';
          break;
        }
        case 'weight': {
          const kg = parseNum(f.kg ?? '');
          need(kg > 20 && kg < 400, 'Cân nặng cần nằm trong khoảng 20–400 kg.');
          const en = actions.addEntry({ kind: 'weight', date, kg });
          undo = () => actions.deleteEntry(en.id);
          break;
        }
        case 'run': {
          const km = parseNum(f.km ?? ''), minutes = parseNum(f.minutes ?? '');
          need(km > 0 && km < 400, 'Hãy nhập quãng đường hợp lệ.');
          need(minutes > 0, 'Hãy nhập thời gian chạy.');
          const en = actions.addEntry({ kind: 'run', date, km, minutes });
          undo = () => actions.deleteEntry(en.id);
          break;
        }
        case 'workout': {
          const minutes = parseNum(f.minutes ?? '');
          need(minutes > 0, 'Hãy nhập thời gian tập.');
          const en = actions.addEntry({ kind: 'workout', date, minutes, title: f.title?.trim() || 'Tập luyện' });
          undo = () => actions.deleteEntry(en.id);
          break;
        }
        case 'money': {
          const amount = parseNum((f.amount ?? '').replace(/\./g, ''));
          need(amount > 0, 'Hãy nhập số tiền.');
          const en = actions.addEntry({ kind: 'money', date, amount, direction: f.direction as 'in' | 'out', category: f.category?.trim() || 'Khác' });
          undo = () => actions.deleteEntry(en.id);
          break;
        }
        case 'meal': {
          need(!!f.title?.trim(), 'Hãy nhập tên món.');
          const kcal = f.kcal ? parseNum(f.kcal) : undefined;
          const en = actions.addEntry({ kind: 'meal', date, title: f.title.trim(), slot: f.slot as MealSlot, planned: f.eaten !== '1', kcal, photo });
          undo = () => actions.deleteEntry(en.id);
          break;
        }
        case 'focus': {
          const minutes = parseNum(f.minutes ?? '');
          need(minutes > 0, 'Hãy nhập số phút.');
          const en = actions.addEntry({ kind: 'focus', date, minutes, module: f.subject as 'learning', title: f.title?.trim() || undefined });
          undo = () => actions.deleteEntry(en.id);
          break;
        }
        case 'journal': {
          need(!!f.text?.trim(), 'Hãy viết vài dòng.');
          const en = actions.addEntry({ kind: 'journal', date, text: f.text.trim(), mood: f.mood ? (Number(f.mood) as 1) : undefined });
          undo = () => actions.deleteEntry(en.id);
          break;
        }
        default:
          return;
      }
      onClose();
      toast(msg, undo);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} title={meta ? meta.label : 'Ghi nhanh'}>
      {!kind ? (
        <div className="capture-grid" role="list">
          {CAPTURE_TYPES.map((t, i) => (
            <button key={t.kind} role="listitem" className="capture-tile pressable enter" style={{ ['--i' as string]: i }} data-module={t.module} onClick={() => setKind(t.kind)} data-autofocus={i === 0 || undefined}>
              <span className="capture-tile-icon" aria-hidden><t.icon size={22} strokeWidth={2} /></span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <form className="stack" onSubmit={submit} noValidate data-module={meta?.module}>
          {!initialKind ? (
            <button type="button" className="back-link pressable" onClick={() => setKind(undefined)}>
              <ArrowLeft size={16} aria-hidden /> Chọn loại khác
            </button>
          ) : null}

          {kind === 'task' && (
            <>
              <Field label="Việc cần làm"><input className="input" data-autofocus value={f.title ?? ''} onChange={set('title')} placeholder="Ví dụ: Gọi cho mẹ" enterKeyHint="done" /></Field>
              <div className="field-row">
                <Field label="Ngày"><input className="input" type="date" value={f.date} onChange={set('date')} disabled={f.unscheduled === '1'} /></Field>
                <Field label="Giờ (tùy chọn)"><input className="input" type="time" value={f.time ?? ''} onChange={set('time')} disabled={f.unscheduled === '1'} /></Field>
              </div>
              <Toggle checked={f.priority === '1'} onChange={(v) => setF((s) => ({ ...s, priority: v ? '1' : '' }))} label="Một trong ba ưu tiên của ngày" />
              <Toggle checked={f.unscheduled === '1'} onChange={(v) => setF((s) => ({ ...s, unscheduled: v ? '1' : '' }))} label="Chưa xếp lịch (hộp thư)" />
            </>
          )}

          {kind === 'weight' && (
            <Field label="Cân nặng (kg)"><input className="input input--metric" data-autofocus inputMode="decimal" value={f.kg ?? ''} onChange={set('kg')} placeholder="72,4" /></Field>
          )}

          {kind === 'run' && (
            <div className="field-row">
              <Field label="Quãng đường (km)"><input className="input input--metric" data-autofocus inputMode="decimal" value={f.km ?? ''} onChange={set('km')} placeholder="5,0" /></Field>
              <Field label="Thời gian (phút)"><input className="input input--metric" inputMode="numeric" value={f.minutes ?? ''} onChange={set('minutes')} placeholder="30" /></Field>
            </div>
          )}

          {kind === 'workout' && (
            <>
              <Field label="Bài tập"><input className="input" data-autofocus value={f.title ?? ''} onChange={set('title')} placeholder="Gym — thân trên" /></Field>
              <Field label="Thời gian (phút)"><input className="input input--metric" inputMode="numeric" value={f.minutes ?? ''} onChange={set('minutes')} placeholder="45" /></Field>
            </>
          )}

          {kind === 'money' && (
            <>
              <Segmented value={f.direction} onChange={(v) => setF((s) => ({ ...s, direction: v }))} options={[['out', 'Chi'], ['in', 'Thu']]} label="Loại giao dịch" />
              <Field label="Số tiền (đ)"><input className="input input--metric" data-autofocus inputMode="numeric" value={f.amount ?? ''} onChange={set('amount')} placeholder="85.000" /></Field>
              <Field label="Danh mục"><input className="input" list="money-cats" value={f.category ?? ''} onChange={set('category')} placeholder="Ăn uống" /></Field>
              <datalist id="money-cats">{['Ăn uống', 'Di chuyển', 'Cà phê', 'Mua sắm', 'Hóa đơn', 'Sức khỏe', 'Học tập', 'Lương'].map((c) => <option key={c} value={c} />)}</datalist>
            </>
          )}

          {kind === 'meal' && (
            <>
              <Field label="Món ăn"><input className="input" data-autofocus value={f.title ?? ''} onChange={set('title')} placeholder="Bún chả, cơm gà…" /></Field>
              <Segmented value={f.slot} onChange={(v) => setF((s) => ({ ...s, slot: v }))} options={[['breakfast', 'Sáng'], ['lunch', 'Trưa'], ['snack', 'Phụ'], ['dinner', 'Tối']]} label="Bữa" />
              <div className="field-row">
                <Field label="Calo (tùy chọn)"><input className="input" inputMode="numeric" value={f.kcal ?? ''} onChange={set('kcal')} placeholder="520" /></Field>
                <Field label="Ngày"><input className="input" type="date" value={f.date} onChange={set('date')} /></Field>
              </div>
              <label className={cx('photo-pick pressable', photo && 'has-photo')}>
                {photo ? <img src={photo} alt="Ảnh món ăn đã chọn" /> : <><Camera size={18} aria-hidden /> Thêm ảnh món ăn</>}
                <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const file = e.target.files?.[0]; if (file) setPhoto(await downscale(file)); }} />
              </label>
              <Toggle checked={f.eaten === '1'} onChange={(v) => setF((s) => ({ ...s, eaten: v ? '1' : '' }))} label="Đã ăn (không phải kế hoạch)" />
            </>
          )}

          {kind === 'focus' && (
            <>
              <Segmented value={f.subject} onChange={(v) => setF((s) => ({ ...s, subject: v }))} options={[['learning', 'Học tập'], ['work', 'Công việc'], ['studio', 'Studio'], ['faith', 'Đức tin']]} label="Lĩnh vực" />
              <Field label="Nội dung (tùy chọn)"><input className="input" value={f.title ?? ''} onChange={set('title')} placeholder="IELTS Reading" /></Field>
              <Field label="Thời gian (phút)"><input className="input input--metric" data-autofocus inputMode="numeric" value={f.minutes ?? ''} onChange={set('minutes')} placeholder="50" /></Field>
            </>
          )}

          {kind === 'journal' && (
            <>
              <Field label="Hôm nay bạn thấy thế nào?">
                <textarea className="input" data-autofocus value={f.text ?? ''} onChange={set('text')} placeholder="Viết tự do…" />
              </Field>
              <Segmented value={f.mood ?? ''} onChange={(v) => setF((s) => ({ ...s, mood: v }))} options={[['1', '😞'], ['2', '😕'], ['3', '😐'], ['4', '🙂'], ['5', '😄']]} label="Tâm trạng" />
            </>
          )}

          {kind !== 'task' && kind !== 'meal' && (
            <Field label="Ngày"><input className="input" type="date" value={f.date} onChange={set('date')} max={todayKey()} /></Field>
          )}

          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <GradientButton type="submit" size="lg" block>Lưu</GradientButton>
        </form>
      )}
    </BottomSheet>
  );
}

function defaultSlot(): MealSlot {
  const h = new Date().getHours();
  return h < 10 ? 'breakfast' : h < 14 ? 'lunch' : h < 17 ? 'snack' : 'dinner';
}

/* --------------------------------- Bits -------------------------------------- */
export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="field"><span>{label}</span>{children}</label>
);

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="toggle">
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-track" aria-hidden><span /></span>
    </label>
  );
}

export function Segmented({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: Array<[string, string]>; label: string }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map(([v, l]) => (
        <button type="button" key={v} role="radio" aria-checked={value === v} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  );
}
