import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getBungalows } from "@/lib/data";
import {
  annulerReclamationRappels,
  annulerReclamationSoldes,
  reclamerRappels,
  reclamerRappelsSolde,
} from "@/lib/demandes";
import {
  envoyerRappelArrivees,
  envoyerRappelSoldes,
} from "@/lib/emails-rappel";
import { RAPPEL_JOURS } from "@/lib/rappels";
import { ajouterJours, aujourdhuiSenegal } from "@/lib/sejour";

export const dynamic = "force-dynamic";

// Seule la tâche planifiée de Vercel (ou toi, avec la clé) peut déclencher cette route
function autorise(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("Rappels : CRON_SECRET manquante, appel refusé");
    return false;
  }
  const recu = Buffer.from(req.headers.get("authorization") ?? "");
  const attendu = Buffer.from(`Bearer ${secret}`);
  return recu.length === attendu.length && timingSafeEqual(recu, attendu);
}

export async function GET(req: Request) {
  if (!autorise(req)) {
    return NextResponse.json({ error: "non_autorise" }, { status: 401 });
  }

  const aujourdhui = aujourdhuiSenegal();
  const studios = await getBungalows().catch(() => []);
  const noms = new Map(studios.map((s) => [s.slug, s.nom]));
  let echec = false;

  // Les deux rappels sont indépendants : l'échec de l'un ne bloque pas l'autre
  let arrivees = 0;
  try {
    const demandes = await reclamerRappels(
      aujourdhui,
      ajouterJours(aujourdhui, RAPPEL_JOURS),
    );
    if (demandes.length > 0) {
      try {
        await envoyerRappelArrivees(demandes, noms, aujourdhui);
        arrivees = demandes.length;
      } catch (e) {
        await annulerReclamationRappels(demandes.map((d) => d.id));
        throw e;
      }
    }
  } catch (e) {
    console.error("Rappels : arrivées en échec", e);
    echec = true;
  }

  let soldes = 0;
  try {
    const demandes = await reclamerRappelsSolde(aujourdhui);
    if (demandes.length > 0) {
      try {
        await envoyerRappelSoldes(demandes, noms, aujourdhui);
        soldes = demandes.length;
      } catch (e) {
        await annulerReclamationSoldes(demandes.map((d) => d.id));
        throw e;
      }
    }
  } catch (e) {
    console.error("Rappels : soldes en échec", e);
    echec = true;
  }

  return NextResponse.json(
    { ok: !echec, arrivees, soldes },
    { status: echec ? 500 : 200 },
  );
}