import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { notifyNqInvite } from "../_shared/nqInvite.ts";

const Body = z.object({
  email: z.string().trim().email().max(255),
});

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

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

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const pendingStatus = "ghl_status.is.null,ghl_status.neq.held";

  const { data: row, error } = await supabase
    .from("qualification_submissions")
    .select("id, name, email, phone")
    .eq("source_page", "cabinets-comptables")
    .eq("eligibility_status", "nurture")
    .eq("email", parsed.data.email)
    .gte("created_at", tenMinutesAgo)
    .or(pendingStatus)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Cabinet NQ invite lookup", error);
    return json({ error: "Recherche impossible" }, 500);
  }
  if (!row) return json({ ok: false });

  const { data: updated, error: updateError } = await supabase
    .from("qualification_submissions")
    .update({ ghl_status: "held", fb_status: "skipped_not_qualified" })
    .eq("id", row.id)
    .or(pendingStatus)
    .select("id")
    .maybeSingle();

  if (updateError) {
    console.error("Cabinet NQ invite update", updateError);
    return json({ error: "Mise à jour impossible" }, 500);
  }
  if (!updated) return json({ ok: false });

  const nameParts = String(row.name ?? "").trim().split(/\s+/).filter(Boolean);
  await notifyNqInvite("inviter", {
    first_name: nameParts[0] ?? "",
    last_name: nameParts.slice(1).join(" "),
    email: row.email,
    phone: row.phone,
  });

  return json({ ok: true });
});
