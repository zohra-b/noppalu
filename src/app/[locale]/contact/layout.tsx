import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import JsonLd from "@/components/JsonLd";
import { hebergementJsonLd } from "@/lib/json-ld";
import { metaPage } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });
  const titre = t("metaTitre");
  const description = t("metaDescription");

  return {
    title: titre,
    description,
    ...metaPage({
      locale,
      chemin: "/contact",
      titre: `${titre} | Casa Noppalu`,
      description,
    }),
  };
}

export default async function ContactLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const donnees = await hebergementJsonLd(locale);

  return (
    <>
      <JsonLd donnees={donnees} />
      {children}
    </>
  );
}