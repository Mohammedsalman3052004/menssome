import type { Product } from "@/lib/types";
import ProductTile from "./ProductTile";
import RevealGroup from "./RevealGroup";

type Props = { products: Product[]; reveal?: boolean; priorityCount?: number };

/** Static grids can reveal on scroll. Grids that change (filters, load more) stay plain. */
export default function ProductGrid({ products, reveal = false, priorityCount = 0 }: Props) {
  const tiles = products.map((p, i) => <ProductTile key={p.id} product={p} priority={i < priorityCount} />);
  if (reveal) return <RevealGroup className="product-grid">{tiles}</RevealGroup>;
  return <div className="product-grid product-grid--live">{tiles}</div>;
}
