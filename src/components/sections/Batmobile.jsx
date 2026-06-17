import { useEffect, useRef, useMemo, useState, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Model } from "@studio/three";
import { useInView } from "../../hooks/useInView.js";
import "./Batmobile.css";

gsap.registerPlugin(ScrollTrigger);

const BATMOBILE = "/models/batmobile-opt.glb";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const CALLOUTS = [
  { id: "tl", tag: "01", name: "TURBINE", spec: "Twin-stage jet · 9.2k rpm" },
  { id: "tr", tag: "02", name: "ARMOR", spec: "Tri-weave kevlar plating" },
  { id: "bl", tag: "03", name: "WHEELS", spec: "Mag-lock · 0.4s stop" },
  { id: "br", tag: "04", name: "OPTICS", spec: "Therm · sonar overlay" },
];

function Cam() {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(0, 0.8, 5.6);
    camera.lookAt(0, -0.1, 0);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

function CarRig({ progressRef, dragRef }) {
  const car = useRef();
  const sweepA = useRef();
  const sweepB = useRef();
  const sweepC = useRef();
  const headL = useRef();
  const headR = useRef();
  const rimAmber = useRef();
  const rimWhite = useRef();
  const key = useRef();

  useFrame((_, dt) => {
    const p = progressRef.current;
    const sweepOn = clamp((p - 0.25) / 0.3, 0, 1);
    const headlightOn = clamp((p - 0.42) / 0.16, 0, 1);
    const fullPower = clamp((p - 0.4) / 0.22, 0, 1);

    // baselines so the car reads through the frosted pane before full power
    if (key.current) key.current.intensity = 1.4 + 4.4 * fullPower;
    if (rimAmber.current) rimAmber.current.intensity = 0.8 + 4 * fullPower;
    if (rimWhite.current) rimWhite.current.intensity = 0.6 + 2.8 * fullPower;

    const t = performance.now() * 0.001;
    if (sweepA.current) {
      sweepA.current.intensity = 6 * sweepOn;
      sweepA.current.position.x = Math.sin(t * 0.7) * 4;
    }
    if (sweepB.current) {
      sweepB.current.intensity = 5 * sweepOn;
      sweepB.current.position.x = Math.cos(t * 0.5) * 4.2;
    }
    if (sweepC.current) {
      sweepC.current.intensity = 4 * sweepOn;
      sweepC.current.position.x = Math.sin(t * 0.55 + 1.2) * 5;
    }

    const flick = headlightOn < 1 ? 0.55 + 0.45 * Math.random() : 1;
    if (headL.current) headL.current.intensity = 5 * headlightOn * flick;
    if (headR.current) headR.current.intensity = 5 * headlightOn * flick;

    const d = dragRef.current;
    d.offset += d.velocity;
    d.velocity *= 0.92;
    d.pitch += d.velY;
    d.velY *= 0.92;
    d.pitch = clamp(d.pitch, -0.45, 0.45);
    if (!d.dragging && fullPower > 0.5) d.idle += dt * 0.18;
    if (car.current) {
      car.current.rotation.y = -0.55 + d.idle + d.offset;
      car.current.rotation.x = d.pitch;
    }
  });

  return (
    <>
      <hemisphereLight args={["#5a4a30", "#0a0805", 0.7]} />
      <ambientLight intensity={0.38} />
      <spotLight ref={key} position={[3, 6, 5]} angle={0.55} penumbra={0.7} intensity={0} color="#fff3df" />
      <spotLight ref={sweepA} position={[-3, 7, 6]} angle={0.35} penumbra={0.4} intensity={0} color="#ffb86b" />
      <spotLight ref={sweepB} position={[3, 6, 5]} angle={0.4} penumbra={0.5} intensity={0} color="#ffe5b5" />
      <spotLight ref={sweepC} position={[0, 5, 7]} angle={0.45} penumbra={0.5} intensity={0} color="#ffffff" />
      <directionalLight ref={rimAmber} position={[-7, 2, -3]} intensity={0} color="#ff8a1f" />
      <directionalLight ref={rimWhite} position={[6, -1, -2]} intensity={0} color="#fff0d8" />
      <pointLight ref={headL} position={[-0.7, -0.1, 1.6]} intensity={0} color="#ffdca8" distance={4} />
      <pointLight ref={headR} position={[0.7, -0.1, 1.6]} intensity={0} color="#ffdca8" distance={4} />
      <group ref={car}>
        <Model url={BATMOBILE} fit={4.8} />
      </group>
    </>
  );
}

export default function Batmobile() {
  const root = useRef(null);
  const stage = useRef(null);
  const shake = useRef(null);
  const leftDoor = useRef(null);
  const rightDoor = useRef(null);
  const seam = useRef(null);
  const introTxt = useRef(null);
  const paneRef = useRef(null);
  const flashRef = useRef(null);
  const glassRef = useRef(null);
  const hudRef = useRef(null);
  const glassFired = useRef(false);
  const hudFired = useRef(false);
  const titleFired = useRef(false);
  const active = useInView(root); // currently near viewport → run the render loop
  const [mounted, setMounted] = useState(false); // latch: keep the GLB once loaded
  const progressRef = useRef(0);
  const dragRef = useRef({ offset: 0, velocity: 0, idle: 0, pitch: 0, velY: 0, dragging: false, lastX: 0, lastY: 0 });

  // procedural glass-break geometry — jagged radial cracks + flying shards
  const cracks = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 11; i++) {
      const angle = (i / 11) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      let d = "M100 100";
      let cx = 100, cy = 100;
      const segs = 2 + Math.floor(Math.random() * 2);
      for (let s = 0; s < segs; s++) {
        const r = 28 + s * 32 + Math.random() * 22;
        const a = angle + (Math.random() - 0.5) * 0.55;
        cx = 100 + Math.cos(a) * r;
        cy = 100 + Math.sin(a) * r;
        d += ` L${cx.toFixed(1)} ${cy.toFixed(1)}`;
      }
      arr.push(d);
    }
    return arr;
  }, []);
  // glass shard polygons — a few jagged variants for variety
  const SHARD_CLIPS = [
    "polygon(20% 0%, 100% 30%, 75% 100%, 0% 60%)",
    "polygon(0% 0%, 100% 40%, 60% 100%)",
    "polygon(15% 0%, 100% 20%, 85% 90%, 30% 100%, 0% 45%)",
    "polygon(0% 20%, 80% 0%, 100% 70%, 35% 100%)",
  ];
  const shards = useMemo(
    () =>
      Array.from({ length: 26 }, () => {
        const angle = Math.random() * Math.PI * 2;
        const dist = 50 + Math.random() * 130;
        return {
          dx: Math.cos(angle) * dist,
          // gravity bias: shards spray out then fall downward
          dy: Math.sin(angle) * dist * 0.5 + 70 + Math.random() * 160,
          rot: Math.random() * 720 - 360,
          size: 5 + Math.random() * 11,
          clip: SHARD_CLIPS[Math.floor(Math.random() * SHARD_CLIPS.length)],
        };
      }),
    []
  );

  useEffect(() => { if (active) setMounted(true); }, [active]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // glass-break timeline (paused; fires once when progress crosses the rip)
      const cracksEls = gsap.utils.toArray(".bmob-crack");
      cracksEls.forEach((p) => {
        const len = p.getTotalLength();
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
      });
      const glassTl = gsap.timeline({ paused: true });
      glassTl
        // impact flash at the point of fracture
        .fromTo(flashRef.current, { opacity: 0 }, { opacity: 0.95, duration: 0.08, ease: "power2.out" }, 0)
        .to(flashRef.current, { opacity: 0, duration: 0.5, ease: "power2.in" }, 0.08)
        // cracks spread out from the impact
        .to(cracksEls, {
          strokeDashoffset: 0,
          duration: 0.28,
          ease: "power2.out",
          stagger: 0.012,
        }, 0.04)
        .to(cracksEls, { opacity: 0, duration: 0.6, ease: "power2.in" }, 0.42)
        // the frosted pane shatters away, revealing the lit car
        .to(paneRef.current, { opacity: 0, duration: 0.45, ease: "power2.in" }, 0.16)
        .fromTo(
          ".bmob-shard",
          { scale: 0, opacity: 1, x: 0, y: 0, rotation: 0 },
          {
            scale: 1,
            duration: 0.18,
            stagger: 0.008,
            ease: "power3.out",
          },
          0.1
        )
        // shards spray and fall under gravity
        .to(
          ".bmob-shard",
          {
            x: (i, el) => el.dataset.dx,
            y: (i, el) => el.dataset.dy,
            rotation: (i, el) => el.dataset.rot,
            opacity: 0,
            duration: 0.85,
            ease: "power1.in",
          },
          0.16
        );

      // Title + copy timeline (paused; fires after doors open at p > 0.45).
      // Split title into words manually so we can hold them hidden until the cue.
      const titleEl = root.current.querySelector(".bmob-title");
      const text = titleEl.textContent;
      titleEl.textContent = "";
      const wordSpans = [];
      text.split(/(\s+)/).forEach((tok) => {
        if (/^\s+$/.test(tok)) { titleEl.appendChild(document.createTextNode(tok)); return; }
        if (!tok) return;
        const s = document.createElement("span");
        s.textContent = tok;
        s.style.display = "inline-block";
        s.style.willChange = "transform";
        titleEl.appendChild(s);
        wordSpans.push(s);
      });
      gsap.set(wordSpans, { yPercent: 60, scale: 0.4, opacity: 0, transformOrigin: "50% 90%" });
      gsap.set([".bmob-eyebrow", ".bmob-copy", ".bmob-hint"], { opacity: 0, y: 18 });
      const titleTl = gsap.timeline({ paused: true });
      titleTl
        .to(".bmob-eyebrow", { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" })
        .to(
          wordSpans,
          { yPercent: 0, scale: 1, opacity: 1, duration: 0.9, ease: "back.out(1.7)", stagger: 0.08 },
          "-=0.2"
        )
        .to(".bmob-copy", { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, "-=0.5")
        .to(".bmob-hint", { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, "-=0.55");

      // HUD callouts timeline (paused; fires at full reveal)
      const leaderPaths = gsap.utils.toArray(".bmob-leader");
      leaderPaths.forEach((p) => {
        const len = p.getTotalLength();
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
      });
      const hudTl = gsap.timeline({ paused: true });
      hudTl
        .from(".bmob-callout", {
          opacity: 0,
          y: 16,
          stagger: 0.1,
          duration: 0.55,
          ease: "power3.out",
        })
        .to(
          leaderPaths,
          { strokeDashoffset: 0, duration: 0.7, stagger: 0.1, ease: "power2.out" },
          0.1
        );

      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          // doors slide apart 0..0.4
          const open = clamp(p / 0.4, 0, 1);
          const e = open * open * (3 - 2 * open);
          if (leftDoor.current) leftDoor.current.style.transform = `translateX(${-112 * e}%)`;
          if (rightDoor.current) rightDoor.current.style.transform = `translateX(${112 * e}%)`;
          if (seam.current) {
            const s = p < 0.18 ? p / 0.18 : p < 0.36 ? 1 : Math.max(0, 1 - (p - 0.36) / 0.08);
            seam.current.style.opacity = s;
          }
          if (introTxt.current) introTxt.current.style.opacity = Math.max(0, 1 - p / 0.12);

          // HUD (leader lines + callouts) stays fully hidden until the reveal
          if (hudRef.current) hudRef.current.style.opacity = clamp((p - 0.74) / 0.06, 0, 1);

          // shake — base while doors move, brutal burst at the rip (0.30..0.42)
          if (shake.current) {
            const baseAmp = p > 0.02 && p < 0.42 ? 3.2 : 0;
            const ripBurst = p > 0.30 && p < 0.42 ? 1 : 0;
            const amp = baseAmp + ripBurst * 9;
            if (amp) {
              const x = (Math.random() - 0.5) * amp;
              const y = (Math.random() - 0.5) * amp;
              const rot = (Math.random() - 0.5) * 0.5 * ripBurst;
              shake.current.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
            } else {
              shake.current.style.transform = "";
            }
          }

          // shatter the frosted pane once the doors are fully open
          if (!glassFired.current && p > 0.44) {
            glassFired.current = true;
            glassTl.play(0);
          } else if (glassFired.current && p < 0.38) {
            glassFired.current = false;
            glassTl.pause(0);
            gsap.set(paneRef.current, { opacity: 1 });
            gsap.set(flashRef.current, { opacity: 0 });
            gsap.set(cracksEls, { opacity: 1, strokeDashoffset: (i, el) => el.getTotalLength() });
            gsap.set(".bmob-shard", { x: 0, y: 0, rotation: 0, opacity: 0, scale: 0 });
          }

          // fire title + copy after the glass clears
          if (!titleFired.current && p > 0.54) {
            titleFired.current = true;
            titleTl.play(0);
          } else if (titleFired.current && p < 0.46) {
            titleFired.current = false;
            titleTl.reverse();
          }

          // fire HUD at full reveal
          if (!hudFired.current && p > 0.78) {
            hudFired.current = true;
            hudTl.play(0);
          } else if (hudFired.current && p < 0.7) {
            hudFired.current = false;
            hudTl.reverse();
          }
        },
      });
    }, root);

    const el = stage.current;
    const down = (e) => {
      dragRef.current.dragging = true;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      dragRef.current.velocity = 0;
      dragRef.current.velY = 0;
    };
    const move = (e) => {
      if (!dragRef.current.dragging) return;
      dragRef.current.velocity = (e.clientX - dragRef.current.lastX) * 0.01;
      dragRef.current.velY = (e.clientY - dragRef.current.lastY) * 0.01;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
    };
    const up = () => { dragRef.current.dragging = false; };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);

    return () => {
      ctx.revert();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <section id="batmobile" className="bmob" ref={root}>
      <div className="bmob-sticky" ref={stage}>
        <div className="bmob-shake" ref={shake}>
          {mounted && (
            <Canvas
              className="bmob-canvas"
              frameloop={active ? "always" : "never"}
              dpr={[1, 1.7]}
              gl={{ alpha: true, antialias: true }}
              onCreated={({ gl }) => { gl.toneMappingExposure = 1.4; }}
            >
              <Cam />
              <Suspense fallback={null}>
                <CarRig progressRef={progressRef} dragRef={dragRef} />
              </Suspense>
            </Canvas>
          )}

          {/* frosted glass pane behind the doors — blurs the car, then shatters */}
          <div className="bmob-pane" ref={paneRef} aria-hidden="true" />

          {/* hangar doors */}
          <div className="bmob-doors" aria-hidden="true">
            <div className="bmob-door bmob-door-l" ref={leftDoor} />
            <div className="bmob-door bmob-door-r" ref={rightDoor} />
            <div className="bmob-seam" ref={seam} />
          </div>

          {/* glass shatter at the rip — impact flash + radial cracks + flying shards */}
          <div className="bmob-glass" ref={glassRef} aria-hidden="true">
            <div className="bmob-flash" ref={flashRef} />
            <svg className="bmob-cracks" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">
              {cracks.map((d, i) => (
                <path key={i} className="bmob-crack" d={d} />
              ))}
            </svg>
            <div className="bmob-shards">
              {shards.map((s, i) => (
                <span
                  key={i}
                  className="bmob-shard"
                  data-dx={s.dx}
                  data-dy={s.dy}
                  data-rot={s.rot}
                  style={{ width: s.size, height: s.size, clipPath: s.clip }}
                />
              ))}
            </div>
          </div>

          {/* intro on the closed doors */}
          <div className="bmob-intro" ref={introTxt} aria-hidden="true">
            <p className="bmob-classified">CLASSIFIED · WAYNE TECH</p>
            <p className="bmob-instruction">SCROLL TO OPEN</p>
          </div>

          {/* HUD callouts — appear at full reveal at four corners, lines draw to the car */}
          <div className="bmob-hud" ref={hudRef} aria-hidden="true">
            <svg className="bmob-hud-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path className="bmob-leader" d="M22 24 L30 32 L46 48" />
              <path className="bmob-leader" d="M78 24 L70 32 L54 48" />
              <path className="bmob-leader" d="M22 60 L30 56 L46 52" />
              <path className="bmob-leader" d="M78 60 L70 56 L54 52" />
            </svg>
            {CALLOUTS.map((c) => (
              <div key={c.id} className={`bmob-callout bmob-co-${c.id}`}>
                <span className="bmob-co-tag">{c.tag}</span>
                <span className="bmob-co-name">{c.name}</span>
                <span className="bmob-co-spec">{c.spec}</span>
              </div>
            ))}
          </div>

          {/* revealed copy at the end */}
          <div className="bmob-text">
            <p className="bmob-eyebrow">The machine</p>
            <h2 className="bmob-title">THE BATMOBILE</h2>
            <p className="bmob-copy">
              Armor-plated, jet-fed, and built to end a chase. Grab it and look —
              then try to keep up.
            </p>
            <p className="bmob-hint">drag to rotate</p>
          </div>
        </div>
      </div>
    </section>
  );
}
