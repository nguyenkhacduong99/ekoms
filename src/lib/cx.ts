export const cx = (...parts: Array<string | false | null | undefined | 0>) => parts.filter(Boolean).join(' ');

export const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);
