/** Logo VAP2BABI : pastille de 3 points + nom, le « 2 » en couleur. */
export default function Logo({ size = 18, tagline = false }: { size?: number; tagline?: boolean }) {
  return (
    <span className="brand" style={{ fontSize: size }}>
      <span className="brand-word">
        <svg className="brand-mark" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="6" cy="6" r="4.2" fill="currentColor" />
          <circle cx="14.5" cy="6" r="4.2" fill="var(--indigo)" />
          <circle cx="10.2" cy="14.2" r="4.2" fill="currentColor" />
        </svg>
        <span>VAP<span className="brand-two">2</span>BABI</span>
      </span>
      {tagline && <span className="brand-tag">Puffs livrées à Abidjan</span>}
    </span>
  );
}
