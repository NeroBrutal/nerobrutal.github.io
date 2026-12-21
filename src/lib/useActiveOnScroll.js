import { useEffect, useState } from "react";

// Index of the last element (in page order) whose top has passed a line in the
// viewport, or -1 above the first one. `line` is a share of the viewport height.
export default function useActiveOnScroll(getElements, line = 0.4) {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const y = window.innerHeight * line;
      let last = -1;
      getElements().forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= y) last = i;
      });
      setActive(last);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [getElements, line]);

  return active;
}
