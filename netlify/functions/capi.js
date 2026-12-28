// Netlify Function: reenvia eventos da presell pro Meta via Conversions API (CAPI).
// O token fica na variavel de ambiente CAPI_TOKEN do Netlify (nunca no codigo).
// Dedup: a pagina envia o mesmo event_id pro pixel (fbq) e pra ca.
export default async (req) => {
  if (req.method !== "POST") {
    return new Response("method not allowed", { status: 405 });
  }
  const token = process.env.CAPI_TOKEN;
  if (!token) {
    // Sem token configurado: nao quebra a pagina, so nao envia.
    return Response.json({ ok: false, error: "CAPI_TOKEN ausente" });
  }
  let body;
  try {
    body = await req.json();
  } catch {
    return new Response("bad json", { status: 400 });
  }
  const { event_name, event_id, event_source_url, custom_data, fbp, fbc } = body || {};
  if (!event_name) return new Response("missing event_name", { status: 400 });

  const ip =
    req.headers.get("x-nf-client-connection-ip") ||
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "";
  const user_data = {
    client_ip_address: ip,
    client_user_agent: req.headers.get("user-agent") || "",
  };
  if (fbp) user_data.fbp = fbp;
  if (fbc) user_data.fbc = fbc;

  const payload = {
    data: [
      {
        event_name,
        event_time: Math.floor(Date.now() / 1000),
        action_source: "website",
        event_source_url: event_source_url || "https://resina-extreme-info.netlify.app/",
        ...(event_id ? { event_id } : {}),
        user_data,
        ...(custom_data && Object.keys(custom_data).length ? { custom_data } : {}),
      },
    ],
  };
  if (process.env.CAPI_TEST_CODE) payload.test_event_code = process.env.CAPI_TEST_CODE;

  try {
    const r = await fetch(
      `https://graph.facebook.com/v21.0/2052696922066115/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const txt = await r.text();
    return Response.json({ ok: r.ok, meta: txt.slice(0, 300) });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) });
  }
};
