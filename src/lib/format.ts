const nf1 = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
const nf0 = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });

export const num1 = (n: number) => nf1.format(n);
export const num0 = (n: number) => nf0.format(n);

/** 1 250 000 → "1,25 tr" ; 820 000 → "820 N" ; full form available via vnd() */
export const vndCompact = (n: number) => {
  const a = Math.abs(n);
  const sign = n < 0 ? '−' : '';
  if (a >= 1_000_000_000) return `${sign}${nf1.format(a / 1_000_000_000)} tỷ`;
  if (a >= 1_000_000) return `${sign}${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(a / 1_000_000)} tr`;
  if (a >= 1_000) return `${sign}${nf0.format(a / 1_000)} N`;
  return `${sign}${nf0.format(a)} đ`;
};
export const vnd = (n: number) => `${nf0.format(n)} đ`;

export const duration = (min: number) => {
  if (min < 60) return `${Math.round(min)} phút`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h} giờ ${m} phút` : `${h} giờ`;
};
export const hours1 = (min: number) => nf1.format(min / 60);

/** Running pace in min/km → "5'42\"" */
export const pace = (minutes: number, km: number) => {
  if (!km) return '—';
  const p = minutes / km;
  const m = Math.floor(p);
  const s = Math.round((p - m) * 60);
  return `${m}'${String(s).padStart(2, '0')}"`;
};

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
