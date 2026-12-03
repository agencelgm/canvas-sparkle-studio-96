// Non-qualifies : envoyes a un workflow GHL dedie (invitation au webinaire gratuit par email).
// Ce n'est PAS le webhook des prospects qualifies : aucune tache d'appel, aucun evenement Facebook.
const NQ_INVITE_WEBHOOK_URL =
  "https://services.leadconnectorhq.com/hooks/bYBrfkNK5nfKneUURhX9/webhook-trigger/3ffc16f6-682f-4913-b238-590757aeac6a";

export async function notifyNqInvite(
  action: "inviter" | "offre_acceptee",
  contact: { first_name?: unknown; last_name?: unknown; email?: unknown; phone?: unknown },
): Promise<void> {
  try {
    const res = await fetch(NQ_INVITE_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        first_name: String(contact.first_name ?? ""),
        last_name: String(contact.last_name ?? ""),
        email: String(contact.email ?? ""),
        phone: String(contact.phone ?? ""),
      }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) console.error("NQ invite", res.status);
  } catch (e) {
    console.error("NQ invite", e);
  }
}
