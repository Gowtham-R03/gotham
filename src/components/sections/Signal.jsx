import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { popWords } from "@studio/motion";
import { useInView } from "../../hooks/useInView.js";
import Lightfall from "../Lightfall.jsx";
import "./Signal.css";

gsap.registerPlugin(ScrollTrigger);

const NAV = [
  { href: "#hero", label: "Top" },
  { href: "#cowl", label: "The Cowl" },
  { href: "#arsenal", label: "Arsenal" },
  { href: "#batmobile", label: "Batmobile" },
  { href: "#rogues", label: "Rogues" },
];

// Page closer — a fall of amber light streaks over Gotham (Lightfall / ogl),
// with the closing statement and footer over it.
export default function Signal() {
  const root = useRef(null);
  const inView = useInView(root, { rootMargin: "300px" });

  useEffect(() => {
    const ctx = gsap.context(() => {
      popWords(".sig-headline", { scope: root.current, stagger: 0.09, start: "top 80%" });
      gsap.from(".sig-eyebrow, .sig-sub", {
        opacity: 0,
        y: 18,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <footer id="signal" className="sig" ref={root}>
      <div className="sig-fx">
        <Lightfall
          paused={!inView}
          colors={["#ffd9a3", "#ff8a1f", "#e0451f"]}
          backgroundColor="#0a0805"
          speed={0.4}
          streakCount={4}
          streakWidth={1}
          streakLength={1.2}
          glow={1}
          density={0.6}
          twinkle={1}
          zoom={3}
          backgroundGlow={0.4}
          opacity={1}
          mouseInteraction
          mouseStrength={0.6}
          mouseRadius={1.2}
        />
      </div>
      <div className="sig-veil" aria-hidden="true" />

      <div className="sig-stage">
        <p className="sig-eyebrow">Gotham after dark</p>
        <h2 className="sig-headline">I AM THE NIGHT</h2>
        <p className="sig-sub">The city sleeps. Something watches.</p>
      </div>

      <div className="sig-footer">
        <a href="#hero" className="sig-brand" aria-label="Gotham">
          <svg width="40" height="20" viewBox="0 0 200 90" aria-hidden="true">
            <path fill="var(--accent)" d="M100 8 C 92 26, 78 34, 60 30 C 70 40, 70 56, 60 70 C 80 60, 92 64, 100 82 C 108 64, 120 60, 140 70 C 130 56, 130 40, 140 30 C 122 34, 108 26, 100 8 Z" />
          </svg>
          <span>GOTHAM AFTER DARK</span>
        </a>
        <nav className="sig-nav">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} data-cursor>{n.label}</a>
          ))}
        </nav>
        <p className="sig-credit">© {new Date().getFullYear()} · I am the night.</p>
      </div>
    </footer>
  );
}
