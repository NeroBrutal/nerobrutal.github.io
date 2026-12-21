import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HiOutlineArrowLeft, HiOutlineArrowRight, HiOutlineChevronDown } from "react-icons/hi";
import data from "../data/data.json";
import useMediaQuery from "../lib/useMediaQuery";
import BrowserFrame from "./BrowserFrame";

/* eslint-disable react/prop-types */

// Small, honest architecture diagrams — boxes and arrows showing the actual
// data flow each case study describes, not decoration.
function Node({ x, y, w, h, lines, emphasis }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        className={emphasis ? "fill-accent/10 stroke-accent/50" : "fill-surface stroke-border-bright"}
        strokeWidth={1}
      />
      <text x={x + w / 2} y={y + h / 2} textAnchor="middle" dominantBaseline="middle">
        {lines.map((line, i) => (
          <tspan
            key={line}
            x={x + w / 2}
            dy={i === 0 ? -((lines.length - 1) * 7) : 14}
            className={emphasis ? "fill-accent" : "fill-text/80"}
            style={{ fontSize: 10.5 }}
          >
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

function Arrow({ x1, y1, x2, y2 }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      className="stroke-border-bright"
      strokeWidth={1.25}
      markerEnd="url(#arrowhead)"
    />
  );
}

function ArrowDefs() {
  return (
    <defs>
      <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
        <path d="M0,0 L8,4 L0,8 Z" className="fill-border-bright" />
      </marker>
    </defs>
  );
}

function OrchestrationDiagram() {
  return (
    <svg viewBox="0 0 600 220" className="w-full h-auto">
      <ArrowDefs />
      <Node x={20} y={20} w={110} h={34} lines={["OpenAI"]} />
      <Node x={20} y={93} w={110} h={34} lines={["Anthropic"]} />
      <Node x={20} y={166} w={110} h={34} lines={["Google Gemini"]} />

      <Node x={200} y={78} w={150} h={64} lines={["Orchestration Layer", "switching · fallback", "tool calls"]} emphasis />

      <Node x={420} y={24} w={140} h={44} lines={["RAG Knowledge Base", "auto re-indexed"]} />
      <Node x={420} y={152} w={140} h={44} lines={["Redis Cache", "pub/sub streaming"]} />

      <Node x={420} y={88} w={140} h={44} lines={["Agent", "→ government user"]} emphasis />

      <Arrow x1={130} y1={37} x2={198} y2={95} />
      <Arrow x1={130} y1={110} x2={198} y2={110} />
      <Arrow x1={130} y1={183} x2={198} y2={125} />

      <Arrow x1={350} y1={100} x2={418} y2={60} />
      <Arrow x1={350} y1={118} x2={418} y2={172} />
      <Arrow x1={350} y1={110} x2={418} y2={110} />
    </svg>
  );
}

function CommerceDiagram() {
  return (
    <svg viewBox="0 0 600 220" className="w-full h-auto">
      <ArrowDefs />
      <Node x={20} y={16} w={120} h={34} lines={["Customer chat"]} />
      <Node x={20} y={93} w={120} h={34} lines={["Voice calls"]} />
      <Node x={20} y={170} w={120} h={34} lines={["Inbound email"]} />

      <Node x={210} y={78} w={150} h={64} lines={["AI + MCP Layer", "helpdesk · voice", "email pipeline"]} emphasis />

      <Node x={420} y={88} w={140} h={44} lines={["Odoo ERP", "operational backbone"]} emphasis />

      <Node x={420} y={16} w={140} h={44} lines={["Support staff", "hand-over"]} />
      <Node x={420} y={160} w={140} h={44} lines={["Order sync", "for the voice agent"]} />

      <Arrow x1={140} y1={33} x2={208} y2={95} />
      <Arrow x1={140} y1={110} x2={208} y2={110} />
      <Arrow x1={140} y1={187} x2={208} y2={125} />

      <Arrow x1={360} y1={100} x2={418} y2={105} />
      <Arrow x1={360} y1={90} x2={418} y2={45} />
      <Arrow x1={490} y1={132} x2={490} y2={160} />
    </svg>
  );
}

function PlatformDiagram() {
  return (
    <svg viewBox="0 0 600 220" className="w-full h-auto">
      <ArrowDefs />
      <Node x={20} y={20} w={120} h={44} lines={["Company websites", "Astro SSR"]} />
      <Node x={20} y={88} w={120} h={44} lines={["Staff dashboard", "Keycloak login"]} />
      <Node x={20} y={156} w={120} h={44} lines={["Odoo webhooks", "signed"]} />

      <Node x={210} y={70} w={150} h={80} lines={["NestJS API", "40 modules", "590+ operations"]} emphasis />

      <Node x={430} y={16} w={150} h={44} lines={["PostgreSQL 17", "Row-Level Security"]} emphasis />
      <Node x={430} y={88} w={150} h={44} lines={["Outbox → BullMQ", "worker"]} />
      <Node x={430} y={160} w={150} h={44} lines={["Payments · couriers", "Odoo ERP · messaging"]} />

      <Arrow x1={140} y1={42} x2={208} y2={90} />
      <Arrow x1={140} y1={110} x2={208} y2={110} />
      <Arrow x1={140} y1={178} x2={208} y2={130} />

      <Arrow x1={360} y1={90} x2={428} y2={42} />
      <Arrow x1={360} y1={110} x2={428} y2={110} />
      <Arrow x1={505} y1={132} x2={505} y2={158} />
    </svg>
  );
}

function WebDiagram() {
  return (
    <svg viewBox="0 0 600 220" className="w-full h-auto">
      <ArrowDefs />
      <Node x={20} y={88} w={110} h={44} lines={["Visitor", "phone · search · AI"]} />

      <Node x={170} y={78} w={130} h={64} lines={["Cloudflare edge", "cache · HTTPS", "AVIF / WebP"]} emphasis />

      <Node x={340} y={78} w={120} h={64} lines={["Astro SSR", "stale-while-", "revalidate cache"]} emphasis />

      <Node x={490} y={30} w={100} h={44} lines={["Store API", "catalog · prices"]} />
      <Node x={490} y={146} w={100} h={44} lines={["Content store", "editable copy"]} />

      <Arrow x1={130} y1={110} x2={168} y2={110} />
      <Arrow x1={300} y1={110} x2={338} y2={110} />
      <Arrow x1={460} y1={96} x2={488} y2={60} />
      <Arrow x1={460} y1={124} x2={488} y2={160} />
    </svg>
  );
}

function InfraDiagram() {
  return (
    <svg viewBox="0 0 600 220" className="w-full h-auto">
      <ArrowDefs />
      <Node x={10} y={20} w={110} h={44} lines={["Merge", "→ GitHub Actions"]} />
      <Node x={10} y={88} w={110} h={44} lines={["Build · Trivy scan", "→ ghcr.io"]} />
      <Node x={10} y={156} w={110} h={44} lines={["Visitors", "→ Cloudflare"]} />

      <Node x={170} y={60} w={170} h={100} lines={["Apps server", "Caddy · HTTPS", "API · worker · Keycloak", "dashboard · 6 websites", "13 Docker services"]} emphasis />

      <Node x={400} y={60} w={180} h={64} lines={["Data server", "PostgreSQL 17 · Redis 7", "private network only"]} emphasis />
      <Node x={400} y={160} w={180} h={44} lines={["Cloudflare R2", "encrypted nightly backups"]} />

      <Arrow x1={65} y1={64} x2={65} y2={86} />
      <Arrow x1={120} y1={110} x2={168} y2={100} />
      <Arrow x1={120} y1={178} x2={168} y2={140} />

      <Arrow x1={340} y1={92} x2={398} y2={92} />
      <Arrow x1={490} y1={124} x2={490} y2={158} />
    </svg>
  );
}

function ArabyDiagram() {
  return (
    <svg viewBox="0 0 600 220" className="w-full h-auto">
      <ArrowDefs />
      <Node x={10} y={36} w={120} h={44} lines={["Government", "AI agents"]} />
      <Node x={10} y={140} w={120} h={44} lines={["Content platform", "script to video"]} />

      <Node x={195} y={60} w={170} h={100} lines={["Orchestration API", "FastAPI on AWS", "switching · fallback", "tools · compaction"]} emphasis />

      <Node x={430} y={12} w={160} h={44} lines={["Chat models", "OpenAI · Claude · Gemini"]} />
      <Node x={430} y={88} w={160} h={44} lines={["Image, voice, video", "Replicate · SDXL · Fal.ai"]} />
      <Node x={430} y={164} w={160} h={44} lines={["Redis", "streaming · cache"]} emphasis />

      <Arrow x1={130} y1={58} x2={193} y2={92} />
      <Arrow x1={130} y1={162} x2={193} y2={128} />
      <Arrow x1={365} y1={85} x2={428} y2={38} />
      <Arrow x1={365} y1={110} x2={428} y2={110} />
      <Arrow x1={365} y1={135} x2={428} y2={182} />
    </svg>
  );
}

function OdooGptDiagram() {
  return (
    <svg viewBox="0 0 600 220" className="w-full h-auto">
      <ArrowDefs />
      <Node x={10} y={88} w={110} h={44} lines={["Question", "plain language"]} />

      <Node x={175} y={65} w={150} h={90} lines={["Agent loop", "picks the next tool", "16 steps by default"]} emphasis />

      <Node x={390} y={12} w={200} h={44} lines={["Check models and fields", "against the live schema"]} />
      <Node x={390} y={88} w={200} h={44} lines={["Read-only queries", "with the user's permissions"]} emphasis />
      <Node x={390} y={164} w={200} h={44} lines={["Answer", "or Excel · PDF · PowerPoint"]} />

      <Arrow x1={120} y1={110} x2={173} y2={110} />
      <Arrow x1={325} y1={85} x2={388} y2={38} />
      <Arrow x1={325} y1={110} x2={388} y2={110} />
      <Arrow x1={325} y1={135} x2={388} y2={182} />
    </svg>
  );
}

const DIAGRAMS = {
  araby: ArabyDiagram,
  odoogpt: OdooGptDiagram,
  orchestration: OrchestrationDiagram,
  platform: PlatformDiagram,
  infra: InfraDiagram,
  commerce: CommerceDiagram,
  web: WebDiagram,
};

const studies = data.case_studies;
const groups = [...new Set(studies.map((s) => s.group))];
const indexOf = (slug) => studies.findIndex((s) => s.slug === slug);
const number = (i) => String(i + 1).padStart(2, "0");
const slugFromHash = () => {
  const slug = window.location.hash.slice(1);
  return indexOf(slug) >= 0 ? slug : null;
};

const StudyBody = ({ study }) => {
  const Diagram = DIAGRAMS[study.diagram];

  return (
    <>
      <div className="max-w-prose">
        <p className="text-sm sm:text-base text-text/90 leading-relaxed mb-6">
          <span className="text-accent font-semibold">The problem. </span>
          {study.problem}
        </p>
      </div>

      {Diagram && (
        <div className="my-8 rounded-xl border border-border bg-bg/40 p-4 sm:p-6 overflow-x-auto [&_svg]:min-w-[34rem]">
          <Diagram />
        </div>
      )}

      {study.images && (
        <div className={`my-8 grid gap-6 ${study.images.length > 1 ? "md:grid-cols-2" : ""}`}>
          {study.images.map((img) => (
            <figure key={img.src}>
              <BrowserFrame src={img.src} alt={img.alt} width={1200} height={600} />
              <figcaption className="mt-2 text-xs text-muted leading-relaxed">{img.caption}</figcaption>
            </figure>
          ))}
        </div>
      )}

      <div className="max-w-prose space-y-3 mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-muted mb-2">Approach</p>
        {study.approach.map((p) => (
          <p key={p} className="text-sm text-muted leading-relaxed">
            {p}
          </p>
        ))}
      </div>

      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-muted mb-4">Key decisions</p>
        <div className="grid sm:grid-cols-3 gap-4">
          {study.decisions.map((d) => (
            <div key={d.title} className="border-l-2 border-accent/40 pl-4">
              <p className="text-sm font-semibold text-text mb-1">{d.title}</p>
              <p className="text-xs text-muted leading-relaxed">{d.detail}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-prose border-t border-border pt-6">
        <p className="text-sm text-text/90 leading-relaxed">
          <span className="text-accent font-semibold">Outcome. </span>
          {study.outcome}
        </p>
        {study.links && (
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            {study.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-accent hover:underline"
              >
                {link.label} ↗
              </a>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

const Meta = ({ study }) => (
  <p className="font-mono text-xs text-muted">
    {study.org} · {study.timeframe}
  </p>
);

// Wide screens: the list stays beside the one study being read.
const Reader = ({ slug }) => {
  const reduced = useReducedMotion();
  const index = Math.max(indexOf(slug), 0);
  const study = studies[index];
  const prev = studies[index - 1];
  const next = studies[index + 1];

  return (
    <div className="grid grid-cols-[17rem_1fr] gap-x-10 items-start">
      <nav
        aria-label="Case studies"
        className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto"
      >
        {groups.map((group) => (
          <div key={group} className="mb-7 last:mb-0">
            <h2 className="text-sm font-semibold text-text pb-2 pl-4">{group}</h2>
            <ul>
              {studies.map(
                (s, i) =>
                  s.group === group && (
                    <li key={s.slug}>
                      <a
                        href={`#${s.slug}`}
                        aria-current={i === index ? "true" : undefined}
                        className={`flex gap-3 border-l-2 pl-4 pr-2 py-2.5 text-sm leading-snug transition-colors ${
                          i === index
                            ? "border-accent bg-accent/10 text-text font-medium"
                            : "border-border text-muted hover:text-text hover:border-border-bright"
                        }`}
                      >
                        <span className="font-mono text-accent">{number(i)}</span>
                        {s.title}
                      </a>
                    </li>
                  )
              )}
            </ul>
          </div>
        ))}
      </nav>

      <motion.article
        key={study.slug}
        aria-labelledby="study-title"
        initial={reduced ? false : { opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="glass-panel p-10 min-w-0"
      >
        <header className="mb-6">
          <h3
            id="study-title"
            tabIndex={-1}
            className="text-2xl font-display font-semibold text-text mb-2 outline-none [text-wrap:balance]"
          >
            {study.title}
          </h3>
          <Meta study={study} />
        </header>

        <StudyBody study={study} />

        <div className="mt-10 pt-6 border-t border-border flex justify-between gap-6 text-sm">
          {prev ? (
            <a href={`#${prev.slug}`} className="group flex items-center gap-3 text-muted hover:text-accent transition-colors">
              <HiOutlineArrowLeft className="shrink-0" size={16} />
              <span>
                <span className="block text-xs">Previous</span>
                <span className="text-text group-hover:text-accent transition-colors">{prev.title}</span>
              </span>
            </a>
          ) : (
            <span />
          )}
          {next && (
            <a href={`#${next.slug}`} className="group flex items-center gap-3 text-right text-muted hover:text-accent transition-colors">
              <span>
                <span className="block text-xs">Next</span>
                <span className="text-text group-hover:text-accent transition-colors">{next.title}</span>
              </span>
              <HiOutlineArrowRight className="shrink-0" size={16} />
            </a>
          )}
        </div>
      </motion.article>
    </div>
  );
};

// Phones and tablets: cards that open in place, one at a time.
const Cards = ({ slug, onToggle }) =>
  groups.map((group) => (
    <div key={group} className="mb-10 last:mb-0">
      <h2 className="text-sm font-semibold text-text mb-3">{group}</h2>
      <div className="flex flex-col gap-3">
        {studies.map((s, i) => {
          if (s.group !== group) return null;
          const open = s.slug === slug;
          return (
            <article key={s.slug} data-study={s.slug} className="glass-panel">
              <h3>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`${s.slug}-body`}
                  onClick={() => onToggle(open ? null : s.slug)}
                  className="w-full flex items-start gap-3 p-5 text-left"
                >
                  <span className="font-mono text-sm text-accent pt-0.5">{number(i)}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-base font-semibold text-text leading-snug mb-1">{s.title}</span>
                    <span className="block font-mono font-normal text-xs text-muted">
                      {s.org} · {s.timeframe}
                    </span>
                  </span>
                  <HiOutlineChevronDown
                    size={18}
                    className={`shrink-0 mt-1 text-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                  />
                </button>
              </h3>
              <div id={`${s.slug}-body`} hidden={!open} className="px-5 pb-6">
                {open && <StudyBody study={s} />}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  ));

const CaseStudies = () => {
  const wide = useMediaQuery("(min-width: 1024px)");
  const [slug, setSlug] = useState(slugFromHash);
  const section = useRef(null);
  const content = useRef(null);
  // Set when a study should be brought into view after it renders.
  const reveal = useRef(slug !== null);

  const open = useCallback((next, { push = true } = {}) => {
    reveal.current = next !== null;
    setSlug(next);
    if (push && next && window.location.hash !== `#${next}`) {
      window.history.pushState(null, "", `#${next}`);
    }
  }, []);

  // Links to a study work from anywhere on the page, even though only the
  // chosen study is in the document.
  useEffect(() => {
    const onClick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const target = e.target.closest?.('a[href^="#"]')?.getAttribute("href").slice(1);
      if (!target || indexOf(target) < 0) return;
      e.preventDefault();
      open(target);
      show(target);
    };
    const onOpen = (e) => {
      open(e.detail);
      show(e.detail);
    };
    const onHistory = () => {
      const target = slugFromHash();
      if (!target) return;
      open(target, { push: false });
      show(target);
    };
    // Waits for the study to render, then scrolls to it and moves focus there.
    const show = (target) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (!reveal.current) return;
          reveal.current = false;
          const card = section.current?.querySelector(`[data-study="${target}"]`);
          (card || content.current)?.scrollIntoView({ block: "start" });
          section.current?.querySelector("#study-title")?.focus({ preventScroll: true });
        })
      );

    if (reveal.current) show(slugFromHash());
    document.addEventListener("click", onClick);
    window.addEventListener("open-case-study", onOpen);
    window.addEventListener("popstate", onHistory);
    window.addEventListener("hashchange", onHistory);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("open-case-study", onOpen);
      window.removeEventListener("popstate", onHistory);
      window.removeEventListener("hashchange", onHistory);
    };
  }, [open]);

  return (
    <section id="case-studies" ref={section} className="relative max-w-6xl mx-auto px-4 md:px-8 py-24">
      <div className="text-center mb-14">
        <span className="eyebrow">How the work actually went</span>
        <h1 className="section-title">Case Studies</h1>
      </div>

      <div ref={content} className="scroll-mt-4">
        {wide ? (
          <Reader slug={slug} />
        ) : (
          <Cards
            slug={slug}
            onToggle={(next) => {
              if (next) {
                window.dispatchEvent(new CustomEvent("open-case-study", { detail: next }));
              } else {
                open(null);
              }
            }}
          />
        )}
      </div>
    </section>
  );
};

export default CaseStudies;
