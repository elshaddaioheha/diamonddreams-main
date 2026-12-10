import { ShopLayout, ShopTitle, shopPanel } from "@/components/catalog/ShopLayout";

export const metadata = { title: "Bridal Size Guide", alternates: { canonical: "/bridal/size-guide" } };
const measurements = [
  ["XS", 8, 82, 64, 90], ["S", 10, 86, 68, 94], ["M", 12, 91, 73, 99],
  ["L", 14, 96, 78, 104], ["XL", 16, 102, 84, 110],
];

export default async function SizeGuide({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product } = await searchParams;
  return <ShopLayout>
    <ShopTitle title="Size Guide" back={product ? "/bridal/products/" + encodeURIComponent(product) : "/bridal#collection"} />
    <section className={shopPanel}>
      <h2 className="font-display text-lg font-semibold">Dress Size Guide</h2>
      <p className="mt-1 text-sm text-navy/75">Compare your body measurements with the chart to find your closest dress size.</p>
      <table className="mt-4 w-full text-center text-sm">
        <caption className="caption-bottom pt-3 text-xs text-navy/75">Body measurements in centimetres (cm)</caption>
        <thead className="bg-cream">
          <tr>{["Size", "Dress", "Bust", "Waist", "Hips"].map((label) => <th className="p-2" key={label} scope="col">{label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-[#e8d8b8]">
          {measurements.map(([size, ...values]) => <tr key={size}><th className="p-2" scope="row">{size}</th>
            {values.map((value, index) => <td className="p-2" key={index}>{value}</td>)}</tr>)}
        </tbody>
      </table>
    </section>
    <section className={shopPanel + " mt-4"}>
      <h2 className="font-display text-lg font-semibold">How to measure</h2>
      <dl className="mt-3 space-y-3 text-sm">
        <div><dt className="font-semibold">Bust</dt><dd>Around the fullest part of your chest.</dd></div>
        <div><dt className="font-semibold">Waist</dt><dd>Around your natural waistline.</dd></div>
        <div><dt className="font-semibold">Hips</dt><dd>Around the fullest part of your hips.</dd></div>
      </dl>
    </section>
  </ShopLayout>;
}
