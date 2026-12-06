const WORD = "MENSSOME".split("");

/** Brand loader: orange full-screen panel (navigation) or a quiet inline version (page streaming). */
export default function BrandLoader({ variant = "screen" }: { variant?: "screen" | "inline" }) {
  return (
    <div className={`loader loader--${variant}`} role="status" aria-live="polite">
      <div className="loader__inner">
        <p className="loader__word" aria-hidden="true">
          {WORD.map((ch, i) => (
            <span key={i} style={{ animationDelay: `${i * 70}ms` }}>
              {ch}
            </span>
          ))}
        </p>
        <p className="loader__sub" aria-hidden="true">
          Sports &amp; Men&rsquo;s Wear
        </p>
        <div className="loader__track" aria-hidden="true">
          <span />
        </div>
        <span className="visually-hidden">Loading</span>
      </div>
    </div>
  );
}
