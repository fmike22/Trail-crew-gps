// Edge Function "menestrail-passages" pour le projet Ménestrail UNIQUEMENT.
// Préparer le secret MENESTRAIL_EDITOR_TOKEN dans Edge Functions > Secrets.
// Ne jamais écrire le secret ici, ni partager une clé service_role.
const ORIGIN = "https://fmike22.github.io";
const headers = {
  "Access-Control-Allow-Origin": ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, x-menestrail-token, apikey, authorization",
  "Content-Type": "application/json; charset=utf-8",
  "Vary": "Origin",
};
const reply = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers });

async function tokenMatches(received: string, expected: string): Promise<boolean> {
  const digest = async (value: string) =>
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  const [a, b] = await Promise.all([digest(received), digest(expected)]);
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
  return difference === 0;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== ORIGIN) return reply(403, { error: "Origine interdite" });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, { error: "Méthode interdite" });
  const expected = Deno.env.get("MENESTRAIL_EDITOR_TOKEN") || "";
  const supplied = req.headers.get("x-menestrail-token") || "";
  if (expected.length < 32 || supplied.length < 32 ||
      !(await tokenMatches(supplied, expected))) {
    return reply(403, { error: "Autorisation accompagnateur requise" });
  }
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
