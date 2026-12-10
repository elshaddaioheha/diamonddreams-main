export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency", currency: "NGN", maximumFractionDigits: amount % 100 ? 2 : 0,
  }).format(amount / 100);
}

export function lagosDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"].map((type) => parts.find((part) => part.type === type)?.value).join("-");
}

export function dateFromInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T00:00:00.000Z");
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

export function formatShopDate(date: Date, includeTime = false) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "long", ...(includeTime ? { timeStyle: "short" } : {}),
    timeZone: includeTime ? "Africa/Lagos" : "UTC",
  }).format(date);
}

export function shopReturnPath(value: string | null, fallback = "/") {
  if (!value?.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u0020]/.test(value)) return fallback;
  try {
    const url = new URL(value, "https://shop.invalid");
    const path = url.pathname + url.search + url.hash;
    return url.origin === "https://shop.invalid" && !path.startsWith("//") ? path : fallback;
  } catch { return fallback; }
}

export function shopLoginHref(path: string) {
  return "/login?shop=1&callbackUrl=" + encodeURIComponent(path);
}
