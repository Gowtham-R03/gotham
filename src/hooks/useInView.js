import { useEffect, useState } from "react";

// Tracks whether a ref's element is intersecting the viewport. Used to pause
// expensive work (R3F render loops, canvas rAF) while a section is off-screen.
export function useInView(ref, { rootMargin = "200px", threshold = 0 } = {}) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin, threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin, threshold]);
  return inView;
}
