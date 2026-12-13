import "./focus-input.css";

// Install before hydration so the first tap on a slow device is recorded.
// WebKit doesn't focus a button clicked with the mouse. Give showModal()
// an explicit return target before the button's own click handler runs.
const focusScript = `
(() => {
  const root = document.documentElement;
  addEventListener("pointerdown", () => {
    root.dataset.focusInput = "pointer";
  }, { capture: true, passive: true });
  addEventListener("keydown", event => {
    if (event.key === "Tab") root.dataset.focusInput = "keyboard";
  }, true);
  addEventListener("click", event => {
    const trigger = event.target.closest?.('button[aria-haspopup="dialog"]');
    if (trigger && trigger !== document.activeElement) trigger.focus({ preventScroll: true });
  }, true);
})();
`;

export default function FocusInput() {
  return <script dangerouslySetInnerHTML={{ __html: focusScript }} />;
}
