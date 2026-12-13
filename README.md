<div align="center">

<img src="public/images/pixel-sundown.webp" alt="Sundown, a pixel-art pavilion on a cliff above the water" width="720" />

# Moonlit Pixels

**Small pixel scenes, drawn one square at a time.**

A hand-built portfolio and playground for a one-person pixel-art studio, by [Sayli Changan](https://github.com/Saylichangn).

[Live site](https://pixel-studio-rust.vercel.app) · [The studio](https://pixel-studio-rust.vercel.app/studio) · [The shop](https://pixel-studio-rust.vercel.app/shop)

</div>

---

## About the studio

Moonlit Pixels is a small pixel-art studio in a spare room in Bristol. Every scene starts as a rough sketch, then a palette of a few colours, then hours of placing squares. This site is the studio's home: a gallery of the finished pictures, a generator for making new ones, a shop for digital prints, and a page about the person behind it.

The interface is deliberately tactile. Pictures tilt towards the pointer, throw sparkles, reveal the colours they are made from, and can be dragged around the page. Underneath, it is a fast, accessible React application with no UI framework and no stock templates.

## Highlights

- **A draggable ** — grab the big picture on the home page and move it. Movement is bounded so it cannot be lost off-screen, it stays where you drop it, and a **Put it back** button returns it home. A real drag never opens the lightbox; a clean click still does.
- **A glowing pixel magnifier** — over the hero picture the pointer becomes a tiny pixel-art magnifying glass with a soft warm halo. It is click-through, never interferes with dragging or the lightbox, and is skipped on touch screens.
- **A sky of pixel clouds** — a pale band of clouds sits behind the whole page and slides gently to the right as you scroll. It is a fixed layer under the content, and it holds still when the system asks for reduced motion.
- **A 3D pixel crescent** — a crescent moon sits beside the signature. It is a flat picture stacked 16 layers deep, so it has real thickness. Move the pointer and it turns up to 32 degrees left, right, up and down, drag it (or use the arrow keys) to move it, and put it back with one click.
- **Pointer-reactive gallery** — every scene card tilts in 3D, trails sparkles and lights up under the cursor.
- **Colours from the picture itself** — the palette under each scene is sampled in the browser with a canvas, then reduced to four distinct colours. Click a swatch to copy its hex value.
- **A full lightbox** — keyboard arrows, Escape, on-screen controls and touch swipe navigation.
- **The pixel studio** — generate a 48 × 48 landscape from five scene types, four palettes and four motions. Shuffle, animate, share a seed-stable link, or export PNG or SVG. The whole scene lives in the URL.
- **A real shop front** — browse nine pixel prints, filter by mood, search, sort, inspect a scene and request a print by email.
- **A scroll-driven feature** — the glasshouse scene opens its lamps as you scroll through it.
- **Motion with manners** — all animation respects `prefers-reduced-motion`, and every interactive control has a visible focus state.

## Pages

| Route | What it is |
| --- | --- |
| `/` | The gallery: hero picture, scene cards, palette swatches, lightbox, the four-step process and a call to action |
| `/shop` | The print shop: nine scenes with mood filters, search and sorting |
| `/shop/:slug` | A single scene, its story, its palette, details and an email purchase link |
| `/studio` | The pixel-art maker: scene, palette, motion, seed, animation, PNG/SVG export and share link |
| `/story` | About Sayli, the process and the studio in numbers |
| `/custom` | Redirects to `/studio` |
| anything else | A hand-drawn 404 |

The earlier leather-goods shop pages (`src/pages/Shop.tsx`, `Product.tsx` and `Custom.tsx`) are kept in the repository for reference but are not part of the current routes.

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) |
| Routing | [React Router 8](https://reactrouter.com) |
| Build | [Vite 8](https://vite.dev) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) with custom design tokens in `src/styles.css` |
| Motion | [Motion](https://motion.dev) |
| Icons | [Lucide](https://lucide.dev) |
| API (optional) | [Hono](https://hono.dev) on [Cloudflare Workers](https://workers.cloudflare.com) |
| Hosting | [Vercel](https://vercel.com) (static SPA) |

## Getting started

You will need [Bun](https://bun.sh) (recommended, this repo has a `bun.lock`) or Node.js 20+ with npm.

```sh
git clone https://github.com/Saylichangn/pixel-studio.git
cd pixel-studio
bun install
bun run dev
```

The dev server runs at **http://localhost:5356**.

### Scripts

| Command | What it does |
| --- | --- |
| `bun run dev` | Start Vite with the Cloudflare plugin on port 5356 |
| `bun run typecheck` | Run TypeScript with `--noEmit` |
| `bun run build` | Build the client (and Worker bundle), then clean the output |
| `bun run preview` | Preview the production build |

## Project structure

```text
.
├─ public/
│  ├─ images/              # pixel scenes and studio photography
│  ├─ doodles.svg          # hand-drawn background texture
│  └─ favicon.svg
├─ scripts/
│  └─ postbuild.mjs        # strips hidden files and source maps from dist
├─ src/
│  ├─ components/
│  │  ├─ Chrome.tsx        # navigation, footer and toasts
│  │  ├─ CloudLayer.tsx    # the pixel clouds that drift with the scroll
│  │  ├─ Gallery.tsx       # scene cards, palette extraction and lightbox
│  │  ├─ PixelOrb.tsx      # the draggable 3D pixel ornament in the hero
│  │  ├─ Overlay.tsx       # drawers and focus trapping
│  │  ├─ ScrollFeature.tsx # scroll-driven glasshouse scene
│  │  ├─ ProductCard.tsx   # legacy leather-goods card
│  │  ├─ CartDrawer.tsx    # legacy bag drawer
│  │  └─ ui.tsx            # buttons, inputs, titles, marks and other primitives
│  ├─ lib/
│  │  ├─ pixel.ts          # the 48 × 48 procedural pixel-art engine
│  │  ├─ store.tsx         # bag, requests and toast state
│  │  ├─ api.ts            # fetch helper for the Worker API
│  │  ├─ persist.ts        # localStorage-backed state hook
│  │  ├─ focus.ts          # focus trap helpers
│  │  ├─ money.ts          # GBP formatting
│  │  ├─ title.ts          # document title hook
│  │  └─ cx.ts             # class-name helper
│  ├─ pages/               # one file per route
│  ├─ worker/
│  │  └─ index.ts          # optional Hono API for orders and commissions
│  ├─ App.tsx              # router, page transitions and global chrome
│  ├─ content.ts           # every string, scene, product and photo path
│  ├─ main.tsx             # React entry point
│  └─ styles.css           # design tokens, base styles and animations
├─ index.html
├─ package.json
├─ tsconfig.json
├─ vite.config.ts          # dev build with Cloudflare
├─ vite.config.vercel.ts   # static build for Vercel
├─ vercel.json
└─ wrangler.jsonc
```

## Making it yours

Nearly all copy and seed data lives in **`src/content.ts`**:

- `brand`, `nav` and `footer` for the studio's identity.
- `scenes` for the gallery and print shop. Add a scene there, point `photo` at an entry in `photos`, and it appears in both places.
- `photos` for every image path. Swap in your own artwork under `public/images/` and update this map.
- `home`, `studio`, `story`, `pixelShop` and `pixelProduct` for page copy.

Design tokens live at the top of **`src/styles.css`** in the Tailwind `@theme` block: colours, type sizes, radii, shadows and easing curves. Change them once and the whole site follows.

The gallery cards are designed for pictures around **602 × 312**. Pixel artwork is rendered with `image-rendering: pixelated`, so keep the source resolution low and crisp rather than scaling up a photograph.

## Deployment

### Vercel (current production)

The project is linked to Vercel and deploys as a static single-page app. `vercel.json` uses `vite.config.vercel.ts`, installs with the frozen lockfile and rewrites every route to `index.html`.

```sh
vercel --prod
```

Production: **https://pixel-studio-rust.vercel.app**

### Cloudflare Workers (optional)

`wrangler.jsonc` and `src/worker/index.ts` provide an optional Hono API and static-asset Worker. The API validates order and commission requests and returns a reference, but it does **not** store anything or take payment. Connect it to email, a database or a payment provider before using it for real orders.

## Accessibility and motion

- A skip link, semantic landmarks and labelled controls throughout.
- The lightbox traps focus, closes on Escape and supports arrow-key navigation.
- Drawers lock the page and restore focus when closed.
- Every animation is wrapped in Motion's reduced-motion configuration; the scene engine also falls back to a still frame.
- Colour is never the only signal for state.

## Artwork

The pixel art and photography in `public/images/` are original work by Sayli Changan. They are **not** covered by any code licence and may not be reused without permission. If you fork this project, replace the artwork with your own.

## Credits

Designed, drawn and built by [Sayli Changan](https://github.com/Saylichangn). Fonts: Caveat, Gochi Hand and Hanken Grotesk, served by Google Fonts.
