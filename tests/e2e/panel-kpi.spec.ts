import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

test("renders 20+ widgets under KPI and keeps layout inside the stage", async ({ page }) => {
  await page.goto("/");

  const stage = page.getByTestId("stage-canvas");
  await expect(stage).toBeVisible();

  const widgets = page.getByTestId("widget-frame");
  await expect(widgets).toHaveCount(24);

  await page.getByTestId("benchmark-button").click();

  const benchmark = page.getByTestId("benchmark-metric");
  await expect(benchmark).toContainText(/KPI/);

  const benchmarkText = (await benchmark.textContent()) ?? "";
  const renderMs = Number(benchmarkText.match(/([\d.]+)\s*мс/)?.[1]);
  expect(Number.isFinite(renderMs)).toBeTruthy();
  expect(renderMs).toBeLessThan(300);

  const layout = await page.evaluate(() => {
    const stageElement = document.querySelector<HTMLElement>('[data-testid="stage-canvas"]');
    const widgetElements = Array.from(document.querySelectorAll<HTMLElement>('[data-testid="widget-frame"]'));
    if (!stageElement) return { inside: false, overflowing: ["stage-missing"] };

    const stageRect = stageElement.getBoundingClientRect();
    const overflowing = widgetElements
      .filter((widget) => {
        const rect = widget.getBoundingClientRect();
        const epsilon = 1;
        return (
          rect.left < stageRect.left - epsilon ||
          rect.top < stageRect.top - epsilon ||
          rect.right > stageRect.right + epsilon ||
          rect.bottom > stageRect.bottom + epsilon
        );
      })
      .map((widget) => widget.dataset.widgetType || "unknown");

    return {
      inside: overflowing.length === 0,
      overflowing
    };
  });

  expect(layout.inside, `Overflowing widgets: ${layout.overflowing.join(", ")}`).toBeTruthy();
});

test("preset JSON round-trip stays stable and schema-compatible", async () => {
  const schema = JSON.parse(fs.readFileSync(path.join(root, "public/panel.schema.json"), "utf8"));
  const preset = JSON.parse(fs.readFileSync(path.join(root, "public/presets/demo-hall.json"), "utf8"));
  const roundTrip = JSON.parse(JSON.stringify(preset));

  expect(roundTrip).toEqual(preset);
  expect(preset.widgets.length).toBeGreaterThanOrEqual(20);

  const allowedTypes = new Set(schema.properties.widgets.items.properties.type.enum);
  const ids = new Set<string>();

  for (const widget of preset.widgets) {
    expect(ids.has(widget.id), `duplicate widget id: ${widget.id}`).toBeFalsy();
    ids.add(widget.id);
    expect(allowedTypes.has(widget.type), `unknown widget type: ${widget.type}`).toBeTruthy();
    expect(widget.x + widget.w, `${widget.id} overflows horizontally`).toBeLessThanOrEqual(preset.grid.cols);
    expect(widget.y + widget.h, `${widget.id} overflows vertically`).toBeLessThanOrEqual(preset.grid.rows);
  }
});
