// Every string and all seed data for Moonlit Pixels lives here.

/** One place for every image. Swap these paths for your own photography;
 *  cut-outs are shot on pure white and blended onto the page. */
export const photos = {
  flapPouch: '/images/flap-pouch.webp',
  glassesCase: '/images/glasses-case.webp',
  tagFob: '/images/tag-fob.webp',
  cardWallet: '/images/card-wallet.webp',
  keyboardSleeve: '/images/keyboard-sleeve.webp',
  coinPouch: '/images/coin-pouch.webp',
  penRoll: '/images/pen-roll.webp',
  notebookCover: '/images/notebook-cover.webp',
  cableWrap: '/images/cable-wrap.webp',
  workshop: '/images/workshop.webp',
  hands: '/images/hands.webp',
  pixelStreet: '/images/pixel-street.webp',
  pixelRoom: '/images/pixel-room.webp',
  pixelGate: '/images/pixel-gate.webp',
  pixelSundown: '/images/pixel-sundown.webp',
  pixelShrine: '/images/pixel-shrine.webp',
  pixelCafe: '/images/pixel-cafe.webp',
  pixelRain: '/images/pixel-rain.webp',
  pixelLighthouse: '/images/pixel-lighthouse.webp',
  pixelCabin: '/images/pixel-cabin.webp',
  greenhouse: '/images/greenhouse.webp',
  pixelMoon: '/images/pixel-moon.webp',
  pixelStar: '/images/pixel-star.webp',
} as const

export type PhotoKey = keyof typeof photos

export const brand = {
  name: 'Moonlit Pixels',
  maker: 'Sayli Changan',
  makerShort: 'Sayli',
  tagline: 'Small pixel scenes, drawn one square at a time',
  location: 'a spare room in Bristol',
  instagram: 'https://www.instagram.com/',
  email: 'hello@moonlitpixels.example',
  currency: 'GBP',
}

export const nav = [
  { to: '/', label: 'Gallery' },
  { to: '/shop', label: 'Shop' },
  { to: '/studio', label: 'Studio' },
  { to: '/story', label: 'About' },
]

export type Category = 'pouches' | 'cases' | 'small' | 'desk'

export const categories: { id: Category | 'all'; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'pouches', label: 'Pouches' },
  { id: 'cases', label: 'Cases and sleeves' },
  { id: 'small', label: 'Little things' },
  { id: 'desk', label: 'Desk' },
]

export type Colour = { id: string; name: string; hex: string }

export const leathers: Colour[] = [
  { id: 'tan', name: 'Honey tan', hex: '#c98a4b' },
  { id: 'cream', name: 'Bone cream', hex: '#eadcc0' },
  { id: 'tomato', name: 'Tomato red', hex: '#c73a2c' },
  { id: 'bottle', name: 'Bottle green', hex: '#2f5a3c' },
  { id: 'mustard', name: 'Mustard', hex: '#e3a83c' },
  { id: 'oxblood', name: 'Oxblood', hex: '#6e1f24' },
  { id: 'charcoal', name: 'Charcoal', hex: '#34353a' },
  { id: 'chestnut', name: 'Chestnut', hex: '#8a4b25' },
]

export const threads: Colour[] = [
  { id: 'cream', name: 'Cream', hex: '#f1e7d0' },
  { id: 'tan', name: 'Tan', hex: '#b8834e' },
  { id: 'red', name: 'Red', hex: '#c73a2c' },
  { id: 'black', name: 'Black', hex: '#1b1b1b' },
]

export type Product = {
  slug: string
  name: string
  short: string
  price: number
  category: Category
  photo: PhotoKey
  colours: string[]
  leadDays: number
  stock: number
  monogram: boolean
  added: string
  story: string
  details: string[]
  size: string
}

export const products: Product[] = [
  {
    slug: 'flap-pouch',
    name: 'Little flap pouch',
    short: 'For earbuds, a lip balm and a spare key',
    price: 48,
    category: 'pouches',
    photo: 'flapPouch',
    colours: ['tan', 'cream', 'tomato'],
    leadDays: 5,
    stock: 4,
    monogram: true,
    added: '2026-11-02',
    story: 'The first one I made was for my own earbuds, because the case kept getting lost at the bottom of my bag. It has a cream flap, a suede sun on the front and a loop so it clips onto anything.',
    details: ['Vegetable-tanned leather, 1.6 mm', 'Hand saddle-stitched with waxed linen', 'Brass stud closure and pull loop', 'Suede patch, stitched by hand'],
    size: '6 × 8.5 × 3.5 cm',
  },
  {
    slug: 'glasses-case',
    name: 'One-piece glasses case',
    short: 'Cut from a single piece, no lining, no glue',
    price: 64,
    category: 'cases',
    photo: 'glassesCase',
    colours: ['bottle', 'chestnut', 'charcoal'],
    leadDays: 7,
    stock: 2,
    monogram: true,
    added: '2026-10-18',
    story: 'One pattern piece, folded and stitched along a single seam. It took eleven paper drafts to get the curve of the flap right, and it still makes me happy every time it closes.',
    details: ['Single piece of 2 mm leather', 'One continuous saddle-stitched seam', 'Brass snap', 'Fits most sunglasses and readers'],
    size: '17 × 7 × 4 cm',
  },
  {
    slug: 'tracker-fob',
    name: 'Round tracker fob',
    short: 'A snug home for a coin-sized tracker',
    price: 26,
    category: 'small',
    photo: 'tagFob',
    colours: ['oxblood', 'tan', 'bottle'],
    leadDays: 3,
    stock: 9,
    monogram: true,
    added: '2026-09-30',
    story: 'Two stitched discs with a loop between them. The tracker slips in through a slot at the back, and the front is plain so it can take initials.',
    details: ['Two layers of 1.4 mm leather', 'Cream waxed thread', 'Solid brass split ring', 'Fits coin-sized trackers up to 32 mm'],
    size: '4.5 cm across',
  },
  {
    slug: 'card-wallet',
    name: 'Three-pocket card wallet',
    short: 'Six cards and a folded note, nothing more',
    price: 42,
    category: 'small',
    photo: 'cardWallet',
    colours: ['tan', 'chestnut', 'charcoal'],
    leadDays: 4,
    stock: 6,
    monogram: true,
    added: '2026-08-12',
    story: 'The thinnest wallet I could make that still holds a week of receipts. The pockets are staggered so every card shows its top edge.',
    details: ['Vegetable-tanned leather, 1.2 mm', 'White waxed thread', 'Burnished edges', 'Holds 6 to 8 cards'],
    size: '10.5 × 7.5 cm',
  },
  {
    slug: 'keyboard-sleeve',
    name: 'Keyboard sleeve',
    short: 'Felt-lined, for a compact wireless keyboard',
    price: 88,
    category: 'desk',
    photo: 'keyboardSleeve',
    colours: ['charcoal', 'tan'],
    leadDays: 10,
    stock: 1,
    monogram: false,
    added: '2026-10-28',
    story: 'I needed something for my keyboard and could not find it, so I made one. A wool felt lining keeps the keys clean and the striped pull tab makes it easy to slide out.',
    details: ['Charcoal leather body, tan end cap', 'Wool felt lining', 'Brass rivet and striped pull tab', 'Made to fit compact keyboards'],
    size: '29 × 12 cm',
  },
  {
    slug: 'coin-pouch',
    name: 'Scallop coin pouch',
    short: 'Bright red, with a scalloped flap',
    price: 38,
    category: 'pouches',
    photo: 'coinPouch',
    colours: ['tomato', 'mustard', 'bottle'],
    leadDays: 5,
    stock: 0,
    monogram: false,
    added: '2026-11-08',
    story: 'This one started as a joke about a tomato and ended up as my favourite thing on the bench. The scallops are punched one at a time.',
    details: ['Tomato red leather, 1.4 mm', 'Hand-punched scallop edge', 'Green hanging loop', 'Brass button'],
    size: '8 × 7 × 3 cm',
  },
  {
    slug: 'pen-roll',
    name: 'Pencil roll',
    short: 'Three pencils and a cord to tie it',
    price: 54,
    category: 'desk',
    photo: 'penRoll',
    colours: ['chestnut', 'tan'],
    leadDays: 6,
    stock: 3,
    monogram: true,
    added: '2026-07-21',
    story: 'For sketching on trains. Three stitched slots, a flap to stop the points poking out and a long cord that wraps twice.',
    details: ['Soft chestnut leather', 'Three stitched slots', 'Leather tie cord', 'Pencils not included'],
    size: '20 × 18 cm open',
  },
  {
    slug: 'notebook-cover',
    name: 'Pocket notebook cover',
    short: 'Refillable, for a pocket-size notebook',
    price: 46,
    category: 'desk',
    photo: 'notebookCover',
    colours: ['mustard', 'tan', 'bottle'],
    leadDays: 5,
    stock: 5,
    monogram: true,
    added: '2026-09-05',
    story: 'A wrap-around cover that softens the longer you carry it. The elastic keeps it shut and the notebook swaps out when it is full.',
    details: ['Mustard leather, 1.6 mm', 'Elastic band closure', 'Includes one plain notebook', 'Fits 9 × 14 cm notebooks'],
    size: '10 × 14.5 cm',
  },
  {
    slug: 'cable-wraps',
    name: 'Cable wraps, set of three',
    short: 'Tan, sage and cream, with brass snaps',
    price: 22,
    category: 'small',
    photo: 'cableWrap',
    colours: ['tan'],
    leadDays: 2,
    stock: 12,
    monogram: false,
    added: '2026-06-14',
    story: 'Made from the offcuts of everything else, so no two sets are quite the same. They keep a charger cable tidy in a bag.',
    details: ['Offcut leather, three colours', 'Brass snaps', 'Set of three', 'Colours vary a little'],
    size: '10 × 2 cm each',
  },
]

export const findProduct = (slug: string) => products.find((p) => p.slug === slug)
export const findLeather = (id: string) => leathers.find((l) => l.id === id) ?? leathers[0]

export type Scene = {
  slug: string
  title: string
  place: string
  mood: string
  body: string
  photo: PhotoKey
}

/** The pictures on the home page. Add one here and it joins the gallery. */
export const scenes: Scene[] = [
  {
    slug: 'crown-street',
    title: 'Crown Street',
    place: 'The tea shop',
    mood: 'Evening',
    body: 'A wooden shop, a red awning and the town on the hill behind it.',
    photo: 'pixelStreet',
  },
  {
    slug: 'midnight-room',
    title: 'Midnight room',
    place: 'The desk',
    mood: 'Night',
    body: 'A cat asleep on the bed, a screen still glowing, the moon in the window.',
    photo: 'pixelRoom',
  },
  {
    slug: 'the-gate',
    title: 'The gate',
    place: 'By the water',
    mood: 'Night',
    body: 'A red gate, a quiet fall of water and one lantern lit on the steps.',
    photo: 'pixelGate',
  },
  {
    slug: 'sundown',
    title: 'Sundown',
    place: 'The pavilion',
    mood: 'Dusk',
    body: 'Cherry petals, a low sun and a long reflection across the water.',
    photo: 'pixelSundown',
  },
  {
    slug: 'shrine-path',
    title: 'The shrine path',
    place: 'Hydrangeas',
    mood: 'Night',
    body: 'A red gate at the top of a stone path, two lanterns lit for the way back.',
    photo: 'pixelShrine',
  },
  {
    slug: 'the-cafe',
    title: 'The café',
    place: 'Corner table',
    mood: 'Evening',
    body: 'A striped awning, warm windows and a chalkboard cat by the door.',
    photo: 'pixelCafe',
  },
  {
    slug: 'rain-eleven',
    title: 'Rain, 11 pm',
    place: 'The bus stop',
    mood: 'Night',
    body: 'A cat under the lamp, a wet street and every window still on.',
    photo: 'pixelRain',
  },
  {
    slug: 'the-lighthouse',
    title: 'The lighthouse',
    place: 'The cliff',
    mood: 'Dusk',
    body: 'Gulls, a low sun and the lamp already turning.',
    photo: 'pixelLighthouse',
  },
  {
    slug: 'the-cabin',
    title: 'The cabin',
    place: 'Pine ridge',
    mood: 'Night',
    body: 'Smoke from the chimney, a bridge over the water and the mountain behind.',
    photo: 'pixelCabin',
  },
]

const scenePrices: Record<string, number> = {
  'crown-street': 34,
  'midnight-room': 42,
  'the-gate': 38,
  sundown: 36,
  'shrine-path': 32,
  'the-cafe': 30,
  'rain-eleven': 28,
  'the-lighthouse': 34,
  'the-cabin': 40,
}

export const scenePrice = (slug: string) => scenePrices[slug] ?? 30

export const pixelShop = {
  title: 'The shop',
  lede: 'Every scene is drawn by hand, one square at a time. Prints are sent as a high-resolution PNG within a day.',
  mood: 'Mood',
  all: 'Everything',
  search: 'Search the shop',
  sort: [
    { id: 'new', label: 'Newest first' },
    { id: 'low', label: 'Price, low to high' },
    { id: 'high', label: 'Price, high to low' },
  ],
  count: (n: number) => `${n} ${n === 1 ? 'scene' : 'scenes'}`,
  clear: 'Clear filters',
  emptyTitle: 'Nothing like that yet',
  emptyBody: 'Try another word, or another mood.',
  emptyCta: 'See everything',
}

export const pixelProduct = {
  back: 'Back to the shop',
  priceNote: 'Digital print. Sent by email, no post.',
  palette: 'Colours in this scene',
  details: [
    '602 × 312 pixels, placed square by square',
    'Sent as a PNG within one day',
    'One print for one person',
    'Colours can look a little different on paper',
  ],
  buy: 'Email to buy',
  buySubject: (title: string) => `I would like to buy ${title}`,
  save: 'Save the picture',
  related: 'More scenes',
  notFoundTitle: 'That scene has wandered off',
  notFoundBody: 'It may have moved. The shop is still where you left it.',
}

export const feature = {
  kicker: 'A bigger scene',
  title: 'The glasshouse at low tide',
  body: 'A cat dozes on the balustrade while the sea runs into the glass room. I drew this one first in watercolour, then painted it square by square.',
  hint: 'Keep scrolling. The lamps come up as the room opens.',
  facts: [
    'Watercolour study, redrawn on a grid',
    'Two lights only: the lamp and the low sun',
    'Six evenings of work',
  ],
  open: 'Look at the picture',
}

export const home = {
  title: ['Moonlit', 'pixels'],
  intro: 'Small scenes drawn one square at a time, at night, in a spare room in Bristol.',
  intro2: 'Each picture starts as a rough sketch, then a palette of a few colours, then hours of placing squares.',
  hint: 'Move over a picture for sparkles. Drag the big one to move it around. Copy a colour from its palette.',
  drag: 'Drag me',
  dragHint: 'Drag the picture to move it around.',
  reset: 'Put it back',
  galleryTitle: 'The scenes',
  galleryBody: 'Nine places I keep coming back to. Pick one to look closer.',
  processTitle: 'How a scene is made',
  processBody: 'The same four steps, every time.',
  process: [
    { title: 'Sketch', body: 'A rough drawing on paper, then it is redrawn on a grid.' },
    { title: 'Palette', body: 'Eight to twelve colours, chosen before any square is placed.' },
    { title: 'Place', body: 'One square at a time, from the sky down to the last stone.' },
    { title: 'Light', body: 'A lamp, a moon or a low sun. That is what makes it feel like a place.' },
  ],
  ctaTitle: 'Want to make one?',
  ctaBody: 'The studio turns a shape, a colour and a stitch into a moving picture you can save.',
  ctaButton: 'Open the studio',
  open: 'Look closer',
  random: 'Surprise me',
  copied: 'Copied',
  orbs: {
    moon: 'A 3D pixel crescent moon',
    star: 'A 3D pixel star',
    hint: 'Hover or focus to spin it. Drag it, or use the arrow keys, to move it.',
    back: 'Put it back',
  },
}

export const shop = {
  title: 'The shop',
  body: 'Each piece is made to order or in tiny batches. When something sells out, it comes back when I have made more.',
  search: 'Search the shop',
  sort: [
    { id: 'new', label: 'Newest first' },
    { id: 'low', label: 'Price, low to high' },
    { id: 'high', label: 'Price, high to low' },
  ],
  inStock: 'Ready to ship only',
  emptyTitle: 'Nothing like that yet',
  emptyBody: 'I might be able to make it though.',
  emptyCta: 'Ask for a custom piece',
  clear: 'Clear filters',
  count: (n: number) => `${n} ${n === 1 ? 'piece' : 'pieces'}`,
}

export const productPage = {
  back: 'Back to the shop',
  leather: 'Leather',
  photoNote: (name: string) => `Photo shows ${name}. Every hide is a little different.`,
  monogram: 'Initials',
  monogramHint: 'Up to 3 letters, stamped on the front. Free.',
  monogramError: 'Use up to 3 letters, A to Z.',
  quantity: 'Quantity',
  add: 'Add to bag',
  adding: 'Adding',
  added: 'Added',
  soldOut: 'Sold out',
  soldOutBody: 'This one is between batches. I can make one for you.',
  soldOutCta: 'Ask for one',
  lead: (d: number) => `Made and posted within ${d} working days`,
  stockLow: (n: number) => `Only ${n} left on the shelf`,
  stockOk: 'On the shelf, ready to stitch your initials',
  tabs: { details: 'Details', care: 'Care', shipping: 'Shipping' },
  care: [
    'Leather darkens and softens with use. That is the good part.',
    'Wipe with a dry cloth. For a deeper clean, a little beeswax balm once a year.',
    'Keep it away from radiators and long soaks.',
  ],
  shipping: [
    'UK post is free over £80, otherwise £3.50.',
    'Europe and the rest of the world from £9.',
    'Every order goes out in a cotton bag with a note.',
  ],
  related: 'You might also like',
  size: 'Size',
  notFoundTitle: 'That piece has wandered off',
  notFoundBody: 'It may have sold out for good. Have a look at what is on the shelf now.',
}

export const custom = {
  title: 'Something custom',
  body: 'Tell me what you need it to hold and roughly how big it is. I reply to every request within two days with a sketch and a price.',
  steps: ['Tell me about it', 'I sketch and quote', 'I make it, you get photos'],
  fields: {
    kind: 'What should I make?',
    kinds: ['Pouch', 'Case or sleeve', 'Wallet', 'Strap or loop', 'Something else'],
    holds: 'What will it hold?',
    holdsHint: 'A film camera, a fountain pen, a harmonica…',
    size: 'Rough size (optional)',
    sizeHint: 'Width × height × depth, in cm',
    leather: 'Leather colour',
    thread: 'Thread colour',
    budget: 'Budget',
    budgets: ['£40–80', '£80–150', '£150+'],
    deadline: 'Needed by (optional)',
    deadlineHint: 'Custom pieces take about three weeks.',
    name: 'Your name',
    email: 'Email',
    notes: 'Anything else?',
    notesHint: 'Photos you like, a story, initials…',
  },
  submit: 'Send request',
  sending: 'Sending',
  draftSaved: 'Draft saved in this browser',
  errorSummary: 'A few things need a look before I can read this.',
  networkError: 'That did not send. Check your connection and try again.',
  successTitle: 'Got it, thank you!',
  successBody: (name: string) => `I will reply to ${name} within two days with a sketch and a price.`,
  another: 'Send another request',
  history: 'Your requests from this browser',
}

export const cart = {
  title: 'Your bag',
  empty: 'Your bag is empty',
  emptyBody: 'Little things are waiting on the shelf.',
  emptyCta: 'Browse the shop',
  subtotal: 'Subtotal',
  shipping: 'Shipping',
  freeShip: 80,
  freeShipLeft: (amt: string) => `${amt} away from free UK shipping`,
  freeShipDone: 'Free UK shipping unlocked',
  remove: 'Remove',
  removed: (name: string) => `Removed ${name}`,
  undo: 'Undo',
  checkout: 'Place order request',
  checkingOut: 'Placing',
  note: 'No payment is taken. I will email you a payment link once I have checked the leather is in stock.',
  emailLabel: 'Email for the payment link',
  successTitle: 'Order request sent',
  successBody: (ref: string) => `Reference ${ref}. I will email a payment link within a day.`,
  keepShopping: 'Keep looking',
  error: 'That did not go through. Try again in a moment.',
}

export const story = {
  title: 'The studio',
  lead: 'I am Sayli. I draw small scenes in pixels, mostly at night, at a desk by the window of a spare room in Bristol.',
  paragraphs: [
    'It started with a game I could not put down. I wanted to know how a few hundred squares could feel like a place, so I opened an editor and tried to make one myself.',
    'The first scene was a flat green field and a very dark sky. The tenth had a lamp, a reflection and a town I could nearly walk into. Friends asked for theirs, and the studio began.',
    'Everything is drawn by one person, by hand. No filters, no tracing over a photo. I choose a small palette first, place each square myself, and redraw the light more times than anything else.',
  ],
  processTitle: 'How a scene is made',
  process: [
    { title: 'Sketch', body: 'A rough drawing on paper, then it is redrawn on a grid.' },
    { title: 'Palette', body: 'Eight to twelve colours, chosen before any square is placed.' },
    { title: 'Place', body: 'One square at a time, from the sky down to the last stone.' },
    { title: 'Light', body: 'A lamp, a moon or a low sun. That is what makes it feel like a place.' },
  ],
  stats: [
    { value: '48', label: 'scenes drawn so far' },
    { value: '6 h', label: 'for one picture' },
    { value: '1', label: 'person, one desk' },
  ],
  ctaTitle: 'Want a scene of your own?',
  ctaBody: 'The best ones started as someone else’s place: a room, a street, somewhere you miss.',
  ctaButton: 'Open the studio',
  shopButton: 'See the gallery',
}

export const studio = {
  title: 'The maker',
  lede: 'Pick a place, a light and a motion. Shuffle the seed until it feels right, then take the picture home.',
  piece: 'Scene',
  pieces: [
    { id: 'sunset', label: 'Sunset' },
    { id: 'night', label: 'Night hills' },
    { id: 'city', label: 'City' },
    { id: 'forest', label: 'Forest' },
    { id: 'coast', label: 'Coast' },
  ],
  leather: 'Light',
  thread: '',
  background: '',
  backgrounds: [],
  motion: 'Motion',
  motions: [
    { id: 'twinkle', label: 'Twinkle' },
    { id: 'drift', label: 'Drift' },
    { id: 'rain', label: 'Rain' },
    { id: 'still', label: 'Still' },
  ],
  speed: 'Speed',
  play: 'Play',
  pause: 'Pause',
  shuffle: 'Shuffle',
  reset: 'Reset',
  clear: 'Start over',
  variations: 'Variations',
  exports: 'Take it home',
  downloadPng: 'Save PNG',
  downloadSvg: 'Save SVG',
  copyLink: 'Copy link',
  copied: 'Link copied',
  hint: 'Click the picture to throw sparkles. Press R for another variation.',
}

export const footer = {
  note: 'Pixel scenes drawn by one person, one square at a time.',
  links: [
    { to: '/', label: 'Gallery' },
    { to: '/shop', label: 'Shop' },
    { to: '/studio', label: 'Studio' },
    { to: '/story', label: 'About' },
  ],
  instagram: 'Instagram',
  copyright: '© 2026 Moonlit Pixels',
}

export const notFound = {
  title: 'A missing pixel',
  body: 'This page fell between the squares. The gallery is still where you left it.',
  home: 'Back to the gallery',
  shop: 'Open the studio',
}
