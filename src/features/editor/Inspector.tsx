import { Layers, SendToBack, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { TOPICS } from "../../entities/panel/topics";
import type { GridConfig, PanelConfig, TopicId, WidgetConfig, WidgetProps } from "../../entities/panel/types";
import { widgetRegistry } from "../../entities/widget/registry";
import type { WidgetField } from "../../entities/widget/types";
import { toneColors } from "../../entities/widget/visual";

interface InspectorProps {
  panel: PanelConfig;
  selectedWidget: WidgetConfig | null;
  onGridChange: (grid: GridConfig) => void;
  onWidgetChange: (id: string, patch: Partial<WidgetConfig>) => void;
  onWidgetPropsChange: (id: string, patch: WidgetProps) => void;
  onDelete: (id: string) => void;
  onBringToFront: (id: string) => void;
  onSendToBack: (id: string) => void;
}

export function Inspector({
  panel,
  selectedWidget,
  onGridChange,
  onWidgetChange,
  onWidgetPropsChange,
  onDelete,
  onBringToFront,
  onSendToBack
}: InspectorProps) {
  return (
    <aside className="flex min-h-0 w-80 flex-col border-l border-white/10 bg-slate-950/80">
      <div className="border-b border-white/10 p-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Инспектор</div>
      </div>
      <div className="styled-scroll min-h-0 flex-1 overflow-auto p-4">
        {selectedWidget ? (
          <WidgetInspector
            widget={selectedWidget}
            onWidgetChange={onWidgetChange}
            onWidgetPropsChange={onWidgetPropsChange}
            onDelete={onDelete}
            onBringToFront={onBringToFront}
            onSendToBack={onSendToBack}
          />
        ) : (
          <PanelInspector panel={panel} onGridChange={onGridChange} />
        )}
      </div>
    </aside>
  );
}

function PanelInspector({ panel, onGridChange }: { panel: PanelConfig; onGridChange: (grid: GridConfig) => void }) {
  return (
    <div className="space-y-5">
      <InfoBlock title="Панель" text="Настройки сетки применяются ко всем виджетам и автоматически нормализуют границы." />
      <Field label="Колонки">
        <input
          className="field-control"
          type="number"
          min={12}
          max={36}
          value={panel.grid.cols}
          onChange={(event) => onGridChange({ ...panel.grid, cols: Number(event.target.value) })}
        />
      </Field>
      <Field label="Строки">
        <input
          className="field-control"
          type="number"
          min={8}
          max={24}
          value={panel.grid.rows}
          onChange={(event) => onGridChange({ ...panel.grid, rows: Number(event.target.value) })}
        />
      </Field>
      <InfoBlock title="Schema-driven UI" text={`${panel.widgets.length} виджета описаны JSON-конфигом.`} />
    </div>
  );
}

function WidgetInspector({
  widget,
  onWidgetChange,
  onWidgetPropsChange,
  onDelete,
  onBringToFront,
  onSendToBack
}: {
  widget: WidgetConfig;
  onWidgetChange: (id: string, patch: Partial<WidgetConfig>) => void;
  onWidgetPropsChange: (id: string, patch: WidgetProps) => void;
  onDelete: (id: string) => void;
  onBringToFront: (id: string) => void;
  onSendToBack: (id: string) => void;
}) {
  const plugin = widgetRegistry[widget.type];

  return (
    <div className="space-y-5">
      <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded bg-slate-800 text-cyanline">
            <plugin.Icon size={18} />
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-white">{plugin.title}</div>
            <div className="truncate text-xs text-slate-400">{widget.id}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {(["x", "y", "w", "h"] as const).map((key) => (
          <Field key={key} label={key.toUpperCase()}>
            <input
              className="field-control"
              type="number"
              min={key === "x" || key === "y" ? 0 : 1}
              value={widget[key]}
              onChange={(event) => onWidgetChange(widget.id, { [key]: Number(event.target.value) })}
            />
          </Field>
        ))}
      </div>

      <Field label="Источник данных">
        <select
          className="field-control"
          value={widget.data.topic}
          onChange={(event) =>
            onWidgetChange(widget.id, {
              data: { source: "live", topic: event.target.value as TopicId }
            })
          }
        >
          {TOPICS.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.label}
            </option>
          ))}
        </select>
      </Field>

      <div className="space-y-3">
        {plugin.fields.map((field) => (
          <PluginField
            key={field.key}
            field={field}
            value={widget.props[field.key]}
            onChange={(value) => onWidgetPropsChange(widget.id, { [field.key]: value })}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <ToolButton title="На передний план" onClick={() => onBringToFront(widget.id)}>
          <Layers size={17} />
        </ToolButton>
        <ToolButton title="На задний план" onClick={() => onSendToBack(widget.id)}>
          <SendToBack size={17} />
        </ToolButton>
        <ToolButton title="Удалить" danger onClick={() => onDelete(widget.id)}>
          <Trash2 size={17} />
        </ToolButton>
      </div>
    </div>
  );
}

function PluginField({ field, value, onChange }: { field: WidgetField; value: WidgetProps[string]; onChange: (value: WidgetProps[string]) => void }) {
  if (field.key === "tone") {
    return (
      <Field label={field.label}>
        <div className="flex flex-wrap gap-2">
          {(field.options || Object.keys(toneColors)).map((option) => (
            <button
              key={option}
              type="button"
              title={option}
              aria-label={option}
              onClick={() => onChange(option)}
              className={`h-8 w-8 rounded-full border-2 ${value === option ? "border-white" : "border-transparent"}`}
              style={{ background: toneColors[option] }}
            />
          ))}
        </div>
      </Field>
    );
  }

  if (field.type === "select") {
    return (
      <Field label={field.label}>
        <select className="field-control" value={String(value ?? "")} onChange={(event) => onChange(event.target.value)}>
          {(field.options || []).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </Field>
    );
  }

  if (field.type === "textarea") {
    return (
      <Field label={field.label}>
        <textarea className="field-control min-h-24 resize-y" value={String(value ?? "")} onChange={(event) => onChange(event.target.value)} />
      </Field>
    );
  }

  if (field.type === "series") {
    const text = Array.isArray(value) ? value.join(", ") : String(value ?? "");
    return (
      <Field label={field.label}>
        <input
          className="field-control"
          value={text}
          onChange={(event) =>
            onChange(
              event.target.value
                .split(",")
                .map((part) => Number(part.trim()))
                .filter(Number.isFinite)
            )
          }
        />
      </Field>
    );
  }

  return (
    <Field label={field.label}>
      <input
        className="field-control"
        type={field.type === "number" ? "number" : "text"}
        value={String(value ?? "")}
        onChange={(event) => onChange(field.type === "number" ? Number(event.target.value) : event.target.value)}
      />
    </Field>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-slate-400">{label}</span>
      {children}
    </label>
  );
}

function ToolButton({ title, danger = false, onClick, children }: { title: string; danger?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`grid h-10 place-items-center rounded-md border transition ${
        danger
          ? "border-rose-400/30 bg-rose-400/10 text-rose-200 hover:bg-rose-400/20"
          : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-cyanline hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function InfoBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
      <div className="text-sm font-medium text-white">{title}</div>
      <p className="mt-1 text-xs leading-5 text-slate-400">{text}</p>
    </div>
  );
}
