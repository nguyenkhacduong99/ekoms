import { NavLink } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, Plus, Search } from 'lucide-react';
import { NAV } from './FloatingTabBar';
import { useQuickCapture } from './QuickCaptureSheet';
import { LIFE_MODULES, MODULES } from '../data/modules';
import { cx } from '../lib/cx';

/** Desktop (≥1024px) navigation: minimal, collapsible to an icon rail. */
export function Sidebar({ collapsed, onToggle, onSearch }: { collapsed: boolean; onToggle: () => void; onSearch: () => void }) {
  const qc = useQuickCapture();
  return (
    <aside className={cx('sidebar', collapsed && 'is-collapsed')} aria-label="Thanh bên">
      <div className="sidebar-top">
        <div className="brand" aria-label="Ekoms">
          <img src={`${import.meta.env.BASE_URL}icons/icon.svg`} alt="" width={32} height={32} />
          <span className="brand-name">Ekoms</span>
        </div>
        <button className="icon-btn pressable" onClick={onToggle} aria-label={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'} aria-expanded={!collapsed}>
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      <button className="sidebar-search pressable" onClick={onSearch} title="Tìm kiếm (⌘K)">
        <Search size={17} aria-hidden />
        <span className="sidebar-text grow">Tìm kiếm</span>
        <kbd className="sidebar-text">⌘K</kbd>
      </button>

      <nav className="sidebar-nav" aria-label="Điều hướng chính">
        {NAV.map(({ to, label, icon: Icon, ...r }) => (
          <NavLink key={to} to={to} end={'end' in r} className="side-link pressable" title={collapsed ? label : undefined}>
            <Icon size={19} aria-hidden />
            <span className="sidebar-text">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-group">
        <p className="sidebar-heading sidebar-text">Lĩnh vực</p>
        <nav className="sidebar-nav" aria-label="Lĩnh vực">
          {LIFE_MODULES.map((id) => {
            const m = MODULES[id];
            return (
              <NavLink key={id} to={`/m/${id}`} className="side-link side-link--module pressable" data-module={id} title={collapsed ? m.label : undefined}>
                <span className="side-dot" aria-hidden><m.icon size={14} /></span>
                <span className="sidebar-text">{m.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <button className="sidebar-capture btn btn--primary btn--md pressable" onClick={() => qc.open()}>
        <Plus size={18} aria-hidden />
        <span className="sidebar-text">Ghi nhanh</span>
      </button>
    </aside>
  );
}
