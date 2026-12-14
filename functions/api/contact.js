function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=UTF-8" },
  });
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function onRequestPost(context) {
  const { env, request } = context;
  const { CONTACT_TO, CONTACT_FROM, EMAIL } = env;

  if (!CONTACT_TO || !CONTACT_FROM || !EMAIL) {
    return json({ error: "Contact form is not configured on the server." }, 500);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid JSON payload." }, 400);
  }

  const name = (payload?.name || "").toString().trim();
  const email = (payload?.email || "").toString().trim();
  const message = (payload?.message || "").toString().trim();

  if (!name || !email || !message) {
    return json({ error: "Name, email, and message are required." }, 400);
  }

  if (name.length > 120 || email.length > 320 || message.length > 5000) {
    return json({ error: "Submitted values are too long." }, 400);
  }

  const simpleEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!simpleEmailPattern.test(email)) {
    return json({ error: "Email address is invalid." }, 400);
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");

  const text = [
    "New portfolio contact submission",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    "",
    "Message:",
    message,
  ].join("\n");

  const html = `
    <h2>New portfolio contact submission</h2>
    <p><strong>Name:</strong> ${safeName}</p>
    <p><strong>Email:</strong> ${safeEmail}</p>
    <p><strong>Message:</strong></p>
    <p>${safeMessage}</p>
  `;

  try {
    await EMAIL.send({
      to: CONTACT_TO,
      from: CONTACT_FROM,
      subject: `Portfolio enquiry from ${name}`,
      text,
      html,
      replyTo: [{ email }],
    });
    return json({ ok: true }, 200);
  } catch {
    return json({ error: "Failed to send message." }, 502);
  }
}
