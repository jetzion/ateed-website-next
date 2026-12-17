import type { CSSProperties, ReactNode } from "react";

const glass: CSSProperties = {
  background: "rgba(255,255,255,0.9)",
  backdropFilter: "blur(14px)",
  WebkitBackdropFilter: "blur(14px)",
  borderRadius: "12px",
  border: "1px solid rgba(139,92,246,0.14)",
  boxShadow: "0 6px 24px rgba(30,80,160,0.07)",
  padding: "12px 14px",
};

const label: CSSProperties = {
  fontSize: "11px",
  fontWeight: 600,
  color: "#1C1917",
};

/** AI sparkles icon: a large curved star with a small one beside it. */
function Sparkle() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M10 6Q10.8 13.2 18 14Q10.8 14.8 10 22Q9.2 14.8 2 14Q9.2 13.2 10 6Z"
        fill="#8B5CF6"
      />
      <path
        d="M19 1.5Q19.4 4.6 22.5 5Q19.4 5.4 19 8.5Q18.6 5.4 15.5 5Q18.6 4.6 19 1.5Z"
        fill="#8B5CF6"
      />
    </svg>
  );
}

/** Positioned wrapper the Hero animations pick up via `.hero-card`; shown from xl up, where the card area has room. */
function FloatingCard({
  depth,
  style,
  children,
}: {
  depth: string;
  style: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      className="hero-card absolute opacity-0 hidden xl:block"
      data-depth={depth}
      style={{ transformStyle: "preserve-3d", ...style }}
    >
      <div style={glass}>{children}</div>
    </div>
  );
}

/** Chatbot exchange: a customer question and the assistant's answer. */
export function ChatbotCard() {
  return (
    <FloatingCard
      depth="1.4"
      style={{ top: "51%", right: "0%", width: "200px" }}
    >
      <div className="flex items-center gap-1.5 mb-2">
        <Sparkle />
        <span style={label}>AI Assistant</span>
      </div>
      <div
        style={{
          fontSize: "10px",
          lineHeight: 1.4,
          background: "rgba(59,141,214,0.1)",
          color: "#1C1917",
          borderRadius: "8px 8px 2px 8px",
          padding: "5px 8px",
          marginLeft: "24px",
          marginBottom: "5px",
        }}
      >
        Where is my order?
      </div>
      <div
        style={{
          fontSize: "10px",
          lineHeight: 1.4,
          background: "rgba(139,92,246,0.1)",
          color: "#1C1917",
          borderRadius: "8px 8px 8px 2px",
          padding: "5px 8px",
          marginRight: "16px",
        }}
      >
        It shipped today and arrives Thursday.
      </div>
    </FloatingCard>
  );
}

const agentSteps = [
  { text: "Read 42 invoices", done: true },
  { text: "Matched to orders", done: true },
  { text: "Flagging exceptions", done: false },
];

/** AI agent working through a multi-step task. */
export function AgentCard() {
  return (
    <FloatingCard
      depth="0.9"
      style={{ bottom: "-2%", left: "12%", width: "190px" }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Sparkle />
          <span style={label}>AI Agent</span>
        </div>
        <span style={{ fontSize: "9px", color: "#8B5CF6", fontWeight: 600 }}>
          Running
        </span>
      </div>
      {agentSteps.map((step) => (
        <div
          key={step.text}
          className="flex items-center gap-1.5"
          style={{ fontSize: "10px", lineHeight: 1.8, color: "#78716C" }}
        >
          <span
            style={{
              color: step.done ? "#22C55E" : "#8B5CF6",
              fontWeight: 700,
              width: "10px",
            }}
          >
            {step.done ? "✓" : "•"}
          </span>
          {step.text}
        </div>
      ))}
    </FloatingCard>
  );
}
