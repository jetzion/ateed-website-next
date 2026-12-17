import { NextRequest, NextResponse } from "next/server";
import { sendContactFormNotification } from "@/lib/email";
import { getClientIP, isWithinRateLimit } from "@/lib/rateLimit";

const LIMITS = {
  name: 120,
  email: 254,
  organization: 120,
  phone: 30,
  message: 3000,
};

/** Contact page form: email the sales inbox and log the lead to the sheet. */
export async function POST(request: NextRequest) {
  if (
    !(await isWithinRateLimit("contact-form", getClientIP(request), 5, 600))
  ) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  // Honeypot: real visitors never see or fill this field.
  if (body.website) return NextResponse.json({ success: true });

  const field = (key: keyof typeof LIMITS) =>
    typeof body[key] === "string" ? (body[key] as string).trim() : "";
  const data = {
    name: field("name"),
    email: field("email"),
    organization: field("organization"),
    phone: field("phone"),
    message: field("message"),
  };

  if (!data.name || !data.email || !data.message) {
    return NextResponse.json(
      { error: "Please fill in your name, email and message." },
      { status: 400 },
    );
  }
  if (
    (Object.keys(LIMITS) as (keyof typeof LIMITS)[]).some(
      (k) => data[k].length > LIMITS[k],
    )
  ) {
    return NextResponse.json(
      { error: "One or more fields are too long." },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  try {
    await sendContactFormNotification(data);
  } catch (err) {
    console.error("Failed to send contact form email:", err);
    return NextResponse.json(
      {
        error: "Your message could not be sent. Please try again or email us.",
      },
      { status: 500 },
    );
  }

  const sheetWebhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (sheetWebhookUrl) {
    fetch(sheetWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        phone: data.phone,
        note: data.organization
          ? `Organization: ${data.organization}\n\n${data.message}`
          : data.message,
        source: "contact-form",
        timestamp: new Date().toISOString(),
      }),
    }).catch((err) => {
      console.error("Failed to append to Google Sheet:", err);
    });
  }

  return NextResponse.json({ success: true });
}
