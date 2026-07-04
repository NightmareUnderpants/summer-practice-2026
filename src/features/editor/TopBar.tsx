import { Download, Gauge, Play, Save, Upload, Wrench } from "lucide-react";
import type { ChangeEvent, ReactNode } from "react";
import type { LiveStatus } from "../live-data/useLiveData";
import type { EditorMode, SaveState } from "./usePanelEditor";

interface PresetMeta {
  label: string;
  url: string;
}

interface TopBarProps {
  panelName: string;
  mode: EditorMode;
  saveState: SaveState;
  liveStatus: LiveStatus;
  renderMs: number;
  benchmarkText: string;
  presets: PresetMeta[];
  onNameChange: (name: string) => void;
  onModeChange: (mode: EditorMode) => void;
  onResetDemo: () => void;
  onBenchmark: () => void;
  onImport: (file: File) => void;
  onExport: () => void;
  onPresetSelect: (url: string) => void;
}

export function TopBar({
  panelName,
  mode,
  saveState,
  liveStatus,
  renderMs,
  benchmarkText,
  presets,
  onNameChange,
  onModeChange,
  onResetDemo,
  onBenchmark,
  onImport,
  onExport,
  onPresetSelect
}: TopBarProps) {
  return (
    <header className="flex min-h-16 items-center justify-between gap-4 border-b border-white/10 bg-slate-950/70 px-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <input
          value={panelName}
          onChange={(event) => onNameChange(event.target.value)}
          className="min-w-64 max-w-md flex-1 rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-medium text-white outline-none focus:border-cyanline"
          aria-label="Название панели"
        />
        <Chip tone={saveState === "saved" ? "good" : "warn"}>{saveState === "saved" ? "Сохранено" : "Черновик"}</Chip>
        <Chip tone={liveStatus === "live" ? "good" : liveStatus === "offline" ? "bad" : "warn"}>{liveLabel(liveStatus)}</Chip>
        <Chip tone={renderMs <= 300 ? "good" : "bad"} testId="render-metric">{`Рендер ${renderMs.toFixed(1)} мс`}</Chip>
        {benchmarkText ? <Chip tone="good" testId="benchmark-metric">{benchmarkText}</Chip> : null}
      </div>

      <div className="flex items-center gap-2">
        <select
          className="h-10 max-w-52 rounded-md border border-white/10 bg-slate-900 px-3 text-xs text-slate-200 outline-none focus:border-cyanline"
          onChange={(event) => onPresetSelect(event.target.value)}
          aria-label="Пресет панели"
          defaultValue=""
        >
          <option value="">Демо-зал</option>
          {presets.map((preset) => (
            <option key={preset.url} value={preset.url}>
              {preset.label}
            </option>
          ))}
        </select>
        <IconButton title="Редактирование" active={mode === "edit"} onClick={() => onModeChange("edit")}>
          <Wrench size={18} />
        </IconButton>
        <IconButton title="Предпросмотр" active={mode === "preview"} onClick={() => onModeChange("preview")}>
          <Play size={18} />
        </IconButton>
        <IconButton title="Демо на 24 виджета" onClick={onResetDemo}>
          <Gauge size={18} />
        </IconButton>
        <IconButton title="Проверить KPI рендера" testId="benchmark-button" onClick={onBenchmark}>
          <Save size={18} />
        </IconButton>
        <label className="grid h-10 w-10 cursor-pointer place-items-center rounded-md border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-cyanline hover:text-white" title="Импорт JSON">
          <Upload size={18} />
          <input
            className="sr-only"
            type="file"
            accept="application/json,.json"
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              const file = event.target.files?.[0];
              if (file) onImport(file);
              event.target.value = "";
            }}
          />
        </label>
        <IconButton title="Экспорт JSON" onClick={onExport}>
          <Download size={18} />
        </IconButton>
      </div>
    </header>
  );
}

function IconButton({
  title,
  active = false,
  testId,
  onClick,
  children
}: {
  title: string;
  active?: boolean;
  testId?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      data-testid={testId}
      onClick={onClick}
      className={`grid h-10 w-10 place-items-center rounded-md border text-slate-300 transition ${
        active ? "border-cyanline bg-cyanline/15 text-white" : "border-white/10 bg-white/[0.04] hover:border-cyanline hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function Chip({ children, tone, testId }: { children: ReactNode; tone: "good" | "warn" | "bad"; testId?: string }) {
  const className =
    tone === "good"
      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
      : tone === "bad"
        ? "border-rose-400/30 bg-rose-400/10 text-rose-200"
        : "border-amber-400/30 bg-amber-400/10 text-amber-200";
  return (
    <span data-testid={testId} className={`shrink-0 rounded-full border px-2.5 py-1 text-xs ${className}`}>
      {children}
    </span>
  );
}

function liveLabel(status: LiveStatus): string {
  if (status === "live") return "WS live";
  if (status === "offline") return "WS ошибка";
  if (status === "simulated") return "Симуляция";
  return "WS...";
}
