import { useEffect, useRef, useState } from "react";
import { HiOutlineArrowRight } from "react-icons/hi";
import data from "../data/data.json";
import useAgentChat, { ask } from "../lib/agentChat";

/* eslint-disable react/prop-types */

const EXAMPLES = [
  "How does OdooGPT stay safe?",
  "What did he build for the government?",
  "Has he run production servers?",
];
const seconds = (ms) => `${(ms / 1000).toFixed(1)} s`;

const Elapsed = ({ since }) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{seconds(Math.max(now - since, 0))}</span>;
};

const Step = ({ label, detail, state }) => (
  <li className="relative flex gap-3 pb-4 last:pb-0 before:absolute before:left-[5px] before:top-4 before:bottom-0 before:w-px before:bg-border-bright last:before:hidden">
    <span
      className={`relative mt-1 w-[11px] h-[11px] shrink-0 rounded-full border-2 transition-colors duration-300 ${
        state === "done"
          ? "bg-accent border-accent"
          : state === "active"
            ? "border-accent animate-pulse-glow"
            : "border-border-bright"
      }`}
    />
    <span className="min-w-0 text-sm leading-snug">
      <span className={state === "idle" ? "text-muted" : "text-text font-medium"}>{label}</span>
      {detail && <span className="block mt-0.5 text-xs text-muted">{detail}</span>}
    </span>
  </li>
);

// The site's real agent, with what the Worker reports it did. Every number
// comes from the response; nothing is shown as done before it is.
const HeroAgent = () => {
  const { messages, loading, startedAt } = useAgentChat();
  const [input, setInput] = useState("");
  const answerRef = useRef(null);

  const last = messages[messages.length - 1];
  const answer = !loading && last?.role === "assistant" ? last : null;
  const question = [...messages].reverse().find((m) => m.role === "user")?.content;
  const trace = answer?.trace;
  const answered = Boolean(answer && !answer.failed);
  const sources = (trace?.sources || [])
    .map((slug) => data.case_studies.find((s) => s.slug === slug))
    .filter(Boolean);

  useEffect(() => {
    answerRef.current?.scrollTo({ top: 0 });
  }, [answer]);

  const phase = loading ? "active" : answered ? "done" : "idle";
  const submit = (text) => {
    ask(text);
    setInput("");
  };

  return (
    <div id="hero-agent" className="glass-panel p-5 sm:p-6 text-left">
      <h2 className="text-base font-semibold text-text">Ask my agent about my work</h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
        className="mt-3 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          aria-label="Your question"
          placeholder="Type a question"
          className="flex-1 min-w-0 rounded-lg bg-bg border border-border-bright px-3.5 h-11 text-base sm:text-sm text-text placeholder:text-muted outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="shrink-0 rounded-lg bg-accent text-bg px-4 h-11 text-sm font-semibold hover:bg-accent-2 disabled:opacity-50 transition-colors"
        >
          Ask
        </button>
      </form>

      <div className="mt-5 min-h-[7.5rem]" aria-live="polite">
        {!question && (
          <ul className="flex flex-col items-start gap-1">
            {EXAMPLES.map((q) => (
              <li key={q}>
                <button
                  type="button"
                  onClick={() => submit(q)}
                  className="group inline-flex items-center gap-2 py-1.5 text-sm text-left text-text/90 hover:text-accent transition-colors"
                >
                  <HiOutlineArrowRight className="text-accent shrink-0" size={14} />
                  {q}
                </button>
              </li>
            ))}
          </ul>
        )}
        {question && <p className="text-xs text-muted">{question}</p>}
        {answer && (
          <div ref={answerRef} className="mt-2 max-h-48 overflow-y-auto">
            <p className="text-sm text-text leading-relaxed whitespace-pre-wrap">{answer.content}</p>
          </div>
        )}
      </div>

      <div className="mt-5 pt-5 border-t border-border">
        <h3 className="text-xs font-medium text-muted mb-3">What happens when you ask</h3>
        <ol>
          <Step
            label="Your question goes to my Cloudflare Worker"
            detail={loading ? <>Waiting for the answer: <Elapsed since={startedAt} /></> : null}
            state={phase}
          />
          <Step
            label="It adds my real profile"
            detail={trace?.facts && `${trace.facts.caseStudies} case studies and ${trace.facts.jobs} jobs`}
            state={answered ? "done" : "idle"}
          />
          <Step
            label={trace?.model ? `${trace.model} writes the answer` : "A model writes the answer"}
            detail={
              trace?.ms != null &&
              `${seconds(trace.ms)}${
                trace.inputTokens
                  ? `, ${trace.inputTokens.toLocaleString("en")} tokens read, ${trace.outputTokens.toLocaleString("en")} written`
                  : ""
              }`
            }
            state={answered ? "done" : "idle"}
          />
          <Step
            label="It names the case study it used"
            detail={
              sources.length > 0
                ? sources.map((s) => (
                    <a key={s.slug} href={`#${s.slug}`} className="block text-accent hover:underline">
                      {s.title}
                    </a>
                  ))
                : answered && trace
                  ? "None for this one: it used my profile"
                  : null
            }
            state={answered && trace ? "done" : "idle"}
          />
        </ol>
        {answered && (
          <a href="#ask-ai" className="mt-4 inline-block text-sm text-accent hover:underline">
            Continue this chat
          </a>
        )}
      </div>
    </div>
  );
};

export default HeroAgent;
