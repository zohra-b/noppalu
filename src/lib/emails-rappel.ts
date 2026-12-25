import "server-only";
import { Resend } from "resend";
import { formaterDateCourte, pluriel, type Demande } from "@/lib/demandes";
import { formaterMontantDouble } from "@/lib/monnaie";
import { LIBELLES_ORIGINE } from "@/lib/reservations-types";
import { nombreNuits } from "@/lib/sejour";

const SITE = "https://www.casanoppalu.com";
const JOURS = ["Aujourd'hui", "Demain", "Après-demain"];

const echapper = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const reste = (d: Demande) =>
  d.estimation !== null && d.acompte !== null
    ? formaterMontantDouble(Math.max(0, d.estimation - d.acompte))
    : null;

// Un bloc de lignes par réservation ; la dernière ligne est l'adresse de la fiche
function bloc(
  d: Demande,
  noms: Map<string, string>,
  aujourdhui: string,
): string[] {
  const delai = nombreNuits(aujourdhui, d.arrivee);
  const quand = JOURS[delai] ?? formaterDateCourte(d.arrivee);
  const studio = noms.get(d.studioSlug) ?? d.studioSlug;

  const lignes = [
    `${quand.toUpperCase()} : ${studio}`,
    `Du ${formaterDateCourte(d.arrivee)} au ${formaterDateCourte(d.depart)} (${pluriel(nombreNuits(d.arrivee, d.depart), "nuit")})`,
    [
      d.nom ?? "Client sans nom",
      d.voyageurs ? pluriel(d.voyageurs, "voyageur") : null,
      LIBELLES_ORIGINE[d.origine],
    ]
      .filter(Boolean)
      .join(" · "),
  ];

  const contact = [d.telephone, d.email].filter(Boolean).join(" · ");
  if (contact) lignes.push(contact);

  if (d.statut === "acompte_recu") {
    const r = reste(d);
    lignes.push(`Solde à encaisser${r ? ` : ${r}` : ""}`);
  } else if (d.statut !== "payee") {
    lignes.push(
      `À encaisser${d.estimation !== null ? ` : ${formaterMontantDouble(d.estimation)}` : ""}`,
    );
  }
  lignes.push(`${SITE}/admin/demandes/${d.id}`);
  return lignes;
}

async function envoyer(
  sujet: string,
  intro: string,
  blocs: string[][],
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.REMINDER_TO_EMAIL || process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !from || !to) {
    throw new Error("Variables d'environnement d'e-mail manquantes");
  }

  const texte = [intro, "", ...blocs.flatMap((l) => [l.join("\n"), ""])]
    .join("\n")
    .trimEnd();

  const html =
    `<p>${echapper(intro)}</p>` +
    blocs
      .map((l) => {
        const url = l[l.length - 1];
        const milieu = l.slice(1, -1).map(echapper).join("<br>");
        return `<p style="margin:0 0 16px"><strong>${echapper(l[0])}</strong><br>${milieu}<br><a href="${url}">Ouvrir la fiche</a></p>`;
      })
      .join("");

  const { error } = await new Resend(apiKey).emails.send({
    from,
    to,
    subject: sujet,
    text: texte,
    html,
  });
  if (error) throw error;
}

/** Envoie le récapitulatif des arrivées proches. Lève une erreur si l'envoi échoue. */
export async function envoyerRappelArrivees(
  demandes: Demande[],
  noms: Map<string, string>,
  aujourdhui: string,
): Promise<void> {
  await envoyer(
    `Casa Noppalu - Rappel : ${pluriel(demandes.length, "arrivée")} dans les 48 h`,
    "Arrivées dans les prochaines 48 h :",
    demandes.map((d) => bloc(d, noms, aujourdhui)),
  );
}

/** Te prévient des soldes à réclamer (rien n'est envoyé au client). */
export async function envoyerRappelSoldes(
  demandes: Demande[],
  noms: Map<string, string>,
  aujourdhui: string,
): Promise<void> {
  await envoyer(
    `Casa Noppalu - ${pluriel(demandes.length, "solde")} à rappeler`,
    "Ouvre la fiche pour envoyer le rappel préparé au client :",
    demandes.map((d) => bloc(d, noms, aujourdhui)),
  );
}