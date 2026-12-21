import { useEffect, useState } from "react";
import { Building2, Calendar, Mail, MessageCircle, Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/admin/AdminLayout";
import type { Tables } from "@/integrations/supabase/types";

type SystemeSubmission = Tables<"systeme_test_submissions">;

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const waLink = (phone: string) => `https://wa.me/${phone.replace(/[^\d]/g, "")}`;

const AdminSystemeTest = () => {
  const [rows, setRows] = useState<SystemeSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<SystemeSubmission | null>(null);

  useEffect(() => {
    supabase
      .from("systeme_test_submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) console.error("Error fetching systeme_test_submissions:", error);
        else setRows(data ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <AdminLayout>
      <div>
        <h1 className="mb-2 text-3xl font-bold text-foreground">Test système</h1>
        <p className="mb-8 text-sm text-muted-foreground">
          Inscrits sur la page « Testez le système », du plus récent au plus ancien.
        </p>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
          </div>
        ) : rows.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            Aucune inscription enregistrée pour le moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              {rows.map((row) => (
                <div
                  key={row.id}
                  onClick={() => setSelected(row)}
                  className={`cursor-pointer rounded-lg border bg-card p-4 transition-colors ${
                    selected?.id === row.id ? "border-primary" : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="mb-1 flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-foreground">{row.full_name}</h3>
                    <span className="shrink-0 text-xs text-muted-foreground">{formatDate(row.created_at)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {row.company} · {row.phone}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    <span
                      className={`rounded px-2 py-0.5 font-medium ${
                        row.qualified
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {row.qualified ? "Qualifié (100k+)" : "Non qualifié"}
                    </span>
                    {row.ghl_status && (
                      <span className="rounded bg-muted px-2 py-0.5 text-muted-foreground">
                        GHL : {row.ghl_status}
                      </span>
                    )}
                    {row.hub_task_status && (
                      <span className="rounded bg-muted px-2 py-0.5 text-muted-foreground">
                        Planificateur : {row.hub_task_status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {selected ? (
              <div className="sticky top-8 h-fit rounded-xl border border-border bg-card p-6">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-foreground">{selected.full_name}</h2>
                  <span
                    className={`rounded px-2.5 py-1 text-xs font-medium ${
                      selected.qualified
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {selected.qualified ? "Qualifié" : "Non qualifié"}
                  </span>
                </div>

                <div className="mb-6 space-y-2.5 text-sm text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <Building2 className="h-4 w-4 shrink-0" />
                    <span className="text-foreground">{selected.company}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0" />
                    <a href={`tel:${selected.phone}`} className="hover:text-primary">{selected.phone}</a>
                    <a
                      href={waLink(selected.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-400 hover:bg-emerald-500/25"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 shrink-0" />
                    <a href={`mailto:${selected.email}`} className="hover:text-primary">{selected.email}</a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 shrink-0" />
                    <span>{formatDate(selected.created_at)}</span>
                  </div>
                </div>

                <dl className="space-y-3 border-t border-border pt-4 text-sm">
                  <div>
                    <dt className="text-muted-foreground">Activité</dt>
                    <dd className="text-foreground">{selected.activity}</dd>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <dt className="text-muted-foreground">Décideur principal</dt>
                      <dd className="capitalize text-foreground">{selected.decision_maker}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Autres à consulter</dt>
                      <dd className="capitalize text-foreground">{selected.others_to_consult}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Taille de l'équipe</dt>
                      <dd className="text-foreground">{selected.team_size}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">CA mensuel</dt>
                      <dd className="text-foreground">{selected.monthly_revenue}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Peut payer 100 000 FCFA</dt>
                      <dd className="capitalize text-foreground">{selected.can_pay_salary}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Envois</dt>
                      <dd className="text-foreground">
                        GHL: {selected.ghl_status || "—"} · FB: {selected.fb_status || "—"} · Planificateur: {selected.hub_task_status || "—"}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-card p-6 text-muted-foreground">
                Sélectionnez une inscription pour voir les détails
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminSystemeTest;