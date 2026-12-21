# Frontend handoff: Claude Code → OpenAI Codex

Status of the UI directive and what is left for the implementation agent.

## Done (Claude Code)

- Visual identity and the three-layer token system: `src/styles/tokens.css`,
  documented in `docs/design-system.md`
- Component library, all 14 required components plus Sidebar, CommandPalette,
  TaskRow, ProgressBar, Toast, Skeleton: `src/components`
- Responsive screens: Today, Planner, Insights, More, one template for every
  module (`/m/:id`) and a live component gallery (`/design`)
- Local-first data layer (`src/data/store.ts`): IndexedDB persistence; loading,
  ready and error states; undo; JSON import and export
- PWA shell: manifest, icons, service worker, iOS meta, safe areas
- Visual review on 375, 430, 820 and 1440px, light and dark:
  `npm run review:screens` reports no horizontal overflow and no runtime errors
- axe-core audit: 0 violations. Token contrast: `npm run check:contrast` passes.

## How data works today

There is no backend. Everything the user captures is real and persists on the
device under the IndexedDB key `ekoms-db-v1`. The data shape is in
`src/data/types.ts`, and screens read it only through `src/data/selectors.ts`.

To connect a sync or backend, keep the `actions` API and the `useStore`
selector contract, and swap the persistence inside `store.ts`. Screens should
not need to change.

**Dev-only fixtures** for visual review:

- `?fixture=review` loads populated sample data
- `?fixture=empty` loads empty states

Fixtures live in memory, are never persisted, and are tree-shaken out of
production builds (`import.meta.env.DEV` guard; checked by grepping `dist/`).

## Open items for Codex

1. **Real iOS verification.** Install to the Home Screen on a small and a large
   iPhone and check:
   - safe areas in standalone mode, especially around the tab bar
   - status bar tint
   - the BottomSheet drag gesture
   - keyboard overlap in the quick capture forms
2. **Performance on device.** Profile scrolling on an older iPhone with Safari
   Web Inspector. If blur is expensive, set `document.documentElement.dataset.glass = 'solid'`
   on low-end devices; tokens fall back automatically.
3. **Service worker updates.** `public/sw.js` uses a fixed cache name. Add a
   build hash or version bump so updates go out, and decide on an update prompt.
4. **Data integrations.** Connect any external sources (health or running
   imports, bank exports) through `actions.addEntry`.
5. **Tests.** The interaction flows verified ad hoc during this pass should
   become a committed Playwright suite:
   - capture, toggle and reload persistence
   - validation errors
   - Esc closes sheets
   - tab navigation
6. **Photography.** Meal photos are captured by the user and downscaled to
   ≤1024px JPEG on the device. If the user wants curated imagery (running, gym,
   Vietnamese food), host it with `srcset` sizes. No stock imagery is bundled.
7. **Second visual review.** Both agents must review before the frontend is
   declared complete: run `npm run dev`, then `npm run review:screens`, then
   look at the screenshots in `review-shots/`.
