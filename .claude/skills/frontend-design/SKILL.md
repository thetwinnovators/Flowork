# Frontend Design Skill — Flowerk.io

Use this skill when designing or building new UI screens, components, or layouts for Flowerk.

## Design language

Flowerk uses a **warm neutral** design system — off-white backgrounds, teal accent (`#177F86`), and a warm border palette. It feels like a premium back-office tool, not a startup SaaS.

### Color palette
| Token | Value | Use |
|-------|-------|-----|
| `--accent` | `#177F86` | Primary brand color, CTAs, active states |
| `--accent-light` | teal/5% | Icon backgrounds, selected state fills |
| `bg-background` | `#F8F7F5` | Page background (warm off-white) |
| `bg-surface` | `#FFFFFF` | Cards, panels |
| `bg-surface-sunken` | `#F3F0EB` | Table headers, secondary areas |
| `text-text-primary` | `#0D1112` | Headings, labels |
| `text-text-secondary` | `#6B7280` | Body copy, descriptions |
| `text-text-tertiary` | `#9CA3AF` | Timestamps, metadata |
| `border-border-default` | `#E8E3DC` | Card borders |
| `border-border-subtle` | `#F3F0EB` | Dividers within cards |

### Hover palette
- Interactive list rows: `hover:bg-teal-50` (not `hover:bg-gray-50`)
- Card hover borders: `hover:border-teal-200`

## Layout patterns

### Page layout (authenticated)
```tsx
<div className="min-h-screen page-gradient">
  <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto fw-stagger-children">
    {/* Page header */}
    <div className="mb-8">
      <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">Page Title</h1>
      <p className="text-[13px] text-text-secondary mt-1">Subtitle</p>
    </div>
    {/* Content */}
  </div>
</div>
```

### Card
```tsx
<div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm p-6">
  {/* content */}
</div>
```

### Section header inside a card
```tsx
<div className="px-6 h-12 border-b border-border-subtle bg-surface-sunken flex items-center gap-2">
  <RiXxxLine size={14} className="text-text-tertiary" />
  <h3 className="text-[16px] font-semibold text-text-primary">Section Title</h3>
</div>
```

### Interactive list row
```tsx
<div className="flex items-center gap-4 px-5 py-3.5 hover:bg-teal-50 transition-colors border-b border-[#F3F0EB] last:border-0">
  {/* icon | primary text + secondary text | meta | action */}
</div>
```

### Status badges
```tsx
// Use inline style for custom status colors
<span
  className="text-[11px] font-semibold px-2 py-0.5 rounded-full border"
  style={{ background: statusBg, color: statusColor, borderColor: statusBorder }}
>
  Label
</span>
```

## Typography scale
| Use | Class |
|-----|-------|
| Page title | `text-[22px] font-semibold tracking-tight` |
| Section heading | `text-[16px] font-semibold` |
| Body | `text-[13px]` |
| Small label | `text-[12px]` |
| Micro / uppercase label | `text-[10px] font-semibold uppercase tracking-widest` |
| Timestamp / metadata | `text-[11px] text-text-tertiary` |

## Public pages (`/pay`, `/portal`)
These have their own isolated aesthetic — raw hex values are acceptable:
- Background: `#F8F7F5`
- Cards: `bg-white border border-[#E8E3DC] rounded-2xl`
- Primary text: `#0D1112`
- Secondary text: `#6B7280`
- Company accent: passed via mock data (`company.color`)

## CTAs
- **Primary (gradient)**: `btn-primary` — orange → pink → blue gradient, white text
- **Secondary**: `btn-secondary` — outlined, muted
- **Teal outline**: `border border-[rgba(23,127,134,0.3)] text-[#177F86] hover:bg-[#177F86]/5`

## Icons
Always `@remixicon/react`, line variant preferred, sized with `size` prop not Tailwind width classes.

## Animations
- Page entrance: `fw-stagger-children` on container, `fw-stagger-cards` on grids
- Hover transitions: `transition-colors duration-150`
- Loading spinner: `animate-spin` on a `border-t-accent` ring
