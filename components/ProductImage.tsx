export default function ProductImage({ src, name }: { src: string | null; name: string }) {
  if (src) return <img src={src} alt={name} loading="lazy" />;
  const letter = name.replace(/^puff\s+/i, "").charAt(0).toUpperCase() || "V";
  return <div className="placeholder">{letter}</div>;
}
