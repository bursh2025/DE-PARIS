import { tr } from "../lib/messages";
import Photo from "./Photo";
import { useLocale } from "./Locale";

export function PhotoDots({ count, active, onSelect }) {
  const lang = useLocale();
  const en = lang !== "ru";
  if (count < 2) return null;
  const visible = Math.min(count, 7);
  const start = Math.max(0, Math.min(active - 3, count - visible));
  return (
    <span className="photo-dots" aria-hidden={onSelect ? undefined : true}>
      {Array.from({ length: visible }, (_, offset) => {
        const index = start + offset;
        const edge = (offset === 0 && start > 0) || (offset === visible - 1 && index < count - 1);
        const dot = <i className={edge ? "dot-edge" : undefined} aria-current={index === active} key={index} />;
        return onSelect ? (
          <button type="button" key={index} aria-pressed={index === active}
            aria-label={en ? tr(lang, "Photo ") + (index + 1) + tr(lang, " of ") + count : `Фото ${index + 1} из ${count}`}
            onClick={() => onSelect(index)}>{dot}</button>
        ) : dot;
      })}
    </span>
  );
}

export function wrap(index, count) {
  return ((index % count) + count) % count;
}

// Logical positions keep adjacent frames mounted across the last/first boundary.
export default function PhotoLoop({ items, position, shift = 0, fullSize = false, eager = true }) {
  return <span className="photo-loop" style={{"--drag": shift + "px"}}>
    {(items.length > 1 ? [-1, 0, 1] : [0]).map(offset => {
      const logical = position + offset;
      const item = items[wrap(logical, items.length)];
      return <span key={logical} aria-hidden={offset !== 0} className="loop-frame"
        style={{transform: "translate3d(calc(" + offset * 100 + "% + var(--drag)),0,0)", transitionDuration: shift ? "0ms" : undefined}}>
        <Photo shot={item} priority={eager && !offset} fullSize={fullSize} decorative={offset !== 0} />
      </span>;
    })}
    <PhotoDots count={items.length} active={wrap(position, items.length)} />
  </span>;
}
