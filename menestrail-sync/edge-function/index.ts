// Edge Function "menestrail-passages" pour le projet Ménestrail UNIQUEMENT.
// Mode collaboratif libre explicitement choisi : toute personne connaissant le lien public peut modifier les passages.
// La clé service_role reste uniquement disponible dans l'environnement serveur Supabase.
const ORIGIN = "https://fmike22.github.io";
const headers = {
  "Access-Control-Allow-Origin": ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, apikey, authorization",
  "Content-Type": "application/json; charset=utf-8",
  "Vary": "Origin",
};
const reply = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers });

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== ORIGIN) return reply(403, { error: "Origine interdite" });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, { error: "Méthode interdite" });
  const length = Number(req.headers.get("content-length") || 0);
  if (length > 2048) return reply(413, { error: "Requête trop volumineuse" });
  let body: Record<string, unknown>;
  try {
    body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body))
      return reply(400, { error: "Requête incorrecte" });
  } catch {
    return reply(400, { error: "JSON incorrect" });
  }
  const km = body.km;
  const runner = body.runner_id;
  const action = body.action;
  if (!Number.isInteger(km) || (km as number) < 2 || (km as number) > 56 ||
      (km as number) % 2 !== 0 ||
      !["gurvan", "tom", "romain"].includes(String(runner)) ||
      !["set", "undo"].includes(String(action))) {
    return reply(400, { error: "Passage invalide" });
  }
  const reporter = typeof body.reported_by === "string"
    ? body.reported_by.trim().slice(0, 36) : "accompagnateur";
  if (!reporter) return reply(400, { error: "Nom de l'accompagnateur manquant" });

  const base = Deno.env.get("SUPABASE_URL");
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!base || !secret) return reply(500, { error: "Configuration serveur incomplète" });
  const table = new URL("/rest/v1/menestrail_passages", base);
  const restHeaders = {
    "apikey": secret,
    "Authorization": `Bearer ${secret}`,
  };
  if (action === "undo") {
    table.searchParams.set("km", `eq.${km}`);
    table.searchParams.set("runner_id", `eq.${runner}`);
    const response = await fetch(table, { method: "DELETE", headers: restHeaders });
    if (!response.ok) return reply(502, { error: "Annulation non enregistrée" });
    return reply(200, { ok: true, km, runner_id: runner, action });
  }
  const timestamp = new Date().toISOString();
  const response = await fetch(table, {
    method: "POST",
    headers: {
      ...restHeaders,
      "Content-Type": "application/json",
      "Prefer": "resolution=merge-duplicates,return=representation",
    },
    body: JSON.stringify({
      km,
      runner_id: runner,
      reported_by: reporter,
      observed_at: timestamp,
      updated_at: timestamp,
    }),
  });
  if (!response.ok) return reply(502, { error: "Passage non enregistré" });
  return reply(200, { ok: true, km, runner_id: runner, action, observed_at: timestamp });
});
