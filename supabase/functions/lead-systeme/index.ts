import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

// Page "Testez le systeme" (pub 2027).
// - TOUS les contacts partent dans GoHighLevel (qualifies et non qualifies), avec leurs reponses.
// - Facebook "Lead" (API conversions) : uniquement si la personne dit OUI a la question des 100 000 FCFA.
// Secrets : GHL_WEBHOOK_URL_SYSTEME (webhook entrant du workflow GHL), FACEBOOK_CAPI_TOKEN (deja en place).

const PIXEL_ID = "673688814007270";
const yn = z.enum(["oui", "non"]);

const Body = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(6).max(30),
  email: z.string().trim().email().max(255),
  company: z.string().trim().min(1).max(160),
  decisionMaker: yn,
  othersToConsult: yn,
  teamSize: z.enum(["1", "2-5", "6-10", "11-25", "25+"]),
  monthlyRevenue: z.enum(["moins_1m", "1m_5m", "5m_20m", "plus_20m"]),
  activity: z.string().trim().min(5).max(600),
  canPaySalary: yn,
  pageUrl: z.string().trim().max(1000).optional().default(""),
  utm: z.record(z.string().max(300)).optional().default({}),
  fbp: z.string().max(200).optional(),
  fbc: z.string().max(400).optional(),
});

const revenueLabel: Record<string, string> = {
  moins_1m: "Moins de 1 million FCFA",
  "1m_5m": "1 à 5 millions FCFA",
  "5m_20m": "5 à 20 millions FCFA",
  plus_20m: "Plus de 20 millions FCFA",
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const sha = async (v: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v.trim().toLowerCase()))))
    .map((b) => b.toString(16).padStart(2, "0")).join("");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let parsed;
  try {
    parsed = Body.safeParse(await req.json());
  } catch {
    return json({ error: "JSON invalide" }, 400);
  }
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  const d = parsed.data;

  const qualified = d.canPaySalary === "oui";
  const submissionId = crypto.randomUUID();
  const fullName = `${d.firstName} ${d.lastName}`.trim();

  const tags = [
    "experience-pub-2027-formulaire",
    qualified ? "pub2027-qualifie" : "pub2027-non-qualifie",
    d.decisionMaker === "oui" ? "pub2027-decideur" : "pub2027-non-decideur",
  ];

  // 1) GoHighLevel : tout le monde.
  let ghlStatus = "skipped_no_secret";
  const url = Deno.env.get("GHL_WEBHOOK_URL_SYSTEME");
  if (url) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: d.firstName,
          last_name: d.lastName,
          full_name: fullName,
          email: d.email,
          phone: d.phone,
          company_name: d.company,
          source: "pub-2027-systeme",
          source_contact: qualified ? "Pub 2027 - Qualifié" : "Pub 2027 - Non qualifié",
          decideur_principal: d.decisionMaker,
          autres_personnes_a_consulter: d.othersToConsult,
          taille_equipe: d.teamSize,
          chiffre_affaires_mensuel: revenueLabel[d.monthlyRevenue],
          secteur_activite: d.activity,
          peut_payer_100000: d.canPaySalary,
          qualifie: qualified ? "oui" : "non",
          fb_qualifie: qualified ? "oui" : "non",
          tags,
          page_url: d.pageUrl,
          submission_id: submissionId,
          ...d.utm,
        }),
      });
      ghlStatus = res.ok ? "sent" : `error_${res.status}`;
      if (!res.ok) console.error("GHL", res.status, await res.text());
    } catch (e) {
      console.error("GHL fetch", e);
      ghlStatus = "error_network";
    }
  } else {
    console.error("GHL_WEBHOOK_URL_SYSTEME manquant");
  }

  // 2) Facebook "Lead" : uniquement les qualifies.
  let fbStatus = "skipped_not_qualified";
  const fbEventId = qualified ? `lead-systeme-${submissionId}` : null;
  const token = Deno.env.get("FACEBOOK_CAPI_TOKEN");
  if (qualified && !token) fbStatus = "error_missing_token";
  if (qualified && token) {
    try {
      const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
      const userData: Record<string, unknown> = {
        client_user_agent: req.headers.get("user-agent") ?? undefined,
        em: [await sha(d.email)],
        ph: [await sha(d.phone.replace(/[^\d]/g, ""))],
        fn: [await sha(d.firstName)],
        ln: [await sha(d.lastName)],
      };
      if (ip) userData.client_ip_address = ip;
      if (d.fbp) userData.fbp = d.fbp;
      if (d.fbc) userData.fbc = d.fbc;
      const res = await fetch(`https://graph.facebook.com/v21.0/${PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: [{
          event_name: "Lead", event_time: Math.floor(Date.now() / 1000), event_id: fbEventId,
          event_source_url: d.pageUrl || "https://agencelgm.com/testez-le-systeme", action_source: "website", user_data: userData,
        }] }),
      });
      fbStatus = res.ok ? "sent" : `error_${res.status}`;
      if (!res.ok) console.error("CAPI", res.status, await res.text());
    } catch (e) {
      console.error("CAPI fetch", e);
      fbStatus = "error_network";
    }
  }

  // Si GHL n'a pas recu le contact, on le dit : la personne ne doit pas croire que c'est envoye.
  if (ghlStatus !== "sent") return json({ error: "Envoi impossible", ghl: ghlStatus }, 502);
  return json({ id: submissionId, qualified, fbEventId, fb: fbStatus });
});
