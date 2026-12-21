import { useSyncExternalStore } from "react";
import { WORKER_URL } from "./workerUrl";

// One conversation for the whole page, so a question asked in the hero carries
// on in the Ask AI section. The model, prompt and key live in the Worker.
const MAX_MESSAGES = 24;

let state = { messages: [], loading: false, startedAt: 0 };
const listeners = new Set();
const set = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((notify) => notify());
};
const subscribe = (notify) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

// `failed` replies are ours, not the agent's, so they are never sent back.
const fail = (content) =>
  set({ loading: false, messages: [...state.messages, { role: "assistant", content, failed: true }] });

export async function ask(text) {
  const question = text.trim();
  if (!question || state.loading) return;
  const history = state.messages.filter((m) => !m.failed);
  const messages = [...history, { role: "user", content: question }];
  set({ messages: [...state.messages, { role: "user", content: question }], loading: true, startedAt: Date.now() });
  if (messages.length > MAX_MESSAGES) {
    fail("That's the limit for one visit. Please use the contact form for anything more.");
    return;
  }

  try {
    const res = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: messages.map(({ role, content }) => ({ role, content })) }),
    });
    if (res.status === 429) {
      fail("That's a lot of questions at once. Please wait a minute and ask again.");
      return;
    }
    if (!res.ok) throw new Error(`Agent error: ${res.status}`);
    const { reply, trace } = await res.json();
    if (!reply) throw new Error("Empty reply");
    set({ loading: false, messages: [...state.messages, { role: "assistant", content: reply, trace }] });
  } catch {
    fail("The agent couldn't be reached. Please try again in a moment, or use the contact form.");
  }
}

export default function useAgentChat() {
  return useSyncExternalStore(subscribe, () => state);
}
