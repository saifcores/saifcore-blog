const hits = new Map<string, number[]>();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < 60 * 60 * 1000);
  if (recent.length >= 5) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function mailgunBase(region: string): string {
  return region === "eu" ? "https://api.eu.mailgun.net" : "https://api.mailgun.net";
}

function configured() {
  const key = process.env.MAILGUN_API_KEY?.trim();
  const domain = process.env.MAILGUN_DOMAIN?.trim();
  const list = process.env.MAILGUN_LIST?.trim();
  const from = process.env.MAILGUN_FROM?.trim();
  const region = process.env.MAILGUN_REGION?.trim().toLowerCase() || "us";
  if (!key || !domain || !list || !from) return null;
  if (region !== "us" && region !== "eu") return null;
  return { key, domain, list, from, region };
}

export async function POST(request: Request) {
  let body: { email?: string; locale?: string; company?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  if (body.company) {
    return Response.json({ ok: true });
  }

  const email = body.email?.trim() ?? "";
  if (!EMAIL.test(email)) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return Response.json({ ok: false, error: "unavailable" }, { status: 429 });
  }

  const config = configured();
  if (!config) {
    return Response.json({ ok: false, error: "unavailable" }, { status: 503 });
  }

  const locale = body.locale === "fr" ? "fr" : "en";
  const auth = `Basic ${Buffer.from(`api:${config.key}`).toString("base64")}`;
  const base = mailgunBase(config.region);

  const member = await fetch(
    `${base}/v3/lists/${encodeURIComponent(config.list)}/members`,
    {
      method: "POST",
      headers: {
        Authorization: auth,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        address: email,
        subscribed: "yes",
        upsert: "yes",
      }),
    },
  );

  if (!member.ok) {
    return Response.json({ ok: false, error: "unavailable" }, { status: 502 });
  }

  const subject =
    locale === "fr"
      ? "Confirmation — SAIFCORE Blog"
      : "Confirmation — SAIFCORE Blog";
  const text =
    locale === "fr"
      ? `Nous avons bien reçu ${email} pour le journal SAIFCORE (édition française). Un essai par mois. Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.`
      : `We received ${email} for the SAIFCORE journal (English edition). One essay a month. If you did not ask for this, ignore this message.`;

  const message = await fetch(`${base}/v3/${config.domain}/messages`, {
    method: "POST",
    headers: {
      Authorization: auth,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      from: config.from,
      to: email,
      subject,
      text,
    }),
  });

  if (!message.ok) {
    return Response.json({ ok: false, error: "unavailable" }, { status: 502 });
  }

  return Response.json({ ok: true, email });
}
