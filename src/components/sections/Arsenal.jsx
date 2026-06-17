import { useEffect, useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Model } from "@studio/three";
import { drawSVG, popWords } from "@studio/motion";
import { useInView } from "../../hooks/useInView.js";
import "./Arsenal.css";

gsap.registerPlugin(ScrollTrigger);

const GADGET = "/models/batman_telltale_batarang.glb";
Model.preload(GADGET, true);

function Spinner({ dragRef }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (!ref.current) return;
    const d = dragRef.current;
    d.offset += d.velocity;
    d.velocity *= 0.92;
    d.pitch += d.velY;
    d.velY *= 0.92;
    d.pitch = Math.max(-1.1, Math.min(1.1, d.pitch)); // clamp so it can't flip over
    if (!d.dragging) d.idle += dt * 0.35; // gentle idle yaw only when not grabbed
    ref.current.rotation.y = d.idle + d.offset;
    ref.current.rotation.x = d.pitch;
  });
  return (
    <group ref={ref}>
      <Model url={GADGET} fit={3} />
    </group>
  );
}

export default function Arsenal() {
  const root = useRef(null);
  const stage = useRef(null);
  const dragRef = useRef({ offset: 0, velocity: 0, idle: 0, pitch: 0, velY: 0, dragging: false, lastX: 0, lastY: 0 });
  const inView = useInView(root);

  useEffect(() => {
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
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      dragRef.current.velocity = dx * 0.01;
      dragRef.current.velY = dy * 0.01;
    };
    const up = () => { dragRef.current.dragging = false; };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);

    const ctx = gsap.context(() => {
      popWords(".ars-title", { scope: root.current, stagger: 0.08, start: "top 80%" });
      gsap.from(".ars-intro", { opacity: 0, y: 20, duration: 0.8, scrollTrigger: { trigger: ".ars-intro", start: "top 85%" } });
      drawSVG(".ars-blueprint path, .ars-blueprint circle, .ars-blueprint line", {
        scope: root.current,
        start: "top 75%",
        duration: 1.1,
        stagger: 0.12,
      });
      gsap.from(".ars-spec", {
        opacity: 0,
        x: 30,
        duration: 0.7,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: { trigger: ".ars-specs", start: "top 80%" },
      });
    }, root);
    return () => {
      ctx.revert();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <section id="arsenal" className="ars" ref={root}>
      <div className="ars-stage" ref={stage}>
        <svg className="ars-blueprint" viewBox="0 0 600 600" aria-hidden="true">
          <circle cx="300" cy="300" r="190" />
          <circle cx="300" cy="300" r="240" />
          <line x1="300" y1="40" x2="300" y2="120" />
          <line x1="300" y1="480" x2="300" y2="560" />
          <line x1="40" y1="300" x2="120" y2="300" />
          <line x1="480" y1="300" x2="560" y2="300" />
          <path d="M120 150 L210 220" />
          <path d="M480 150 L390 220" />
          <path d="M300 300 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0" />
        </svg>
        <Canvas
          className="ars-canvas"
          frameloop={inView ? "always" : "never"}
          camera={{ position: [0, 0, 6], fov: 42 }}
          dpr={[1, 1.8]}
          gl={{ alpha: true, antialias: true }}
          onCreated={({ gl }) => { gl.toneMappingExposure = 1.4; }}
        >
          <hemisphereLight args={["#6a5a3a", "#0a0805", 0.9]} />
          <ambientLight intensity={0.5} />
          <spotLight position={[5, 6, 6]} angle={0.6} penumbra={0.8} intensity={4} color="#fff3df" />
          <directionalLight position={[-6, 2, -4]} intensity={3.2} color="#ff8a1f" />
          <directionalLight position={[6, -2, -4]} intensity={2} color="#fff0d8" />
          <Suspense fallback={null}>
            <Spinner dragRef={dragRef} />
          </Suspense>
        </Canvas>
      </div>

      <div className="ars-text">
        <p className="ars-eyebrow">The arsenal</p>
        <h2 className="ars-title">TOOLS OF THE NIGHT</h2>
        <p className="ars-intro">
          No powers. Just preparation. Forged in the cave, tested in the rain —
          every tool earns its place on the belt.
        </p>
        <ul className="ars-specs">
          <li className="ars-spec"><span>01 — Batarang</span> Folded steel, weighted edge, returns true.</li>
          <li className="ars-spec"><span>02 — Grapple</span> 230 ft line, magnetic anchor, silent winch.</li>
          <li className="ars-spec"><span>03 — Smoke</span> Vanish on cue. Fear does the rest.</li>
        </ul>
      </div>
    </section>
  );
}
