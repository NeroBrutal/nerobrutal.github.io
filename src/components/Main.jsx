import { motion } from "framer-motion";
import Profile from "../assets/profile.jpg";
import HeroAgent from "./HeroAgent";
import data from "../data/data.json";

const { hero, name, location, socialLinks } = data;
const resumeHref = data.navbar.find((item) => item.name === "Resume")?.href;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const Main = () => (
  <motion.section
    id="main"
    className="relative max-w-6xl mx-auto px-4 md:px-8 pt-28 lg:pt-[max(7rem,17vh)] pb-20 lg:min-h-screen grid lg:grid-cols-[1.1fr_1fr] gap-x-16 gap-y-12 items-start"
    variants={container}
    initial="hidden"
    animate="show"
  >
    <div>
      <motion.div variants={item} className="flex items-center gap-4">
        <img
          src={Profile.src}
          alt=""
          width={64}
          height={64}
          className="w-16 h-16 rounded-full object-cover object-top border border-border-bright"
        />
        <div>
          <p className="text-base font-semibold text-text">{name}</p>
          <p className="text-sm text-muted">
            {hero.role}, {location}
          </p>
        </div>
      </motion.div>

      <motion.h1
        variants={item}
        className="mt-8 text-4xl sm:text-5xl xl:text-6xl font-bold text-text leading-[1.08] tracking-tight [text-wrap:balance]"
      >
        {hero.headline}
      </motion.h1>

      <motion.p
        variants={item}
        className="mt-6 text-base sm:text-lg text-muted leading-relaxed max-w-[34rem] [text-wrap:pretty]"
      >
        {hero.summary}
      </motion.p>

      <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
        <a href="#case-studies" className="btn-cosmic">
          View case studies
        </a>
        {resumeHref && (
          <a href={resumeHref} target="_blank" rel="noopener noreferrer" className="btn-outline-cosmic">
            Open my resume
          </a>
        )}
      </motion.div>

      <motion.p variants={item} className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
        <span>Open to new roles</span>
        <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
          LinkedIn ↗
        </a>
        <a href={socialLinks.github} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
          GitHub ↗
        </a>
      </motion.p>
    </div>

    <motion.div variants={item}>
      <HeroAgent />
    </motion.div>
  </motion.section>
);

export default Main;
