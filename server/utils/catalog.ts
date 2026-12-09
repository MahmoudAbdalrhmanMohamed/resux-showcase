
/**
 * The studio catalogue. Prices are integer Egyptian pounds and include VAT.
 * Everything here is server-owned: pages never compute a price themselves.
 */
import type { Category, Collection, JournalPost, Product, Review } from "~/types/store"

export const products: Product[] = [
  {
    slug: "giza-vase",
    name: "Giza Vase",
    category: "ceramics",
    categoryLabel: "Ceramics",
    collection: "desert-light",
    price: 1850,
    blurb: "Thrown in Fustat, dipped twice, fired to 1,260°C.",
    description: [
      "A tall vase with a narrow neck and a body that widens low, so a few long stems read as a whole arrangement. Thrown on the wheel, trimmed the next morning, then dipped in an ochre glaze that stops two thirds of the way down and leaves the clay bare at the foot.",
      "The line between glaze and clay is wiped by hand, so it sits slightly differently on every piece. Expect variation in the speckle, the tone of the ochre and the exact height."
    ],
    details: [
      { label: "Material", value: "Speckled stoneware, ochre glaze" },
      { label: "Height", value: "32 cm" },
      { label: "Diameter", value: "14 cm at the widest" },
      { label: "Weight", value: "1.9 kg" },
      { label: "Made", value: "Fustat, Cairo" }
    ],
    care: "Hand wash with warm water. Avoid thermal shock: let boiling water cool before it goes in, and keep it out of the dishwasher.",
    finishes: [
      { name: "Ochre", hex: "#b06a34" },
      { name: "Ash", hex: "#cfc6b6" },
      { name: "Ink", hex: "#2b2723" }
    ],
    badge: "New",
    availability: "in-stock",
    lead: "Ships in 1–2 days",
    image: "vase",
    rating: 4.9,
    reviewCount: 34
  },
  {
    slug: "zaghloul-lamp",
    name: "Zaghloul Lamp",
    category: "lighting",
    categoryLabel: "Lighting",
    collection: "desert-light",
    price: 3400,
    blurb: "Turned oak base, unbleached linen shade, warm 2700K bulb.",
    description: [
      "A small table lamp for the end of a sofa or the corner of a desk. The base is turned from a single block of pale oak and finished with hard wax oil, so it keeps the grain visible and the surface dry to the touch.",
      "The shade is sewn from unbleached linen over a steel frame. It throws light down and out rather than up, which is what makes a corner feel lit rather than spotlit. Supplied with a warm 2700K bulb and a fabric cord with an inline switch."
    ],
    details: [
      { label: "Material", value: "Solid oak, unbleached linen, steel" },
      { label: "Height", value: "42 cm with the shade" },
      { label: "Shade", value: "28 cm diameter" },
      { label: "Fitting", value: "E27, 2700K bulb included" },
      { label: "Cord", value: "2 m fabric cord, inline switch" }
    ],
    care: "Dust the shade with a soft brush. Wipe the base with a dry cloth; no polish, no water.",
    finishes: [
      { name: "Natural linen", hex: "#d8cbb4" },
      { name: "Clay linen", hex: "#b98b6d" }
    ],
    badge: null,
    availability: "in-stock",
    lead: "Ships in 2–3 days",
    image: "lamp",
    rating: 4.8,
    reviewCount: 21
  },
  {
    slug: "kafr-tray",
    name: "Kafr Tray",
    category: "metal",
    categoryLabel: "Metal",
    collection: "table-notes",
    price: 1450,
    blurb: "Hand-hammered brass, left unlacquered so it darkens with use.",
    description: [
      "An oval tray with two small handles, raised by hand from a single sheet of brass. The hammer marks are left visible and the surface is unlacquered, which means it will darken where it is touched and stay bright where it is not.",
      "It is sized for a teapot and four glasses, or for a candle and a small vase if you would rather it lived on a table than a shelf."
    ],
    details: [
      { label: "Material", value: "Solid brass, unlacquered" },
      { label: "Length", value: "38 cm including handles" },
      { label: "Width", value: "24 cm" },
      { label: "Weight", value: "740 g" },
      { label: "Made", value: "Nahda, Cairo" }
    ],
    care: "Wash by hand and dry immediately. Leave it to patina, or polish it back with brass wadding if you prefer it bright.",
    finishes: [
      { name: "Raw brass", hex: "#b08d57" },
      { name: "Brushed", hex: "#c9a978" }
    ],
    badge: null,
    availability: "in-stock",
    lead: "Ships in 1–2 days",
    image: "tray",
    rating: 4.7,
    reviewCount: 18
  },
  {
    slug: "bahr-bowl",
    name: "Bahr Bowl",
    category: "ceramics",
    categoryLabel: "Ceramics",
    collection: "slow-morning",
    price: 1250,
    blurb: "A deep serving bowl in celadon, glazed inside and out.",
    description: [
      "Deep enough for a whole season of fruit, shallow enough to eat from. The celadon breaks thin and pale over the rim and pools green in the base, which is the part you see when it is empty.",
      "Fired to stoneware temperature so it takes hot food and cold without complaint."
    ],
    details: [
      { label: "Material", value: "Stoneware, celadon glaze" },
      { label: "Diameter", value: "24 cm" },
      { label: "Height", value: "9 cm" },
      { label: "Capacity", value: "1.6 litres" },
      { label: "Made", value: "Fustat, Cairo" }
    ],
    care: "Dishwasher safe on a low cycle, though hand washing keeps the glaze clearer over the years.",
    finishes: [
      { name: "Celadon", hex: "#9aa892" },
      { name: "Oatmeal", hex: "#d6c9b2" }
    ],
    badge: null,
    availability: "in-stock",
    lead: "Ships in 1–2 days",
    image: "bowl",
    rating: 4.9,
    reviewCount: 42
  },
  {
    slug: "saqqara-carafe",
    name: "Saqqara Carafe",
    category: "glass",
    categoryLabel: "Glass",
    collection: "slow-morning",
    price: 1100,
    blurb: "Hand-blown carafe with a matching cup, sold as a pair.",
    description: [
      "Blown by mouth from recycled glass, so the wall thickness shifts slightly around the body and the rim is never perfectly round. It holds a litre, which is two long breakfasts or one short dinner.",
      "Comes with a small cup that doubles as a lid when the table is being cleared."
    ],
    details: [
      { label: "Material", value: "Hand-blown recycled glass" },
      { label: "Height", value: "24 cm" },
      { label: "Capacity", value: "1 litre" },
      { label: "Includes", value: "Carafe and one 200 ml cup" },
      { label: "Made", value: "Nahda, Cairo" }
    ],
    care: "Hand wash in warm water. Not for hot liquids; the glass is annealed for cold and room temperature only.",
    finishes: [{ name: "Clear", hex: "#dfe3e0" }],
    badge: null,
    availability: "in-stock",
    lead: "Ships in 1–2 days",
    image: "carafe",
    rating: 4.6,
    reviewCount: 12
  },
  {
    slug: "sahra-throw",
    name: "Sahra Throw",
    category: "textiles",
    categoryLabel: "Textiles",
    collection: "table-notes",
    price: 2600,
    blurb: "Stonewashed linen, woven in Mahalla, fringed by hand.",
    description: [
      "Woven from long-staple linen, then stonewashed twice so it arrives soft rather than stiff. The fringe is twisted and knotted by hand at both ends, which is the slowest part of making it.",
      "Heavy enough to sit on a sofa arm without sliding, light enough to wear over your shoulders on a cold evening."
    ],
    details: [
      { label: "Material", value: "100% stonewashed linen" },
      { label: "Size", value: "130 × 180 cm" },
      { label: "Weight", value: "780 g" },
      { label: "Colour", value: "Sand with an undyed fringe" },
      { label: "Made", value: "Mahalla al-Kubra" }
    ],
    care: "Machine wash cold on a gentle cycle. Tumble dry low or line dry; it softens further with every wash.",
    finishes: [
      { name: "Sand", hex: "#d3c3a7" },
      { name: "Olive", hex: "#6f7461" },
      { name: "Chalk", hex: "#e6e0d4" }
    ],
    badge: "Made to order",
    availability: "made-to-order",
    lead: "Woven to order, ships in 7–10 days",
    image: "throw",
    rating: 4.8,
    reviewCount: 26
  },
  {
    slug: "aswan-candle-holder",
    name: "Aswan Candle Holder",
    category: "lighting",
    categoryLabel: "Lighting",
    collection: "slow-morning",
    price: 900,
    blurb: "Carved limestone, chisel marks left in.",
    description: [
      "Cut from a block of pale limestone and worked with a chisel rather than turned, so the surface keeps a slight step where each pass of the tool ended. It holds a slim taper candle and catches the wax in a shallow well.",
      "Limestone is soft. A knock will mark it, and the marks are part of what it becomes."
    ],
    details: [
      { label: "Material", value: "Carved limestone" },
      { label: "Height", value: "11 cm" },
      { label: "Diameter", value: "9 cm" },
      { label: "Fits", value: "Candles up to 2.2 cm" },
      { label: "Made", value: "Cairo" }
    ],
    care: "Wipe with a dry cloth. Do not soak. Chip the wax out with a fingernail rather than a knife.",
    finishes: [
      { name: "Pale limestone", hex: "#ddd5c6" },
      { name: "Grey limestone", hex: "#b8b2a6" }
    ],
    badge: null,
    availability: "in-stock",
    lead: "Ships in 1–2 days",
    image: "candle",
    rating: 4.5,
    reviewCount: 9
  },
  {
    slug: "nile-cushion",
    name: "Nile Cushion",
    category: "textiles",
    categoryLabel: "Textiles",
    collection: "table-notes",
    price: 780,
    blurb: "Handwoven cotton with indigo stripes, cover only.",
    description: [
      "Woven on a floor loom in Akhmim, where the stripes are set by the weaver rather than printed on afterwards. Undyed cream cotton with two indigo lines running through it.",
      "The cover has a concealed zip and is sold without a filling, so you can keep the insert you already have."
    ],
    details: [
      { label: "Material", value: "Handwoven cotton" },
      { label: "Size", value: "50 × 50 cm" },
      { label: "Closure", value: "Concealed zip" },
      { label: "Includes", value: "Cover only" },
      { label: "Made", value: "Akhmim" }
    ],
    care: "Machine wash cold inside out. Line dry in the shade so the indigo holds.",
    finishes: [
      { name: "Cream / indigo", hex: "#e0d8c6" },
      { name: "Cream / olive", hex: "#cdc8ae" }
    ],
    badge: null,
    availability: "in-stock",
    lead: "Ships in 1–2 days",
    image: "cushion",
    rating: 4.7,
    reviewCount: 15
  },
  {
    slug: "qasr-side-plates",
    name: "Qasr Side Plates",
    category: "ceramics",
    categoryLabel: "Ceramics",
    collection: "slow-morning",
    price: 1650,
    blurb: "Four plates in oatmeal glaze, thrown as a set.",
    description: [
      "Four side plates thrown to the same weight, glazed in oatmeal and fired together, so they stack flat and feel alike in the hand without being identical.",
      "The size we use most: a slice of cake, a small salad, bread and oil."
    ],
    details: [
      { label: "Material", value: "Speckled stoneware, oatmeal glaze" },
      { label: "Diameter", value: "21 cm" },
      { label: "Set", value: "Four plates" },
      { label: "Weight", value: "480 g each" },
      { label: "Made", value: "Fustat, Cairo" }
    ],
    care: "Dishwasher safe. Avoid stacking them wet for long periods.",
    finishes: [
      { name: "Oatmeal", hex: "#d6c9b2" },
      { name: "Ochre", hex: "#b06a34" }
    ],
    badge: "Best seller",
    availability: "in-stock",
    lead: "Ships in 1–2 days",
    image: "plates",
    rating: 5,
    reviewCount: 38
  },
  {
    slug: "lotus-mirror",
    name: "Lotus Mirror",
    category: "mirrors",
    categoryLabel: "Mirrors",
    collection: "desert-light",
    price: 4900,
    blurb: "Pale oak frame, thin brass ring, made in batches of six.",
    description: [
      "A round mirror with a shallow oak frame and a thin brass ring set into the front face. Hung low over a console it reflects the room rather than the ceiling, which is the point of it.",
      "We make these in batches of six because the frame has to be turned, joined and finished in one go. Comes with a French cleat and the fixings for plaster or masonry."
    ],
    details: [
      { label: "Material", value: "Pale oak, brass, 4 mm glass" },
      { label: "Diameter", value: "60 cm overall" },
      { label: "Depth", value: "3.5 cm" },
      { label: "Weight", value: "4.1 kg" },
      { label: "Fixing", value: "French cleat included" }
    ],
    care: "Clean the glass with a damp cloth and the frame with a dry one. Keep it out of direct steam.",
    finishes: [
      { name: "Pale oak", hex: "#cbb794" },
      { name: "Smoked oak", hex: "#8a6f52" }
    ],
    badge: "Limited",
    availability: "made-to-order",
    lead: "Next batch ships in 10–14 days",
    image: "mirror",
    rating: 4.9,
    reviewCount: 11
  }
]

export const collections: Collection[] = [
  {
    slug: "slow-morning",
    title: "Slow Morning",
    dek: "Carafe, bowl, plates, candle: the table before anyone else is up.",
    image: "carafe"
  },
  {
    slug: "desert-light",
    title: "Desert Light",
    dek: "Lamp, mirror, vase. Warm light, low sun, long shadows.",
    image: "lamp"
  },
  {
    slug: "table-notes",
    title: "Table Notes",
    dek: "Brass, linen and cotton for a table that gets used.",
    image: "tray"
  }
]

export const reviews: Review[] = [
  { slug: "giza-vase", author: "Yasmine H.", city: "Zamalek", rating: 5, date: "2026-11-18", body: "Sits on the console by the window and holds three stems of dried grass. The bare clay at the bottom is the part I like most." },
  { slug: "giza-vase", author: "Omar S.", city: "Maadi", rating: 5, date: "2026-10-30", body: "Arrived wrapped in paper and a box I kept. Heavier than I expected in the hand, which makes it feel like it will survive my children." },
  { slug: "giza-vase", author: "Dalia M.", city: "Heliopolis", rating: 4, date: "2026-10-02", body: "Beautiful piece, and the glaze line sits a little lower than the photograph. I would have liked that said on the page." },
  { slug: "zaghloul-lamp", author: "Nour A.", city: "New Cairo", rating: 5, date: "2026-11-22", body: "The light is exactly what I wanted for the corner of the living room: warm, and pointing down instead of at your eyes." },
  { slug: "zaghloul-lamp", author: "Karim F.", city: "Alexandria", rating: 5, date: "2026-10-14", body: "Cord is long enough to reach the socket behind the sofa without an extension. Small thing, but it is the thing that decides whether a lamp works." },
  { slug: "bahr-bowl", author: "Salma R.", city: "Giza", rating: 5, date: "2026-11-09", body: "I use it for fruit and then wash it and use it for salad. The green deepens when it is empty, which sounds like nothing until you own one." },
  { slug: "bahr-bowl", author: "Hassan T.", city: "Dokki", rating: 5, date: "2026-09-27", body: "Bought as a wedding gift, then ordered a second for myself a week later." },
  { slug: "kafr-tray", author: "Mai K.", city: "Zamalek", rating: 5, date: "2026-11-01", body: "It has already darkened where the teapot sits, exactly as the page said it would. That honesty is why I trusted the rest of it." },
  { slug: "kafr-tray", author: "Amr N.", city: "Cairo", rating: 4, date: "2026-10-19", body: "Lovely weight. I would like a slightly larger one for serving, but that is a wish, not a complaint." },
  { slug: "saqqara-carafe", author: "Rana E.", city: "Sheikh Zayed", rating: 5, date: "2026-11-12", body: "The cup as a lid is the detail I did not know I needed. Water on the table all evening and nothing flies in it." },
  { slug: "sahra-throw", author: "Laila B.", city: "Garden City", rating: 5, date: "2026-11-25", body: "Took nine days and was worth the wait. Softer after the first wash and it has not shed." },
  { slug: "sahra-throw", author: "Tarek M.", city: "Maadi", rating: 4, date: "2026-10-08", body: "Heavier than a summer throw, which is fine for us in January. The olive colour is closer to a grey-green than the photo." },
  { slug: "aswan-candle-holder", author: "Farah D.", city: "Heliopolis", rating: 5, date: "2026-11-04", body: "Two of these on the dinner table and the room changes. The chisel marks catch the candlelight." },
  { slug: "nile-cushion", author: "Sara G.", city: "New Cairo", rating: 5, date: "2026-10-25", body: "Bought four. The stripes do not line up across the set, which I like, and the zip is properly hidden." },
  { slug: "qasr-side-plates", author: "Youssef A.", city: "Alexandria", rating: 5, date: "2026-11-20", body: "Six months in, daily use, dishwasher every time. Not one chip and the glaze still looks new." },
  { slug: "qasr-side-plates", author: "Heba S.", city: "Giza", rating: 5, date: "2026-11-02", body: "They stack flat and they feel the same in the hand, which sounds like a small thing until you have plates that do not." },
  { slug: "qasr-side-plates", author: "Mostafa L.", city: "Cairo", rating: 5, date: "2026-09-30", body: "Ordered on a Tuesday, on the table on Thursday. The packaging was cardboard and paper, no plastic at all." },
  { slug: "lotus-mirror", author: "Nadia F.", city: "Zamalek", rating: 5, date: "2026-11-16", body: "Hung it low over a console as the studio suggested and the whole hallway feels taller. The cleat was straightforward." },
  { slug: "lotus-mirror", author: "Ahmed R.", city: "New Cairo", rating: 5, date: "2026-10-11", body: "Waited two weeks for the batch and it arrived on the day they said. The brass ring is thin, in a good way." },
  { slug: "lotus-mirror", author: "Ingy M.", city: "Maadi", rating: 4, date: "2026-09-22", body: "Heavy, so plan the wall fixing before it arrives. Worth it." }
]

export const journal: JournalPost[] = [
  {
    slug: "three-kilns-one-afternoon",
    title: "Three kilns and one long afternoon",
    dek: "What actually happens between a lump of clay and a plate that stacks flat.",
    date: "2026-11-24",
    readTime: "6 min",
    image: "editorial-a",
    body: [
      "The studio is one long room off a side street in Fustat, with the wheel at the window end and the kilns at the back where the light is worst. On a firing day nobody talks much before noon.",
      "A plate begins as 1.2 kilograms of speckled stoneware. It is centred, opened, pulled and set on a bat to dry until it is firm enough to trim. Trimming is where the foot ring happens, and the foot ring is why a plate sits flat instead of rocking on the table for the next ten years.",
      "By the afternoon there are forty plates on the shelves and two of them will not survive. One will crack at the rim in the bisque, one will take the glaze unevenly and be set aside. Those two are not a failure of the batch; they are the reason the other thirty-eight can be sold as a set that matches.",
      "The glaze is mixed in a bucket with a drill and a paddle, sieved twice, and tested on a tile every time a new bag of frit arrives. Oatmeal looks like grey sludge until 1,260°C, at which point it turns the colour of the inside of a hazelnut.",
      "The kiln cools for a full day. Opening it early is how you lose a shelf, and there is no version of this where patience can be replaced by anything else.",
      "What comes out at the end is a plate. It cost us an afternoon and it costs you 412 pounds, which is the whole economics of the thing stated plainly."
    ]
  },
  {
    slug: "a-room-that-holds-the-afternoon",
    title: "A room that holds the afternoon",
    dek: "On low sun, linen shades and why we light corners instead of rooms.",
    date: "2026-11-10",
    readTime: "4 min",
    image: "editorial-b",
    body: [
      "There is an hour in Cairo, somewhere between four and six depending on the month, when the light comes in at the height of a table and everything in the room is lit from the side. It is the hour the studio designs for.",
      "Side light is unkind to gloss and generous to texture. It finds the chisel marks in limestone, the weave in linen, the hammer pattern in brass. A room with one warm lamp at table height and no ceiling light will look better at that hour than a room with six downlights.",
      "This is why the Zaghloul shade is unbleached and open at the bottom, and why we suggest hanging the Lotus mirror lower than you think. A mirror is a second window if you place it where the light already falls.",
      "None of it requires a bigger room or a bigger budget. It requires one lamp, one surface, and the discipline to leave the ceiling light off."
    ]
  },
  {
    slug: "setting-a-slow-breakfast",
    title: "Setting a slow breakfast",
    dek: "The five objects that do the work, and what we leave off the table.",
    date: "2026-10-28",
    readTime: "3 min",
    image: "hero",
    body: [
      "A table set for breakfast has a different job from a table set for dinner. It has to survive being reached across, half-read newspapers, a phone, a child, and a second pot of coffee.",
      "Our version: the carafe with its cup acting as a lid, four side plates stacked at one end rather than laid out, the bowl in the middle with fruit, a candle holder doing nothing but holding a spent candle, and one vase with whatever was cut that week.",
      "Everything else stays in the cupboard. A table with five things on it reads as a table; a table with twelve reads as a display, and nobody wants to eat at a display.",
      "The rule we use: if you cannot pick it up with one hand while holding a cup in the other, it does not belong on a breakfast table."
    ]
  }
]

export const categoryLabels: Record<string, string> = {
  ceramics: "Ceramics",
  lighting: "Lighting",
  textiles: "Textiles",
  metal: "Metal",
  glass: "Glass",
  mirrors: "Mirrors"
}

export function findProduct(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug)
}

export function reviewsFor(slug: string): Review[] {
  return reviews.filter((review) => review.slug === slug)
}

export function relatedTo(slug: string, limit = 3): Product[] {
  const product = findProduct(slug)
  if (!product) return []
  const sameCollection = products.filter(
    (entry) => entry.slug !== slug && entry.collection === product.collection
  )
  const sameCategory = products.filter(
    (entry) =>
      entry.slug !== slug &&
      entry.category === product.category &&
      !sameCollection.some((item) => item.slug === entry.slug)
  )
  const rest = products.filter(
    (entry) =>
      entry.slug !== slug &&
      !sameCollection.some((item) => item.slug === entry.slug) &&
      !sameCategory.some((item) => item.slug === entry.slug)
  )
  return [...sameCollection, ...sameCategory, ...rest].slice(0, limit)
}

export function categoryCounts(): Category[] {
  return Object.keys(categoryLabels).map((slug) => ({
    slug,
    label: categoryLabels[slug],
    count: products.filter((product) => product.category === slug).length
  }))
}
