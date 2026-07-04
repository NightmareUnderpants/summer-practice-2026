import type { LivePacket, WidgetConfig } from "../panel/types";
import { topicById } from "../panel/topics";

export const toneColors: Record<string, string> = {
  teal: "#2dd4bf",
  rose: "#fb7185",
  amber: "#f59e0b",
  green: "#22c55e",
  violet: "#a78bfa",
  blue: "#38bdf8"
};

export function toneColor(tone: unknown): string {
  return toneColors[String(tone || "teal")] ?? toneColors.teal;
}

export function topicColor(widget: WidgetConfig, packet?: LivePacket): string {
  if (typeof widget.props.tone === "string" && widget.props.tone in toneColors) {
    return toneColor(widget.props.tone);
  }
  if (packet) return topicById[widget.data.topic]?.color ?? toneColor(widget.props.tone);
  return toneColor(widget.props.tone);
}

export function readString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export function readNumber(value: unknown, fallback = 0): number {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

export function readSeries(value: unknown): number[] {
  return Array.isArray(value) ? value.map(Number).filter(Number.isFinite) : [];
}
