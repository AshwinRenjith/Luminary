<div align="center">

# 🌌 Luminary — The Constellation of Us

Craft personalized constellations filled with shared memories. Luminary blends cinematic UI, React Three Fiber scenes, and an emotion-driven design system (Dawn, Midnight, Vintage) to create a heartfelt gifting experience.

</div>

## Table of Contents
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Architecture Overview](#architecture-overview)
- [Wizard & Viewer Flow](#wizard--viewer-flow)
- [Contributing](#contributing)

## Tech Stack
- **React 18 + TypeScript** powered by **Vite**
- **Framer Motion** for cinematic transitions
- **React Three Fiber / drei** for stars, constellations, and atmospheric fog
- **Zustand (persist)** for lightweight global state + localStorage
- **Tailwind CSS** with custom glassmorphism utilities
- **Lucide Icons** for lightweight SVG iconography

## Quick Start
```bash
# install dependencies
npm install

# start in dev mode (http://localhost:5173)


# create a production build
npm run build

# preview the production build
npm run preview
```bash
# install dependencies
npm install

# start Vite + the share API (http://localhost:5173 + http://localhost:8788)
npm run dev

# run only the share API (useful for deployments)
    CreatorStudio.tsx   → Multi-step wizard to craft a universe

# create a production build
npm run build

# preview the production build + share API
npm run preview
```

## Sharing Service
- **Local development**: The Express API in `server/index.mjs` persists universes to `server/data/shares.json`. `npm run dev` / `npm run preview` automatically launch it alongside Vite.
- **Production (Vercel)**: The `api/share*.ts` serverless functions write snapshots to [Vercel Blob](https://vercel.com/docs/storage/vercel-blob). Add a `BLOB_READ_WRITE_TOKEN` environment variable in your Vercel project (create one via `npx @vercel/blob@latest token`) so those routes can store and read data.
- The client resolves `import.meta.env.VITE_API_URL ?? '/api'`. Leave the variable empty on Vercel (so it hits the bundled API). If you self-host the Express server elsewhere, set `VITE_API_URL` to its public base URL (e.g. `https://api.example.com`).
- Payload limit defaults to **25 MB**; large constellations with high-resolution photos may require increasing `MAX_SHARE_SIZE` locally or optimizing uploads.
    UniverseViewer.tsx  → Recipient-facing journey (“Voyager mode”)
  store/useUniverseStore.ts → Zustand store + persistence layer
  lib/
    constellations.ts   → Template star coordinates
    music.ts            → Soundtrack metadata (id, artist, bpm)
    themes.ts           → Dawn, Midnight, Vintage palettes
    utils.ts            → Tailwind `cn` helper
```

Static assets live under `public/` (audio, icons) and `src/assets/`. Vite handles bundling + HMR.

## Architecture Overview

### State & Data Flow
- All wizard + viewer state is centralized in `useUniverseStore` (Zustand) with persistence enabled. Key slices: `recipientName`, `templateId`, `memories`, `musicTrack`, `theme`, `finalMessage`, and Voyager progress flags.
- Pages/components subscribe directly via the hook. Creator steps mutate store fields, while Universe Viewer treats them as read-only.
- `CONSTELLATION_TEMPLATES` provides deterministic coordinates + adjacency, enabling the same data to drive both editing and playback.

### Theming System
- `THEMES` maps `dawn` | `midnight` | `vintage` → gradients, glass styles, typography colors, and Three.js colors.
- Scene + Constellation + UI surfaces reference `currentTheme = THEMES[theme] ?? THEMES.midnight`, ensuring a complete palette swap when users choose a vibe.

### 3D Layer
- `Scene` sets up a `<Canvas>` with fog, orbit controls, a procedural `StarField`, and Drei `Stars` for parallax depth. It renders children (usually the Constellation) on top.
- `Constellation` builds sprites + glowing lines per template. It has two modes:
  - **Creator mode** (default) — every star is clickable, “MEMORY” labels show saved status.
  - **Voyager mode** — only unlocked stars render; “next” star pulses to guide the recipient.
- `StarField` renders thousands of ✦ sprites (canvas-generated texture) for background ambience.

### UI & Motion
- `PageTransition` applies consistent blur/fade when navigating between routes.
- Framer Motion orchestrates each wizard step, overlays, and the Voyager gate entrance.
- Tailwind + custom utility classes provide the glass/gradient look; fonts are loaded in `index.html` (Cormorant Garamond + Montserrat).

## Wizard & Viewer Flow

```mermaid
flowchart LR
  A[Landing “Begin Journey”] --> B[Creator: Name]
  B --> C[Creator: Constellation Casting]
  C --> D[Per-star Memory Editor]
  D --> E[Creator: Atmosphere (music + theme)]
  E --> F[Creator: Finale Message]
  F --> G[Share Link]
  G --> H[Recipient Gate]
  H --> I[Voyager Constellation]
  I --> J[Memory Overlay]
  J -->|All stars complete| K[Finale Message Reveal]
```

- **Creator journey** collects recipient name, selects a constellation template, attaches photos/stories to each star, chooses music + theme, and writes a finale note.
- **Share step** uploads a snapshot to the share API and returns a secure `/universe/:id` link.
- **Viewer journey** starts at a dramatic “gate”, then guides the recipient star-by-star. Each unlocked memory opens a modal; completing the constellation reveals the final message.

## Contributing
1. Fork + clone the repo.
2. Create a feature branch: `git checkout -b feature/amazing`.
3. Run `npm run lint` and `npm run test` (when tests are added).
4. Submit a PR with screenshots/video for UI changes.

Please follow the emotion-first design language (soft gradients, serif headlines, ✦ iconography) when proposing new features.
