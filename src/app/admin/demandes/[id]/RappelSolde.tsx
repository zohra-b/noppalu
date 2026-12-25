import { messageRappelSolde } from "@/lib/messages-acompte-recu";
import type { CoordonneesMessage } from "@/lib/messages-demande";
import CopierMessage from "./CopierMessage";

const LIEN =
  "flex-1 rounded-md border border-green px-4 py-2 text-center text-sm font-medium text-green transition-colors hover:bg-green hover:text-linen";

type Props = {
  aEnvoyer: boolean; // la date du rappel est arrivée
  langue: string;
  nom: string | null;
  studio: string;
  arrivee: string;
  reste: number;
  paiement: CoordonneesMessage | null;
  email: string | null;
  whatsapp: string | null;
};

export default function RappelSolde(p: Props) {
  const m = messageRappelSolde(p.langue, p);

  return (
    <section
      className={`rounded-lg bg-[#FFFEF6] p-4 shadow-sm ${p.aEnvoyer ? "border border-[#8B3017]" : ""}`}
    >
      <h2 className="mb-1 text-sm font-semibold text-green">Rappel du solde</h2>
      {p.aEnvoyer && (
        <p className="mb-2 text-sm font-medium text-[#8B3017]">
          C&apos;est le moment d&apos;envoyer ce rappel au client.
        </p>
      )}
      <p className="whitespace-pre-wrap text-sm leading-6">{m.texte}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {p.email && (
          <a
            className={LIEN}
            href={`mailto:${p.email}?subject=${encodeURIComponent(m.sujet)}&body=${encodeURIComponent(m.texte)}`}
          >
            Envoyer par e-mail
          </a>
        )}
        {p.whatsapp && (
          <a
            className={LIEN}
            href={`${p.whatsapp}?text=${encodeURIComponent(m.texte)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
        )}
        <CopierMessage texte={m.texte} />
      </div>
    </section>
  );
}   