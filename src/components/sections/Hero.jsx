import { useEffect, useRef } from "react";
import gsap from "gsap";
import { flashlightMask, rainCanvas, lightningFlash, batSwarm, popWords, tearIntro } from "@studio/motion";
import { useInView } from "../../hooks/useInView.js";
import "./Hero.css";

export default function Hero() {
  const root = useRef(null);
  const rain = useRef(null);
  const bats = useRef(null);
  const inView = useInView(root);

  // rain + bats are continuous rAF loops — only run them while Hero is on-screen
  useEffect(() => {
    if (!inView) return;
    const stopRain = rainCanvas(rain.current, { count: 340, color: "rgba(255,210,150,0.16)" });
    const stopBats = batSwarm(bats.current, { count: 16, color: "#1c140c" });
    return () => { stopRain(); stopBats(); };
  }, [inView]);

  useEffect(() => {
    const cleanups = [];
    cleanups.push(flashlightMask(root.current, { radius: 220, feather: 38, opacity: 0.9, dark: "#0a0805" }));
    const strikeNow = lightningFlash({});
    cleanups.push(strikeNow);
    // intro: darkness rips open to reveal the hero, with a lightning crack
    const crack = document.createElement("div");
    Object.assign(crack.style, { position: "fixed", inset: "0", background: "rgba(255,236,200,0.9)", opacity: "0", pointerEvents: "none", zIndex: "61", mixBlendMode: "screen" });
    document.body.appendChild(crack);
    cleanups.push(() => crack.remove());
    cleanups.push(
      tearIntro(root.current, {
        color: "#0a0805",
        onRip: () => gsap.fromTo(crack, { opacity: 0.9 }, { opacity: 0, duration: 0.6, ease: "power2.out" }),
      })
    );

    const ctx = gsap.context(() => {
      gsap.from(".ghero-eyebrow", { opacity: 0, y: 14, duration: 0.9, delay: 1.0 });
      popWords(".ghero-title", { scope: root.current, immediate: true, stagger: 0.13, duration: 1.0, ease: "power3.out", delay: 0.95 });
      gsap.from(".ghero-tag", { opacity: 0, duration: 0.9, delay: 1.9 });
      gsap.from(".ghero-scroll", { opacity: 0, duration: 1, delay: 2.4 });
      // figure fades up as the tear opens
      gsap.from(".ghero-figure", { opacity: 0, yPercent: 6, duration: 1.6, ease: "power2.out", delay: 0.9 });
    }, root);

    // figure parallax to the flashlight / cursor
    const onMove = (e) => {
      const dx = e.clientX / window.innerWidth - 0.5;
      gsap.to(".ghero-figure", { x: dx * -26, duration: 1.2, ease: "power3.out" });
      gsap.to(".ghero-skyline", { x: dx * -12, duration: 1.4, ease: "power3.out" });
    };
    window.addEventListener("mousemove", onMove);
    cleanups.push(() => window.removeEventListener("mousemove", onMove));

    return () => {
      cleanups.forEach((fn) => fn && fn());
      ctx.revert();
    };
  }, []);

  return (
    <section id="hero" className="ghero" ref={root}>
      {/* light-revealed Gotham skyline + wet street */}
      <img className="ghero-skyline" src="/img/gothamCitySkyline.jpg" alt="" aria-hidden="true" />
      {/* light-revealed Batman, the hero centerpiece */}
      <img className="ghero-figure" src="/img/batmanStanding.png" alt="Batman" />

      <canvas className="ghero-rain" ref={rain} aria-hidden="true" />
      <canvas className="ghero-bats" ref={bats} aria-hidden="true" />

      <div className="ghero-copy">
        <p className="ghero-eyebrow">GOTHAM AFTER DARK</p>
        <h1 className="ghero-title">I AM THE NIGHT</h1>
        <p className="ghero-tag">Move your light — Gotham only shows what the beam finds.</p>
      </div>

      <div className="ghero-scroll">scroll into the dark</div>
    </section>
  );
}
