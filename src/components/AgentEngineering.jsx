import { useCallback, useRef } from "react";
import data from "../data/data.json";
import useActiveOnScroll from "../lib/useActiveOnScroll";
import useMediaQuery from "../lib/useMediaQuery";
import AgentDiagram from "./AgentDiagram";

const items = data.agent_engineering;

const AgentEngineering = () => {
  const steps = useRef([]);
  const getSteps = useCallback(() => steps.current, []);
  // On small screens the diagram covers the top, so the reading line sits lower.
  const wide = useMediaQuery("(min-width: 1024px)");
  const active = useActiveOnScroll(getSteps, wide ? 0.5 : 0.68);

  return (
    <section
      id="agents"
      className="relative max-w-6xl mx-auto px-4 md:px-8 py-20"
    >
      <div className="text-center mb-10">
        <span className="eyebrow">Agent engineering</span>
        <h1 className="section-title">How I Build Agents</h1>
        <p className="mt-4 text-sm text-muted max-w-xl mx-auto [text-wrap:balance]">
          Eight questions I answer before an agent talks to real people. Each
          one adds a part, tagged with the system where I built it.
        </p>
      </div>

      <div id="agent-steps" className="lg:grid lg:grid-cols-2 lg:gap-x-16">
        <div id="agent-diagram" className="z-10 -mx-4 px-4 py-3 bg-bg lg:mx-0 lg:p-0 lg:bg-transparent [@media(min-height:640px)]:sticky top-16 lg:top-[calc(50vh-13rem)] lg:self-start border-b border-border lg:border-0">
          <div className="max-w-md mx-auto lg:max-w-none lg:glass-panel lg:p-6">
            <AgentDiagram items={items} active={active} />
          </div>
        </div>

        <ol className="pt-2 lg:pt-0 lg:pb-16">
          {items.map((item, i) => (
            <li
              key={item.question}
              ref={(el) => {
                steps.current[i] = el;
              }}
              aria-current={i === active ? "step" : undefined}
              className={`py-8 lg:py-10 pl-5 border-l-2 transition-colors duration-300 ${
                i === active ? "border-accent" : "border-border"
              }`}
            >
              <h2
                className={`text-lg sm:text-xl font-semibold transition-colors duration-300 ${
                  i === active ? "text-accent" : "text-text"
                }`}
              >
                {item.question}
              </h2>
              <p className="mt-1 text-xs text-muted">
                Where I built it:{" "}
                {item.built.map((b, n) => (
                  <span key={b.slug}>
                    {n > 0 && " and "}
                    <a href={`#${b.slug}`} className="text-accent hover:underline">
                      {b.name}
                    </a>
                    {b.status && ` (${b.status.toLowerCase()})`}
                  </span>
                ))}
              </p>
              <p className="mt-3 text-sm text-text/90 leading-relaxed max-w-prose">
                {item.detail}
              </p>
              <p className="mt-3 text-xs text-muted">
                {item.topics.join(" · ")}
              </p>
              {item.also && (
                <p className="mt-4 text-xs text-muted leading-relaxed max-w-prose">
                  {item.also.text}{" "}
                  <a
                    href={item.also.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="whitespace-nowrap text-accent hover:underline"
                  >
                    Source ↗
                  </a>
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>

      <p className="mt-12 lg:mt-4 text-center text-sm text-muted">
        How this compares with what GitHub, Anthropic and OpenAI learned:{" "}
        <a href="/agents/" className="text-accent font-medium hover:underline">
          read my agent field notes
        </a>
      </p>
    </section>
  );
};

export default AgentEngineering;
