// Content for /agents. `found` is other teams' published work, always with its
// source; `mine` is my own; `next` is an idea I haven't built. Never mix them.
export const checkedOn = "21 December 2026";

export const notes = [
  {
    title: "Start with one agent",
    found:
      "GitHub's Copilot Fusion can put several models on one task, and does so on long work that can be checked. On back-and-forth conversation, no multi-model setup beat the best single model, so most turns use just one. Anthropic's tests point the same way: extra agents help only as far as the work splits into independent parts.",
    sources: [
      { label: "GitHub", href: "https://github.blog/ai-and-ml/copilot-fusion-1-among-coding-agents-at-one-third-the-cost/" },
      { label: "Anthropic", href: "https://www.anthropic.com/institute/scaling-agents" },
    ],
    mine: "OdooGPT is one agent loop with 10 tools. I added a second agent, Ghori Insight, only for a separate job: writing business reports.",
    study: "odoogpt",
  },
  {
    title: "Don't let an agent mark its own work",
    found:
      "Anthropic found that agents asked to judge their own work tend to praise it, even when it is clearly mediocre. Giving the judging to a separate agent, tuned to be skeptical, helped a lot.",
    sources: [
      { label: "Anthropic", href: "https://www.anthropic.com/research/harness-design-long-running-apps" },
    ],
    mine: "The WhatsApp assistant, still in testing, can write replies that are never sent, so staff judge them first. I score its search on 96 labelled customer messages.",
    study: "commerce-ai-platform",
  },
  {
    title: "Put the rules in code, not only in the prompt",
    found:
      "OpenAI's Codex team enforces its architecture with custom linters. The error messages are written for the agent, so each failure tells it how to fix the problem.",
    sources: [
      { label: "OpenAI", href: "https://openai.com/index/harness-engineering/" },
    ],
    mine: "OdooGPT checks every field against the live database before a query runs. The first read the person isn't allowed to make ends the turn, whatever the model wants to do next.",
    study: "odoogpt",
  },
  {
    title: "Keep the start of the prompt the same",
    found:
      "Manus warns that a timestamp at the top of the prompt stops the model provider from reusing its cache. When they wrote about it, cached input on Claude Sonnet cost a tenth of the normal price.",
    sources: [
      { label: "Manus", href: "https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus" },
    ],
    mine: "OdooGPT's fixed instructions are cached, so a long chat doesn't pay full price for them at every step.",
    study: "odoogpt",
  },
  {
    title: "Keep knowledge outside the chat",
    found:
      "Manus treats files as the agent's memory. The Codex team gives its agents a short guide of roughly 100 lines that points to deeper documents, instead of one huge set of instructions.",
    sources: [
      { label: "Manus", href: "https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus" },
      { label: "OpenAI", href: "https://openai.com/index/harness-engineering/" },
    ],
    mine: "OdooGPT's skills are records in Odoo that an admin can edit or switch off. Its steps are recorded too, so a wrong answer can be traced.",
    study: "odoogpt",
  },
  {
    title: "Plan with a strong model, do the work with a cheaper one",
    found:
      "Cursor had groups of agents rebuild SQLite from its 835-page manual. Quality was similar across model mixes, but the cost ran from $1,339 to $10,565. The cheapest used a stronger model for planning only.",
    sources: [
      { label: "Cursor", href: "https://cursor.com/blog/agent-swarm-model-economics" },
    ],
    next: "Split it this way in OdooGPT: a strong model plans the queries, a cheaper one runs them, and both setups answer the same set of questions so I can compare cost and correctness.",
  },
];

export const security = {
  source: {
    label: "Simon Willison",
    href: "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/",
  },
  parts: ["Private data", "Untrusted content", "A way to send data out"],
  mine: [
    {
      title: "Identity never comes from the model",
      detail: "The WhatsApp assistant (in testing) can't choose which customer or store it acts for. That comes from a token that lasts 15 minutes.",
    },
    {
      title: "Read-only, with the user's own rights",
      detail: "OdooGPT's queries can't change data, and it sees only what the person asking may see.",
    },
    {
      title: "Isolation in the database",
      detail: "In the company backend, PostgreSQL Row-Level Security keeps each store's data apart, even if application code forgets a filter.",
    },
    {
      title: "Keys stay on the server",
      detail: "The chat agent on this site runs behind a small proxy. The key, the model and its instructions are fixed there, out of the browser's reach.",
    },
    {
      title: "People handle the risky cases",
      detail: "The WhatsApp assistant passes complaints, refunds and payment problems to staff, with the reason attached.",
    },
  ],
  next: "Have a model with no tools read outside content first and pass on only checked fields, and run a fixed set of injection attacks before every release.",
};
