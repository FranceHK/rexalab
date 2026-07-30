# Design System: Rexalab

Rexalab is a two-surface product: a marketing site (hero, services, portfolio, testimonials) that sells the agency, and a dense internal Business OS (CRM, invoices, quotations, contracts, projects, payments, analytics) that runs it. Both surfaces share one design language, calibrated to different densities.

**Baseline dials:** Variance 7 (marketing) / 3 (dashboard) · Motion 6 · Density 3 (marketing) / 7 (dashboard)

## 1. Visual Theme & Atmosphere

A clinical-teal control room. The marketing site is gallery-airy and confident — deep navy space punctuated by a single teal signal color, generous negative space, and slow ambient motion (drifting gradients, floating 3D elements via Spline/Three.js). The dashboard is its cockpit counterpart: the same navy-and-teal language compressed into dense, scannable tables and cards, monospace numerics, and instant-feedback micro-interactions. Nothing decorative ever competes with the data.

## 2. Color Palette & Roles

- **Void Navy** (`#05070f`) — Dark-mode primary background (`--background`)
- **Slate Ink** (`#0f172a`) — Light-mode primary text / dark-mode secondary depth (`--color-dark`)
- **Deep Slate** (`#1e293b`) — Secondary dark surface, elevated panels (`--color-dark-2`)
- **Paper White** (`#ffffff`) — Light-mode background surface
- **Mist Foreground** (`#f1f5f9`) — Dark-mode primary text
- **Signal Teal** (`#0F766E`) — The single accent. Primary CTAs, active nav states, focus rings, chart highlights, selection color
- **Bright Teal** (`#14a89d`) — Hover/light state of the accent, gradient endpoint only — never a second competing accent
- **Whisper Border** (`rgba(15,23,42,0.08)` light / `rgba(241,245,249,0.08)` dark) — 1px structural lines, card borders
- **Glass Surface** (`rgba(255,255,255,0.6)` light / `rgba(15,23,42,0.55)` dark, 20px blur) — Navbar, modals, floating panels
- **Teal Glow** (`rgba(15,118,110,0.35)`, 60–80px spread) — Ambient shadow behind hero elements and active dashboard cards only

**Constraints:** exactly one accent (teal) across both surfaces. No purple, no neon, no second accent hue for "success/warning" — use teal-tinted opacity steps and text weight before reaching for new colors. Status semantics (paid/overdue, won/lost) may use a restrained amber/red *only* as functional indicators (small dots, badges), never as decorative fills or gradients.

## 3. Typography Rules

- **Display/Headlines:** Geist (`--font-geist-sans`), track-tight, weight-driven hierarchy — already wired via `next/font`. Never inflate to scream; let weight (600–700) and Signal Teal carry emphasis, not size alone
- **Body:** Geist, relaxed leading (1.6), 65ch max-width, `--color-dark-2` / Mist Foreground at 70% opacity for secondary text
- **Mono:** Geist Mono (`--font-geist-mono`) — mandatory for all dashboard numerics: invoice totals, dates, IDs, table figures, timestamps, QR/reference codes
- **Editorial accent (marketing only, sparing):** if a serif moment is ever wanted for a testimonial or big pull-quote, use `Instrument Serif` — never a generic serif, never in the dashboard
- **Banned:** Inter (already correctly avoided), system-ui as a display font, any serif inside `/admin`

## 4. Component Stylings

- **Buttons:** Flat teal fill for primary, ghost/outline (teal border, transparent fill) for secondary. -1px tactile translate + slight shadow compression on `:active`. No outer glow beyond the existing `--shadow-glow` token, used only on hero CTAs — never on dashboard buttons
- **Cards:** Marketing cards use the existing `.glass` treatment (blur + subtle border) with generous rounding (1.5–2rem) and teal-tinted shadow, used only where they communicate real hierarchy (pricing, testimonials). Dashboard cards (CRM, invoices, projects) are flatter and tighter (0.75–1rem radius, 1px `--border-subtle`) — at Density 7, prefer border-top dividers over full card chrome for list rows
- **Tables (`@tanstack/react-table` surfaces):** Numeric columns right-aligned in Geist Mono. Row hover = 4–6% teal tint, never a full-saturation highlight. Sticky header, zebra-free — rely on border-subtle row dividers
- **Inputs/Forms:** Label above input, helper text optional, error text below in a muted red, standard 0.5rem gap. Focus ring in Signal Teal at 40% opacity, 2px
- **Loaders:** Skeletal shimmer matching exact card/table row dimensions — no circular spinners anywhere, marketing or dashboard
- **Empty States** (CRM leads, empty invoice lists): composed, illustrated with the existing ambient-background/ grid-pattern motifs, one clear primary action — never bare "No data" text
- **Status badges** (invoice paid/overdue, lead won/lost): small pill, colored text on 10% tint background, never solid fill

## 5. Layout Principles

- **Marketing:** asymmetric, split-screen sections — the existing section roster (hero, about, services, portfolio, stats, process, tech-stack, testimonials, faq, cta) should alternate left/right image-text weighting. Centered hero layouts are banned at this variance level; the hero should read as confidently off-center, with Spline/Three.js elements occupying their own zone, never overlapping headline text
- **Dashboard:** CSS Grid-first, max-width containment per panel, sidebar + content shell (see `layout.tsx` under `/admin/(protected)`). No 3-equal-column filler rows — group related metrics in asymmetric 2:1 or 3:2 splits
- **Both surfaces:** full-height sections use `min-h-[100dvh]`, never `h-screen`. Contain marketing content at 1400px centered; dashboard content fills the shell but tables scroll horizontally in their own container rather than breaking page width

## 6. Responsive Rules

- Below 768px, all dashboard multi-column layouts (CRM boards, analytics grids) collapse to single column; tables become horizontally scrollable within their own `overflow-x-auto` wrapper, never the page
- Marketing sections collapse to single column below 768px; inline hero imagery moves below the headline rather than beside it
- Headlines scale via `clamp()`; body text never below 1rem
- All tap targets (nav items, table row actions, invoice action buttons) minimum 44px
- Navbar collapses to a clean mobile menu; admin sidebar collapses to an icon rail or drawer

## 7. Motion & Interaction

- Spring physics (`stiffness: 100, damping: 20`) via the existing Framer Motion / GSAP stack for all interactive elements — no linear easing
- Marketing: slow ambient loops already present (`animate-float`, `animate-float-slow`, `animate-marquee`, `animate-spin-slow`) drive the 3D/ambient background — keep these perpetual but subtle, never distracting from copy
- Dashboard: micro-interactions only on state change (row insert/remove, status flip, toast) — staggered cascade on initial table/list load, not on every re-render
- Animate exclusively via `transform`/`opacity`; never `top`/`left`/`width`/`height`
- No scroll-hijacking filler ("scroll to explore" / bouncing chevrons) on the marketing site — the section rhythm should pull the user down on its own

## 8. Anti-Patterns (Banned)

- No emojis anywhere, marketing or dashboard
- No Inter, no generic serif (Times New Roman, Georgia, Garamond) outside the one sanctioned Instrument Serif exception
- No pure black — Void Navy (`#05070f`) is the darkest surface
- No second accent hue; no purple/neon glows
- No 3-equal-column generic feature rows
- No generic placeholder names in seed/demo data ("John Doe", "Acme Corp", "Nexus") — use plausible Rexalab-style client/project names
- No fake round numbers in demo data (avoid `99.99%`, flat `50%`)
- No AI copywriting clichés ("Elevate", "Seamless", "Unleash", "Next-Gen") in marketing copy
- No "scroll to explore" filler, no bouncing chevrons
- No broken Unsplash links in mockups — use `picsum.photos` or SVG avatars
- No centered hero on the marketing site
- No circular spinners; skeletons only
