import { useEffect, useRef, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useInView } from "../../hooks/useInView.js";
import "./Batman3D.css";

gsap.registerPlugin(ScrollTrigger);

const MODEL = "/models/batman-opt.glb";

// load, center, and normalize the model to a known size so position/rotation
// are predictable regardless of the source model's scale
function BatModel({ journeyRef, spinRef }) {
  const { scene } = useGLTF(MODEL, true);
  const scale = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    scene.position.sub(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    return 3.2 / maxDim;
  }, [scene]);
  return (
    <group ref={journeyRef}>
      <group ref={spinRef} scale={scale}>
        <primitive object={scene} />
      </group>
    </group>
  );
}
useGLTF.preload(MODEL, true);

function Scene({ progressRef, dragRef }) {
  const journey = useRef();
  const spin = useRef();
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.05);
    const p = progressRef.current;
    const ease = p * p * (3 - 2 * p); // smoothstep
    if (journey.current) {
      journey.current.position.x = THREE.MathUtils.lerp(-1.8, 1.8, ease);
      journey.current.position.y = Math.sin(ease * Math.PI) * 0.3;
    }
    if (spin.current) {
      const d = dragRef.current;
      d.offset += d.velocity;
      d.velocity *= 0.9;
      spin.current.rotation.y = -0.3 + ease * Math.PI * 1.4 + d.offset + t.current * 0.08;
    }
  });
  return <BatModel journeyRef={journey} spinRef={spin} />;
}

export default function Batman3D() {
  const root = useRef(null);
  const sticky = useRef(null);
  const rightP = useRef(null);
  const leftP = useRef(null);
  const progressRef = useRef(0);
  const dragRef = useRef({ offset: 0, velocity: 0, dragging: false, lastX: 0 });
  const inView = useInView(root);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          const ro = Math.max(0, 1 - p / 0.42);
          const lo = Math.max(0, Math.min(1, (p - 0.52) / 0.3));
          if (rightP.current) {
            rightP.current.style.opacity = ro;
            rightP.current.style.transform = `translateX(${(1 - ro) * -36}px)`;
          }
          if (leftP.current) {
            leftP.current.style.opacity = lo;
            leftP.current.style.transform = `translateX(${(1 - lo) * 36}px)`;
          }
        },
      });
    }, root);

    const el = sticky.current;
    const down = (e) => { dragRef.current.dragging = true; dragRef.current.lastX = e.clientX; };
    const move = (e) => {
      if (!dragRef.current.dragging) return;
      const dx = e.clientX - dragRef.current.lastX;
      dragRef.current.lastX = e.clientX;
      dragRef.current.velocity = dx * 0.005;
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
    <section id="cowl" className="batj" ref={root}>
      <div className="batj-sticky" ref={sticky}>
        <div className="batj-glow" aria-hidden="true" />
        <Canvas
          className="batj-canvas"
          frameloop={inView ? "always" : "never"}
          camera={{ position: [0, 0.4, 6], fov: 42 }}
          dpr={[1, 1.8]}
          gl={{ alpha: true, antialias: true }}
          onCreated={({ gl }) => { gl.toneMappingExposure = 1.4; }}
        >
          {/* black-suited subject: rim lights define the silhouette so he reads */}
          <hemisphereLight args={["#6a5a3a", "#0a0805", 0.85]} />
          <ambientLight intensity={0.5} />
          <spotLight position={[4, 9, 7]} angle={0.6} penumbra={0.8} intensity={4.5} color="#fff3df" />
          <directionalLight position={[2, 3, 6]} intensity={1.3} color="#ffdfb0" />
          <directionalLight position={[-7, 3, -5]} intensity={4.4} color="#ff8a1f" />
          <directionalLight position={[7, 2, -5]} intensity={2.6} color="#fff0d8" />
          <Suspense fallback={null}>
            <Scene progressRef={progressRef} dragRef={dragRef} />
          </Suspense>
        </Canvas>

        <div className="batj-panel batj-right" ref={rightP}>
          <p className="batj-eyebrow">The mask</p>
          <h2 className="batj-title">BEHIND THE COWL</h2>
          <p className="batj-copy">
            Kevlar over graphite. A symbol heavier than the man. Keep scrolling —
            follow him out of the shadow.
          </p>
        </div>

        <div className="batj-panel batj-left" ref={leftP}>
          <p className="batj-eyebrow">Up close</p>
          <h2 className="batj-title">DRAG TO INSPECT</h2>
          <p className="batj-copy">Spin him. Every plate, every scar, built for one war.</p>
          <ul className="batj-stats">
            <li><span>Armor</span> Tri-weave graphite kevlar</li>
            <li><span>Cowl</span> Sonar-lined, blackout lenses</li>
            <li><span>Creed</span> No guns. No killing.</li>
          </ul>
        </div>

        <p className="batj-hint">drag the model · scroll to continue</p>
      </div>
    </section>
  );
}
