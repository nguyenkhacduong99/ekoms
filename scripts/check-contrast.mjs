// Verifies WCAG contrast for the text tokens in src/styles/tokens.css.
// Glass surfaces are evaluated as their worst case: the translucent surface
// composited over the plain page background.
//   node scripts/check-contrast.mjs
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const over = (rgb, a, bg) => rgb.map((c, i) => Math.round(c * a + bg[i] * (1 - a)));

const light = { bg: hex('#F8F6EF') };
light.glass = over([255, 255, 255], 0.58, light.bg);
const dark = { bg: hex('#101D1A') };
dark.glass = over(hex('#192B25'), 0.62, dark.bg);

const checks = [
  // [label, fg, surface, min]
  ['light fg on bg', '#18302C', light.bg, 4.5],
  ['light fg-muted on bg', '#586B64', light.bg, 4.5],
  ['light fg-muted on glass', '#586B64', light.glass, 4.5],
  ['light accent-ink on bg', '#1B7566', light.bg, 4.5],
  ['light accent-ink on glass', '#1B7566', light.glass, 4.5],
  ['light danger-ink on glass', '#B6483A', light.glass, 4.5],
  ['light ink on primary button', '#0F2622', hex('#35B8A0'), 4.5],
  ['light fg-subtle (icons, ≥3:1)', '#71847D', light.bg, 3],
  ['transformation ink', '#9A4A2A', light.glass, 4.5],
  ['running ink', '#12704F', light.glass, 4.5],
  ['cooking ink', '#974522', light.glass, 4.5],
  ['finance / faith ink', '#8A6A1F', light.glass, 4.5],
  ['work ink', '#455C70', light.glass, 4.5],
  ['learning ink', '#5B46A3', light.glass, 4.5],
  ['studio ink', '#4346A8', light.glass, 4.5],
  ['journal ink', '#7A5E3C', light.glass, 4.5],
  ['dark fg on bg', '#F1F6F3', dark.bg, 4.5],
  ['dark fg-muted on glass', '#A3B6AF', dark.glass, 4.5],
  ['dark accent on glass', '#56CBB0', dark.glass, 4.5],
  ['dark danger-ink on glass', '#F7A496', dark.glass, 4.5],
];
let fail = 0;
for (const [label, fg, surf, min] of checks) {
  const r = ratio(hex(fg), surf);
  const ok = r >= min;
  if (!ok) fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${r.toFixed(2).padStart(5)}:1  (min ${min})  ${label}`);
}
process.exit(fail ? 1 : 0);
