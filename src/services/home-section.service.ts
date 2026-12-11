export interface HomeProduct {
  id: number;
  name: string;
  price: string;
  tag: string;
  slug: string;
  image: string;
}

export interface HomeSection {
  id: string;
  title: string;
  products: HomeProduct[];
}

type JsonObject = Record<string, unknown>;

const FALLBACK_IMAGE = "/images/products/christmas_mom_pajama.jpg";

function asObject(value: unknown): JsonObject | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonObject)
    : null;
}

function firstValue(source: JsonObject, keys: string[]): unknown {
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null && source[key] !== "") {
      return source[key];
    }
  }
  return undefined;
}

function asText(value: unknown, fallback = ""): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  return fallback;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeProduct(value: unknown, sectionTitle: string, index: number): HomeProduct | null {
  const product = asObject(value);
  if (!product) return null;

  const name = asText(firstValue(product, ["name", "title", "productName"]), "Product");
  const rawId = firstValue(product, ["id", "productId", "_id"]);
  const id = Number(rawId) || index + 1;
  const rawPrice = firstValue(product, ["price", "sellingPrice", "salePrice", "productPrice"]);
  const priceObject = asObject(rawPrice);
  const price = priceObject
    ? asText(firstValue(priceObject, ["amount", "value", "min"]), "0")
    : asText(rawPrice, "0");
  const rawImage = firstValue(product, ["image", "imageUrl", "thumbnail", "productImage", "coverImage"]);
  const image = Array.isArray(rawImage)
    ? asText(rawImage[0], FALLBACK_IMAGE)
    : asText(rawImage, FALLBACK_IMAGE);
  const slug = asText(firstValue(product, ["slug", "productSlug"]), toSlug(name));

  return {
    id,
    name,
    price,
    tag: asText(firstValue(product, ["tag", "categoryName", "category"]), sectionTitle),
    slug,
    image,
  };
}

function unwrapSections(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  const object = asObject(payload);
  if (!object) return [];

  for (const key of ["data", "result", "results", "content", "sections", "items"]) {
    const nested = object[key];
    if (Array.isArray(nested)) return nested;
    const unwrapped = unwrapSections(nested);
    if (unwrapped.length > 0) return unwrapped;
  }
  return [];
}

export async function getHomeSections(): Promise<HomeSection[]> {
  const baseUrl = (process.env.API_BASE_URL);

  try {
    const response = await fetch(`${baseUrl}/home-sections?activeOnly=true`, {
      cache: "no-store",
    });
    if (!response.ok) return [];
  // console.log(await response.json());
    const sections = unwrapSections(await response.json());
    return sections.flatMap((value, sectionIndex) => {
      const section = asObject(value);
      if (!section) return [];

      const title = asText(
        firstValue(section, ["title", "name", "sectionName", "heading", "label"]),
        `Section ${sectionIndex + 1}`,
      );
      const rawProducts = firstValue(section, ["products", "productList", "items", "sectionProducts"]);
      if (!Array.isArray(rawProducts)) return [];

      const products = rawProducts
        .map((product, productIndex) => normalizeProduct(product, title, productIndex))
        .filter((product): product is HomeProduct => product !== null);

      return products.length > 0
        ? [{ id: asText(firstValue(section, ["id", "_id", "slug"]), `${sectionIndex}`), title, products }]
        : [];
    });
  } catch (error) {
    console.error("Unable to load homepage sections", error);
    return [];
  }
}
