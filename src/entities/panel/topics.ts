import type { TopicId } from "./types";

export interface TopicDefinition {
  id: TopicId;
  label: string;
  unit: string;
  color: string;
}

export const TOPICS: TopicDefinition[] = [
  { id: "visitors", label: "Посетители", unit: "", color: "#2dd4bf" },
  { id: "engagement", label: "Вовлеченность", unit: "%", color: "#fb7185" },
  { id: "temperature", label: "Температура", unit: "C", color: "#f59e0b" },
  { id: "noise", label: "Шум", unit: "дБ", color: "#a78bfa" },
  { id: "energy", label: "Энергия", unit: "кВт", color: "#22c55e" },
  { id: "queue", label: "Очередь", unit: "мин", color: "#38bdf8" },
  { id: "devices", label: "Устройства", unit: "", color: "#f97316" },
  { id: "network", label: "Сеть", unit: "мс", color: "#eab308" }
];

export const topicById = Object.fromEntries(TOPICS.map((topic) => [topic.id, topic])) as Record<
  TopicId,
  TopicDefinition
>;

export function isTopicId(value: unknown): value is TopicId {
  return typeof value === "string" && value in topicById;
}
