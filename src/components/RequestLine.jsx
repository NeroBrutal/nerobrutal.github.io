import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const RADIUS = 18;
const READING_LINE = 0.6; // how far down the screen the line has been drawn

// Turns right-angled points into a path with rounded corners.
function toPath(points) {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    const next = points[i + 1];
    if (!next) {
      d += ` L${x} ${y}`;
      break;
    }
    const [px, py] = points[i - 1];
    const before = Math.hypot(x - px, y - py);
    const after = Math.hypot(next[0] - x, next[1] - y);
    const r = Math.min(RADIUS, before / 2, after / 2);
    d += ` L${x - ((x - px) / before) * r} ${y - ((y - py) / before) * r}`;
    d += ` Q${x} ${y} ${x + ((next[0] - x) / after) * r} ${y + ((next[1] - y) / after) * r}`;
  }
  return d;
}

// A request moving through the page: out of the hero's question box, into the
// agent diagram, out again, and down to the contact form. Decoration only.
const RequestLine = () => {
  const reduced = useReducedMotion();
  const root = useRef(null);
  const drawn = useRef([]);
  const dot = useRef(null);
  const [layout, setLayout] = useState(null);

  // Measure the places it connects, again whenever the page changes height.
  useEffect(() => {
    const parent = root.current.parentElement;
    let frame = 0;
    const measure = () => {
      frame = 0;
      // Layout position inside the page. Unlike getBoundingClientRect, this
      // ignores entrance animations that are still moving things.
      const box = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        let left = 0;
        let top = 0;
        for (let node = el; node && node !== parent; node = node.offsetParent) {
          left += node.offsetLeft;
          top += node.offsetTop;
        }
        return {
          left,
          top,
          right: left + el.offsetWidth,
          bottom: top + el.offsetHeight,
          height: el.offsetHeight,
        };
      };
      const main = box("#main");
      const hero = box("#hero-agent");
      const steps = box("#agent-steps");
      const card = box("#agent-diagram");
      const form = box("#contact-form");
      if (!main || !hero || !steps || !card || !form) return;

      const width = parent.clientWidth;
      const contentLeft = Math.max((width - 1152) / 2, 0) + (width >= 768 ? 32 : 16);
      const gutter = Math.max(contentLeft - 36, 7);
      const start = Math.min(hero.left + 28, hero.right);
      const turn = main.bottom - 36; // below everything in the first screen
      const target = Math.min(form.left + 28, form.right);
      // The diagram is sticky, so it joins where the card starts and leaves
      // where the card comes to rest.
      const enter = steps.top + card.height / 2;
      const leave = steps.bottom - card.height / 2;

      setLayout({
        width,
        height: parent.scrollHeight,
        paths: [
          [[start, hero.bottom], [start, turn], [gutter, turn], [gutter, enter], [steps.left, enter]],
          [[steps.left, leave], [gutter, leave], [gutter, form.top - 28], [target, form.top - 28], [target, form.top]],
        ].map(toPath),
      });
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(queue);
    observer.observe(parent);
    // The answer can grow without changing the height of the page.
    const panel = document.querySelector("#hero-agent");
    if (panel) observer.observe(panel);
    queue();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  // Draw down to the reading line, easing towards it so corners aren't jumps.
  useEffect(() => {
    if (!layout || reduced) return undefined;
    const paths = drawn.current.filter(Boolean);
    const lengths = paths.map((p) => p.getTotalLength());
    const current = paths.map(() => 0);
    let frame = 0;

    const lengthAt = (path, total, y) => {
      if (path.getPointAtLength(0).y > y) return 0;
      if (path.getPointAtLength(total).y <= y) return total;
      let low = 0;
      let high = total;
      for (let i = 0; i < 14; i++) {
        const mid = (low + high) / 2;
        if (path.getPointAtLength(mid).y <= y) low = mid;
        else high = mid;
      }
      return low;
    };

    let targets = [];
    const aim = () => {
      const top = root.current.getBoundingClientRect().top;
      const y = window.innerHeight * READING_LINE - top;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      targets = paths.map((p, i) => (atEnd ? lengths[i] : lengthAt(p, lengths[i], y)));
      if (!frame) frame = requestAnimationFrame(step);
    };
    const step = () => {
      frame = 0;
      let moving = false;
      let tip = null;
      paths.forEach((p, i) => {
        const gap = targets[i] - current[i];
        current[i] = Math.abs(gap) < 0.5 ? targets[i] : current[i] + gap * 0.16;
        if (current[i] !== targets[i]) moving = true;
        p.style.strokeDashoffset = lengths[i] - current[i];
        if (current[i] > 0 && current[i] < lengths[i]) tip = p.getPointAtLength(current[i]);
      });
      if (dot.current) {
        dot.current.style.opacity = tip ? 1 : 0;
        if (tip) dot.current.setAttribute("transform", `translate(${tip.x} ${tip.y})`);
      }
      if (moving) frame = requestAnimationFrame(step);
    };
    paths.forEach((p, i) => {
      p.style.strokeDasharray = lengths[i];
      p.style.strokeDashoffset = lengths[i];
    });
    aim();
    window.addEventListener("scroll", aim, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", aim);
    };
  }, [layout, reduced]);

  return (
    <svg
      ref={root}
      aria-hidden="true"
      className="absolute top-0 left-0 -z-10 pointer-events-none"
      width={layout?.width || 0}
      height={layout?.height || 0}
      fill="none"
    >
      {layout?.paths.map((d, i) => (
        <g key={i} strokeWidth={1.5}>
          <path d={d} className="stroke-border-bright" />
          {!reduced && (
            <path
              d={d}
              ref={(el) => {
                drawn.current[i] = el;
              }}
              className="stroke-accent"
            />
          )}
        </g>
      ))}
      {!reduced && (
        <g ref={dot} style={{ opacity: 0 }} className="fill-accent transition-opacity">
          <circle r={9} fillOpacity={0.2} />
          <circle r={4} />
        </g>
      )}
    </svg>
  );
};

export default RequestLine;
