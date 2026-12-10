import "server-only";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function isAcademyAdmin(userId?: string) {
  const id = userId ?? (await auth())?.user?.id;
  if (!id) return false;
  return Boolean(await db.user.findFirst({ where: { id, role: "ADMIN" }, select: { id: true } }));
}

export function isLocalAcademyPreview(host: string | null) {
  if (process.env.NODE_ENV !== "development" || !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host ?? "")) return false;
  try {
    const dbHost = new URL(process.env.DATABASE_URL ?? "").hostname;
    return ["localhost", "127.0.0.1", "[::1]"].includes(dbHost);
  } catch {
    return false;
  }
}
