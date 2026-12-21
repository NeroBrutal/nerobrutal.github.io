import { motion } from "framer-motion";
import data from "../data/data.json";

const AgentEngineering = () => (
  <section
    id="agents"
    className="relative max-w-screen-lg mx-auto px-4 md:px-8 py-20"
  >
    <div className="text-center mb-12">
      <span className="eyebrow">Agent engineering</span>
      <h1 className="section-title">How I Build Agents</h1>
      <p className="mt-4 text-sm text-muted max-w-xl mx-auto">
        Eight questions I answer before an agent talks to real people, and how I
        answered them in systems I built.
      </p>
    </div>

    <div className="glass-panel divide-y divide-border overflow-hidden">
      {data.agent_engineering.map((item) => (
        <motion.div
          key={item.question}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4 }}
          className="grid md:grid-cols-[15rem_1fr] gap-x-10 gap-y-3 p-6 sm:p-7"
        >
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-text">
              {item.question}
            </h2>
            <p className="mt-1.5 text-xs text-muted leading-relaxed">
              {item.system}
              {item.status && (
                <span className="text-accent"> · {item.status}</span>
              )}
            </p>
          </div>
          <div>
            <p className="text-sm text-text/90 leading-relaxed max-w-prose">
              {item.detail}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.topics.map((topic) => (
                <span
                  key={topic}
                  className="font-mono text-[11px] text-accent border border-accent/20 rounded px-1.5 py-0.5"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  </section>
);

export default AgentEngineering;
