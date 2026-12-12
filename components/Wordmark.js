import { path } from "../lib/site";

export default function Wordmark() {
  return (
    <img className="wordmark" alt="Café de Paris" width="319" height="117"
      src={path("/images/cafe-de-paris.svg")} />
  );
}
