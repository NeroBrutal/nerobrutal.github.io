// Contact form: sends the message to the site owner by email. The recipient is
// the CONTACT_TO secret, so a visitor can never choose where mail goes and the
// address stays out of this public repo.
const FROM = { email: "contact@rashidh.com", name: "rashidh.com contact form" };
const LIMITS = { name: 100, email: 200, phone: 40, subject: 150, message: 5000 };
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

function readFields(body) {
  const fields = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    const value = body?.[key] ?? "";
    if (typeof value !== "string" || value.length > max) return null;
    // Only the message may span lines; the rest ends up in headers.
    fields[key] = (key === "message" ? value : value.replace(/[\r\n]+/g, " ")).trim();
  }
  if (!fields.name || !fields.message || !EMAIL.test(fields.email)) return null;
  return fields;
}

// Returns [body, status].
export async function handleContact(body, request, env) {
  const fields = readFields(body);
  if (!fields) return [{ error: "Invalid fields" }, 400];

  // A field people can't see. Bots fill it in; they are told it worked.
  if (body.website) return [{ ok: true }, 200];

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  if (env.CONTACT_LIMIT) {
    const { success } = await env.CONTACT_LIMIT.limit({ key: ip });
    if (!success) return [{ error: "Too many messages" }, 429];
  }

  if (!env.CONTACT_TO) {
    console.error("CONTACT_TO is not set");
    return [{ error: "Not configured" }, 503];
  }

  try {
    await env.CONTACT_EMAIL.send({
      to: env.CONTACT_TO,
      from: FROM,
      replyTo: { email: fields.email, name: fields.name },
      subject: `[rashidh.com] ${fields.subject || `Message from ${fields.name}`}`,
      text: [
        `Name: ${fields.name}`,
        `Email: ${fields.email}`,
        `Phone: ${fields.phone || "-"}`,
        `Subject: ${fields.subject || "-"}`,
        "",
        fields.message,
      ].join("\n"),
    });
  } catch (error) {
    console.error("Contact email failed:", error.code, error.message);
    return [{ error: "Could not send" }, 502];
  }
  return [{ ok: true }, 200];
}
