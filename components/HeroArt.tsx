// Visuel abstrait bleu (boucle 3D) dessiné en SVG, inspiré du modèle.
export default function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 400 360" aria-hidden="true">
      <defs>
        <linearGradient id="hg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b85ff" />
          <stop offset="0.45" stopColor="#3d33e6" />
          <stop offset="1" stopColor="#1a128f" />
        </linearGradient>
        <linearGradient id="hg2" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a20c9" />
          <stop offset="1" stopColor="#6d66ff" />
        </linearGradient>
        <linearGradient id="hl" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id="blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>
      <ellipse cx="210" cy="190" rx="150" ry="120" fill="#5b54ff" opacity="0.25" filter="url(#blur)" />
      <path d="M70 250 C 40 140, 180 60, 260 110 S 330 280, 220 270 S 120 150, 210 90"
        fill="none" stroke="url(#hg2)" strokeWidth="58" strokeLinecap="round" />
      <path d="M150 300 C 250 320, 380 230, 340 140 S 200 30, 150 120"
        fill="none" stroke="url(#hg1)" strokeWidth="64" strokeLinecap="round" />
      <path d="M180 290 C 260 300, 350 230, 325 150" fill="none" stroke="url(#hl)" strokeWidth="10" strokeLinecap="round" opacity="0.8" />
      <path d="M95 225 C 80 150, 170 95, 240 120" fill="none" stroke="url(#hl)" strokeWidth="8" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}
