// Chromium exposes native touch injection via CDP. WebKit exercises the
// same pointer handlers with a drag after the initial touchscreen tap.
export async function swipe(page, x, y, dx, dy) {
  if (page.context().browser().browserType().name() !== "chromium") {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 6 });
    await page.mouse.up();
    return;
  }
  const session = await page.context().newCDPSession(page);
  try {
    for (const fraction of [0, .5, 1]) {
      await session.send("Input.dispatchTouchEvent", {
        type: fraction ? "touchMove" : "touchStart",
        touchPoints: [{ x: x + dx * fraction, y: y + dy * fraction }],
      });
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } finally {
    await session.detach();
  }
}
