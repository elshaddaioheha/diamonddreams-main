import type { Metadata } from "next";
import Storefront from "@/components/catalog/Storefront";

export const metadata: Metadata = { title: "Diamond Girl", alternates: { canonical: "/girl" } };
export const dynamic = "force-dynamic";

export default async function GirlPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const { category, q } = await searchParams;
  return <main className="pt-24"><Storefront store="girl" category={category} query={q} /></main>;
}
