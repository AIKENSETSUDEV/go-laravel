# Atlas Console design guidelines

Derived from the Modernize React admin philosophy and adapted for this app.

## Design philosophy

1. **Quiet chrome, loud data** — Soft mist canvas (`--color-paper`), white cards, thin borders. Content and status carry the hierarchy, not heavy frames.
2. **One surface level** — Cards sit on the canvas. Never nest a card inside a card. Tables live inside one card shell.
3. **Single-line rows** — Directory tables show one visual baseline per row: avatar + primary/meta stack, truncated text, badge, icon actions. Editing is an explicit mode, not a taller permanent layout.
4. **Soft status** — Pastel wash + saturated label (success / warning / accent / neutral). No hard outlines on chips.
5. **Icons with labels** — Lucide outline icons at 16–18px, stroke 1.75. Prefer icon + short label; icon-only needs an accessible name.
6. **Breathing room** — Card radius 12px, cell padding ~16–24px, section gaps 24px. Prefer whitespace over dividers.
7. **Responsive by default** — Every component must work from ~360px up. Tables become card lists under `md`; toolbars stack; nav becomes a drawer on small screens.

## Tokens (source of truth)

Use CSS variables from `resources/css/tokens.css` only. Do not hard-code hex in components except theme picker values.

| Role | Token |
| --- | --- |
| Canvas | `--color-paper` / `--color-atmosphere` |
| Card | `--color-paper-2` |
| Ink | `--color-ink`, `--color-ink-2`, `--color-muted` |
| Border | `--color-rule` |
| Accent | `--color-accent` (theme primary) |
| Radius | `--radius-card`, `--radius-input`, `--radius-pill` |
| Shadow | `--shadow-card`, `--shadow-float` |

## Typography

- Body: Plus Jakarta Sans via `--font-body`.
- Page title: ~20–24px semibold.
- Card title: ~18px (1.125rem) semibold.
- Table headers: 13px semibold, muted, sentence case (never tracked small-caps).
- Primary cell text: 14px medium/semibold; meta under it: 12px muted.

## Component inventory

Import from `@/components/ui`:

| Component | Use for |
| --- | --- |
| `Button` | Primary / secondary / ghost / danger actions |
| `Card`, `CardHeader`, `CardBody`, `CardFooter` | Page sections and table shells |
| `Badge` | Status / type chips |
| `Avatar`, `Person` | Identity stacks in lists and tables |
| `TextField`, `SelectField` | Form controls with label + error |
| `SegmentedControl` | Filter chips |
| `EmptyState` | Zero-result blocks |
| `Stat` | KPI tiles (dashboard) |
| `Stack`, `Inline` | Responsive spacing layouts |
| `DataTable` (+ cell helpers) | Desktop tables |
| `DataList` | Mobile card list alternative to tables |

Confirmations: `useConfirm()` from `@/components/ConfirmDialog` (must sit under `ActionFeedbackProvider`).

## Layout rules

- **Sidebar**: White surface, icon + label links, nested groups with chevron. Collapses to icons on desktop; drawer on mobile.
- **Top bar**: Title left; notifications, user, logout right. Wraps on narrow viewports.
- **Content**: Max width ~90rem, horizontal padding scales (`1rem` → `2rem`).
- **Grids**: Prefer `minmax(0, 1fr)` tracks; never force fixed multi-column forms under `sm`.

## Responsiveness checklist (required for every new UI)

- [ ] Usable at 360px width without horizontal page scroll (tables may scroll inside their region).
- [ ] Touch targets ≥ 40px height.
- [ ] Toolbars and headers wrap; no clipped actions.
- [ ] Tables: card/list fallback under `md` when rows are interactive or dense.
- [ ] Sticky columns optional on desktop only; disabled or simplified on small screens.
- [ ] Focus-visible rings on every control; Escape closes overlays.

## Do / don’t

**Do**

- Truncate long emails/slugs with `title` for full value.
- Keep row height consistent in view mode.
- Use token colors and shared `ui-*` / library primitives.

**Don’t**

- Stack permanent multi-line editors inside table cells.
- Use `window.confirm`.
- Invent one-off button or chip styles per page.
- Hide critical actions behind hover-only on touch devices.
