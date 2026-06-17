import { Magnetic, ShinyText } from "@studio/ui";

export default function Header() {
  return (
    <header className="site-header">
      <a href="#hero" className="site-logo" aria-label="Gotham">
        <svg width="46" height="22" viewBox="0 0 200 90" aria-hidden="true">
          <path fill="var(--accent)" d="M100 8 C 92 26, 78 34, 60 30 C 70 40, 70 56, 60 70 C 80 60, 92 64, 100 82 C 108 64, 120 60, 140 70 C 130 56, 130 40, 140 30 C 122 34, 108 26, 100 8 Z" />
        </svg>
      </a>
      <Magnetic strength={0.3}>
        <a href="#rogues" className="site-cta" data-cursor>
          <ShinyText speed={6}>Light the signal</ShinyText>
        </a>
      </Magnetic>
    </header>
  );
}
