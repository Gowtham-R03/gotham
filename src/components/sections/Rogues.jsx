import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { flashlightMask, popWords } from "@studio/motion";
import RogueModal from "./RogueModal.jsx";
import "./Rogues.css";

gsap.registerPlugin(ScrollTrigger);

// Cursor-spotlight villain gallery. Cards sit in a pitch-black hall; a beam
// follows the pointer and only the face it touches emerges from the dark.
// Portraits are placeholder busts — swap in the real ≥1200px PNG cutouts later
// (same head→mid-chest framing) by replacing the .rogue-portrait contents.
// dossier copy is placeholder — refine the quotes/crimes later
const ROGUES = [
  {
    id: "joker", n: "01", name: "JOKER", alias: "The clown prince", accent: "#7dff5a", img: "/img/joker.png",
    threat: 0.95, quote: "Why so serious?",
    crimes: ["Ace Chemicals massacre", "City-wide hostage broadcasts", "Serial arson"],
  },
  {
    id: "penguin", n: "02", name: "PENGUIN", alias: "Oswald Cobblepot", accent: "#7da8c8", img: "/img/penguine.png",
    threat: 0.6, quote: "I'm a gentleman of leisure.",
    crimes: ["Iceberg Lounge racket", "Arms smuggling", "Dockside extortion"],
  },
  {
    id: "riddler", n: "03", name: "RIDDLER", alias: "Edward Nygma", accent: "#d8b24a", img: "/img/ridller.png",
    threat: 0.7, quote: "Riddle me this.",
    crimes: ["Bank cipher heists", "City-wide death traps", "Data extortion"],
  },
  {
    id: "bane", n: "04", name: "BANE", alias: "Breaks the Bat", accent: "#e0451f", img: "/img/bane.png",
    threat: 0.9, quote: "I am the reckoning.",
    crimes: ["Blackgate breakout", "Venom trafficking", "Broke the Bat"],
  },
];

const REVEAL_R = 260; // px radius within which a card ignites

export default function Rogues() {
  const root = useRef(null);
  const stage = useRef(null);
  const cardEls = useRef([]);
  const [open, setOpen] = useState(null); // the rogue whose dossier is open
  const sourceRect = useRef(null); // clicked portrait's rect, for the shared-element rise
  const lastCard = useRef(null); // restore focus here on close

  const openDossier = (rogue, cardEl) => {
    const portrait = cardEl.querySelector(".rogue-portrait");
    sourceRect.current = portrait.getBoundingClientRect();
    lastCard.current = cardEl;
    setOpen(rogue);
  };
  const closeDossier = () => {
    setOpen(null);
    if (lastCard.current) lastCard.current.focus();
  };

  useEffect(() => {
    const cleanups = [];
    // pitch-black veil with a soft hole that tracks the cursor
    cleanups.push(
      flashlightMask(stage.current, { radius: 230, feather: 28, opacity: 0.97, dark: "#05040a", zIndex: 6 })
    );

    // per-card ignite: brighten the face + show the name as the beam nears
    const onMove = (e) => {
      for (const el of cardEls.current) {
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dist = Math.hypot(cx - e.clientX, cy - e.clientY);
        const beam = Math.max(0, Math.min(1, 1 - dist / REVEAL_R));
        el.style.setProperty("--beam", beam.toFixed(3));
      }
    };
    window.addEventListener("pointermove", onMove);
    cleanups.push(() => window.removeEventListener("pointermove", onMove));

    const ctx = gsap.context(() => {
      popWords(".rogues-title", { scope: root.current, stagger: 0.08, start: "top 80%" });
      gsap.from(".rogues-eyebrow", {
        opacity: 0,
        y: 16,
        duration: 0.7,
        scrollTrigger: { trigger: root.current, start: "top 80%" },
      });
      gsap.from(".rogue-card", {
        opacity: 0,
        y: 40,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".rogues-row", start: "top 85%" },
      });
    }, root);

    return () => {
      cleanups.forEach((fn) => fn && fn());
      ctx.revert();
    };
  }, []);

  return (
    <section id="rogues" className="rogues" ref={root}>
      <div className="rogues-head">
        <p className="rogues-eyebrow">The rogues</p>
        <h2 className="rogues-title">GOTHAM'S WORST</h2>
        <p className="rogues-lead">Move your light — they only show when the beam finds them.</p>
      </div>

      <div className="rogues-stage" ref={stage}>
        <div className="rogues-row">
          {ROGUES.map((r, i) => (
            <article
              key={r.id}
              className="rogue-card"
              ref={(el) => (cardEls.current[i] = el)}
              style={{ "--accent": r.accent }}
              role="button"
              tabIndex={0}
              aria-label={`Open dossier: ${r.name}`}
              data-cursor
              onClick={(e) => openDossier(r, e.currentTarget)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openDossier(r, e.currentTarget);
                }
              }}
            >
              <div className="rogue-portrait" aria-hidden="true">
                <img className="rogue-img" src={r.img} alt="" loading="lazy" />
              </div>
              <div className="rogue-meta">
                <span className="rogue-n">{r.n}</span>
                <span className="rogue-name">{r.name}</span>
                <span className="rogue-alias">{r.alias}</span>
              </div>
            </article>
          ))}
        </div>
        <p className="rogues-hint">move your cursor across the dark · click to open a dossier</p>
      </div>

      {open && <RogueModal rogue={open} sourceRect={sourceRect.current} onClose={closeDossier} />}
    </section>
  );
}
