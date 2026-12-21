# Ekoms Design System — "Soft Glass"

Ekoms is a personal operating system that should feel like a premium wellness
app, not an admin dashboard: frosted surfaces over warm, natural light; calm
type; big honest numbers; few, purposeful cards.

A live gallery of every component is at **`/design`** in the running app
(More › Hệ thống thiết kế).

---

## 1. Principles

1. **Readability before atmosphere.** Gradients stay subtle, and glass is always
   tuned so text on it passes WCAG AA. Decoration that costs legibility goes.
2. **One glass layer.** Glass never stacks. A `GlassCard` inside another
   `GlassCard` turns into a flat inset well on its own.
3. **Numbers are the hero.** Weight, balance, distance, hours and progress use the
   metric type styles: large, tabular, tight tracking.
4. **Every empty state has a next step.** If a section has no data, it says
   what to do and offers the button that fills it.
5. **One component library, many moods.** Modules change color tokens only.
   Layout, components, type and spacing are shared.
6. **Calm motion.** Short ease-out transitions, no bounces on content, and all
   motion turns off under `prefers-reduced-motion`.

---

## 2. Tokens (`src/styles/tokens.css`)

Tokens come in three layers. **Components only use layers 2 and 3.**

| Layer | Prefix | Purpose |
|---|---|---|
| Primitives | `--ek-*` | Raw palette from the brand brief, plus derived text-safe shades |
| Semantic | `--bg`, `--fg*`, `--surface-*`, `--accent-*`, … | Meaning, switches with the theme |
| Module | `--mod-*` (set by `[data-module]`) | Per-life-area identity |

### Brand palette (primitives)

| Token | Light | Note |
|---|---|---|
| `--ek-background` | `#F8F6EF` | page |
| `--ek-foreground` | `#18302C` | text, 12.96:1 |
| `--ek-primary` | `#35B8A0` | fills, rings, buttons (**not text**: 2.28:1) |
| `--ek-primary-dark` | `#218C7A` | gradients |
| `--ek-mint` / `--ek-peach` / `--ek-cream` / `--ek-coral` / `--ek-lavender` | `#A8E6D5` / `#FFC4A3` / `#FFF8EE` / `#F58E7D` / `#C8BCE8` | atmosphere, module accents |
| `--ek-muted` | `#71847D` | icons and hairlines only (3.66:1) |

**Text-safe shades added for accessibility.** The brief's `--muted` and
`--primary` fail AA as body text on cream, so these were added:

| Token | Value | Contrast on background |
|---|---|---|
| `--ek-muted-ink` → `--fg-muted` | `#586B64` | 5.25:1 |
| `--ek-primary-ink` → `--accent-ink` | `#1B7566` | 5.13:1 |
| `--ek-ink-on-primary` → `--accent-on` | `#0F2622` | 6.45:1 on primary |

Dark theme: `--bg #101D1A`, `--surface-solid #192B25`, `--fg #F1F6F3`,
`--accent #56CBB0` (7.47:1 on surface).

Run `npm run check:contrast` to check every text token against its surface.

### Semantic tokens

| Token | Use |
|---|---|
| `--bg` | page background (below the atmospheric backdrop) |
| `--fg`, `--fg-muted`, `--fg-subtle` | primary text, secondary text, icons and hairlines (not text) |
| `--accent`, `--accent-strong`, `--accent-ink`, `--accent-on`, `--accent-soft`, `--accent-gradient` | brand action color family |
| `--danger`, `--danger-ink`, `--danger-soft` | destructive actions and negative deltas |
| `--warning`, `--warning-ink`, `--warning-ink-strong` | notices |
| `--surface-glass`, `--surface-glass-strong` | translucent surfaces (cards, nav, sheets) |
| `--surface-solid` | opaque fallback for glass |
| `--surface-inset`, `--surface-inset-strong` | flat wells inside a card, inputs, segmented controls |
| `--border-glass`, `--border-hairline` | card edge highlight, separators |
| `--shadow-ambient`, `--shadow-raised`, `--shadow-fab` | resting cards, floating layers, the primary action |
| `--track`, `--chart-grid` | progress tracks, chart gridlines |
| `--focus-ring` | keyboard focus |

### Type scale

Font: **Inter Variable**, self-hosted via `@fontsource-variable/inter`,
including the full Vietnamese subset. No network font requests.

| Class | Size | Use |
|---|---|---|
| `.t-display` | 32px / 600 | greeting ("Chào Dương") |
| `.t-title` | 26px / 600 | page titles |
| `.t-section` | 18px / 600 | card and section headings |
| `.t-body` / `.t-body-sm` | 16 / 15px | content |
| `.t-caption` | 13px | secondary text (muted) |
| `.t-micro` | 12px | axis labels, meta |
| `.t-metric-xl` / `.t-metric` | 44 / 28px | hero numbers (tabular, −0.035em) |
| `.t-unit` | 0.5em | the unit after a metric ("kg", "km") |

**Vietnamese rules**

- Line-heights never go below 1.25. Stacked diacritics (ệ, ẫ, ự) need the room.
- Only the first word is capitalized: "Thứ Hai, 21 tháng 12", not "Tháng".
  Dates come from `Intl` in lowercase, and `::first-letter` uppercases the
  first letter.
- Numbers use the `vi-VN` locale: decimal comma (`72,4 kg`), dot thousands
  (`85.000 đ`). Compact money uses `N` / `tr` / `tỷ`.

### Spacing, radius, motion

- Spacing: 4px grid, `--space-1` (4) to `--space-12` (48).
  `--page-gutter` is 20px on mobile and 32px from tablet up.
- Radius: `--radius-card` 24px (cards; the range is 20–28),
  `--radius-lg` 28px (sheets, palette), `--radius-md` 16 (wells, inputs),
  `--radius-pill`.
- Motion: `--dur-fast` 160ms (press), `--dur-base` 260ms (sheets, toggles),
  `--dur-slow` 480ms (page and card entrance), `--dur-ring` 900ms (progress).
  Easing is `--ease-out`. All durations are 0 under reduced motion.

---

## 3. Materials

### Atmospheric backdrop

`.ek-backdrop` is one fixed layer with four static radial gradients: mint top
left, lavender hint top right, peach bottom right, cream center. A 3.5% noise
layer stops banding. It is fixed with `position: fixed`, not
`background-attachment: fixed`, which breaks on iOS. It never animates.

### Glass

```
background: var(--surface-glass);                       /* white 58% / surface 62% */
backdrop-filter: blur(22px) saturate(150%);
border: 1px solid var(--border-glass);
box-shadow: var(--shadow-ambient), inset 0 1px 0 rgba(255,255,255,.35);
```

Glass becomes solid (`--surface-solid`) when any of these applies:

- the browser lacks `backdrop-filter` (`@supports not`)
- the user prefers reduced transparency
- the app sets `[data-glass='solid']` on `<html>`, as a performance escape hatch

Sheets, the command palette and the tab bar use `--surface-glass-strong`
(78–94% opaque), because they sit over busy content.

---

## 4. Module identities

Set `data-module="<id>"` on any element. Its descendants receive:

| Token | Meaning |
|---|---|
| `--mod-a`, `--mod-b`, `--mod-gradient` | gradient pair: icon tiles, rings, bars |
| `--mod-solid` | the single strongest tone: chart strokes, check fills, timeline nodes |
| `--mod-ink` | text-safe accent (≥ 4.5:1) |
| `--mod-soft` | tinted background wash |

| Module | Identity | `--mod-a` → `--mod-b` | Ink |
|---|---|---|---|
| `today` | mint + cream | `#A8E6D5` → `#FFF8EE` | `#1B7566` |
| `transformation` | mint + peach | `#A8E6D5` → `#FFC4A3` | `#9A4A2A` |
| `running` | emerald + sky | `#1FA77A` → `#8FCDF0` | `#12704F` |
| `cooking` | peach + warm cream | `#FFC4A3` → `#FFF8EE` | `#974522` |
| `finance` | mint + muted gold | `#A8E6D5` → `#D2B26A` | `#8A6A1F` |
| `work` | blue gray | `#B9C7D4` → `#8DA2B5` | `#455C70` |
| `learning` | soft lavender | `#C8BCE8` → `#E7E0F7` | `#5B46A3` |
| `studio` | indigo | `#A9ABF0` → `#6366D1` | `#4346A8` |
| `faith` | warm cream + gold | `#FFF8EE` → `#D2B26A` | `#8A6A1F` |
| `journal` | warm beige | `#E8D6BC` → `#F6EEE2` | `#7A5E3C` |

Each module has its own dark-theme `--mod-ink` and `--mod-soft`.

---

## 5. Components (`src/components`)

| Component | Purpose | Key props |
|---|---|---|
| **GlassCard** | The only translucent surface. Turns into an inset well when nested. | `variant: glass \| tinted \| inset`, `module`, `padding: none \| sm \| md \| lg`, `index` (entrance stagger), `interactive`, `as` |
| **GradientButton** | Actions | `variant: primary \| module \| soft \| ghost \| danger`, `size: sm \| md \| lg`, `icon`, `iconOnly`, `loading`, `block`, `to` (router link) |
| **ProgressRing** | One animated ring | `value 0–1`, `size`, `stroke`, `from`/`to` colors (default: module tokens), `label` (required, accessible) |
| **ActivityRings** | Concentric rings for several daily goals | `rings: {value, from, to, label}[]`, `size`, `stroke`, `gap` |
| **ProgressBar** | Horizontal goal bar | `value`, `label`, `height` |
| **StatCard** | Label, metric, badge, optional sparkline | `label`, `value`, `unit`, `icon`, `module`, `badge`, `caption`, `trend` |
| **MetricBadge** | Delta pill. Color follows meaning, not direction (weight down is positive). | `trend: up \| down \| flat`, `tone: positive \| negative \| neutral` |
| **ActivityChart** | One entry point for all charts | `type: bar \| line \| sparkline` plus that chart's props |
| ↳ BarChart | Rounded bars from a zero baseline, direct value labels, optional dashed goal | `data`, `format`, `goal`, `xLabel: weekday \| date \| none`, `highlight`, `label` |
| ↳ LineChart | Smooth line with labeled min, max and latest values, and an optional target | `data`, `format`, `target`, `label` |
| ↳ Sparkline | Trend only, no axes | `data`, `height` |
| **FloatingTabBar** | Mobile and tablet nav: Hôm nay · Kế hoạch · **＋** · Thống kê · Khác | — |
| **Sidebar** | Desktop nav that collapses to an icon rail (state persisted) | `collapsed`, `onToggle`, `onSearch` |
| **CommandPalette** | ⌘K / Ctrl+K global search and actions. Ignores diacritics ("an uong" finds "Ăn uống"). | `open`, `onClose` |
| **BottomSheet** | Sheet on phones, centered dialog from 768px. Traps focus, closes on Esc or backdrop, drag-to-dismiss on touch. | `open`, `onClose`, `title`, `hideTitle`, `footer` |
| **QuickCaptureSheet** | Type picker plus one form per capture type, with validation, a toast and undo | opened through `useQuickCapture().open(kind?, preset?)` |
| **SectionHeader** | Card or section title with an optional "action ›" link | `title`, `subtitle`, `action`, `trailing` |
| **CalendarStrip** | Monday-first week, previous and next week, today marker, per-day completion dot | `selected`, `onSelect`, `dayProgress` |
| **Timeline** | Day schedule with a module-colored rail, live "now" marker and done toggles | `items`, `onToggle`, `showNow`, `compact` |
| **TaskRow** | Checkable task with optional priority star, delete (with undo) and an extra slot | `task`, `index`, `allowDelete`, `extra` |
| **EmptyState** / **ErrorState** | No data, or storage failure (retry, or continue without saving) | `icon`, `title`, `description`, `action` |
| **Skeleton** / **SkeletonCard** | Shimmer placeholders while IndexedDB loads | `w`, `h`, `lines`, `ring` |
| **OfflineIndicator** | Reassuring pill shown only while offline | — |
| **Toast** | Confirmation with optional "Hoàn tác" (undo) | `useToast()(text, undo?)` |

Form primitives exported from `QuickCaptureSheet`: `Field`, `Toggle` (an
accessible switch), `Segmented` (a radiogroup).

### Charts: house rules

- Bars always start at zero. Lines may use a padded domain, but then their min,
  max and latest values are labeled directly, so the scale can't mislead.
- One series per chart, in the module's color. The highlighted (current) bar is
  full opacity and the rest are 55%.
- Labels are HTML, not SVG text, so they stay crisp in the stretched viewBox.
- Every chart has an `aria-label` that summarizes it.

---

## 6. Layout

| Width | Navigation | Content |
|---|---|---|
| < 768px (phones) | FloatingTabBar (safe-area aware) | one column, max 640px |
| 768–1023px (tablets) | FloatingTabBar | two-column `.dash` grid, max 920px |
| ≥ 1024px (desktop) | Sidebar, top bar with global search, floating ＋ | 3-column Today; 12-column `.dash` (`span-4/5/7/8/full`), max 1180px |

The Today grid uses named areas, so the DOM keeps the mobile priority order:
progress, capture, priorities, schedule, transformation, activity, meal.
Larger screens rearrange it without duplicating markup.

### iOS and PWA

- `viewport-fit=cover` with `env(safe-area-inset-*)` on the tab bar, sheets,
  toasts and main padding
- `apple-mobile-web-app-*` meta and a `black-translucent` status bar
- `theme-color` follows the in-app theme
- Inputs use ≥ 16px text, so iOS doesn't zoom on focus
- The service worker (`public/sw.js`) caches the app shell for offline launch
  (network-first for navigations)

---

## 7. Accessibility checklist

- Text tokens are AA on every surface (`npm run check:contrast`)
- axe-core: 0 violations across 10 routes, light and dark, phone and desktop
  (last checked when the frontend was first built)
- Touch targets are ≥ 44px. Check circles extend their hit area with `::after`.
- Focus is visible everywhere (`--focus-ring`). There's a skip link to the main
  content.
- Sheets and the palette are modal dialogs: focus is trapped and returns to the
  opener.
- Progress rings and bars expose `role="img"` or `progressbar` with readable
  labels.
- Reduced motion turns off all animation. Reduced transparency turns glass
  solid.
