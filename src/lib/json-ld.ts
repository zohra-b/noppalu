import { getTranslations } from "next-intl/server";
import { getBungalows } from "@/lib/data";
import { ETABLISSEMENT as E } from "@/lib/etablissement";
import { BASE_URL, IMAGE_PARTAGE } from "@/lib/seo";

export async function hebergementJsonLd(locale: string) {
  const [tMeta, tInfos, bungalows] = await Promise.all([
    getTranslations({ locale, namespace: "Metadata" }),
    getTranslations({ locale, namespace: "BungalowInfos" }),
    getBungalows().catch(() => []),
  ]);

  // Équipements présents dans tous les studios publiés (comme sur la page Studios)
  const publies = bungalows.filter((b) => b.publie);
  const communs =
    publies.length > 0
      ? publies[0].equipements.filter((code) =>
          publies.every((b) => b.equipements.includes(code)),
        )
      : [];

  const amenities = communs
    .filter((code) => tInfos.has(`equipements.${code}`))
    .map((code) => ({
      "@type": "LocationFeatureSpecification",
      name: tInfos(`equipements.${code}`),
      value: true,
    }));

  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": `${BASE_URL}/#hebergement`,
    name: E.nom,
    url: `${BASE_URL}/${locale}`,
    description: tMeta("description"),
    image: `${BASE_URL}${IMAGE_PARTAGE}`,
    telephone: E.whatsapp.affichage,
    email: E.email,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "reservations",
      availableLanguage: ["fr", "en", "es"],
      telephone: E.whatsapp.affichage,
      email: E.email,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: `${E.adresse.rue}, ${E.adresse.quartier}`,
      addressLocality: E.adresse.ville,
      addressCountry: E.adresse.pays,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: E.gps.latitude,
      longitude: E.gps.longitude,
    },
    ...(amenities.length > 0 && { amenityFeature: amenities }),
    sameAs: [E.reseaux.facebook, E.reseaux.instagram],
  };
}