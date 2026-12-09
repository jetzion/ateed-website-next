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

/** Small four-point sparkle used as the AI marker. */
function Sparkle() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"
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
