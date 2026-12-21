import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { CheckSquare, CornerDownLeft, Moon, Search } from 'lucide-react';
import { CAPTURE_TYPES, useQuickCapture } from './QuickCaptureSheet';
import { NAV } from './FloatingTabBar';
import { LIFE_MODULES, MODULES } from '../data/modules';
import { useDb } from '../data/store';
import { formatShortDate } from '../lib/date';
import { useTheme } from '../lib/theme';
import { cx } from '../lib/cx';

interface Item { id: string; group: string; label: string; hint?: string; icon: typeof Search; run: () => void; module?: string }

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/**
 * ⌘K / Ctrl+K command palette: global search across tasks, journal and
 * modules, plus quick actions. Diacritic-insensitive ("an uong" finds "Ăn uống").
 */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const nav = useNavigate();
  const qc = useQuickCapture();
  const db = useDb();
  const { toggle } = useTheme();

  useEffect(() => { if (open) { setQ(''); setActive(0); requestAnimationFrame(() => input.current?.focus()); } }, [open]);

  const items = useMemo<Item[]>(() => {
    const go = (to: string) => () => { onClose(); nav(to); };
    const base: Item[] = [
      ...CAPTURE_TYPES.map((t) => ({ id: `cap-${t.kind}`, group: 'Ghi nhanh', label: `Thêm ${t.label.toLowerCase()}`, icon: t.icon, module: t.module, run: () => { onClose(); qc.open(t.kind); } })),
      ...NAV.map((n) => ({ id: `nav-${n.to}`, group: 'Đi tới', label: n.label, icon: n.icon, run: go(n.to) })),
      ...LIFE_MODULES.map((id) => ({ id: `mod-${id}`, group: 'Lĩnh vực', label: MODULES[id].label, hint: MODULES[id].blurb, icon: MODULES[id].icon, module: id, run: go(`/m/${id}`) })),
      { id: 'theme', group: 'Cài đặt', label: 'Đổi giao diện sáng / tối', icon: Moon, run: () => { toggle(); onClose(); } },
    ];
    if (!q.trim()) return base;
    const nq = norm(q.trim());
    const tasks: Item[] = db.tasks.filter((t) => norm(t.title).includes(nq)).slice(0, 8).map((t) => ({
      id: `task-${t.id}`, group: 'Việc', label: t.title, hint: t.date ? formatShortDate(t.date) : 'Hộp thư', icon: CheckSquare, module: t.module,
      run: go(t.date ? `/planner?date=${t.date}` : '/planner'),
    }));
    const ENTRY_ROUTE: Record<string, string> = { weight: 'transformation', workout: 'transformation', run: 'running', meal: 'cooking', money: 'finance', journal: 'journal' };
    const entryText = (e: (typeof db.entries)[number]) =>
      e.kind === 'journal' ? e.text : e.kind === 'money' ? `${e.category} ${e.note ?? ''}` : e.kind === 'meal' || e.kind === 'workout' ? e.title : e.kind === 'focus' ? e.title ?? '' : '';
    const seen = new Set<string>();
    const entries: Item[] = db.entries
      .filter((e) => { const t = entryText(e); return t && norm(t).includes(nq); })
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .filter((e) => { const k = `${e.kind}:${norm(entryText(e))}`; if (seen.has(k)) return false; seen.add(k); return true; })
      .slice(0, 8)
      .map((e) => {
        const mod = (e.kind === 'focus' ? e.module : ENTRY_ROUTE[e.kind]) as keyof typeof MODULES;
        return { id: `e-${e.id}`, group: MODULES[mod].label, label: entryText(e).trim().slice(0, 70), hint: formatShortDate(e.date), icon: MODULES[mod].icon, module: mod, run: go(`/m/${mod}`) };
      });
    return [...tasks, ...entries, ...base.filter((i) => norm(`${i.label} ${i.hint ?? ''}`).includes(nq))];
  }, [q, db, nav, onClose, qc, toggle]);

  useEffect(() => { setActive(0); }, [q]);
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [active]);

  if (!open) return null;
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(items.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); items[active]?.run(); }
  };

  let lastGroup = '';
  return createPortal(
    <div className="palette-root" onKeyDown={onKey}>
      <div className="sheet-backdrop" onClick={onClose} aria-hidden />
      <div className="palette" role="dialog" aria-modal="true" aria-label="Bảng lệnh">
        <div className="palette-search">
          <Search size={18} aria-hidden />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm việc, nhật ký, lĩnh vực hoặc lệnh…"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={items[active] ? `pi-${items[active].id}` : undefined}
          />
          <kbd>Esc</kbd>
        </div>
        <div className="palette-list" id="palette-list" role="listbox" ref={list}>
          {items.length === 0 ? <p className="t-caption palette-empty">Không tìm thấy kết quả cho “{q}”.</p> : null}
          {items.map((it, i) => {
            const header = it.group !== lastGroup ? (lastGroup = it.group) : null;
            return (
              <div key={it.id} role="presentation">
                {header ? <p className="palette-group" role="presentation">{header}</p> : null}
                <div
                  id={`pi-${it.id}`}
                  role="option"
                  aria-selected={i === active}
                  className={cx('palette-item', i === active && 'is-active')}
                  onMouseMove={() => setActive(i)}
                  onClick={it.run}
                  data-module={it.module}
                >
                  <span className="palette-icon" aria-hidden><it.icon size={16} /></span>
                  <span className="grow palette-label">{it.label}</span>
                  {it.hint ? <span className="t-micro">{it.hint}</span> : null}
                  {i === active ? <CornerDownLeft size={14} className="t-muted" aria-hidden /> : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
