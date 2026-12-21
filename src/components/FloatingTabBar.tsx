import { NavLink } from 'react-router-dom';
import { CalendarDays, ChartSpline, LayoutGrid, Plus, Sun } from 'lucide-react';
import { useQuickCapture } from './QuickCaptureSheet';

export const NAV = [
  { to: '/', label: 'Hôm nay', icon: Sun, end: true },
  { to: '/planner', label: 'Kế hoạch', icon: CalendarDays },
  { to: '/insights', label: 'Thống kê', icon: ChartSpline },
  { to: '/more', label: 'Khác', icon: LayoutGrid },
] as const;

/**
 * Floating translucent tab bar (phones & tablets, hidden ≥1024px).
 * Sits above the home indicator via env(safe-area-inset-bottom). The center
 * Quick Add button is raised and uses the primary gradient.
 */
export function FloatingTabBar() {
  const qc = useQuickCapture();
  const [a, b, c, d] = NAV;
  return (
    <nav className="tabbar" aria-label="Điều hướng chính">
      <div className="tabbar-inner">
        {[a, b].map((n) => <Tab key={n.to} {...n} />)}
        <button className="tabbar-add pressable" onClick={() => qc.open()} aria-label="Ghi nhanh" aria-haspopup="dialog">
          <Plus size={26} strokeWidth={2.4} aria-hidden />
        </button>
        {[c, d].map((n) => <Tab key={n.to} {...n} />)}
      </div>
    </nav>
  );
}

function Tab({ to, label, icon: Icon, end }: { to: string; label: string; icon: typeof Sun; end?: boolean }) {
  return (
    <NavLink to={to} end={end} className="tab pressable">
      <span className="tab-icon" aria-hidden><Icon size={22} strokeWidth={2} /></span>
      <span className="tab-label">{label}</span>
    </NavLink>
  );
}
