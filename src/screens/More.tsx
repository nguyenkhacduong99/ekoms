import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Download, Palette as PaletteIcon, RotateCcw, Upload } from 'lucide-react';
import { actions, isDb, useStore } from '../data/store';
import { LIFE_MODULES, MODULES } from '../data/modules';
import type { Settings, ThemePref } from '../data/types';
import { useTheme } from '../lib/theme';
import { todayKey } from '../lib/date';
import { GlassCard } from '../components/GlassCard';
import { SectionHeader } from '../components/SectionHeader';
import { GradientButton } from '../components/GradientButton';
import { Field, Segmented } from '../components/QuickCaptureSheet';
import { useToast } from '../components/Toast';
import { BottomSheet } from '../components/BottomSheet';

export default function More() {
  const { db, ephemeral } = useStore((s) => s);
  const { pref, setPref } = useTheme();
  const toast = useToast();
  const file = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const num = (k: keyof Settings) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value === '' ? undefined : Number(e.target.value.replace(',', '.'));
    if (v === undefined || Number.isFinite(v)) actions.updateSettings({ [k]: v } as Partial<Settings>);
  };

  const exportData = () => {
    const blob = new Blob([actions.exportJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ekoms-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importData = async (f: File) => {
    try {
      const parsed = JSON.parse(await f.text());
      if (!isDb(parsed)) throw new Error('Tệp không đúng định dạng Ekoms.');
      actions.importDb(parsed);
      toast('Đã nhập dữ liệu');
    } catch (e) {
      toast(`Không nhập được: ${(e as Error).message}`);
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="t-title">Khác</h1>
      </header>

      <section aria-labelledby="h-mods" className="stack">
        <SectionHeader id="h-mods" title="Lĩnh vực cuộc sống" />
        <div className="module-grid">
          {LIFE_MODULES.map((id, i) => {
            const m = MODULES[id];
            return (
              <Link key={id} to={`/m/${id}`} className="module-tile pressable enter" data-module={id} style={{ ['--i' as string]: i }}>
                <span className="module-tile-icon" aria-hidden><m.icon size={20} /></span>
                <span className="module-tile-label">{m.label}</span>
                <span className="t-micro">{m.blurb}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="dash">
        <GlassCard aria-labelledby="h-prefs">
          <div className="stack">
            <SectionHeader id="h-prefs" title="Cá nhân" />
            <Field label="Tên hiển thị"><input className="input" value={db.settings.name} onChange={(e) => actions.updateSettings({ name: e.target.value })} /></Field>
            <div className="field">
              <span className="t-caption">Giao diện</span>
              <Segmented value={pref} onChange={(v) => setPref(v as ThemePref)} options={[['system', 'Theo máy'], ['light', 'Sáng'], ['dark', 'Tối']]} label="Giao diện" />
            </div>
          </div>
        </GlassCard>

        <GlassCard aria-labelledby="h-goals">
          <div className="stack">
            <SectionHeader id="h-goals" title="Mục tiêu" />
            <div className="field-row">
              <Field label="Cân nặng bắt đầu (kg)"><input className="input" inputMode="decimal" defaultValue={db.settings.startWeightKg ?? ''} onBlur={num('startWeightKg')} placeholder="Tự động" /></Field>
              <Field label="Cân nặng mục tiêu (kg)"><input className="input" inputMode="decimal" defaultValue={db.settings.targetWeightKg ?? ''} onBlur={num('targetWeightKg')} placeholder="70" /></Field>
              <Field label="Chạy mỗi tuần (km)"><input className="input" inputMode="decimal" defaultValue={db.settings.weeklyRunKm} onBlur={num('weeklyRunKm')} /></Field>
              <Field label="Học mỗi tuần (giờ)"><input className="input" inputMode="decimal" defaultValue={db.settings.weeklyStudyHours} onBlur={num('weeklyStudyHours')} /></Field>
              <Field label="Vận động mỗi ngày (phút)"><input className="input" inputMode="numeric" defaultValue={db.settings.dailyMoveMin} onBlur={num('dailyMoveMin')} /></Field>
              <Field label="Tập trung mỗi ngày (phút)"><input className="input" inputMode="numeric" defaultValue={db.settings.dailyFocusMin} onBlur={num('dailyFocusMin')} /></Field>
            </div>
            <Field label="Ngân sách tháng (đ)"><input className="input" inputMode="numeric" defaultValue={db.settings.monthlyBudget} onBlur={num('monthlyBudget')} /></Field>
          </div>
        </GlassCard>

        <GlassCard aria-labelledby="h-data">
          <div className="stack">
            <SectionHeader id="h-data" title="Dữ liệu" subtitle={ephemeral ? 'Đang ở chế độ tạm thời — chưa lưu trên máy.' : 'Lưu riêng tư trên thiết bị này.'} />
            <div className="row wrap">
              <GradientButton variant="soft" size="sm" icon={<Download size={16} />} onClick={exportData}>Xuất JSON</GradientButton>
              <GradientButton variant="soft" size="sm" icon={<Upload size={16} />} onClick={() => file.current?.click()}>Nhập JSON</GradientButton>
              <GradientButton variant="ghost" size="sm" icon={<RotateCcw size={16} />} onClick={() => setConfirmReset(true)}>Xóa tất cả</GradientButton>
            </div>
            <input ref={file} type="file" accept="application/json" className="sr-only" tabIndex={-1} aria-label="Chọn tệp JSON để nhập" onChange={(e) => { const f = e.target.files?.[0]; if (f) importData(f); e.target.value = ''; }} />
          </div>
        </GlassCard>

        <GlassCard as={Link} to="/design" interactive aria-label="Hệ thống thiết kế">
          <div className="row">
            <span className="module-tile-icon" data-module="studio" aria-hidden><PaletteIcon size={20} /></span>
            <div className="grow">
              <p className="t-body" style={{ fontWeight: 600 }}>Hệ thống thiết kế</p>
              <p className="t-caption">Token, thành phần và nhận diện từng lĩnh vực.</p>
            </div>
            <ChevronRight size={18} className="t-muted" aria-hidden />
          </div>
        </GlassCard>
      </div>

      <BottomSheet open={confirmReset} onClose={() => setConfirmReset(false)} title="Xóa toàn bộ dữ liệu?">
        <div className="stack">
          <p className="t-body-sm t-muted">Mọi việc, nhật ký và số liệu trên thiết bị này sẽ bị xóa. Hãy xuất JSON trước nếu muốn giữ bản sao.</p>
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <GradientButton variant="ghost" onClick={() => setConfirmReset(false)}>Hủy</GradientButton>
            <GradientButton variant="danger" onClick={() => { actions.reset(); setConfirmReset(false); toast('Đã xóa dữ liệu'); }}>Xóa tất cả</GradientButton>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
