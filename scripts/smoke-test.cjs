"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const errors = [];

const packageJson = JSON.parse(read("package.json"));
const schema = JSON.parse(read("public/panel.schema.json"));
const preset = JSON.parse(read("public/presets/demo-hall.json"));
const summerGameFest = JSON.parse(read("public/presets/summer-game-fest.json"));
const registry = read("src/entities/widget/registry.tsx");
const editor = read("src/features/editor/StageCanvas.tsx");
const live = read("src/features/live-data/useLiveData.ts");
const app = read("src/app/App.tsx");

check(packageJson.dependencies.react, "React dependency is present");
check(packageJson.dependencies.tailwindcss, "TailwindCSS dependency is present");
check(packageJson.dependencies["lucide-react"], "Lucide icons are enabled");
check(registry.includes("WidgetPlugin") && registry.includes("widgetRegistry"), "widget registry is plugin-driven");
check(editor.includes("dataTransfer.setData") || read("src/features/editor/Palette.tsx").includes("dataTransfer.setData"), "HTML5 drag-and-drop is implemented");
check(live.includes("new WebSocket"), "WebSocket client integration is present");
check(app.includes("toPortableConfig"), "JSON export uses portable config");
check(schema.properties.widgets.items.properties.type.enum.length >= 7, "schema exposes seven widget types");
check(preset.widgets.length >= 20, "demo preset contains at least 20 widgets");
check(fs.existsSync(path.join(root, "public", "assets", "demo.mp4")), "demo video asset is available");
check(summerGameFest.name.includes("Elden Ring"), "Summer Game Fest preset is Elden Ring focused");
check(
  summerGameFest.widgets.some((widget) => widget.type === "video" && widget.props.src === "/assets/demo.mp4"),
  "Summer Game Fest preset uses the copied video asset"
);
check(
  summerGameFest.widgets.some((widget) => widget.type === "chat" && String(widget.props.messages || "").split(/\r?\n/).length >= 8),
  "Summer Game Fest preset chat has expanded production messages"
);

const ids = new Set();
for (const widget of preset.widgets) {
  check(!ids.has(widget.id), `unique widget id: ${widget.id}`);
  ids.add(widget.id);
  check(schema.properties.widgets.items.properties.type.enum.includes(widget.type), `allowed widget type: ${widget.id}`);
  check(widget.x + widget.w <= preset.grid.cols, `widget fits horizontally: ${widget.id}`);
  check(widget.y + widget.h <= preset.grid.rows, `widget fits vertically: ${widget.id}`);
}

validatePresetLayout(summerGameFest, "summer-game-fest");

const roundTrip = JSON.parse(JSON.stringify(preset));
check(JSON.stringify(roundTrip) === JSON.stringify(preset), "JSON round-trip is stable");

if (errors.length) {
  console.error(errors.map((error) => `[fail] ${error}`).join("\n"));
  process.exit(1);
}

console.log("[ok] architecture smoke test passed");
console.log(`[ok] demo preset has ${preset.widgets.length} widgets`);
console.log(`[ok] Summer Game Fest has ${summerGameFest.widgets.length} focused widgets`);
console.log("[ok] JSON round-trip is stable");

function check(condition, message) {
  if (!condition) errors.push(message);
}

function validatePresetLayout(config, label) {
  const localIds = new Set();
  for (const widget of config.widgets) {
    check(!localIds.has(widget.id), `${label}: unique widget id: ${widget.id}`);
    localIds.add(widget.id);
    check(schema.properties.widgets.items.properties.type.enum.includes(widget.type), `${label}: allowed widget type: ${widget.id}`);
    check(widget.x + widget.w <= config.grid.cols, `${label}: widget fits horizontally: ${widget.id}`);
    check(widget.y + widget.h <= config.grid.rows, `${label}: widget fits vertically: ${widget.id}`);
  }
}
