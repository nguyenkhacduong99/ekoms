import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** visually hide the title (still announced) */
  hideTitle?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/**
 * Native-feeling bottom sheet on phones; centered dialog from 768px.
 * - Focus is trapped and restored to the opener on close.
 * - Esc and backdrop tap close it; on touch, drag the grabber down to dismiss.
 * - Stays mounted through its exit transition.
 */
export function BottomSheet({ open, onClose, title, hideTitle, children, footer }: BottomSheetProps) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const [drag, setDrag] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const startY = useRef<number | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (open) {
      opener.current = document.activeElement;
      setMounted(true);
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
      return () => cancelAnimationFrame(r);
    }
    setVisible(false);
    const dur = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dur-base')) || 0;
    const t = setTimeout(() => {
      setMounted(false);
      setDrag(0);
      (opener.current as HTMLElement | null)?.focus?.();
    }, dur);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [mounted]);

  useEffect(() => {
    if (!visible || !panel.current) return;
    const first = panel.current.querySelector<HTMLElement>('[data-autofocus]') ?? panel.current.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus({ preventScroll: true });
  }, [visible]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
    if (e.key !== 'Tab' || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  if (!mounted) return null;
  return createPortal(
    <div className="sheet-root" data-visible={visible} onKeyDown={onKeyDown}>
      <div className="sheet-backdrop" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : undefined}
      >
        <div
          className="sheet-grabber"
          onPointerDown={(e) => { if (e.pointerType !== 'mouse') { startY.current = e.clientY; (e.target as Element).setPointerCapture(e.pointerId); } }}
          onPointerMove={(e) => { if (startY.current !== null) setDrag(Math.max(0, e.clientY - startY.current)); }}
          onPointerUp={() => { if (startY.current !== null) { startY.current = null; if (drag > 110) onClose(); else setDrag(0); } }}
          onPointerCancel={() => { startY.current = null; setDrag(0); }}
          aria-hidden
        >
          <span />
        </div>
        <header className="sheet-header">
          <h2 id={titleId} className={hideTitle ? 'sr-only' : 't-section'}>{title}</h2>
          <button className="icon-btn pressable" onClick={onClose} aria-label="Đóng">
            <X size={20} />
          </button>
        </header>
        <div className="sheet-body">{children}</div>
        {footer ? <footer className="sheet-footer">{footer}</footer> : null}
      </div>
    </div>,
    document.body,
  );
}
