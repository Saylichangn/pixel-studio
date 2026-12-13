/** A small pixel-art engine for /studio.
 *
 *  It paints little landscapes on a fixed 48 × 48 grid: a sky, a sun or moon,
 *  hills, water, trees or a city, all lit from one palette. Every picture is
 *  made of whole pixels, so it stays crisp at any size.
 */

export const PIXEL_SIZE = 48

export type SceneKind = 'sunset' | 'night' | 'city' | 'forest' | 'coast'
export type PaletteId = 'night' | 'dusk' | 'dawn' | 'frost'
export type MotionId = 'twinkle' | 'drift' | 'rain' | 'still'

export type PixelScene = {
  kind: SceneKind
  palette: PaletteId
  motion: MotionId
  seed: number
}

export type Burst = { x: number; y: number; start: number }

type RGB = [number, number, number]

type Palette = {
  id: PaletteId
  name: string
  hex: string
  skyTop: string
  skyMid: string
  skyLow: string
  sun: string
  glow: string
  far: string
  mid: string
  near: string
  water: string
  shine: string
  star: string
  cloud: string
  window: string
}

export const PALETTES: Record<PaletteId, Palette> = {
  night: {
    id: 'night',
    name: 'Night',
    hex: '#16204a',
    skyTop: '#0b1030',
    skyMid: '#16204a',
    skyLow: '#243266',
    sun: '#f2ead0',
    glow: '#38477e',
    far: '#1a2450',
    mid: '#121a3c',
    near: '#0a0f26',
    water: '#0e1738',
    shine: '#2b4a80',
    star: '#dfe6ff',
    cloud: '#232d58',
    window: '#f2c46a',
  },
  dusk: {
    id: 'dusk',
    name: 'Dusk',
    hex: '#7a3a63',
    skyTop: '#3a2260',
    skyMid: '#7a3a63',
    skyLow: '#d4663f',
    sun: '#ffd9a0',
    glow: '#b35646',
    far: '#6b3050',
    mid: '#432241',
    near: '#241428',
    water: '#3a2148',
    shine: '#d97a55',
    star: '#f7d9b0',
    cloud: '#8c4a6a',
    window: '#ffcf7a',
  },
  dawn: {
    id: 'dawn',
    name: 'Dawn',
    hex: '#6a6a9a',
    skyTop: '#2e3a6e',
    skyMid: '#6a6a9a',
    skyLow: '#e8a68a',
    sun: '#fff0c8',
    glow: '#d99a86',
    far: '#55527e',
    mid: '#3a3a5e',
    near: '#22203a',
    water: '#3c4a72',
    shine: '#e7b49a',
    star: '#f5e9d0',
    cloud: '#9a8ab0',
    window: '#ffd98a',
  },
  frost: {
    id: 'frost',
    name: 'Frost',
    hex: '#1e4256',
    skyTop: '#12283a',
    skyMid: '#1e4256',
    skyLow: '#4a7684',
    sun: '#e8f4f4',
    glow: '#4c7c8c',
    far: '#2a4e5c',
    mid: '#1c3743',
    near: '#0e2029',
    water: '#17323f',
    shine: '#6fa0ae',
    star: '#e2f2f2',
    cloud: '#2c4c5a',
    window: '#ffd28a',
  },
}

export const paletteChoices = Object.values(PALETTES).map((p) => ({ id: p.id, name: p.name, hex: p.hex }))

const N = PIXEL_SIZE

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '')
  const n = parseInt(clean, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hash = (x: number, y: number, s: number) => {
  let n = (x * 374761393 + y * 668265263 + s * 1442695041) | 0
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

/* ------------------------------------------------------------------ paint */

/** Paint one frame as a PIXEL_SIZE × PIXEL_SIZE image. */
export function paint(scene: PixelScene, time: number, bursts: Burst[] = []): ImageData {
  const pal = PALETTES[scene.palette] ?? PALETTES.night
  const rand = mulberry32(scene.seed)
  const px: (RGB | null)[] = new Array(N * N).fill(null)

  const put = (x: number, y: number, c: RGB) => {
    if (x >= 0 && y >= 0 && x < N && y < N) px[y * N + x] = c
  }
  const fill = (x: number, y: number, w: number, h: number, c: RGB) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, c)
  }
  const disc = (cx: number, cy: number, r: number, c: RGB) => {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) put(cx + i, cy + j, c)
  }

  const C = {
    skyTop: hexToRgb(pal.skyTop),
    skyMid: hexToRgb(pal.skyMid),
    skyLow: hexToRgb(pal.skyLow),
    sun: hexToRgb(pal.sun),
    glow: hexToRgb(pal.glow),
    far: hexToRgb(pal.far),
    mid: hexToRgb(pal.mid),
    near: hexToRgb(pal.near),
    water: hexToRgb(pal.water),
    shine: hexToRgb(pal.shine),
    star: hexToRgb(pal.star),
    cloud: hexToRgb(pal.cloud),
    window: hexToRgb(pal.window),
  }

  const horizon = 30 + Math.floor(rand() * 3)
  const lowSun = scene.kind === 'sunset' || scene.kind === 'coast'
  const sunX = 12 + Math.floor(rand() * 24)
  const sunY = lowSun ? horizon - 6 - Math.floor(rand() * 3) : 8 + Math.floor(rand() * 5)
  const sunR = 3 + Math.floor(rand() * 2)

  // Sky, in three clean bands.
  const band1 = Math.round(horizon * 0.48)
  const band2 = Math.round(horizon * 0.8)
  for (let y = 0; y < horizon; y++) {
    const c = y < band1 ? C.skyTop : y < band2 ? C.skyMid : C.skyLow
    for (let x = 0; x < N; x++) put(x, y, c)
  }

  // Stars, which twinkle when asked.
  if (!lowSun) {
    for (let i = 0; i < 18; i++) {
      const x = Math.floor(hash(i, 1, scene.seed) * N)
      const y = Math.floor(hash(i, 2, scene.seed) * (horizon - 8))
      if (Math.abs(x - sunX) < sunR + 4 && Math.abs(y - sunY) < sunR + 4) continue
      const on = scene.motion === 'twinkle' ? (Math.floor(time / 380) + i) % 3 !== 0 : i % 3 !== 0
      if (on) put(x, y, i % 4 === 0 ? C.star : C.glow)
    }
  }

  // A one pixel corona, then the sun or moon.
  for (let j = -sunR - 1; j <= sunR + 1; j++) {
    for (let i = -sunR - 1; i <= sunR + 1; i++) {
      const d = i * i + j * j
      if (d > sunR * sunR && d <= (sunR + 1) * (sunR + 1)) put(sunX + i, sunY + j, C.glow)
    }
  }
  disc(sunX, sunY, sunR, C.sun)

  // Two small clouds, drifting if the motion is on.
  const drift = scene.motion === 'drift' ? Math.round(time / 1200) % N : 0
  for (let i = 0; i < 2; i++) {
    const cx = (Math.floor(hash(i, 5, scene.seed) * (N - 10)) + drift) % (N - 8)
    const cy = 4 + Math.floor(hash(i, 6, scene.seed) * 9)
    fill(cx, cy, 7, 1, C.cloud)
    fill(cx + 2, cy - 1, 4, 1, C.cloud)
    fill(cx + 1, cy + 1, 3, 1, C.cloud)
  }

  if (scene.kind === 'forest') {
    // A far ridge, then pines on the ground.
    for (let x = 0; x < N; x++) {
      const top = horizon - 5 - Math.round((Math.sin((x + scene.seed) * 0.14) + 1) * 2)
      fill(x, top, 1, horizon - top, C.far)
    }
    fill(0, horizon, N, N - horizon, C.near)
    fill(0, horizon, N, 1, C.mid)
    for (let i = 0; i < 15; i++) {
      const x = 3 + Math.floor(hash(i, 21, scene.seed) * (N - 6))
      const h = 5 + Math.floor(hash(i, 22, scene.seed) * 8)
      const base = horizon + 3 + Math.floor(hash(i, 23, scene.seed) * (N - horizon - 6))
      for (let k = 0; k < h; k++) {
        const w = Math.round((k / (h - 1)) * 2.5)
        for (let dx = -w; dx <= w; dx++) put(x + dx, base - k, k === 0 ? C.far : C.mid)
      }
      put(x + 1, base + 1, C.far)
    }
    fill(0, N - 2, N, 2, C.near)
  } else if (scene.kind === 'city') {
    // A skyline that stands on the ground, a few windows lit.
    let x = 1
    while (x < N - 2) {
      const w = 4 + Math.floor(hash(x, 11, scene.seed) * 4)
      const h = 8 + Math.floor(hash(x, 12, scene.seed) * 13)
      fill(x, N - h, w, h, C.mid)
      for (let wy = N - h + 2; wy < N - 3; wy += 3) {
        for (let wx = x + 1; wx < x + w - 1; wx += 2) {
          if (hash(wx, wy, scene.seed) > 0.7) put(wx, wy, C.window)
        }
      }
      if (hash(x, 15, scene.seed) > 0.6) fill(x + 1, N - h - 2, 1, 2, C.mid)
      x += w + 1
    }
    fill(0, N - 2, N, 2, C.near)
  } else {
    // Hills behind, water in front.
    for (let x = 0; x < N; x++) {
      const top = horizon - 4 - Math.round((Math.sin((x + scene.seed) * 0.14) + 1) * 2)
      fill(x, top, 1, horizon - top, C.far)
    }
    fill(0, horizon, N, N - horizon, C.water)

    // A few broken lines on the water.
    for (let y = horizon + 3; y < N; y += 4) {
      for (let x = y % 5; x < N; x += 5) {
        if (hash(x, y, scene.seed) > 0.55) put(x, y, C.shine)
      }
    }

    // The sun's road: a narrow dashed column under the sun.
    for (let y = horizon + 1; y < N - 2; y++) {
      if ((y + scene.seed) % 2 !== 0) continue
      const w = y % 3 === 0 ? 2 : 1
      for (let dx = -w; dx <= w; dx++) {
        const on = scene.motion === 'drift' ? (Math.floor(time / 280) + y + dx) % 4 !== 0 : true
        if (on && (dx + y) % 2 === 0) put(sunX + dx, y, C.shine)
      }
    }

    if (scene.kind === 'coast') {
      // A cliff on the right with a small lighthouse on top.
      for (let y = horizon + 1; y < N; y++) {
        const w = 5 + Math.round((y - horizon) * 0.45)
        fill(N - w, y, w, 1, C.near)
        put(N - w, y, C.far)
      }
      fill(N - 14, horizon + 1, 10, 2, C.near)
      const lx = N - 11
      fill(lx, horizon - 7, 4, 8, C.mid)
      fill(lx - 1, horizon - 8, 6, 1, C.near)
      fill(lx, horizon - 10, 4, 2, C.near)
      fill(lx + 1, horizon - 9, 2, 1, C.sun)
      fill(0, N - 2, 12, 2, C.near)
    }
  }

  // Rain, when it is asked for.
  if (scene.motion === 'rain') {
    const phase = Math.floor(time / 90)
    for (let i = 0; i < 20; i++) {
      const x = Math.floor(hash(i, 41, scene.seed) * N)
      const y = (Math.floor(hash(i, 42, scene.seed) * N) + phase * 2) % N
      put(x, y, C.glow)
      put(x, y - 1, C.glow)
    }
  }

  // Clicks throw a ring of sparkles.
  for (const b of bursts) {
    const age = time - b.start
    if (age < 0 || age > 700) continue
    const r = 1.5 + age / 55
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
      put(Math.round(b.x + Math.cos(a) * r), Math.round(b.y + Math.sin(a) * r), C.star)
    }
  }

  const data = new Uint8ClampedArray(N * N * 4)
  for (let i = 0; i < N * N; i++) {
    const c = px[i]
    if (!c) continue
    data[i * 4] = c[0]
    data[i * 4 + 1] = c[1]
    data[i * 4 + 2] = c[2]
    data[i * 4 + 3] = 255
  }
  return new ImageData(data, N, N)
}

/* ---------------------------------------------------------------- output */

export function renderToCanvas(canvas: HTMLCanvasElement, scene: PixelScene, time: number, bursts: Burst[] = []) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  if (canvas.width !== N || canvas.height !== N) {
    canvas.width = N
    canvas.height = N
  }
  ctx.putImageData(paint(scene, time, bursts), 0, 0)
}

/** A scaled PNG as a data URL. */
export function sceneToPng(scene: PixelScene, scale = 12, time = 0): string {
  const src = document.createElement('canvas')
  src.width = N
  src.height = N
  const sctx = src.getContext('2d')
  if (!sctx) return ''
  sctx.putImageData(paint(scene, time, []), 0, 0)

  const out = document.createElement('canvas')
  out.width = N * scale
  out.height = N * scale
  const octx = out.getContext('2d')
  if (!octx) return ''
  octx.imageSmoothingEnabled = false
  octx.drawImage(src, 0, 0, out.width, out.height)
  return out.toDataURL('image/png')
}

/** The same frame as SVG, one rect per run of equal pixels. */
export function sceneToSvg(scene: PixelScene, scale = 12, time = 0): string {
  const img = paint(scene, time, [])
  const rows: string[] = []
  for (let y = 0; y < N; y++) {
    let x = 0
    while (x < N) {
      const i = (y * N + x) * 4
      const r = img.data[i]
      const g = img.data[i + 1]
      const b = img.data[i + 2]
      const a = img.data[i + 3]
      if (a === 0) {
        x++
        continue
      }
      let end = x + 1
      while (end < N) {
        const j = (y * N + end) * 4
        if (img.data[j] !== r || img.data[j + 1] !== g || img.data[j + 2] !== b || img.data[j + 3] !== a) break
        end++
      }
      const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`
      rows.push(`<rect x="${x * scale}" y="${y * scale}" width="${(end - x) * scale}" height="${scale}" fill="${hex}"/>`)
      x = end
    }
  }
  const size = N * scale
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">\n${rows.join('\n')}\n</svg>\n`
}
