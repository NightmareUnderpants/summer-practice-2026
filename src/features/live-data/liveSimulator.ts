import { TOPICS } from "../../entities/panel/topics";
import type { LiveSnapshot } from "../../entities/panel/types";

export function makeLiveSnapshot(seed: number): LiveSnapshot {
  const wave = (offset: number, scale = 1) => Math.sin((seed + offset) / 3) * scale;
  const base: Record<string, number> = {
    visitors: 1480 + wave(0, 95),
    engagement: 76 + wave(1, 10),
    temperature: 22 + wave(2, 2.3),
    noise: 63 + wave(3, 8),
    energy: 18 + wave(4, 3.2),
    queue: 6 + wave(5, 2.4),
    devices: 42 + wave(6, 3),
    network: 18 + wave(7, 11)
  };

  return Object.fromEntries(
    TOPICS.map((topic, index) => {
      const value = Number(base[topic.id].toFixed(topic.id === "energy" || topic.id === "temperature" ? 1 : 0));
      const status = topic.id === "network" && value > 26 ? "warning" : topic.id === "temperature" && value > 24 ? "warning" : "online";
      return [
        topic.id,
        {
          value,
          unit: topic.unit,
          trend: wave(index, 1) >= 0 ? "+ поток" : "- поток",
          status,
          detail: status === "warning" ? "Проверьте порог" : "Норма",
          series: Array.from({ length: 18 }, (_, item) => Number(Math.max(0, value + Math.sin((seed + item + index) / 2) * (index + 3)).toFixed(1)))
        }
      ];
    })
  ) as LiveSnapshot;
}
