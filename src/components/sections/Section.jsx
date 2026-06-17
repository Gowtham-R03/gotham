import { useEffect, useRef } from "react";
import { reveal } from "@studio/motion";

// Generic content section with scroll-reveal. Demonstrates the @studio/motion
// `reveal` preset; clone/extend per real section.
export default function Section({ id, eyebrow, title, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const els = ref.current.querySelectorAll(".rise");
    const tween = reveal(els, {});
    return () => tween && tween.scrollTrigger && tween.scrollTrigger.kill();
  }, []);

  return (
    <section id={id} className="section">
      <div className="section-inner" ref={ref}>
        {eyebrow && <p className="eyebrow rise">{eyebrow}</p>}
        {title && <h2 className="rise">{title}</h2>}
        {children && <div className="section-body rise">{children}</div>}
      </div>
    </section>
  );
}
