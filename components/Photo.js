"use client";
import { useMemo } from "react";
import { path } from "../lib/site";
import { localizePhoto } from "../lib/photo-language";
import { useLocale } from "./Locale";
export default function Photo({
  shot,
  priority = false,
  sizes = "100vw",
  className = "",
  decorative = false,
  fullSize = false,
  thumbnail = false,
}) {
  const lang = useLocale();
  const localized = useMemo(() => localizePhoto(shot, lang), [shot, lang]);
  return (
    <picture data-layout={shot.layout} className={"photo " + className}>
      {!fullSize && (
        <source
          media={thumbnail ? undefined : "(max-width: 650px)"}
          srcSet={path("/images/" + shot.file + "-sm.webp")}
        />
      )}
      <img
        src={path("/images/" + shot.file + ".webp")}
        alt={decorative ? "" : localized.alt}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        draggable="false"
      />
    </picture>
  );
}
