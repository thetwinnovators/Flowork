# Frontend Rules — Flowerk.io

These rules apply to all files in `src/app/`, `src/components/`, and `src/app/page.tsx`.

## Framework
- **Next.js 15 App Router** — use Server Components by default; add `'use client'` only when the component needs browser APIs, event handlers, or React state/effects
- Pages inside `(app)/` are authenticated. Pages outside route groups (`/pay`, `/portal`) are public and must not import auth utilities

## Styling
- **Tailwind CSS v4** — use utility classes; avoid arbitrary values except for precise pixel values not in the scale
- **Design tokens first** — always prefer CSS variables over raw values:
  - Text: `text-text-primary`, `text-text-secondary`, `text-text-tertiary`
  - Backgrounds: `bg-surface`, `bg-surface-sunken`, `bg-background`
  - Borders: `border-border-default`, `border-border-subtle`
  - Accent: `text-accent`, `bg-accent`, `bg-[var(--accent-light)]`
  - Status: `var(--status-success)`, `var(--status-error)`, `var(--status-warning)`
- **Exception**: public pages (`/pay/[id]`, `/portal/`) may use raw hex (`#F8F7F5`, `#0D1112`, etc.) since they have their own isolated aesthetic

## Icons
- Use `@remixicon/react` exclusively — no lucide, heroicons, or other icon libraries
- Size via the `size` prop: `<RiCheckLine size={16} />` — not via className `w-4 h-4`
- Line-style icons preferred (`RiXxxLine`) over filled (`RiXxxFill`) for UI chrome

## Interactive elements
- Row/card hover: `hover:bg-teal-50` for interactive list rows
- Button primary: use `btn-primary` class (gradient: orange → pink → blue)
- Button secondary: use `btn-secondary` class
- Focus states: always include `focus:ring-2 focus:ring-accent/15` on inputs

## Component conventions
- Keep component files under ~300 lines; split into sub-components if larger
- Co-locate small helper components in the same file as the page
- Shared reusable components go in `src/components/ui/`
- Domain-specific components (dashboard, schedule, flows) go in `src/components/<domain>/`

## Forms
- Validate with Zod schemas (see `src/lib/invoices/schemas.ts` for the pattern)
- Show inline field errors, not just toast notifications
- Disable submit button during async operations; show a spinner

## Accessibility
- Interactive elements must be keyboard accessible
- Images need `alt` text
- Use semantic HTML (`<button>` not `<div onClick>`, `<nav>`, `<main>`, `<section>`)
