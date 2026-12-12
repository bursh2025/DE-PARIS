import Photo from "./Photo";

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
  </span>;
}
