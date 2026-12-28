// Netlify Function: reenvia eventos da presell pro Meta via Conversions API (CAPI).
// O token fica na variavel de ambiente CAPI_TOKEN do Netlify (nunca no codigo).
// Dedup: a pagina envia o mesmo event_id pro pixel (fbq) e pra ca.
const PIXEL_ID = "2052696922066115";

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "method not allowed" };
  }
  const json = (obj) => ({
    statusCode: 200,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(obj),
  });
  const token = process.env.CAPI_TOKEN;
  if (!token) return json({ ok: false, error: "CAPI_TOKEN ausente" });

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, body: "bad json" };
  }
  const { event_name, event_id, event_source_url, custom_data, fbp, fbc } = body;
  if (!event_name) return { statusCode: 400, body: "missing event_name" };

  const h = event.headers || {};
  const ip =
    h["x-nf-client-connection-ip"] ||
    (h["x-forwarded-for"] || "").split(",")[0].trim() ||
    "";
  const user_data = {
    client_ip_address: ip,
    client_user_agent: h["user-agent"] || "",
  };
  if (fbp) user_data.fbp = fbp;
  if (fbc) user_data.fbc = fbc;

  const payload = {
    data: [
      {
        event_name,
        event_time: Math.floor(Date.now() / 1000),
        action_source: "website",
        event_source_url:
          event_source_url || "https://resina-extreme-info.netlify.app/",
        ...(event_id ? { event_id } : {}),
        user_data,
        ...(custom_data && Object.keys(custom_data).length
          ? { custom_data }
          : {}),
      },
    ],
  };
  if (process.env.CAPI_TEST_CODE) payload.test_event_code = process.env.CAPI_TEST_CODE;

  try {
    const r = await fetch(
      `https://graph.facebook.com/v21.0/${PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const txt = await r.text();
    return json({ ok: r.ok, meta: txt.slice(0, 300) });
  } catch (e) {
    return json({ ok: false, error: String(e) });
  }
};
