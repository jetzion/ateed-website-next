import { isWithinRateLimit } from "@/lib/rateLimit";

const API_URL = "https://openrouter.ai/api/v1/chat/completions";
const FREE_MODEL = "nvidia/nemotron-3.5-super-vl:free";
const PAID_MODEL = "openai/gpt-6-luna";
const PAID_REPLIES_PER_DAY = 200;
const MAX_REPLY_TOKENS = 1024;
const FIRST_TOKEN_TIMEOUT_MS = 10_000;

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/** Yield reply text from one model; throws on HTTP and in-stream errors. */
async function* streamModel(
  model: string,
  messages: ChatMessage[],
  signal: AbortSignal,
): AsyncGenerator<string> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: MAX_REPLY_TOKENS,
      reasoning: { enabled: false },
      stream: true,
    }),
    signal,
  });
  if (!response.ok || !response.body) {
    throw new Error(`${response.status} ${await response.text()}`);
  }

  let buffer = "";
  const decoder = new TextDecoder();
  for await (const bytes of response.body) {
    buffer += decoder.decode(bytes, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6).trim();
      if (data === "[DONE]") return;

      const chunk = JSON.parse(data);
      if (chunk.error) throw new Error(JSON.stringify(chunk.error));
      const text = chunk.choices?.[0]?.delta?.content;
      if (text) yield text;
    }
  }
}

/** Wait for a model's first text, so failures surface before we reply. */
async function startReply(
  model: string,
  messages: ChatMessage[],
): Promise<AsyncGenerator<string>> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), FIRST_TOKEN_TIMEOUT_MS);
  const stream = streamModel(model, messages, abort.signal);
  try {
    const first = await stream.next();
    if (first.done) throw new Error("Empty reply");
    return (async function* () {
      yield first.value;
      yield* stream;
    })();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Stream a chat reply from the free model, or from the paid model when the
 * free one fails. Paid replies are capped per day across all visitors; returns
 * null once the cap is reached.
 */
export async function streamChatReply(
  messages: ChatMessage[],
): Promise<AsyncGenerator<string> | null> {
  try {
    return await startReply(FREE_MODEL, messages);
  } catch (error) {
    console.warn("Free chat model failed, trying paid model:", error);
  }

  if (
    !(await isWithinRateLimit("chat-paid", "all", PAID_REPLIES_PER_DAY, 86400))
  ) {
    console.error("Daily paid chat limit reached");
    return null;
  }
  return startReply(PAID_MODEL, messages);
}
