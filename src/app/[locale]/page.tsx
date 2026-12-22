import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { metaPage } from "@/lib/seo";
import Button from "@/components/Button";
import Gallery from "@/components/Gallery";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return metaPage({
    locale,
    chemin: "",
    titre: t("titre"),
    description: t("description"),
  });
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Accueil");

  const photosAccueil = [
    { src: "/images/jardin-piscine1.jpg", alt: t("photos.piscine1") },
    { src: "/images/jardin1.png", alt: t("photos.jardin1") },
    { src: "/images/jardin-maison-depuis-terrasse.jpg", alt: t("photos.maison-depuis-terrasse") },
    { src: "/images/jardin-piscine2.jpg", alt: t("photos.piscine2") },
    { src: "/images/jardin-piscine3.jpg", alt: t("photos.piscine3") },
    { src: "/images/jardin-pomelo.jpg", alt: t("photos.jardin-pomelo") },
    { src: "/images/jardin-pergola2.jpg", alt: t("photos.jardin-pergola2") },
    { src: "/images/jardin2.jpg", alt: t("photos.jardin2") },
    { src: "/images/jardin-bambous.jpg", alt: t("photos.jardin-bambous") },
    { src: "/images/jardin-pergola1.jpg", alt: t("photos.jardin-pergola1") },
    { src: "/images/jardin-pergola4.jpg", alt: t("photos.jardin-pergola4") },
    { src: "/images/jardin3.jpg", alt: t("photos.jardin3") },
    { src: "/images/jardin-bananier-terrasse-5.jpg", alt: t("photos.bananier-terrasse-5") },
    { src: "/images/jardin5.jpg", alt: t("photos.jardin5") },
    { src: "/images/jardin4.jpg", alt: t("photos.jardin4") },
    { src: "/images/porte-exterieure-ext.jpg", alt: t("photos.porte-exterieure-ext") },
    { src: "/images/plage-coucher-de-soleil.jpg", alt: t("photos.plage") },
  ];

  // Texte sous le carrousel : un intertitre et un ou plusieurs paragraphes
  const sections = [
    { titre: t("studiosTitre"), paragraphes: [t("studiosTexte")] },
    { titre: t("jardinTitre"), paragraphes: [t("jardinTexte")] },
    {
      titre: t("situationTitre"),
      paragraphes: [t("situationTexte"), t("aeroportTexte")],
    },
  ];

  return (
    <main className="flex-1">
      <section className="px-6 pb-12 pt-6 md:px-12">
        <div className="mx-auto grid max-w-6xl items-center gap-6 md:grid-cols-1">
          <div>
            <p className="mb-2 text-sm uppercase tracking-[0.2em] text-[#8B3017]">
              {t("surtitre")}
            </p>

            <h1 className="mb-4 text-3xl font-semibold leading-tight text-[#2F6036] md:text-4xl">
              {t("titre")}
            </h1>

            <p className="max-w-full text-base leading-7 text-[#222222]">
              {t("intro")}
            </p>
          </div>

          <Gallery photos={photosAccueil} priority />
        </div>
        <div className="mx-auto w-fit grid items-center">
          <Button href="/bungalows" className="mt-5">
            {t("voirStudios")}
          </Button>
        </div>
      </section>

      <section className="px-6 pb-16 md:px-12">
        <div className="mx-auto max-w-3xl space-y-10 text-[#222222]">
          {sections.map((section) => (
            <div key={section.titre}>
              <h2 className="mb-3 font-serif text-2xl text-[#2F6036]">
                {section.titre}
              </h2>
              <div className="space-y-4">
                {section.paragraphes.map((paragraphe) => (
                  <p key={paragraphe} className="leading-7">
                    {paragraphe}
                  </p>
                ))}
              </div>
            </div>
          ))}

          <p className="pt-4 italic font-medium leading-7">{t("conclusion")}</p>
        </div>
      </section>
    </main>
  );
}