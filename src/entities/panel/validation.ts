import { clamp } from "../../shared/lib/math";
import { widgetRegistry } from "../widget/registry";
import { DEFAULT_GRID, createDefaultPanel } from "./config";
import { isTopicId, TOPICS } from "./topics";
import type { GridConfig, PanelConfig, ThemeName, WidgetConfig, WidgetProps, WidgetType } from "./types";

export function validatePanelConfig(input: unknown): PanelConfig {
  if (!isRecord(input)) throw new Error("Конфиг должен быть объектом");
  if (input.schemaVersion !== 1) throw new Error("Поддерживается только schemaVersion = 1");
  if (!Array.isArray(input.widgets)) throw new Error("widgets должен быть массивом");

  const grid = normalizeGrid(isRecord(input.grid) ? input.grid : DEFAULT_GRID);
  const defaultPanel = createDefaultPanel();

  return {
    schemaVersion: 1,
    name: String(input.name || defaultPanel.name).slice(0, 80),
    theme: input.theme === "gallery" ? "gallery" : ("nocturne" satisfies ThemeName),
    grid,
    dataSources: [
      {
        id: "live",
        type: "websocket",
        url: readDataSourceUrl(input),
        topics: TOPICS.map((topic) => topic.id)
      }
    ],
    widgets: input.widgets.map((raw, index) => normalizeWidgetFromInput(raw, index, grid))
  };
}

export function normalizeWidget(widget: WidgetConfig, grid: GridConfig): WidgetConfig {
  const next = { ...widget };
  next.w = clamp(Math.round(next.w), 1, grid.cols);
  next.h = clamp(Math.round(next.h), 1, grid.rows);
  next.x = clamp(Math.round(next.x), 0, grid.cols - next.w);
  next.y = clamp(Math.round(next.y), 0, grid.rows - next.h);
  next.z = Math.max(0, Math.round(next.z || 0));
  return next;
}

export function toPortableConfig(config: PanelConfig): PanelConfig {
  return {
    schemaVersion: 1,
    name: config.name,
    theme: config.theme,
    grid: config.grid,
    dataSources: config.dataSources,
    widgets: config.widgets.map((widget) => ({
      id: widget.id,
      type: widget.type,
      x: widget.x,
      y: widget.y,
      w: widget.w,
      h: widget.h,
      z: widget.z,
      props: widget.props,
      data: widget.data
    }))
  };
}

function normalizeWidgetFromInput(raw: unknown, index: number, grid: GridConfig): WidgetConfig {
  if (!isRecord(raw)) throw new Error(`Виджет #${index + 1} должен быть объектом`);
  const type = raw.type;
  if (typeof type !== "string" || !(type in widgetRegistry)) {
    throw new Error(`Неизвестный тип виджета: ${String(type)}`);
  }
  const plugin = widgetRegistry[type as WidgetType];
  const topic = isRecord(raw.data) && isTopicId(raw.data.topic) ? raw.data.topic : TOPICS[0].id;
  const widget: WidgetConfig = {
    id: String(raw.id || `${type}-${index + 1}`),
    type: type as WidgetType,
    x: Number(raw.x || 0),
    y: Number(raw.y || 0),
    w: Number(raw.w || plugin.defaultSize.w),
    h: Number(raw.h || plugin.defaultSize.h),
    z: Number(raw.z ?? index),
    props: { ...plugin.defaults, ...normalizeProps(isRecord(raw.props) ? raw.props : {}) },
    data: { source: "live", topic }
  };

  return normalizeWidget(widget, grid);
}

function normalizeGrid(raw: Record<string, unknown>): GridConfig {
  return {
    cols: clamp(Math.round(Number(raw.cols || DEFAULT_GRID.cols)), 12, 36),
    rows: clamp(Math.round(Number(raw.rows || DEFAULT_GRID.rows)), 8, 24)
  };
}

function readDataSourceUrl(input: Record<string, unknown>): string {
  const source = Array.isArray(input.dataSources) && isRecord(input.dataSources[0]) ? input.dataSources[0] : null;
  return typeof source?.url === "string" ? source.url : "/live";
}

function normalizeProps(raw: Record<string, unknown>): WidgetProps {
  const props: WidgetProps = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string" || typeof value === "number") {
      props[key] = value;
      continue;
    }
    if (Array.isArray(value) && value.every((item) => typeof item === "number")) {
      props[key] = value;
    }
  }
  return props;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
