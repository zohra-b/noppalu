import type { Metadata } from "next";

export const BASE_URL = "https://www.casanoppalu.com";

// Photo affichée dans les aperçus de partage (WhatsApp, Facebook…)
export const IMAGE_PARTAGE = "/images/partage.jpg";

const LOCALES_OG: Record<string, string> = {
  fr: "fr_FR",
  en: "en_US",
  es: "es_ES",
};

// chemin : "" pour l'accueil, "/bungalows", "/bungalows/manguier"…
export function metaPage(options: {
  locale: string;
  chemin: string;
  titre?: string;
  description?: string;
}): Metadata {
  const { locale, chemin, titre, description } = options;
  const url = `${BASE_URL}/${locale}${chemin}`;
  return {
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: "Casa Noppalu",
      locale: LOCALES_OG[locale] ?? "fr_FR",
      title: titre,
      description,
      images: [{ url: IMAGE_PARTAGE, width: 1000, height: 750 }],
    },
  };
}