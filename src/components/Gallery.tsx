"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";

type Photo = { src: string; alt: string };

type Props = {
  photos: Photo[];
  priority?: boolean;
  sizes?: string;
};

export default function Gallery({
  photos,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
}: Props) {
  const t = useTranslations("Gallery");
  const [actuelle, setActuelle] = useState(0);
  const [pleinEcran, setPleinEcran] = useState(false);
  const departTouchX = useRef<number | null>(null);

  const total = photos.length;

  const precedente = useCallback(() => {
    setActuelle((i) => (i - 1 + total) % total);
  }, [total]);

  const suivante = useCallback(() => {
    setActuelle((i) => (i + 1) % total);
  }, [total]);

  // Clavier + blocage du scroll de la page en plein écran
  useEffect(() => {
    if (!pleinEcran) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setPleinEcran(false);
      if (e.key === "ArrowLeft") precedente();
      if (e.key === "ArrowRight") suivante();
    }

    const overflowInitial = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = overflowInitial;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pleinEcran, precedente, suivante]);

  if (total === 0) return null;

  const plusieurs = total > 1;

  // Balayage (swipe) au doigt en plein écran
  function onTouchStart(e: React.TouchEvent) {
    departTouchX.current = e.touches[0].clientX;
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (departTouchX.current === null) return;
    const ecart = e.changedTouches[0].clientX - departTouchX.current;
    departTouchX.current = null;
    if (Math.abs(ecart) < 50 || !plusieurs) return;
    if (ecart > 0) precedente();
    else suivante();
  }

  return (
    <div className="relative">
      {/* Vue normale */}
      <div className="relative mx-auto aspect-video w-full max-w-[calc(60vh*16/9)] overflow-hidden rounded-lg">
        <button
          type="button"
          onClick={() => setPleinEcran(true)}
          aria-label={t("agrandir")}
          className="absolute inset-0 z-0 block h-full w-full cursor-zoom-in"
        >
          <Image
            src={photos[actuelle].src}
            alt={photos[actuelle].alt}
            fill
            loading={priority ? "eager" : undefined}
            className="object-cover"
            sizes={sizes}
          />
        </button>

        {/* Icône d'agrandissement */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-full bg-white/90 p-2 text-[#2F6036] shadow"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
          </svg>
        </span>
      </div>

      {plusieurs && (
        <>
          <button
            type="button"
            onClick={precedente}
            aria-label={t("precedente")}
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 px-4 py-2 text-xl text-[#2F6036] shadow"
          >
            ‹
          </button>

          <button
            type="button"
            onClick={suivante}
            aria-label={t("suivante")}
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 px-4 py-2 text-xl text-[#2F6036] shadow"
          >
            ›
          </button>

          <div className="mt-4 flex justify-center gap-2">
            {photos.map((photo, index) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => setActuelle(index)}
                aria-label={t("afficher", { numero: index + 1 })}
                aria-current={actuelle === index}
                className={`h-2.5 w-2.5 rounded-full ${
                  actuelle === index ? "bg-[#2F6036]" : "bg-[#C6B06B]"
                }`}
              />
            ))}
          </div>
        </>
      )}

      {/* Mode plein écran */}
      {pleinEcran && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("agrandir")}
          className="fixed inset-0 z-50 flex h-[100dvh] w-screen items-center justify-center bg-black"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="relative h-full w-full">
            <Image
              src={photos[actuelle].src}
              alt={photos[actuelle].alt}
              fill
              className="object-contain"
              sizes="100vw"
              
            />
          </div>

          <button
            type="button"
            onClick={() => setPleinEcran(false)}
            aria-label={t("fermer")}
            className="absolute right-3 top-3 rounded-full bg-white/90 px-4 py-2 text-xl text-[#2F6036] shadow"
            style={{ top: "max(0.75rem, env(safe-area-inset-top))" }}
          >
            ✕
          </button>

          {plusieurs && (
            <>
              <button
                type="button"
                onClick={precedente}
                aria-label={t("precedente")}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-4 py-2 text-xl text-[#2F6036] shadow"
              >
                ‹
              </button>

              <button
                type="button"
                onClick={suivante}
                aria-label={t("suivante")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-4 py-2 text-xl text-[#2F6036] shadow"
              >
                ›
              </button>

              <p
                className="absolute left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-sm text-[#2F6036] shadow"
                style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
              >
                {actuelle + 1} / {total}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}