import { motion } from "framer-motion";
import data from "../data/data.json";
import BrowserFrame from "./BrowserFrame";

/* eslint-disable react/prop-types */
const Card = ({ site, index }) => (
  <motion.a
    href={site.href}
    target="_blank"
    rel="noopener noreferrer"
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.45, delay: index * 0.06 }}
    className="group block w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]"
  >
    <div className="transition-transform duration-300 group-hover:-translate-y-1">
      <BrowserFrame
        src={site.image}
        alt={`${site.name} home page`}
        url={new URL(site.href).hostname}
      />
    </div>
    <div className="mt-3">
      <p className="text-sm font-semibold text-text group-hover:text-accent transition-colors">
        {site.name} <span className="text-accent">↗</span>
      </p>
      <p className="mt-0.5 text-xs text-muted">{site.kind}</p>
    </div>
  </motion.a>
);

const LiveWork = () => {
  return (
    <section
      id="live-work"
      className="relative max-w-screen-lg mx-auto px-4 md:px-8 py-20"
    >
      <div className="text-center mb-12">
        <span className="eyebrow">Also built</span>
        <h1 className="section-title">Websites</h1>
        <p className="mt-4 text-sm text-muted max-w-xl mx-auto [text-wrap:balance]">
          Storefronts and sites I built with Astro. Screenshots taken November
          and December 2026.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-x-6 gap-y-10">
        {data.live_work.map((site, i) => (
          <Card key={site.href} site={site} index={i} />
        ))}
      </div>
    </section>
  );
};

export default LiveWork;
