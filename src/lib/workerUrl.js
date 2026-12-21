// The Cloudflare Worker in worker/: the chat agent and the contact form.
// The address is public, so it has a default: a build without a .env still works.
export const WORKER_URL = (
  import.meta.env.PUBLIC_AGENT_ENDPOINT ||
  "https://rashidh-agent-proxy.rashidh.workers.dev"
).replace(/\/$/, "");
