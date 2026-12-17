"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";

const CARD_STYLE = {
  background: "rgba(255,255,255,0.7)",
  backdropFilter: "blur(14px)",
  WebkitBackdropFilter: "blur(14px)",
  border: "1px solid rgba(59,141,214,0.1)",
  boxShadow: "0 8px 32px rgba(30,80,160,0.08), 0 1px 3px rgba(0,0,0,0.03)",
};

const LABEL =
  "block text-xs font-semibold tracking-wider uppercase text-text-primary mb-2";
const INPUT =
  "w-full px-0 py-3 border-0 border-b border-border bg-transparent focus:border-accent focus:ring-0 outline-none transition-colors text-text-primary placeholder:text-text-tertiary";

function Field({
  id,
  label,
  optional,
  ...input
}: {
  id: string;
  label: string;
  optional?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className={LABEL}>
        {label}
        {optional ? (
          <span className="ml-1.5 font-normal normal-case tracking-normal text-text-secondary">
            (optional)
          </span>
        ) : (
          " *"
        )}
      </label>
      <input
        id={id}
        name={id}
        required={!optional}
        className={INPUT}
        {...input}
      />
    </div>
  );
}

/** Contact page form; posts to /api/contact-form, which emails the sales inbox. */
export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const value = (key: string) => String(form.get(key) ?? "");

    try {
      const res = await fetch("/api/contact-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${value("firstName")} ${value("lastName")}`.trim(),
          email: value("email"),
          organization: value("organization"),
          phone: value("phone"),
          message: value("message"),
          website: value("website"),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error);
      }
      setIsSubmitted(true);
    } catch (err) {
      setError(
        (err instanceof Error && err.message) ||
          "Your message could not be sent. Please try again or email us.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div
        className="rounded-2xl p-10 text-center"
        style={CARD_STYLE}
        role="status"
      >
        <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-8 h-8 text-accent"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h2 className="font-serif text-2xl font-normal text-text-primary mb-4">
          Thank you, your message is on its way
        </h2>
        <p className="text-text-secondary mb-8 max-w-md mx-auto leading-relaxed">
          We&apos;ll get back to you shortly. In the meantime, see how we have
          helped other businesses.
        </p>
        <Link
          href="/#work"
          className="inline-block bg-accent-strong text-white px-8 py-3 rounded-full font-medium hover:bg-accent-hover transition-colors"
        >
          See our case studies
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl p-8 lg:p-10"
      style={CARD_STYLE}
    >
      <h2 className="font-serif heading-lg font-normal text-text-primary mb-2">
        Tell us about your project
      </h2>
      <p className="text-text-secondary mb-8">
        A few details are all we need. We&apos;ll get back to you shortly.
      </p>

      {error && (
        <div
          className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 text-sm"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Honeypot for bots; hidden from people and screen readers. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mb-6">
        <Field
          id="firstName"
          label="First name"
          autoComplete="given-name"
          placeholder="John"
        />
        <Field
          id="lastName"
          label="Last name"
          autoComplete="family-name"
          placeholder="Doe"
        />
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="john@acme.com"
        />
        <Field
          id="phone"
          label="Phone"
          type="tel"
          autoComplete="tel"
          placeholder="+1 (555) 000-0000"
          optional
        />
        <div className="md:col-span-2">
          <Field
            id="organization"
            label="Organization"
            autoComplete="organization"
            placeholder="Acme Inc."
            optional
          />
        </div>
      </div>

      <div className="mb-8">
        <label htmlFor="message" className={LABEL}>
          Message *
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          required
          maxLength={3000}
          className={`${INPUT} resize-none`}
          placeholder="What would you like to build or improve?"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-accent-strong text-white py-3.5 px-6 rounded-full font-medium hover:bg-accent-hover transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center hover:shadow-lg hover:shadow-accent/20"
      >
        {isSubmitting ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
