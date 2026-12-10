import ProductDetail from "@/components/catalog/ProductDetail";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductDetail store="bridal" slug={slug} />;
}
