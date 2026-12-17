const STEPS = [
  {
    title: "We read your message",
    body: "A person on our team replies, usually within one business day.",
  },
  {
    title: "A short call",
    body: "We talk through your goals, timeline and budget. No cost, no obligation.",
  },
  {
    title: "A clear proposal",
    body: "You get a plan with scope, timeline and cost before any work begins.",
  },
];

/** "What happens next" steps shown beside the Contact form. */
export function NextSteps() {
  return (
    <aside aria-labelledby="next-steps-heading" className="lg:pt-10">
      <h2
        id="next-steps-heading"
        className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-strong"
      >
        What happens next
      </h2>
      <ol className="mt-6 space-y-6">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-4">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-accent/30 font-serif text-sm text-accent-strong"
            >
              {i + 1}
            </span>
            <div>
              <p className="font-serif text-lg leading-snug text-text-primary">
                {step.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                {step.body}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );
}
