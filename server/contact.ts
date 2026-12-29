import type { Request, Response } from "express";
import { Resend } from "resend";

// Created on first use, not at import, so the local server can start
// without a key (the Resend constructor throws when it is missing).
let resend: Resend | undefined;

const RATE_LIMIT = 3;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const REQUIRED_PHOTOS = 3;

// Accepts 10 digits, or 11 with a leading 1, in any format.
// Returns e.g. { display: "(613) 555-0123", tel: "+16135550123" }.
function formatPhone(raw: string) {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (digits.length !== 10) return null;

  return {
    display: `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`,
    tel: `+1${digits}`,
  };
}
const ipMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipMap.get(ip);

  if (!entry || now > entry.resetAt) {
    ipMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT) return true;

  entry.count++;
  return false;
}

export async function contactHandler(req: Request, res: Response) {
  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0].trim() ??
    req.socket.remoteAddress ??
    "unknown";

  if (isRateLimited(ip)) {
    return res.status(429).json({
      error: "Too many requests. Please wait before submitting again.",
    });
  }

  const {
    name,
    email,
    phone,
    photos,
    package: pkg,
    garageSize,
    message,
  } = req.body;

  if (!name || !email || !phone || !pkg || !garageSize || !message) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const formattedPhone = formatPhone(String(phone));
  if (!formattedPhone) {
    return res
      .status(400)
      .json({
        error:
          "Invalid phone number. Use a 10-digit number, e.g. (613) 555-0123",
      });
  }

  if (
    !Array.isArray(photos) ||
    photos.length !== REQUIRED_PHOTOS ||
    !photos.every((p) => typeof p?.content === "string" && p.content)
  ) {
    return res
      .status(400)
      .json({ error: `Exactly ${REQUIRED_PHOTOS} photos are required` });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set; cannot send email.");
    return res
      .status(500)
      .json({ error: "Email service is not configured on this server" });
  }
  const client = (resend ??= new Resend(apiKey));

  const attachments = photos.map((p: { content: string }, i: number) => ({
    filename: `garage-photo-${i + 1}.jpg`,
    content: p.content,
  }));

  try {
    // Sent separately (not via batch) because batch sends don't support attachments.
    // Internal notification to the team
    const { error } = await client.emails.send({
      from: "Garage Rescue <sales@thegaragerescue.com>",
      to: [process.env.CONTACT_EMAIL!],
      replyTo: email,
      subject: `New Rescue Request from ${name} — ${pkg} Package`,
      html: `
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          <p><strong>Phone:</strong> <a href="tel:${formattedPhone.tel}">${formattedPhone.display}</a></p>
          <p><strong>Package:</strong> ${pkg}</p>
          <p><strong>Garage Size:</strong> ${garageSize}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
          <p><em>${REQUIRED_PHOTOS} garage photos attached.</em></p>
        `,
      attachments,
    });

    if (error) {
      console.error("Resend error:", error);
      return res.status(500).json({ error });
    }

    // Confirmation email to the customer
    const { error: confirmError } = await client.emails.send({
      from: "Garage Rescue <sales@thegaragerescue.com>",
      to: [email],
      subject: `We got your request, ${name}! 🚗`,
      html: `
          <h2>Thanks for reaching out, ${name}!</h2>
          <p>We've received your request for the <strong>${pkg}</strong> package for a <strong>${garageSize}</strong> garage.</p>
          <p>Our team will be in touch within 24 hours to confirm your booking.</p>
          <br />
          <p>In the meantime, feel free to call us:</p>
          <ul>
            <li>Brodie: <a href="tel:+16479149791">647-914-9791</a></li>
            <li>Isaac: <a href="tel:+16138895987">(613) 889-5987</a></li>
          </ul>
          <br />
          <p>— The Garage Rescue Team</p>
        `,
    });

    // The team already has the request, so don't fail the submission over this
    if (confirmError) {
      console.error("Resend confirmation error:", confirmError);
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Contact handler error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
