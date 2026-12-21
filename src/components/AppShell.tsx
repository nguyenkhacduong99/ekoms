import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Moon, Plus, Search, Sun } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { FloatingTabBar } from './FloatingTabBar';
import { CommandPalette } from './CommandPalette';
import { OfflineIndicator } from './OfflineIndicator';
import { useQuickCapture } from './QuickCaptureSheet';
import { useStore } from '../data/store';
import { useTheme } from '../lib/theme';

const PaletteCtx = createContext<{ open: () => void }>({ open: () => {} });
export const useCommandPalette = () => useContext(PaletteCtx);

const COLLAPSE_KEY = 'ekoms-sidebar-collapsed';

/**
 * Responsive shell.
 * - < 1024px: content column + FloatingTabBar (safe-area aware).
 * - ≥ 1024px: collapsible Sidebar, top bar with global search, floating Quick Capture.
 * Both navs render; CSS decides which is visible, so there is no layout jump on resize.
 */
export function AppShell() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem(COLLAPSE_KEY) === '1'; } catch { return false; } });
  const loc = useLocation();
  const qc = useQuickCapture();
  const ephemeral = useStore((s) => s.ephemeral && s.status === 'ready');
  const saveError = useStore((s) => (s.status === 'ready' ? s.error : undefined));
  const { resolved, toggle } = useTheme();

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen((o) => !o); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [loc.pathname]);

  const toggleCollapsed = () => setCollapsed((c) => {
    try { localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1'); } catch { /* ignore */ }
    return !c;
  });

  return (
    <PaletteCtx.Provider value={{ open: openPalette }}>
      <div className="ek-backdrop" aria-hidden />
      <a className="skip-link" href="#main">Bỏ qua đến nội dung</a>
      <div className="shell" data-collapsed={collapsed}>
        <Sidebar collapsed={collapsed} onToggle={toggleCollapsed} onSearch={openPalette} />
        <div className="shell-col">
          <div className="topbar">
            <button className="topbar-search pressable" onClick={openPalette}>
              <Search size={17} aria-hidden />
              <span>Tìm kiếm việc, nhật ký, lĩnh vực…</span>
              <kbd>⌘K</kbd>
            </button>
            <button className="icon-btn icon-btn--glass pressable" onClick={toggle} aria-label={resolved === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}>
              {resolved === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
          {ephemeral || saveError ? (
            <p className="banner" role="status">{saveError ?? 'Chế độ tạm thời: thay đổi sẽ không được lưu trên thiết bị.'}</p>
          ) : null}
          <main id="main" className="shell-main" key={loc.pathname}>
            <Outlet />
          </main>
        </div>
      </div>
      <FloatingTabBar />
      <button className="fab pressable" onClick={() => qc.open()} aria-label="Ghi nhanh" aria-haspopup="dialog">
        <Plus size={24} strokeWidth={2.4} aria-hidden />
      </button>
      <OfflineIndicator />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </PaletteCtx.Provider>
  );
}

