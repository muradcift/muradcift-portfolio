# Design System: Murad Portfolio (Palette B — Alabaster Stone + Deep Botanical Pine)

## Direction
Editorial technical showcase on light alabaster stone with deep botanical pine accents. High contrast, calm typography, real shipped artifacts, zero decorative filler.

## Color Tokens
- Canvas (`--bg`): `#F5F6F4`
- Subtle surface (`--surface`): `#EAECE8`
- Elevated surface (`--surface-elevated`): `#DFE3DC`
- Panel white (Services handoff): `#FFFFFF`
- Primary ink (`--text`): `#121915`
- Unselected row title: `#26332C`
- Muted ink (`--text-muted`): `#4E5A53`
- Primary accent (`--accent`): `#135D43`
- Hairline border (`--hairline`): `rgba(18, 25, 21, 0.11)`
- Frame border (`--frame-border`): `rgba(18, 25, 21, 0.14)`
- CLI stage surface (`--cli-bg`): `#121714`
- CLI stage ink (`--cli-text`): `#E6ECE8`
- CLI stage muted (`--cli-muted`): `#97A39C`
- CLI stage log (`--cli-log`): `#CED7D1`
- CLI stage success (`--cli-ok`): `#5AC896`
- Screenshot stage backdrop: `#101311`

## Typography
- Display & UI Sans: `Schibsted Grotesk` (weights `400`, `500`, `600`)
- Monospace: `IBM Plex Mono` (weights `400`, `500`)
- Allowed font sizes: `34px`, `32px`, `16px`, `15.5px`, `15px`, `14.5px`, `14px`, `13.5px`, `13px`, `12.5px`, `12px`
- `font-variant-numeric: tabular-nums` is restricted to `.service-eta` and `.cli-stage`.

## Radii & Spacing
- Allowed border radii: `4px`, `6px`, `10px`
- Max shell width: `1180px`, two-column stage (`430px` + `1fr`, `64px` gap on desktop)

## Anti-Slop Bans
- No gradients, glassmorphism, glow/neon shadows, or animated background blobs.
- No Inter/Roboto/Space Grotesk, no violet/indigo/cyan AI palettes, no warm cream palettes.
- No nested card boxes inside the project list, no eyebrow chips/badges above `<h1>`, no fake metrics or placeholder stock visuals.
