/**
 * The store's domain types. They are a real module, imported where they are used, so a shape that changes has one
 * declaration and the compiler names every file that has to follow it.
 */
export type CartItem = { slug: string; qty: number; finish: string }

export type ImageKey =
  | "bowl"
  | "candle"
  | "carafe"
  | "cushion"
  | "editorial-a"
  | "editorial-b"
  | "hero"
  | "lamp"
  | "mirror"
  | "plates"
  | "throw"
  | "tray"
  | "vase"


export type Finish = { name: string; hex: string }

export type ProductDetail = { label: string; value: string }

export type Product = {
  slug: string
  name: string
  category: string
  categoryLabel: string
  collection: string
  price: number
  blurb: string
  description: string[]
  details: ProductDetail[]
  care: string
  finishes: Finish[]
  badge: string | null
  availability: "in-stock" | "made-to-order"
  lead: string
  image: ImageKey
  rating: number
  reviewCount: number
}

export type Category = { slug: string; label: string; count: number }

export type Collection = {
  slug: string
  title: string
  dek: string
  image: ImageKey
}

export type Review = {
  slug: string
  author: string
  city: string
  rating: number
  date: string
  body: string
}

export type JournalPost = {
  slug: string
  title: string
  dek: string
  date: string
  readTime: string
  image: ImageKey
  body: string[]
}

export type CartItemInput = { slug: string; qty: number; finish?: string }

export type PricedLine = {
  slug: string
  name: string
  image: ImageKey
  finish: string
  qty: number
  unitPrice: number
  lineTotal: number
}

export type Promo = { code: string; label: string; amount: number }

export type CartPricing = {
  currency: "EGP"
  lines: PricedLine[]
  subtotal: number
  discount: number
  promo: { code: string; label: string } | null
  shipping: number
  total: number
  freeShippingGap: number
  shippingRule?: { freeFrom: number; standardFee: number; basis: "afterDiscount" | "subtotal" }
  itemCount: number
}

export type ShippingOption = {
  id: string
  name: string
  eta: string
  price: number
}

export type OrderItem = PricedLine

export type Order = {
  id: string
  createdAt: string
  status: "placed" | "in-studio" | "shipped" | "delivered"
  email: string
  name: string
  phone: string
  address: string
  city: string
  note: string
  items: OrderItem[]
  subtotal: number
  discount: number
  shipping: number
  total: number
  shippingOption: string
  eta: string
  promo: string | null
  /** The date the reader asked for, YYYY-MM-DD, or null when they left the choice to the studio. */
  deliveryDate: string | null
}

export type ProductListResult = {
  items: Product[]
  total: number
  page: number
  pageSize: number
  sort: string
}

export type Facets = {
  categories: Category[]
  priceBands: { id: string; label: string; min: number; max: number | null; count: number }[]
  collections: { slug: string; title: string; count: number }[]
  total: number
  maxPrice: number
}
