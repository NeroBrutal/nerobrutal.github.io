// Cloudflare Worker for the portfolio: proxies the chat agent to OpenRouter,
// and sends the contact form (POST /contact, see contact.js).
// The OpenRouter key lives only here (as a Worker secret), never in the
// static site bundle. The system prompt, model and token cap are fixed
// server-side so the endpoint can't be repurposed as a general chatbot.
import { buildSystemPrompt } from "../src/lib/agentContext.js";
import data from "../src/data/data.json";
import { handleContact } from "./contact.js";

const MODEL = "openai/gpt-4o-mini";
const MAX_MESSAGES = 24;
const MAX_CHARS = { user: 1000, assistant: 4000 };
const MAX_REPLY_TOKENS = 500;

const STUDY_SLUGS = data.case_studies.map((s) => s.slug);
const FACTS = {
  caseStudies: data.case_studies.length,
  jobs: data.sections.work_experience.items.length,
};

// The model answers in this shape, so the site can link the case studies an
// answer drew on. Slugs are checked again below.
const REPLY_FORMAT = {
  type: "json_schema",
  json_schema: {
    name: "portfolio_reply",
    strict: true,
    schema: {
      type: "object",
      properties: {
        reply: { type: "string", description: "The answer, in plain text without Markdown." },
        sources: {
          type: "array",
          items: { type: "string", enum: STUDY_SLUGS },
          description: "Case studies whose facts the answer uses, most relevant first. Empty if none.",
        },
      },
      required: ["reply", "sources"],
      additionalProperties: false,
    },
  },
};
const SOURCE_GUIDE = `CASE STUDY IDS (for "sources" only, never write them in the reply)\n${data.case_studies
  .map((s) => `${s.slug}: ${s.title}`)
  .join("\n")}`;

function parseReply(content) {
  try {
    const { reply, sources } = JSON.parse(content);
    if (typeof reply !== "string" || !reply.trim()) return null;
    const known = Array.isArray(sources) ? sources.filter((s) => STUDY_SLUGS.includes(s)) : [];
    return { reply: reply.trim(), sources: [...new Set(known)].slice(0, 2) };
  } catch {
    return null; // cut off by the token cap, or not JSON
  }
}

function allowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || "https://rashidh.com")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
}

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(origin) },
  });
}

function validMessages(messages) {
  return (
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.length <= MAX_MESSAGES &&
    messages.every(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.length > 0 &&
        m.content.length <= MAX_CHARS[m.role],
    ) &&
    messages[messages.length - 1].role === "user"
  );
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!allowedOrigins(env).includes(origin)) {
      return new Response("Forbidden", { status: 403 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, origin);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid JSON" }, 400, origin);
    }

    if (new URL(request.url).pathname === "/contact") {
      const [result, status] = await handleContact(body, request, env);
      return json(result, status, origin);
    }

    const messages = body?.messages;
    if (!validMessages(messages)) {
      return json({ error: "Invalid messages" }, 400, origin);
    }

    if (env.CHAT_LIMIT) {
      const key = request.headers.get("CF-Connecting-IP") || "unknown";
      const { success } = await env.CHAT_LIMIT.limit({ key });
      if (!success) return json({ error: "Too many questions" }, 429, origin);
    }

    const startedAt = Date.now();
    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        "HTTP-Referer": "https://rashidh.com",
        "X-Title": `${data.name} Portfolio Agent`,
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_REPLY_TOKENS,
        response_format: REPLY_FORMAT,
        messages: [
          { role: "system", content: `${buildSystemPrompt()}\n\n${SOURCE_GUIDE}` },
          ...messages.map(({ role, content }) => ({ role, content })),
        ],
      }),
    });

    if (!upstream.ok) {
      console.error("OpenRouter error:", upstream.status);
      return json({ error: "Upstream error" }, 502, origin);
    }

    const result = await upstream.json();
    const parsed = parseReply(result.choices?.[0]?.message?.content || "");
    if (!parsed) return json({ error: "Unreadable reply" }, 502, origin);

    // What really happened, for the panel on the first screen.
    const trace = {
      model: MODEL.split("/").pop(),
      ms: Date.now() - startedAt,
      inputTokens: result.usage?.prompt_tokens ?? null,
      outputTokens: result.usage?.completion_tokens ?? null,
      facts: FACTS,
      sources: parsed.sources,
    };
    return json({ reply: parsed.reply, trace }, 200, origin);
  },
};
