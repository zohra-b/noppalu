import type { Demande } from "@/lib/demandes";
import { aDelaiPaiement } from "@/lib/reservations-types";
import { ajouterJours, nombreNuits } from "@/lib/sejour";

/** Nombre de jours d'avance pour le rappel d'arrivée. */
export const RAPPEL_JOURS = 2;

/** Rappel du solde : J-3, ou J-7 si la réservation a été faite plus de 30 jours à l'avance. */
export const RAPPEL_SOLDE_JOURS = 3;
export const RAPPEL_SOLDE_JOURS_ANTICIPE = 7;
export const SEUIL_ANTICIPE_JOURS = 30;

const parArrivee = (a: Demande, b: Demande) =>
  a.arrivee < b.arrivee ? -1 : a.arrivee > b.arrivee ? 1 : 0;

/** Réservations acceptées ou payées qui arrivent aujourd'hui ou dans les prochains jours, par arrivée croissante. */
export function arriveesProches(
  demandes: Demande[],
  aujourdhui: string,
  jours: number = RAPPEL_JOURS,
): Demande[] {
  const limite = ajouterJours(aujourdhui, jours);
  return demandes
    .filter(
      (d) =>
        (d.statut === "acceptee" ||
          d.statut === "en_attente_paiement" ||
          d.statut === "acompte_recu" ||
          d.statut === "payee") &&
        d.arrivee >= aujourdhui &&
        d.arrivee <= limite,
    )
    .sort(parArrivee);
}

/** Vrai s'il est temps de rappeler au client de payer le solde. */
export function soldeARappeler(d: Demande, aujourdhui: string): boolean {
  if (d.statut !== "acompte_recu" || !aDelaiPaiement(d.origine)) return false;
  if (d.arrivee < aujourdhui) return false;
  const reserveeLe = (d.accepteeLe ?? d.creeeLe).slice(0, 10);
  const avance =
    nombreNuits(reserveeLe, d.arrivee) > SEUIL_ANTICIPE_JOURS
      ? RAPPEL_SOLDE_JOURS_ANTICIPE
      : RAPPEL_SOLDE_JOURS;
  return nombreNuits(aujourdhui, d.arrivee) <= avance;
}

export function soldesARappeler(
  demandes: Demande[],
  aujourdhui: string,
): Demande[] {
  return demandes.filter((d) => soldeARappeler(d, aujourdhui)).sort(parArrivee);
}

/** Vrai si l'e-mail du matin doit (encore) te signaler ce solde. */
export function rappelSoldeDu(d: Demande, aujourdhui: string): boolean {
  if (!soldeARappeler(d, aujourdhui)) return false;
  if (!d.rappelSoldeLe) return true; // premier rappel
  // Second rappel à J-3, si le premier datait d'avant J-3
  return (
    nombreNuits(aujourdhui, d.arrivee) <= RAPPEL_SOLDE_JOURS &&
    nombreNuits(d.rappelSoldeLe.slice(0, 10), d.arrivee) > RAPPEL_SOLDE_JOURS
  );
}