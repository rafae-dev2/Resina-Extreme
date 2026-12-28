// Netlify Function: lead — guarda os leads do formulário da presell (Netlify Blobs)
const { getStore } = require("@netlify/blobs");

function json(status, obj) {
  return { statusCode: status, headers: { "content-type": "application/json" }, body: JSON.stringify(obj) };
}

exports.handler = async function (event) {
  const readKey = process.env.LEAD_READ_KEY;
  const q = event.queryStringParameters || {};

  if (event.httpMethod === "POST") {
    const ref = event.headers.referer || event.headers.origin || "";
    if (ref && !ref.includes("resina-extreme-info.netlify.app")) return json(403, { ok: false });
    let b;
    try { b = JSON.parse(event.body || "{}"); } catch (e) { return json(400, { ok: false }); }
    if (b.bot_field) return json(200, { ok: true });
    const nome = String(b.nome || "").slice(0, 80).trim();
    const whatsapp = String(b.whatsapp || "").replace(/\D/g, "").slice(0, 13);
    const cep = String(b.cep || "").replace(/\D/g, "").slice(0, 8);
    if (nome.length < 2 || whatsapp.length < 10 || cep.length !== 8) return json(422, { ok: false });
    const lead = {
      nome: nome,
      whatsapp: whatsapp,
      cep: cep,
      cidade: String(b.cidade || "").slice(0, 60),
      uf: String(b.uf || "").slice(0, 2).toUpperCase(),
      cobertura: ["sim", "nao", "indefinido"].indexOf(b.cobertura) >= 0 ? b.cobertura : "indefinido",
      pagina: String(b.pagina || "").slice(0, 200),
      criado_em: new Date().toISOString()
    };
    try {
      const store = getStore({ name: "leads-resina", siteID: "ef33d328-7c47-4a35-a502-e794adcbb028", token: process.env.NETLIFY_BLOBS_TOKEN });
      const id = lead.criado_em.replace(/[:.]/g, "-") + "_" + whatsapp;
      await store.setJSON(id, lead);
      return json(200, { ok: true, id: id });
    } catch (e) {
      return json(500, { ok: false, erro: "storage" });
    }
  }

  if (event.httpMethod === "GET") {
    if (!readKey || q.key !== readKey) return json(401, { ok: false });
    try {
      const store = getStore({ name: "leads-resina", siteID: "ef33d328-7c47-4a35-a502-e794adcbb028", token: process.env.NETLIFY_BLOBS_TOKEN });
      const lista = await store.list();
      const leads = [];
      for (const bl of lista.blobs) {
        const v = await store.get(bl.key, { type: "json" });
        if (v) leads.push(Object.assign({ id: bl.key }, v));
      }
      leads.sort(function (a, b) { return a.criado_em < b.criado_em ? 1 : -1; });
      return json(200, { ok: true, total: leads.length, leads: leads });
    } catch (e) {
      return json(500, { ok: false, erro: "storage" });
    }
  }

  if (event.httpMethod === "DELETE") {
    if (!readKey || q.key !== readKey) return json(401, { ok: false });
    if (q.id) {
      try { await getStore({ name: "leads-resina", siteID: "ef33d328-7c47-4a35-a502-e794adcbb028", token: process.env.NETLIFY_BLOBS_TOKEN }).delete(q.id); } catch (e) {}
    }
    return json(200, { ok: true });
  }

  return json(405, { ok: false });
};
