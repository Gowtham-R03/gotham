import { useEffect, useRef } from "react";
import gsap from "gsap";
import "./RogueModal.css";

// Dossier lightbox. The portrait rises from the clicked card (shared-element /
// manual FLIP) into center, a spotlight cone ignites on it, and the dossier
// staggers in. Esc / backdrop / ✕ close it (reversing the rise).
export default function RogueModal({ rogue, sourceRect, onClose }) {
  const backdrop = useRef(null);
  const dialog = useRef(null);
  const portrait = useRef(null);
  const cone = useRef(null);
  const closeBtn = useRef(null);
  const flip = useRef({ dx: 0, dy: 0, s: 1 }); // stored invert, reused on close
  const closing = useRef(false);

  useEffect(() => {
    window.__lenis && window.__lenis.stop();

    // FLIP: measure where the portrait lands, invert to the source card's rect
    const last = portrait.current.getBoundingClientRect();
    const dx = sourceRect.left - last.left;
    const dy = sourceRect.top - last.top;
    const s = sourceRect.width / last.width;
    flip.current = { dx, dy, s };

    const panelKids = dialog.current.querySelectorAll(".rmod-panel > *");
    const tl = gsap.timeline();
    tl.set(portrait.current, { x: dx, y: dy, scaleX: s, scaleY: s, transformOrigin: "top left" })
      .set(portrait.current, { filter: "brightness(0.4) contrast(1.05)" })
      .to(backdrop.current, { opacity: 1, duration: 0.35, ease: "power2.out" }, 0)
      .to(portrait.current, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.6, ease: "power3.out" }, 0.05)
      .to(portrait.current, { filter: "brightness(1.05) contrast(1.05)", duration: 0.6, ease: "power2.out" }, 0.05)
      // spotlight ignites with a flicker
      .fromTo(cone.current, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: "power2.out" }, 0.42)
      .to(cone.current, { opacity: 0.55, duration: 0.06 }, ">")
      .to(cone.current, { opacity: 1, duration: 0.09 }, ">")
      .fromTo(panelKids, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power3.out" }, 0.5)
      .fromTo(closeBtn.current, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.5);

    closeBtn.current.focus();

    const onKey = (e) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.__lenis && window.__lenis.start();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const { dx, dy, s } = flip.current;
    const panelKids = dialog.current.querySelectorAll(".rmod-panel > *");
    gsap
      .timeline({ onComplete: onClose })
      .to([panelKids, closeBtn.current], { opacity: 0, y: 8, duration: 0.18, ease: "power2.in" }, 0)
      .to(cone.current, { opacity: 0, duration: 0.2 }, 0)
      .to(portrait.current, { x: dx, y: dy, scaleX: s, scaleY: s, filter: "brightness(0.4)", duration: 0.45, ease: "power3.in" }, 0.04)
      .to(backdrop.current, { opacity: 0, duration: 0.4, ease: "power2.in" }, 0.12);
  };

  const segments = Math.round(rogue.threat * 5);

  return (
    <div className="rmod" ref={backdrop} onClick={close}>
      <div
        className="rmod-dialog"
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label={`${rogue.name} dossier`}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="rmod-close" ref={closeBtn} onClick={close} aria-label="Close dossier" data-cursor>✕</button>

        <div className="rmod-stage" style={{ "--accent": rogue.accent }}>
          <div className="rmod-cone" ref={cone} aria-hidden="true" />
          <div className="rmod-portrait" ref={portrait}>
            <img src={rogue.img} alt={rogue.name} />
          </div>
        </div>

        <div className="rmod-panel" style={{ "--accent": rogue.accent }}>
          <span className="rmod-n">FILE {rogue.n}</span>
          <h3 className="rmod-name">{rogue.name}</h3>
          <p className="rmod-alias">{rogue.alias}</p>
          <div className="rmod-threat">
            <span className="rmod-threat-label">THREAT</span>
            <span className="rmod-threat-bar" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <i key={i} className={i < segments ? "on" : ""} />
              ))}
            </span>
          </div>
          <ul className="rmod-crimes">
            {rogue.crimes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p className="rmod-quote">“{rogue.quote}”</p>
        </div>
      </div>
    </div>
  );
}
