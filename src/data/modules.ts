import {
  BookOpen, Briefcase, CookingPot, Dumbbell, Footprints, Palette, PenLine, Sparkles, Sun, Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { ModuleId } from './types';

export interface ModuleDef {
  id: ModuleId;
  label: string;
  blurb: string;
  icon: LucideIcon;
}

export const MODULES: Record<ModuleId, ModuleDef> = {
  today:          { id: 'today',          label: 'Hôm nay',     blurb: 'Nhịp sống mỗi ngày',        icon: Sun },
  transformation: { id: 'transformation', label: 'Thay đổi',    blurb: 'Cân nặng & tập luyện',       icon: Dumbbell },
  running:        { id: 'running',        label: 'Chạy bộ',     blurb: 'Quãng đường & nhịp độ',      icon: Footprints },
  cooking:        { id: 'cooking',        label: 'Nấu ăn',      blurb: 'Thực đơn & bữa ăn',          icon: CookingPot },
  finance:        { id: 'finance',        label: 'Tài chính',   blurb: 'Thu chi & ngân sách',        icon: Wallet },
  work:           { id: 'work',           label: 'Công việc',   blurb: 'Thời gian tập trung',        icon: Briefcase },
  learning:       { id: 'learning',       label: 'Học tập',     blurb: 'Giờ học & mục tiêu',         icon: BookOpen },
  studio:         { id: 'studio',         label: 'Studio',      blurb: 'Dự án sáng tạo',             icon: Palette },
  faith:          { id: 'faith',          label: 'Đức tin',     blurb: 'Cầu nguyện & suy niệm',      icon: Sparkles },
  journal:        { id: 'journal',        label: 'Nhật ký',     blurb: 'Suy nghĩ & cảm xúc',         icon: PenLine },
};

export const LIFE_MODULES = (Object.keys(MODULES) as ModuleId[]).filter((m) => m !== 'today');
