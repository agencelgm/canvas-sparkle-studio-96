import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

// Promo "site internet a 47 000 F" (Cote d'Ivoire, janvier 2027), page /offre-site-internet.
// - Chaque demande est d'abord enregistree en base (demandes_services, pack "promo-47000").
// - Puis elle part dans GoHighLevel (sous-compte LGM) par le webhook entrant du secret GHL_WEBHOOK_URL_SITE47000.
// - Facebook : evenement "SubmitApplication" (API conversions), distinct de CompleteRegistration (webinaire)
//   et de Lead (agence, "Testez le systeme"), pour que les audiences ne se melangent pas.
//   Seules les personnes pretes cette semaine envoient le formulaire, donc toutes les demandes comptent.
// Secrets : GHL_WEBHOOK_URL_SITE47000 (a creer), FACEBOOK_CAPI_TOKEN (deja en place).

const PIXEL_ID = "673688814007270";

const Body = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(8).max(30),
  email: z.union([z.string().trim().email().max(255), z.literal("")]).optional().default(""),
  company: z.string().trim().min(2).max(160),
  activity: z.string().trim().min(5).max(800),
  city: z.string().trim().min(2).max(160),
  clientsNeed: z.string().trim().min(5).max(800),
  assets: z.string().trim().max(800).optional().default(""),
  readyThisWeek: z.literal("oui"),
  pageUrl: z.string().trim().max(1000).optional().default(""),
  utm: z.record(z.string().max(300)).optional().default({}),
  fbp: z.string().max(200).optional(),
  fbc: z.string().max(400).optional(),
});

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

  const id = crypto.randomUUID();
  const fullName = `${d.firstName} ${d.lastName}`.trim();
  const fbEventId = `site47000-${id}`;

  // 0) Base d'abord, pour ne jamais perdre une demande.
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const reponses = {
    entreprise: d.company,
    activite: d.activity,
    ville: d.city,
    besoin_clients: d.clientsNeed,
    logo_photos_facebook: d.assets,
    pret_cette_semaine: d.readyThisWeek,
    page_url: d.pageUrl,
    utm: d.utm,
    submission_id: id,
  };
  const { error: dbError } = await supabase.from("demandes_services").insert({
    id,
    type: "site",
    pack_selectionne: "promo-47000",
    reponses,
    nom: fullName,
    whatsapp: d.phone,
    email: d.email,
  });
  if (dbError) console.error("DB demandes_services", dbError);

  // 1) GoHighLevel.
  let ghl = "skipped_no_secret";
  const url = Deno.env.get("GHL_WEBHOOK_URL_SITE47000");
  if (url) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: d.firstName,
          last_name: d.lastName,
          full_name: fullName,
          phone: d.phone,
          email: d.email,
          company_name: d.company,
          city: d.city,
          source: "promo-site-47000",
          offre_dorigine: "Promo site 47 000 F (pub)",
          secteur_activite: d.activity,
          besoin_clients: d.clientsNeed,
          logo_photos_facebook: d.assets,
          pret_cette_semaine: d.readyThisWeek,
          tags: ["pub-site-47000", "pret-cette-semaine"],
          page_url: d.pageUrl,
          submission_id: id,
          ...d.utm,
        }),
      });
      ghl = res.ok ? "sent" : `error_${res.status}`;
      if (!res.ok) console.error("GHL", res.status, await res.text());
    } catch (e) {
      console.error("GHL fetch", e);
      ghl = "error_network";
    }
  } else {
    console.error("GHL_WEBHOOK_URL_SITE47000 manquant");
  }

  // 2) Facebook SubmitApplication (meme identifiant que le pixel navigateur).
  let fb = "skipped_no_token";
  const token = Deno.env.get("FACEBOOK_CAPI_TOKEN");
  if (token) {
    try {
      const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
      const userData: Record<string, unknown> = {
        client_user_agent: req.headers.get("user-agent") ?? undefined,
        ph: [await sha(d.phone.replace(/[^\d]/g, ""))],
        fn: [await sha(d.firstName)],
        ln: [await sha(d.lastName)],
        country: [await sha("ci")],
      };
      if (d.email) userData.em = [await sha(d.email)];
      if (ip) userData.client_ip_address = ip;
      if (d.fbp) userData.fbp = d.fbp;
      if (d.fbc) userData.fbc = d.fbc;
      const res = await fetch(`https://graph.facebook.com/v21.0/${PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: [{
          event_name: "SubmitApplication",
          event_time: Math.floor(Date.now() / 1000),
          event_id: fbEventId,
          event_source_url: d.pageUrl || "https://agencelgm.com/offre-site-internet",
          action_source: "website",
          user_data: userData,
          custom_data: { content_name: "Promo site 47000" },
        }] }),
      });
      fb = res.ok ? "sent" : `error_${res.status}`;
      if (!res.ok) console.error("CAPI", res.status, await res.text());
    } catch (e) {
      console.error("CAPI fetch", e);
      fb = "error_network";
    }
  }

  if (dbError && ghl !== "sent") return json({ error: "Envoi impossible", ghl }, 502);
  return json({ id, fbEventId, ghl, fb, db: dbError ? "error" : "ok" });
});
