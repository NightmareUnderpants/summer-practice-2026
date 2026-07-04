import type { ReactNode } from "react";
import type { WidgetType } from "../../entities/panel/types";
import { widgetPlugins } from "../../entities/widget/registry";

interface PaletteProps {
  onAdd: (type: WidgetType) => void;
  footer?: ReactNode;
}

export function Palette({ onAdd, footer }: PaletteProps) {
  return (
    <aside className="flex min-h-0 w-72 flex-col border-r border-white/10 bg-slate-950/80">
      <div className="border-b border-white/10 p-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-md bg-cyanline text-sm font-bold text-slate-950">EP</div>
          <div>
            <h1 className="text-base font-semibold text-white">Конструктор панелей</h1>
            <p className="text-xs text-slate-400">Экраны для выставок</p>
          </div>
        </div>
      </div>
      <div className="styled-scroll min-h-0 flex-1 overflow-auto p-4">
        <SectionTitle>Виджеты</SectionTitle>
        <div className="space-y-2">
          {widgetPlugins.map((plugin) => (
            <button
              key={plugin.type}
              type="button"
              draggable
              onClick={() => onAdd(plugin.type)}
              onDragStart={(event) => {
                event.dataTransfer.setData("application/x-widget-type", plugin.type);
                event.dataTransfer.effectAllowed = "copy";
              }}
              className="flex w-full items-center gap-3 rounded-md border border-white/10 bg-white/[0.04] p-3 text-left transition hover:border-cyanline/70 hover:bg-cyanline/10"
            >
              <span className="grid h-9 w-9 place-items-center rounded bg-slate-800 text-cyanline">
                <plugin.Icon size={18} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-white">{plugin.title}</span>
                <span className="block truncate text-xs text-slate-400">{plugin.hint}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      {footer}
    </aside>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{children}</div>;
}
