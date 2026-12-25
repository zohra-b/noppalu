import { finDeLaVeille, montantAcompte } from "@/lib/acompte";
import { enEuros, formaterEuros, formaterFcfa } from "@/lib/monnaie";
import type { CoordonneesMessage } from "@/lib/messages-demande";

export type Solde = { acompte: number; reste: number };

const montant = (n: number, l: string) =>
  `${formaterFcfa(n, l)} (${formaterEuros(enEuros(n), l)})`;

const veille = (arrivee: string, l: string) =>
  new Intl.DateTimeFormat(l, { dateStyle: "long", timeZone: "UTC" }).format(
    finDeLaVeille(arrivee),
  );

export function texteReglement(
  l: string,
  total: number | null,
  arrivee: string,
  integral: boolean,
): string {
  const t = total !== null ? montant(total, l) : "[montant]";
  const a = total !== null ? montant(montantAcompte(total), l) : "[acompte]";
  const s =
    total !== null ? montant(total - montantAcompte(total), l) : "[solde]";
  const v = veille(arrivee, l);

  if (l === "en") {
    return integral
      ? `Total amount: ${t}, to be paid in full no later than ${v}.`
      : `Total amount: ${t}.\n– 30% deposit: ${a}, within 72 hours\n– Balance: ${s}, no later than ${v}`;
  }
  if (l === "es") {
    return integral
      ? `Importe total: ${t}, a pagar íntegramente a más tardar el ${v}.`
      : `Importe total: ${t}.\n– Anticipo del 30 %: ${a}, en un plazo de 72 h\n– Saldo: ${s}, a más tardar el ${v}`;
  }
  return integral
    ? `Montant du séjour : ${t}, à régler en totalité au plus tard le ${v}.`
    : `Montant du séjour : ${t}.\n– Acompte de 30 % : ${a}, sous 72 h\n– Solde : ${s}, au plus tard le ${v}`;
}

export function texteConfirmationAcompte(
  l: string,
  solde: Solde,
  arrivee: string,
  p: CoordonneesMessage | null,
): string {
  const a = montant(solde.acompte, l);
  const s = montant(solde.reste, l);
  const v = veille(arrivee, l);
  const moyens = [
    p?.wave && `– Wave : ${p.wave}`,
    p?.iban && `– IBAN : ${p.iban} (${p.titulaire ?? ""})`,
    p?.paypal && `– PayPal : ${p.paypal}`,
  ]
    .filter(Boolean)
    .join("\n");

  const texte =
    l === "en"
      ? `Thank you! We have received your deposit of ${a} and your booking is confirmed.\nThe balance of ${s} is due no later than ${v}. Bank transfers can take a few days.`
      : l === "es"
        ? `¡Gracias! Hemos recibido tu anticipo de ${a} y tu reserva está confirmada.\nEl saldo de ${s} debe abonarse a más tardar el ${v}. Una transferencia puede tardar unos días.`
        : `Merci ! Nous avons bien reçu votre acompte de ${a} : votre réservation est confirmée.\nLe solde de ${s} est à régler au plus tard le ${v}. Un virement peut prendre quelques jours.`;

  return moyens ? `${texte}\n${moyens}` : texte;
}

export function messageRappelSolde(
  l: string,
  d: {
    nom: string | null;
    studio: string;
    arrivee: string;
    reste: number;
    paiement: CoordonneesMessage | null;
  },
): { sujet: string; texte: string } {
  const s = montant(d.reste, l);
  const v = veille(d.arrivee, l);
  const nom = d.nom ? ` ${d.nom}` : "";
  const p = d.paiement;
  const moyens = [
    p?.wave && `– Wave : ${p.wave}`,
    p?.iban && `– IBAN : ${p.iban} (${p.titulaire ?? ""})`,
    p?.paypal && `– PayPal : ${p.paypal}`,
  ].filter((x): x is string => Boolean(x));

  const t =
    l === "en"
      ? {
          sujet: "Casa Noppalu - See you soon!",
          debut: `Hello${nom},\n\nWe look forward to welcoming you to studio ${d.studio}! The balance of ${s} is due no later than ${v}. A bank transfer can take a few days.`,
          fin: "If you have already paid, please ignore this message.\n\nSee you soon!\nThe Casa Noppalu team",
        }
      : l === "es"
        ? {
            sujet: "Casa Noppalu - ¡Hasta muy pronto!",
            debut: `Hola${nom},\n\n¡Tenemos muchas ganas de recibirte en el estudio ${d.studio}! El saldo de ${s} debe abonarse a más tardar el ${v}. Una transferencia puede tardar unos días.`,
            fin: "Si ya has pagado, no tengas en cuenta este mensaje.\n\n¡Hasta pronto!\nEl equipo de Casa Noppalu",
          }
        : {
            sujet: "Casa Noppalu - À très bientôt !",
            debut: `Bonjour${nom},\n\nNous avons hâte de vous accueillir au studio ${d.studio} ! Le solde de ${s} est à régler au plus tard le ${v}. Un virement peut prendre quelques jours.`,
            fin: "Si vous l'avez déjà réglé, ne tenez pas compte de ce message.\n\nÀ très vite !\nL'équipe de Casa Noppalu",
          };

  return {
    sujet: t.sujet,
    texte: [t.debut, ...(moyens.length ? ["", ...moyens] : []), "", t.fin].join("\n"),
  };
}