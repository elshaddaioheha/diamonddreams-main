import { db } from "@/lib/db";
import { expirePendingOrders } from "@/lib/orders";

export type Storefront = "bridal" | "girl" | "decor";

export const stores = {
  bridal: { name: "Bridal", title: "The Bridal Collection", description: "Discover pieces for every moment of your bridal journey.", other: "/girl", otherName: "Diamond Girl" },
  girl: { name: "Diamond Girl", title: "The Diamond Girl Collection", description: "Discover the Diamond Girl collection, thoughtfully chosen for special moments.", other: "/bridal", otherName: "Bridal" },
  decor: { name: "Decor", title: "Decoration Items", description: "Find thoughtful details for the spaces and celebrations that matter to you.", other: "/decor/book", otherName: "Event Planning" },
} as const;

// A category is stored as `storefront:collection`; existing `bridal` tags remain valid.
export function categoryFor(store: Storefront, category: string) {
  return category.trim() ? `${store}:${category.trim().toLowerCase()}` : store;
}

export function categoryLabel(category: string | null) {
  const label = category?.split(":").slice(1).join(":").trim();
  return label ? label.replace(/\b\w/g, (letter) => letter.toUpperCase()) : "Collection";
}

export function storeCategory(store: Storefront) {
  return { OR: [{ category: store }, { category: { startsWith: `${store}:` } }] };
}

export async function getProducts(store: Storefront) {
  await expirePendingOrders();
  return db.product.findMany({
    where: { published: true, ...storeCategory(store) },
    orderBy: { createdAt: "desc" },
  });
}

export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: amount % 100 ? 2 : 0 }).format(amount / 100);
}
