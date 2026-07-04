import { TOPICS } from "../../entities/panel/topics";
import type { LiveSnapshot } from "../../entities/panel/types";
import { formatNumber } from "../../shared/lib/math";

interface TopicListProps {
  live: LiveSnapshot;
}

export function TopicList({ live }: TopicListProps) {
  return (
    <div className="border-t border-white/10 p-4">
      <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Live-данные</div>
      <div className="space-y-2">
        {TOPICS.map((topic) => {
          const packet = live[topic.id];
          return (
            <div key={topic.id} className="flex items-center gap-2 rounded bg-white/[0.04] px-2 py-2 text-xs text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: topic.color }} />
              <span className="min-w-0 flex-1 truncate">{topic.label}</span>
              <span className="font-medium text-white">
                {packet ? formatNumber(packet.value) : "--"}
                {topic.unit ? ` ${topic.unit}` : ""}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
