export const TAUX_ACOMPTE = 30; // en %
export const JOURS_INTEGRAL = 3; // à 3 jours ou moins : 100 %

/** 30 % arrondis aux 500 FCFA supérieurs. */
export function montantAcompte(total: number): number {
  return Math.min(total, Math.ceil((total * TAUX_ACOMPTE) / 50_000) * 500);
}

export function integralRequis(arrivee: string, accepteeLe: string): boolean {
  const jours =
    (Date.parse(arrivee) - Date.parse(accepteeLe.slice(0, 10))) / 86_400_000;
  return jours <= JOURS_INTEGRAL;
}

/** La veille de l'arrivée à 23 h 59 (heure du Sénégal = UTC). */
export function finDeLaVeille(arrivee: string): Date {
  return new Date(Date.parse(arrivee) - 60_000);
}