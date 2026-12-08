import { path } from "../lib/site";
export default function Photo({
  shot,
  priority = false,
  sizes = "100vw",
  className = "",
  decorative = false,
  fullSize = false,
}) {
  return (
    <picture data-layout={shot.layout} className={"photo " + className}>
      {!fullSize && (
        <source
          media="(max-width: 650px)"
          srcSet={path("/images/" + shot.file + "-sm.webp")}
        />
      )}
      <img
        src={path("/images/" + shot.file + ".webp")}
        alt={decorative ? "" : shot.alt}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        draggable="false"
      />
    </picture>
  );
}
