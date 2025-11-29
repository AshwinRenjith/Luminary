# Luminary Design Refresh Plan

## Purpose
Create a recipient-first experience that feels premium, emotionally resonant, and tailored for women. Every visual, motion, and interaction should reinforce intimacy, ritual, and delight while staying performant in Vite/React Three Fiber constraints.

## Design Pillars
1. **Celestial Couture** – Elegant astronomy inspired by fine jewelry instead of arcade sci-fi.
2. **Guided Intimacy** – Reduce friction for senders/recipients with intentional copy, calm transitions, and soft feedback.
3. **Living Heirloom** – Treat each share as a keepsake: archival typography, tactile glassmorphism, subtle audio motifs.

## Streams & Actions

### 1. Branding & Visual Language
- Introduce a hero typography pairing (Didone display + modern sans). Map to CSS custom properties for reuse.
- Expand palette beyond Dawn/Midnight/Vintage using tonal ramps (golds, blush, deep indigo) with semantic tokens for backgrounds, accents, and glow.
- Define glow/motion system: orbiting sparkles, lens flares, and parallax gradients tied to theme tokens.
- Update favicon & meta preview to reflect the refreshed identity.

### 2. Starfield & 3D Scene Polish
- Replace default R3F materials with custom shader or MeshPhysicalMaterial: pearlescent shimmer, micro-flakes, fresnel edge.
- Introduce constellation linking animation (sequenced line draws w/ easing) when a message loads.
- Add atmospheric layers: particle dust, volumetric haze plane, slow camera drift driven by recipient interaction (pointer/touch).
- Performance guardrail: Dynamic quality scaling (reduce particles on mobile/low end) via Zustand store flag.

### 3. UI Shell & Layout
- Redesign pane layout with card-like surfaces (glass blur, 1px light borders) and elevated CTAs using gradient strokes.
- Add ritual microcopy: e.g., “Seal this message” replacing generic buttons.
- Build `LayoutShell` wrapping `CreatorStudio` and `UniverseViewer` so shared elements (header, progress, bottom nav) synchronize.
- Implement responsive rules for portrait devices: stacked cards, larger tap targets, simplified nav icons.

### 4. Recipient Journey Enhancements
- Landing experience: fade in greeting, show sender avatar initials, highlight theme chosen.
- Guided storytelling: timeline dots or orbit markers to pace through messages; integrate `PageTransition` variations per section.
- Add optional audio bed (e.g., distant choir pad) with gentle controls, default muted per browser policy.
- Completion moment: confetti of stars + prompt to “write back” (CTA linking to Creator Studio prefilled).

### 5. Accessibility & Internationalization
- Contrast check new palette against WCAG AA; document token pairs passing/ failing.
- Provide prefers-reduced-motion fallback that swaps heavy shaders/animations for simple fades.
- Externalize key strings to `lib/i18n.ts` scaffold for future localization.

## Implementation Roadmap
1. **Foundation (Day 1-2)**
   - Add typography/palette tokens, update global styles (`index.css`).
   - Create shared layout components & refine copy deck.
2. **Immersive Scene (Day 3-4)**
   - Upgrade `StarField`, `Constellation`, and `Scene` materials + animations; add quality scaling.
3. **Recipient Flow (Day 5)**
   - Polish `LandingPage` + `UniverseViewer` transitions, add timeline UI.
4. **Ritual Touches (Day 6)**
   - Audio pad integration, completion celebration, favicon/meta updates.
5. **QA & Accessibility (Day 7)**
   - Contrast/motion tests, responsive sweeps, share end-to-end validation.

## Success Metrics
- 90%+ of flows ship with the new layout shell and palette.
- Load-to-first-interaction under 2.5s on mid-tier mobile (throttled test).
- Positive qualitative feedback from 3+ target recipients.
- Documented theming tokens + UI kit to unblock future contributors.
