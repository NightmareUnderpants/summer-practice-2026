import { useCallback, useEffect, useMemo, useState } from "react";
import { createDefaultPanel } from "../entities/panel/config";
import type { PanelConfig } from "../entities/panel/types";
import { toPortableConfig, validatePanelConfig } from "../entities/panel/validation";
import { Inspector } from "../features/editor/Inspector";
import { Palette } from "../features/editor/Palette";
import { StageCanvas } from "../features/editor/StageCanvas";
import { TopBar } from "../features/editor/TopBar";
import { TopicList } from "../features/editor/TopicList";
import { usePanelEditor } from "../features/editor/usePanelEditor";
import { useLiveData } from "../features/live-data/useLiveData";
import { loadPanelConfig } from "../shared/lib/storage";
import { slugify } from "../shared/lib/math";

interface PresetMeta {
  label: string;
  url: string;
}

export function App() {
  const initialConfig = useMemo(() => {
    const stored = loadPanelConfig();
    if (!stored) return createDefaultPanel();
    try {
      return validatePanelConfig(stored);
    } catch {
      return createDefaultPanel();
    }
  }, []);

  const editor = usePanelEditor(initialConfig);
  const liveUrl = editor.panel.dataSources[0]?.url || "/live";
  const { snapshot, status } = useLiveData(liveUrl);
  const [renderMs, setRenderMs] = useState(0);
  const [benchmarkText, setBenchmarkText] = useState("");
  const [benchmarkPending, setBenchmarkPending] = useState(false);
  const [presets, setPresets] = useState<PresetMeta[]>([]);

  useEffect(() => {
    fetch("/presets")
      .then((response) => (response.ok ? response.json() : []))
      .then((data: unknown) => {
        if (Array.isArray(data)) setPresets(data.filter(isPresetMeta));
      })
      .catch(() => setPresets([]));
  }, []);

  useEffect(() => {
    if (!benchmarkPending || renderMs <= 0) return;
    setBenchmarkText(`KPI ${renderMs.toFixed(1)} мс`);
    setBenchmarkPending(false);
  }, [benchmarkPending, renderMs]);

  const importConfig = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          editor.setPanel(JSON.parse(String(reader.result)));
        } catch (error) {
          window.alert(error instanceof Error ? error.message : "Не удалось импортировать JSON");
        }
      };
      reader.readAsText(file);
    },
    [editor]
  );

  const exportConfig = useCallback(() => {
    const json = JSON.stringify(toPortableConfig(editor.panel), null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slugify(editor.panel.name)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [editor.panel]);

  const loadPreset = useCallback(
    async (url: string) => {
      if (!url) {
        editor.resetDemo();
        return;
      }
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${response.status}`);
        editor.setPanel((await response.json()) as PanelConfig);
      } catch (error) {
        window.alert(`Не удалось загрузить пресет: ${error instanceof Error ? error.message : "ошибка"}`);
      }
    },
    [editor]
  );

  const runBenchmark = useCallback(() => {
    if (editor.panel.widgets.length < 20) editor.resetDemo();
    setBenchmarkPending(true);
    setBenchmarkText("KPI...");
  }, [editor]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100">
      <Palette onAdd={(type) => editor.addWidget(type, 0, 0)} footer={<TopicList live={snapshot} />} />
      <main className="flex min-w-0 flex-1 flex-col">
        <TopBar
          panelName={editor.panel.name}
          mode={editor.mode}
          saveState={editor.saveState}
          liveStatus={status}
          renderMs={renderMs}
          benchmarkText={benchmarkText}
          presets={presets}
          onNameChange={(name) => editor.updatePanel({ name })}
          onModeChange={(mode) => {
            editor.setMode(mode);
            if (mode === "preview") editor.setSelectedId(null);
          }}
          onResetDemo={editor.resetDemo}
          onBenchmark={runBenchmark}
          onImport={importConfig}
          onExport={exportConfig}
          onPresetSelect={loadPreset}
        />
        <StageCanvas
          mode={editor.mode}
          selectedId={editor.selectedId}
          widgets={editor.panel.widgets}
          grid={editor.panel.grid}
          live={snapshot}
          onSelect={editor.setSelectedId}
          onDropWidget={editor.addWidget}
          onMoveWidget={editor.updateWidget}
          onActivateWidget={editor.bringToFront}
          onRenderMeasured={setRenderMs}
        />
      </main>
      <Inspector
        panel={editor.panel}
        selectedWidget={editor.selectedWidget}
        onGridChange={editor.updateGrid}
        onWidgetChange={editor.updateWidget}
        onWidgetPropsChange={editor.updateWidgetProps}
        onDelete={editor.deleteWidget}
        onBringToFront={editor.bringToFront}
        onSendToBack={editor.sendToBack}
      />
    </div>
  );
}

function isPresetMeta(value: unknown): value is PresetMeta {
  return (
    value !== null &&
    typeof value === "object" &&
    "label" in value &&
    "url" in value &&
    typeof value.label === "string" &&
    typeof value.url === "string"
  );
}
