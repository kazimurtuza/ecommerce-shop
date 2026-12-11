"use client";

// ─── Attribute System ───────────────────────────────────────────────────────

export type AttributeId = string | number;

export interface Attribute {
  id: AttributeId;
  name: string;
  slug: string;
  type: "select" | "color" | "text";
  values: AttributeValue[];
  created_at: string;
  updated_at: string;
}

export interface AttributeValue {
  id: AttributeId;
  attribute_id: AttributeId;
  value: string;
  slug: string;
  color_hex?: string; // for color-type attributes
  metadata?: { colorHex?: string };
  created_at: string;
}

// Unit model
export interface Unit {
  id: number;
  name: string;
  symbol: string;
  created_at: string;
}

// Which attributes a product uses (e.g. T-Shirt → Color, Size)
export interface ProductAttribute {
  id: number;
  product_id: number;
  attribute_id: AttributeId;
  sort_order: number;
}

// The actual attribute value for a specific variant
export interface VariantAttributeValue {
  id: number;
  variant_id: string;
  attribute_id: AttributeId;
  attribute_value_id: AttributeId;
}

// ─── Product / Variant ───────────────────────────────────────────────────────

export interface ProductVariant {
  id: string;
  color: string;
  colorHex?: string;
  size: string;
  sku?: string;
  price?: string;
  stockPrice?: string;
  stock: number;
  image?: string;
  image_group_id?: string;
  isDefault?: boolean;
  // New variant attribute system
  unit_id?: number;
  unit_quantity?: number;
  attribute_values?: VariantAttributeValue[];
}

export interface ProductImageGroup {
  id: string;
  product_id: number;
  name: string;
  group_key: string;
  attribute_ids: AttributeId[];
  is_default: boolean;
  images: Array<{
    id: string;
    storage_path: string;
    original_filename: string;
    is_primary: boolean;
    sort_order: number;
    processing_status: string;
  }>;
}

export interface Product {
  id: number;
  name: string;
  price: string; // formats like "$18.99" or "18.99"
  stockPrice?: string;
  tag: string;
  tags?: string[];
  category?: string;
  subCategory?: string;
  brand?: string;
  stock: number;
  status: "Published" | "Draft";
  image: string;
  images?: string[]; // all product gallery images
  image_groups?: ProductImageGroup[];
  description?: string;
  variants?: ProductVariant[];
  // New attribute system
  product_attributes?: ProductAttribute[];
}

export interface OrderItem {
  id: number;
  name: string;
  price: string;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  date: string;
  total: string;
  status: "Pending" | "Processing" | "Shipped" | "Completed" | "Cancelled";
  itemsCount: number;
  subtotal?: string;
  shipping?: string;
  discount?: string;
  shippingAddress?: string;
  paymentMethod?: string;
  paymentStatus?: "Paid" | "Unpaid" | "Refunded";
  items?: OrderItem[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: "Admin" | "Customer" | "Moderator";
  registeredDate: string;
  status: "Active" | "Suspended";
}

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Matching Family Sleeveless Floral Outfits Black",
    price: "$18.99",
    stockPrice: "$11.50",
    tag: "Family Matching",
    category: "Women",
    subCategory: "Kurti Tunic And Tops",
    brand: "Aarong",
    stock: 24,
    status: "Published",
    image: "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=450&h=560&fit=crop&q=80",
    description: "Perfect matching floral outfits for the family. Crafted from breathable cotton blend fabric featuring a beautiful sleeveless floral pattern. Great for summer outings.",
    variants: [
      {
        id: "var-1-1",
        color: "Floral Black",
        colorHex: "#1e1e1e",
        size: "M",
        sku: "FLR-BLK-M",
        price: "$18.99",
        stockPrice: "$11.50",
        stock: 10,
        image: "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=450&h=560&fit=crop&q=80",
      },
      {
        id: "var-1-2",
        color: "Blush Pink",
        colorHex: "#f472b6",
        size: "L",
        sku: "FLR-PNK-L",
        price: "$19.99",
        stockPrice: "$12.00",
        stock: 8,
        image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=450&h=560&fit=crop&q=80",
      },
      {
        id: "var-1-3",
        color: "Mint Green",
        colorHex: "#86efac",
        size: "S",
        sku: "FLR-MNT-S",
        price: "$18.99",
        stockPrice: "$11.50",
        stock: 6,
        image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=450&h=560&fit=crop&q=80",
      },
    ],
  },
  {
    id: 2,
    name: "Matching Family Polo Collar Sleeveless Floral Outfits",
    price: "$18.99",
    stockPrice: "$12.00",
    tag: "Family Matching",
    category: "Men",
    subCategory: "Polo Shirt",
    brand: "Yellow",
    stock: 14,
    status: "Published",
    image: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=450&h=560&fit=crop&q=80",
    description: "Cute polo collar summer outfits for parent and child matching. High quality comfortable fabric.",
    variants: [
      {
        id: "var-2-1",
        color: "Navy Blue",
        colorHex: "#1e3a8a",
        size: "L",
        sku: "POLO-NVY-L",
        price: "$18.99",
        stockPrice: "$12.00",
        stock: 8,
        image: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=450&h=560&fit=crop&q=80",
      },
      {
        id: "var-2-2",
        color: "Sky Blue",
        colorHex: "#38bdf8",
        size: "M",
        sku: "POLO-SKY-M",
        price: "$18.99",
        stockPrice: "$12.00",
        stock: 6,
        image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=450&h=560&fit=crop&q=80",
      },
    ],
  },
  {
    id: 3,
    name: "Disney Matching Family Stripe Outfits",
    price: "$15.99",
    stockPrice: "$9.50",
    tag: "Mickey & Friends",
    category: "Kids",
    subCategory: "Matching Outfits",
    brand: "Disney",
    stock: 18,
    status: "Published",
    image: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=450&h=560&fit=crop&q=80",
    description: "Adorable Mickey & Friends themed stripes matching clothes. Officially licensed design.",
    variants: [
      {
        id: "var-3-1",
        color: "Stripe White/Red",
        colorHex: "#ef4444",
        size: "2T",
        sku: "DIS-STR-2T",
        price: "$15.99",
        stockPrice: "$9.50",
        stock: 10,
        image: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=450&h=560&fit=crop&q=80",
      },
      {
        id: "var-3-2",
        color: "Stripe Yellow",
        colorHex: "#eab308",
        size: "3T",
        sku: "DIS-YEL-3T",
        price: "$15.99",
        stockPrice: "$9.50",
        stock: 8,
        image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=450&h=560&fit=crop&q=80",
      },
    ],
  },
  {
    id: 4,
    name: "Matching Family Tropical Outfits Deep Blue",
    price: "$15.99",
    stockPrice: "$10.00",
    tag: "Family Matching",
    category: "Women",
    subCategory: "Frocks & Dresses",
    brand: "Sailor",
    stock: 45,
    status: "Draft",
    image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=450&h=560&fit=crop&q=80",
    description: "Tropical style outfits perfect for family beach vacations. Deep blue theme.",
  },
  {
    id: 5,
    name: "Matching Family Sunflower Sleeveless Outfits",
    price: "$16.99",
    stockPrice: "$10.50",
    tag: "Family Matching",
    category: "Kids",
    subCategory: "Frocks & Dresses",
    brand: "Taaga",
    stock: 12,
    status: "Published",
    image: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=450&h=560&fit=crop&q=80",
    description: "Sunny yellow sunflower pattern sleeveless outfits for the whole family.",
  },
];

const INITIAL_ORDERS: Order[] = [
  {
    id: "ORD-9482",
    customerName: "Farhan Rahman",
    customerEmail: "farhan@example.com",
    customerPhone: "+880 1712 345678",
    date: "Aug 23, 2026 at 10:14 PM",
    subtotal: "$37.98",
    shipping: "$18.99",
    discount: "$0.00",
    total: "$56.97",
    status: "Processing",
    itemsCount: 3,
    shippingAddress: "House 45, Road 11, Banani, Dhaka, Bangladesh",
    paymentMethod: "Credit Card (Visa ending in 4242)",
    paymentStatus: "Paid",
    items: [
      {
        id: 1,
        name: "Matching Family Sleeveless Floral Outfits Black",
        price: "$18.99",
        quantity: 2,
        image: "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=100&h=100&fit=crop&q=80",
      },
    ],
  },
  {
    id: "ORD-9481",
    customerName: "Tasmia Islam",
    customerEmail: "tasmia@example.com",
    customerPhone: "+880 1812 765432",
    date: "Aug 23, 2026 at 3:30 PM",
    subtotal: "$109.50",
    shipping: "$15.00",
    discount: "$0.00",
    total: "$124.50",
    status: "Completed",
    itemsCount: 5,
    shippingAddress: "Flat 4B, Building 12, Gulshan 2, Dhaka, Bangladesh",
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Paid",
    items: [
      {
        id: 2,
        name: "Matching Family Polo Collar Sleeveless Floral Outfits",
        price: "$18.99",
        quantity: 5,
        image: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=100&h=100&fit=crop&q=80",
      },
    ],
  },
  {
    id: "ORD-9480",
    customerName: "Anisur Zaman",
    customerEmail: "anis@example.com",
    customerPhone: "+880 1912 998877",
    date: "Aug 22, 2026 at 11:15 AM",
    subtotal: "$18.99",
    shipping: "$0.00",
    discount: "$0.00",
    total: "$18.99",
    status: "Pending",
    itemsCount: 1,
    shippingAddress: "Sector 4, Uttara, Dhaka, Bangladesh",
    paymentMethod: "bKash",
    paymentStatus: "Unpaid",
    items: [
      {
        id: 1,
        name: "Matching Family Sleeveless Floral Outfits Black",
        price: "$18.99",
        quantity: 1,
        image: "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=100&h=100&fit=crop&q=80",
      },
    ],
  },
  {
    id: "ORD-9479",
    customerName: "Nusrat Jahan",
    customerEmail: "nusrat@example.com",
    customerPhone: "+880 1512 112233",
    date: "Aug 22, 2026 at 09:20 AM",
    subtotal: "$72.40",
    shipping: "$15.00",
    discount: "$0.00",
    total: "$87.40",
    status: "Shipped",
    itemsCount: 4,
    shippingAddress: "Road 4, Dhanmondi, Dhaka, Bangladesh",
    paymentMethod: "Credit Card",
    paymentStatus: "Paid",
    items: [
      {
        id: 4,
        name: "Matching Family Tropical Outfits Deep Blue",
        price: "$15.99",
        quantity: 4,
        image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=100&h=100&fit=crop&q=80",
      },
    ],
  },
  {
    id: "ORD-9478",
    customerName: "Mahmudul Hasan",
    customerEmail: "mahmud@example.com",
    customerPhone: "+880 1612 445566",
    date: "Aug 21, 2026 at 04:45 PM",
    subtotal: "$34.98",
    shipping: "$0.00",
    discount: "$0.00",
    total: "$34.98",
    status: "Cancelled",
    itemsCount: 2,
    shippingAddress: "Mirpur 10, Dhaka, Bangladesh",
    paymentMethod: "Nagad",
    paymentStatus: "Refunded",
    items: [
      {
        id: 5,
        name: "Matching Family Sunflower Sleeveless Outfits",
        price: "$16.99",
        quantity: 2,
        image: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&h=100&fit=crop&q=80",
      },
    ],
  },
];

const INITIAL_USERS: User[] = [
  { id: 1, name: "Admin Demo", email: "admin@hatbazar.com", role: "Admin", registeredDate: "Jun 01, 2026", status: "Active" },
  { id: 2, name: "Farhan Rahman", email: "farhan@example.com", role: "Customer", registeredDate: "Aug 15, 2026", status: "Active" },
  { id: 3, name: "Tasmia Islam", email: "tasmia@example.com", role: "Customer", registeredDate: "Aug 16, 2026", status: "Active" },
  { id: 4, name: "Mahmudul Hasan", email: "mahmud@example.com", role: "Moderator", registeredDate: "Jul 10, 2026", status: "Active" },
  { id: 5, name: "Nusrat Jahan", email: "nusrat@example.com", role: "Customer", registeredDate: "Aug 20, 2026", status: "Suspended" },
];

// ─── Default Attributes ─────────────────────────────────────────────────────

const INITIAL_ATTRIBUTES: Attribute[] = [
  {
    id: 1,
    name: "Color",
    slug: "color",
    type: "color",
    values: [
      { id: 1, attribute_id: 1, value: "Red",   slug: "red",   color_hex: "#ef4444", created_at: "2026-01-01" },
      { id: 2, attribute_id: 1, value: "Blue",  slug: "blue",  color_hex: "#3b82f6", created_at: "2026-01-01" },
      { id: 3, attribute_id: 1, value: "Black", slug: "black", color_hex: "#000000", created_at: "2026-01-01" },
      { id: 4, attribute_id: 1, value: "White", slug: "white", color_hex: "#ffffff", created_at: "2026-01-01" },
      { id: 5, attribute_id: 1, value: "Green", slug: "green", color_hex: "#22c55e", created_at: "2026-01-01" },
      { id: 6, attribute_id: 1, value: "Yellow",slug: "yellow",color_hex: "#eab308", created_at: "2026-01-01" },
      { id: 7, attribute_id: 1, value: "Pink",  slug: "pink",  color_hex: "#ec4899", created_at: "2026-01-01" },
      { id: 8, attribute_id: 1, value: "Orange",slug: "orange",color_hex: "#f97316", created_at: "2026-01-01" },
    ],
    created_at: "2026-01-01",
    updated_at: "2026-01-01",
  },
  {
    id: 2,
    name: "Size",
    slug: "size",
    type: "select",
    values: [
      { id: 9,  attribute_id: 2, value: "XS",  slug: "xs",  created_at: "2026-01-01" },
      { id: 10, attribute_id: 2, value: "S",   slug: "s",   created_at: "2026-01-01" },
      { id: 11, attribute_id: 2, value: "M",   slug: "m",   created_at: "2026-01-01" },
      { id: 12, attribute_id: 2, value: "L",   slug: "l",   created_at: "2026-01-01" },
      { id: 13, attribute_id: 2, value: "XL",  slug: "xl",  created_at: "2026-01-01" },
      { id: 14, attribute_id: 2, value: "2XL", slug: "2xl", created_at: "2026-01-01" },
      { id: 15, attribute_id: 2, value: "3XL", slug: "3xl", created_at: "2026-01-01" },
    ],
    created_at: "2026-01-01",
    updated_at: "2026-01-01",
  },
  {
    id: 3,
    name: "Material",
    slug: "material",
    type: "select",
    values: [
      { id: 16, attribute_id: 3, value: "Cotton",   slug: "cotton",   created_at: "2026-01-01" },
      { id: 17, attribute_id: 3, value: "Polyester", slug: "polyester", created_at: "2026-01-01" },
      { id: 18, attribute_id: 3, value: "Linen",    slug: "linen",    created_at: "2026-01-01" },
      { id: 19, attribute_id: 3, value: "Silk",     slug: "silk",     created_at: "2026-01-01" },
      { id: 20, attribute_id: 3, value: "Denim",    slug: "denim",    created_at: "2026-01-01" },
    ],
    created_at: "2026-01-01",
    updated_at: "2026-01-01",
  },
  {
    id: 4,
    name: "Storage",
    slug: "storage",
    type: "select",
    values: [
      { id: 21, attribute_id: 4, value: "64GB",  slug: "64gb",  created_at: "2026-01-01" },
      { id: 22, attribute_id: 4, value: "128GB", slug: "128gb", created_at: "2026-01-01" },
      { id: 23, attribute_id: 4, value: "256GB", slug: "256gb", created_at: "2026-01-01" },
      { id: 24, attribute_id: 4, value: "512GB", slug: "512gb", created_at: "2026-01-01" },
      { id: 25, attribute_id: 4, value: "1TB",   slug: "1tb",   created_at: "2026-01-01" },
    ],
    created_at: "2026-01-01",
    updated_at: "2026-01-01",
  },
  {
    id: 5,
    name: "RAM",
    slug: "ram",
    type: "select",
    values: [
      { id: 26, attribute_id: 5, value: "4GB",  slug: "4gb",  created_at: "2026-01-01" },
      { id: 27, attribute_id: 5, value: "8GB",  slug: "8gb",  created_at: "2026-01-01" },
      { id: 28, attribute_id: 5, value: "16GB", slug: "16gb", created_at: "2026-01-01" },
      { id: 29, attribute_id: 5, value: "32GB", slug: "32gb", created_at: "2026-01-01" },
    ],
    created_at: "2026-01-01",
    updated_at: "2026-01-01",
  },
];

const INITIAL_UNITS: Unit[] = [
  { id: 1, name: "Piece",      symbol: "pcs", created_at: "2026-01-01" },
  { id: 2, name: "Kilogram",   symbol: "kg",  created_at: "2026-01-01" },
  { id: 3, name: "Gram",       symbol: "g",   created_at: "2026-01-01" },
  { id: 4, name: "Liter",      symbol: "L",   created_at: "2026-01-01" },
  { id: 5, name: "Milliliter", symbol: "ml",  created_at: "2026-01-01" },
  { id: 6, name: "Pack",       symbol: "pack",created_at: "2026-01-01" },
  { id: 7, name: "Box",        symbol: "box", created_at: "2026-01-01" },
  { id: 8, name: "Dozen",      symbol: "dz",  created_at: "2026-01-01" },
];

// ─── Attribute CRUD ──────────────────────────────────────────────────────────

export const getAttributes = (): Attribute[] => {
  if (typeof window === "undefined") return INITIAL_ATTRIBUTES;
  const stored = localStorage.getItem("hb_attributes");
  if (!stored) {
    localStorage.setItem("hb_attributes", JSON.stringify(INITIAL_ATTRIBUTES));
    return INITIAL_ATTRIBUTES;
  }
  try { return JSON.parse(stored); } catch { return INITIAL_ATTRIBUTES; }
};

export const saveAttributes = (attrs: Attribute[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("hb_attributes", JSON.stringify(attrs));
};

// ─── Unit CRUD ───────────────────────────────────────────────────────────────

export const getUnits = (): Unit[] => {
  if (typeof window === "undefined") return INITIAL_UNITS;
  const stored = localStorage.getItem("hb_units");
  if (!stored) {
    localStorage.setItem("hb_units", JSON.stringify(INITIAL_UNITS));
    return INITIAL_UNITS;
  }
  try { return JSON.parse(stored); } catch { return INITIAL_UNITS; }
};

export const saveUnits = (units: Unit[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("hb_units", JSON.stringify(units));
};

// ─── Products ─────────────────────────────────────────────────────────────────

export const getProducts = (): Product[] => {
  if (typeof window === "undefined") return INITIAL_PRODUCTS;
  const stored = localStorage.getItem("hb_products");
  if (!stored) {
    localStorage.setItem("hb_products", JSON.stringify(INITIAL_PRODUCTS));
    return INITIAL_PRODUCTS;
  }
  try {
    const parsed: Product[] = JSON.parse(stored);
    let needsUpdate = false;
    const enriched = parsed.map((p) => {
      if ((!p.variants || p.variants.length === 0) && (p.id === 1 || p.id === 2 || p.id === 3)) {
        const init = INITIAL_PRODUCTS.find((ip) => ip.id === p.id);
        if (init?.variants) {
          needsUpdate = true;
          return {
            ...p,
            variants: init.variants,
            subCategory: p.subCategory || init.subCategory,
            brand: p.brand || init.brand,
            stockPrice: p.stockPrice || init.stockPrice,
          };
        }
      }
      return p;
    });
    if (needsUpdate) {
      localStorage.setItem("hb_products", JSON.stringify(enriched));
    }
    return enriched;
  } catch {
    return INITIAL_PRODUCTS;
  }
};

export const saveProducts = (products: Product[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("hb_products", JSON.stringify(products));
};

export const getOrders = (): Order[] => {
  if (typeof window === "undefined") return INITIAL_ORDERS;
  const stored = localStorage.getItem("hb_orders");
  if (!stored) {
    localStorage.setItem("hb_orders", JSON.stringify(INITIAL_ORDERS));
    return INITIAL_ORDERS;
  }
  return JSON.parse(stored);
};

export const saveOrders = (orders: Order[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("hb_orders", JSON.stringify(orders));
};

export const getOrderById = (id: string): Order | null => {
  const orders = getOrders();
  return orders.find((o) => o.id === id) || null;
};

export const saveOrderById = (order: Order) => {
  const orders = getOrders();
  const index = orders.findIndex((o) => o.id === order.id);
  if (index !== -1) {
    orders[index] = order;
  } else {
    orders.unshift(order); // Put new orders at the top of the list
  }
  saveOrders(orders);
};

export const getUsers = (): User[] => {
  if (typeof window === "undefined") return INITIAL_USERS;
  const stored = localStorage.getItem("hb_users");
  if (!stored) {
    localStorage.setItem("hb_users", JSON.stringify(INITIAL_USERS));
    return INITIAL_USERS;
  }
  return JSON.parse(stored);
};

export const saveUsers = (users: User[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("hb_users", JSON.stringify(users));
};
