import { motion, useReducedMotion } from "framer-motion";

/* eslint-disable react/prop-types */

// The parts of an agent, one per question in data.agent_engineering. Each part
// is drawn when its question is reached and stays drawn after that.
const PARTS = {
  knowledge: { box: [8, 14, 124, 46], lines: ["Knowledge", "search · RAG"], line: [70, 60, 162, 142] },
  models: { box: [158, 14, 124, 46], lines: ["Models", "with failover"], line: [220, 60, 220, 134] },
  tools: { box: [308, 14, 124, 46], lines: ["Tools", "MCP server"], line: [370, 60, 278, 142] },
  memory: { box: [8, 270, 124, 46], lines: ["Memory", "running summary"], line: [70, 270, 162, 188] },
  evals: { box: [158, 270, 124, 46], lines: ["Evals", "labelled questions"], line: [220, 270, 220, 196] },
  staff: { box: [308, 270, 124, 46], lines: ["A person", "takes over"], line: [278, 188, 370, 270] },
};

const Box = ({ box: [x, y, w, h], lines, state }) => (
  <motion.g initial={false} animate={{ opacity: state === "ahead" ? 0.22 : 1 }} transition={{ duration: 0.4 }}>
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={8}
      strokeWidth={state === "current" ? 1.75 : 1}
      strokeDasharray={state === "ahead" ? "4 4" : undefined}
      className={`transition-colors duration-300 ${
        state === "current" ? "fill-accent/15 stroke-accent" : "fill-surface stroke-border-bright"
      }`}
    />
    <text x={x + w / 2} textAnchor="middle">
      <tspan
        x={x + w / 2}
        y={y + h / 2 - 3}
        className={state === "current" ? "fill-accent" : "fill-text"}
        style={{ fontSize: 13, fontWeight: 600 }}
      >
        {lines[0]}
      </tspan>
      <tspan x={x + w / 2} y={y + h / 2 + 13} className="fill-muted" style={{ fontSize: 11.5 }}>
        {lines[1]}
      </tspan>
    </text>
  </motion.g>
);

const Line = ({ points: [x1, y1, x2, y2], state }) => (
  <motion.path
    d={`M${x1} ${y1} L${x2} ${y2}`}
    fill="none"
    strokeWidth={state === "current" ? 2 : 1.25}
    className={`transition-colors duration-300 ${state === "current" ? "stroke-accent" : "stroke-border-bright"}`}
    initial={false}
    animate={{ pathLength: state === "ahead" ? 0 : 1, opacity: state === "ahead" ? 0 : 1 }}
    transition={{ duration: 0.6, ease: "easeOut" }}
  />
);

// Names the system the part was built in, once the part is drawn.
const Tag = ({ x, y, anchor = "middle", built, state }) => (
  <motion.text
    x={x}
    y={y}
    textAnchor={anchor}
    className="fill-accent"
    style={{ fontSize: 11 }}
    initial={false}
    animate={{ opacity: state === "ahead" ? 0 : 1 }}
    transition={{ duration: 0.4 }}
  >
    {built.name.replace(" assistant", "")}
    {built.status && ` · ${built.status.toLowerCase()}`}
  </motion.text>
);

const AgentDiagram = ({ items, active }) => {
  const order = items.map((item) => item.part);
  const builtIn = (part) => items[order.indexOf(part)].built[0];
  const reduced = useReducedMotion();
  const stateOf = (part) => {
    const i = order.indexOf(part);
    if (i === active) return "current";
    return reduced || i < active ? "drawn" : "ahead";
  };
  const guard = stateOf("guardrails");
  const loop = stateOf("loop");

  return (
    <svg
      viewBox="0 -12 440 354"
      className="w-full h-auto"
      role="img"
      aria-label="An agent loop between a question and an answer, connected to knowledge, models, tools, memory, evals and a person, inside guardrails."
    >
      {Object.entries(PARTS).map(([part, p]) => (
        <Line key={part} points={p.line} state={stateOf(part)} />
      ))}
      <Line points={[96, 165, 162, 165]} state="drawn" />
      <Line points={[278, 165, 344, 165]} state="drawn" />

      <motion.g initial={false} animate={{ opacity: guard === "ahead" ? 0 : 1 }} transition={{ duration: 0.4 }}>
        <rect
          x={144}
          y={108}
          width={152}
          height={114}
          rx={14}
          fill="none"
          strokeWidth={guard === "current" ? 2 : 1.25}
          strokeDasharray="6 5"
          className={guard === "current" ? "stroke-accent" : "stroke-accent/50"}
        />
        <text x={288} y={125} textAnchor="end" className="fill-accent" style={{ fontSize: 11 }}>
          Guardrails
        </text>
      </motion.g>

      <Box box={[8, 142, 88, 46]} lines={["Question", "from a person"]} state="drawn" />
      <Box
        box={[162, 134, 116, 62]}
        lines={["Agent loop", loop === "ahead" ? "picks a step" : "16 steps, then stop"]}
        state={loop === "current" ? "current" : "drawn"}
      />
      <Box box={[344, 142, 88, 46]} lines={["Answer", "streamed"]} state="drawn" />

      <Tag x={152} y={214} anchor="start" built={builtIn("loop")} state={loop} />

      {Object.entries(PARTS).map(([part, p]) => (
        <Box key={part} box={p.box} lines={p.lines} state={stateOf(part)} />
      ))}
      {Object.entries(PARTS).map(([part, { box: [x, y, w, h] }]) => (
        <Tag
          key={part}
          x={x + w / 2}
          y={y < 100 ? y - 8 : y + h + 16}
          built={builtIn(part)}
          state={stateOf(part)}
        />
      ))}
    </svg>
  );
};

export default AgentDiagram;
