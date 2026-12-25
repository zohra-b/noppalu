"use server";

import { revalidatePath } from "next/cache";
import { getBungalow } from "@/lib/data";
import { getDemande, type Demande } from "@/lib/demandes";
import { envoyerConfirmationPaiement } from "@/lib/emails-demande";
import {
  MOYENS_PAIEMENT,
  confirmationAutomatique,
  aDelaiPaiement
} from "@/lib/reservations-types";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/session";
import { integralRequis, montantAcompte } from "@/lib/acompte";

export type EtatAction = {
  erreur?: string;
  ok?: string;
  attention?: string;
} | null;

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ACTIONS = ["accepter", "refuser", "payee", "annuler", "renvoyer", "acompte"];

type ErreurBase = { code?: string; message?: string };

function messageErreur(error: ErreurBase): string {
  if (error.code === "23P01") {
    return "Ces dates ne sont plus disponibles : un autre blocage les chevauche.";
  }
  if (error.message?.includes("statut_invalide")) {
    return "Cette demande a déjà été traitée. Rechargez la page.";
  }
  if (error.message?.includes("demande_introuvable")) {
    return "Demande introuvable.";
  }
  console.error("Admin : erreur inattendue", error);
  return "L'opération a échoué. Réessayez dans un instant.";
}

// Les calendriers publics sont mis en cache : on les rafraîchit tout de suite
function rafraichirSitePublic() {
  revalidatePath("/[locale]/bungalows", "page");
  revalidatePath("/[locale]/bungalows/[slug]", "page");
  revalidatePath("/[locale]/reservation", "page");
}

// Envoie la confirmation au client et note l'envoi
async function envoyerEtNoter(demande: Demande): Promise<boolean> {
  const studio =
    (await getBungalow(demande.studioSlug))?.nom ?? demande.studioSlug;
  const envoye = await envoyerConfirmationPaiement(demande, studio);

  if (envoye) {
    const { error } = await createAdminClient()
      .from("booking_requests")
      .update({
        [demande.statut === "acompte_recu"
          ? "deposit_confirmation_sent_at"
          : "confirmation_sent_at"]: new Date().toISOString(),
      })
      .eq("id", demande.id);
    if (error) console.error("Admin : envoi non noté", error);
  }
  return envoye;
}

export async function traiterDemande(
  _etat: EtatAction,
  formData: FormData,
): Promise<EtatAction> {
  await requireAdmin(); // toujours en premier : une action est une adresse publique

  const id = String(formData.get("id") ?? "");
  const action = String(formData.get("action") ?? "");
  if (!UUID.test(id) || !ACTIONS.includes(action)) {
    return { erreur: "Requête invalide." };
  }

  const admin = createAdminClient();
  let ok = "";
  let attention: string | undefined;

  try {
    if (action === "accepter") {
      const { error } = await admin.rpc("accepter_demande", { p_id: id });
      if (error) return { erreur: messageErreur(error) };
      ok =
        "Demande acceptée : les dates sont bloquées. Envoyez maintenant le message d'acceptation au client (acompte de 30 % sous 72 h, ou totalité si l'arrivée est dans 3 jours ou moins).";
    } else if (action === "annuler") {
      const { error } = await admin.rpc("annuler_demande", { p_id: id });
      if (error) return { erreur: messageErreur(error) };
      ok =
        "Demande annulée : les dates sont libérées. Pensez à prévenir le client avec le message préparé sur cette page.";
    } else if (action === "refuser") {
      const { data, error } = await admin
        .from("booking_requests")
        .update({ status: "refusee" })
        .eq("id", id)
        .eq("status", "nouvelle")
        .select("id");
      if (error) return { erreur: messageErreur(error) };
      if (!data || data.length === 0) {
        return { erreur: "Cette demande a déjà été traitée. Rechargez la page." };
      }
      ok =
        "Demande refusée. Pensez à prévenir le client avec le message préparé sur cette page.";
        } else if (action === "acompte") {
      const d = await getDemande(id);
      if (
        !d ||
        !d.estimation ||
        !d.accepteeLe ||
        !aDelaiPaiement(d.origine) ||
        integralRequis(d.arrivee, d.accepteeLe)
      ) {
        return { erreur: "Pas d'acompte possible pour cette réservation." };
      }
      const moyenBrut = String(formData.get("moyen") ?? "");
      const { data, error } = await admin
        .from("booking_requests")
        .update({
          status: "acompte_recu",
          deposit_amount: montantAcompte(d.estimation),
          deposit_paid_at: new Date().toISOString(),
          deposit_method: (MOYENS_PAIEMENT as string[]).includes(moyenBrut)
            ? moyenBrut
            : null,
        })
        .eq("id", id)
        .in("status", ["acceptee", "en_attente_paiement"])
        .select("id");
      if (error) return { erreur: messageErreur(error) };
      if (!data || data.length === 0) {
        return { erreur: "Cette demande a déjà été traitée. Rechargez la page." };
      }
            const apres = await getDemande(id);
      if (apres && confirmationAutomatique(apres.origine, apres.email)) {
        if (await envoyerEtNoter(apres)) {
          ok = "Acompte enregistré. La confirmation a été envoyée au client.";
        } else {
          attention =
            "Acompte enregistré, mais l'e-mail n'a pas pu être envoyé. Utilisez « Renvoyer la confirmation ».";
        }
      } else {
        ok = "Acompte enregistré. Envoyez le message préparé sur cette page.";
      }
    } else if (action === "payee") {
      const moyenBrut = String(formData.get("moyen") ?? "");
      const moyen = (MOYENS_PAIEMENT as string[]).includes(moyenBrut)
        ? moyenBrut
        : null;

      const { data, error } = await admin
        .from("booking_requests")
        .update({
          status: "payee",
          paid_at: new Date().toISOString(),
          payment_method: moyen,
        })
        .eq("id", id)
        .in("status", ["acceptee", "en_attente_paiement", "acompte_recu"])
        .select("id");
      if (error) return { erreur: messageErreur(error) };
      if (!data || data.length === 0) {
        return { erreur: "Cette demande ne peut pas être marquée comme payée." };
      }

      const demande = await getDemande(id);
      if (demande && confirmationAutomatique(demande.origine, demande.email)) {
        if (await envoyerEtNoter(demande)) {
          ok = "Paiement enregistré. L'e-mail de confirmation a été envoyé au client.";
        } else {
          attention =
            "Paiement enregistré, mais l'e-mail de confirmation n'a pas pu être envoyé. Utilisez « Renvoyer la confirmation ».";
        }
      } else {
        ok =
          "Paiement enregistré. Aucun e-mail automatique pour cette réservation : utilisez le message de confirmation préparé sur cette page si besoin.";
      }
    } else {
      // renvoyer
      const demande = await getDemande(id);
      if (!demande || !["payee", "acompte_recu"].includes(demande.statut)) {
        return {
          erreur: "Seule une demande payée peut recevoir la confirmation.",
        };
      }
      if (!confirmationAutomatique(demande.origine, demande.email)) {
        return {
          erreur:
            "Pas d'envoi automatique pour cette réservation (Booking, Airbnb ou adresse e-mail absente) : utilisez le message préparé sur cette page.",
        };
      }
      if (!(await envoyerEtNoter(demande))) {
        return { erreur: "L'envoi a échoué. Réessayez dans un instant." };
      }
      ok = "Confirmation envoyée au client.";
    }
  } catch (e) {
    console.error("Admin : échec du traitement d'une demande", e);
    return { erreur: "L'opération a échoué. Réessayez dans un instant." };
  }

  rafraichirSitePublic();
  revalidatePath("/admin/demandes");
  revalidatePath("/admin/reservations");
  revalidatePath(`/admin/demandes/${id}`);
  return { ok, attention };
}