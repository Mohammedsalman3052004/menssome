import Image from "next/image";
import Link from "next/link";
import { productsInCategory } from "@/lib/productUtils";
import type { Category, Product } from "@/lib/types";

export default function CategoryStrip({ categories, products }: { categories: Category[]; products: Product[] }) {
  return (
    <ul className="cats">
      {categories.map((cat, i) => (
        <li key={cat.slug} className={`cats__item cats__item--${i + 1}`}>
          <Link href={`/category/${cat.slug}`} className="cats__link">
            <Image
              src={cat.image || "/brand/og.jpg"}
              alt=""
              fill
              sizes={i === 0 ? "(min-width: 1024px) 40vw, 100vw" : "(min-width: 1024px) 30vw, 50vw"}
              className="cats__img"
            />
            <span className="cats__label">
              <span className="cats__name">{cat.name}</span>
              <span className="cats__count">{productsInCategory(products, cat.slug).length} styles</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
