import { useLayoutEffect, useRef } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import type { LiveSnapshot, WidgetConfig, WidgetType } from "../../entities/panel/types";
import { widgetRegistry } from "../../entities/widget/registry";
import { clamp } from "../../shared/lib/math";
import type { EditorMode } from "./usePanelEditor";

interface StageCanvasProps {
  mode: EditorMode;
  selectedId: string | null;
  widgets: WidgetConfig[];
  grid: { cols: number; rows: number };
  live: LiveSnapshot;
  onSelect: (id: string | null) => void;
  onDropWidget: (type: WidgetType, x: number, y: number) => void;
  onMoveWidget: (id: string, patch: Partial<WidgetConfig>) => void;
  onActivateWidget: (id: string) => void;
  onRenderMeasured: (ms: number) => void;
}

type DragKind = "move" | "resize";

interface DragSession {
  kind: DragKind;
  id: string;
  startCell: { x: number; y: number };
  startWidget: WidgetConfig;
}

export function StageCanvas({
  mode,
  selectedId,
  widgets,
  grid,
  live,
  onSelect,
  onDropWidget,
  onMoveWidget,
  onActivateWidget,
  onRenderMeasured
}: StageCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragSession | null>(null);
  const renderStartRef = useRef(performance.now());

  renderStartRef.current = performance.now();
  useLayoutEffect(() => {
    onRenderMeasured(performance.now() - renderStartRef.current);
  }, [widgets, live, mode, onRenderMeasured]);

  const pointerToCell = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: clamp(Math.floor(((clientX - rect.left) / rect.width) * grid.cols), 0, grid.cols - 1),
      y: clamp(Math.floor(((clientY - rect.top) / rect.height) * grid.rows), 0, grid.rows - 1)
    };
  };

  const beginDrag = (event: ReactPointerEvent, kind: DragKind, widget: WidgetConfig) => {
    if (mode !== "edit") return;
    event.preventDefault();
    event.stopPropagation();
    onSelect(widget.id);
    onActivateWidget(widget.id);
    dragRef.current = {
      kind,
      id: widget.id,
      startCell: pointerToCell(event.clientX, event.clientY),
      startWidget: widget
    };
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", endDrag, { once: true });
  };

  const handlePointerMove = (event: PointerEvent) => {
    const session = dragRef.current;
    if (!session) return;
    const cell = pointerToCell(event.clientX, event.clientY);
    const dx = cell.x - session.startCell.x;
    const dy = cell.y - session.startCell.y;
    if (session.kind === "move") {
      onMoveWidget(session.id, {
        x: session.startWidget.x + dx,
        y: session.startWidget.y + dy
      });
      return;
    }
    onMoveWidget(session.id, {
      w: session.startWidget.w + dx,
      h: session.startWidget.h + dy
    });
  };

  const endDrag = () => {
    dragRef.current = null;
    window.removeEventListener("pointermove", handlePointerMove);
  };

  return (
    <section className="min-h-0 flex-1 bg-slate-900 p-4">
      <div className="styled-scroll h-full overflow-auto rounded-md border border-white/10 bg-slate-950 p-4">
        <div
          ref={stageRef}
          data-testid="stage-canvas"
          className={`stage-grid relative mx-auto aspect-[12/7] min-w-[980px] overflow-hidden rounded-md border border-white/10 ${
            mode === "preview" ? "preview bg-slate-950" : "bg-slate-900"
          }`}
          style={
            {
              "--grid-cols": grid.cols,
              "--grid-rows": grid.rows
            } as CSSProperties
          }
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = "copy";
          }}
          onDrop={(event) => {
            event.preventDefault();
            const type = event.dataTransfer.getData("application/x-widget-type") as WidgetType;
            if (!(type in widgetRegistry)) return;
            const cell = pointerToCell(event.clientX, event.clientY);
            onDropWidget(type, cell.x, cell.y);
          }}
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) onSelect(null);
          }}
        >
          {widgets
            .slice()
            .sort((left, right) => left.z - right.z)
            .map((widget) => {
              const plugin = widgetRegistry[widget.type];
              const Renderer = plugin.Renderer;
              const selected = mode === "edit" && selectedId === widget.id;
              return (
                <article
                  key={widget.id}
                  data-testid="widget-frame"
                  data-widget-type={widget.type}
                  className={`widget-frame absolute flex flex-col rounded-md border p-3 shadow-widget ${
                    selected ? "selected border-cyanline" : "border-white/10"
                  } ${mode === "preview" ? "preview" : ""}`}
                  style={layoutStyle(widget, grid)}
                  onPointerDown={(event) => beginDrag(event, "move", widget)}
                >
                  {mode === "edit" ? (
                    <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span className="min-w-0 truncate">{plugin.title}</span>
                      <span>
                        {widget.w}x{widget.h}
                      </span>
                    </div>
                  ) : null}
                  <div className="min-h-0 flex-1 overflow-hidden">
                    <Renderer widget={widget} live={live} mode={mode} />
                  </div>
                  {mode === "edit" ? (
                    <span
                      className="absolute bottom-1 right-1 h-4 w-4 cursor-nwse-resize rounded-sm border-b-2 border-r-2 border-cyanline/80"
                      onPointerDown={(event) => beginDrag(event, "resize", widget)}
                    />
                  ) : null}
                </article>
              );
            })}
        </div>
      </div>
    </section>
  );
}

function layoutStyle(widget: WidgetConfig, grid: { cols: number; rows: number }): CSSProperties {
  return {
    left: `${(widget.x / grid.cols) * 100}%`,
    top: `${(widget.y / grid.rows) * 100}%`,
    width: `${(widget.w / grid.cols) * 100}%`,
    height: `${(widget.h / grid.rows) * 100}%`,
    zIndex: widget.z
  };
}
