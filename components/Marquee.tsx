import type { Category } from "@/lib/types";

export default function Marquee({ categories }: { categories: Category[] }) {
  const words = [...categories.map((c) => c.name), "Team Orders", "Salem"];
  const row = (hidden: boolean) => (
    <ul className="marquee__row" aria-hidden={hidden || undefined}>
      {words.concat(words).map((w, i) => (
        <li key={`${w}-${i}`}>{w}</li>
      ))}
    </ul>
  );
  return (
    <div className="marquee" role="presentation">
      <div className="marquee__track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
