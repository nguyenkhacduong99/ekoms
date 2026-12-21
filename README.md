# Ekoms

A premium, mobile-first personal operating system covering your day, plans,
body, running, cooking, money, work, learning, creative studio, faith and
journal, in one calm "Soft Glass" interface.

It's local-first: your data stays on your device (IndexedDB) and the app works
offline as an installable PWA.

## Run

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5173. On iPhone, use Share › Add to Home Screen to run
it standalone.

For visual review in dev, add `?fixture=review` to the URL for populated
sample data, or `?fixture=empty` for empty states. Fixture data is never saved.

## Scripts

| Script | What it does |
|---|---|
| `npm run build` | typecheck and production build |
| `npm run check:contrast` | verify WCAG contrast of the color tokens |
| `npm run review:screens` | screenshot every screen at 4 widths in both themes and fail on horizontal overflow or runtime errors (needs `npm run dev` running) |
| `npm run icons` | regenerate PNG icons from `public/icons/icon.svg` |

## Docs

- [Design system](docs/design-system.md): tokens, materials, module identities,
  components, layout, accessibility
- [Frontend handoff](docs/frontend-handoff.md): what's done and what's left for
  the implementation agent

Stack: Vite, React and TypeScript, plain CSS custom properties (no CSS
framework), react-router, idb-keyval, lucide icons and self-hosted Inter.
