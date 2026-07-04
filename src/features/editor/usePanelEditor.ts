import { useCallback, useEffect, useMemo, useState } from "react";
import { createDefaultPanel } from "../../entities/panel/config";
import type { GridConfig, PanelConfig, WidgetConfig, WidgetProps, WidgetType } from "../../entities/panel/types";
import { normalizeWidget, toPortableConfig, validatePanelConfig } from "../../entities/panel/validation";
import { widgetRegistry } from "../../entities/widget/registry";
import { createId } from "../../shared/lib/id";
import { savePanelConfig } from "../../shared/lib/storage";

export type EditorMode = "edit" | "preview";
export type SaveState = "saved" | "dirty";

export function usePanelEditor(initialConfig: PanelConfig) {
  const [panel, setPanelState] = useState<PanelConfig>(initialConfig);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<EditorMode>("edit");
  const [saveState, setSaveState] = useState<SaveState>("saved");

  useEffect(() => {
    setSaveState("dirty");
    const timer = window.setTimeout(() => {
      savePanelConfig(toPortableConfig(panel));
      setSaveState("saved");
    }, 300);
    return () => window.clearTimeout(timer);
  }, [panel]);

  const selectedWidget = useMemo(
    () => panel.widgets.find((widget) => widget.id === selectedId) ?? null,
    [panel.widgets, selectedId]
  );

  const setPanel = useCallback((config: unknown) => {
    const next = validatePanelConfig(config);
    setPanelState(next);
    setSelectedId(null);
  }, []);

  const updatePanel = useCallback((patch: Partial<PanelConfig>) => {
    setPanelState((current) => ({ ...current, ...patch }));
  }, []);

  const updateGrid = useCallback((grid: GridConfig) => {
    setPanelState((current) => {
      const nextGrid = {
        cols: Math.min(36, Math.max(12, Math.round(grid.cols))),
        rows: Math.min(24, Math.max(8, Math.round(grid.rows)))
      };
      return {
        ...current,
        grid: nextGrid,
        widgets: current.widgets.map((widget) => normalizeWidget(widget, nextGrid))
      };
    });
  }, []);

  const addWidget = useCallback((type: WidgetType, x: number, y: number) => {
    const plugin = widgetRegistry[type];
    setPanelState((current) => {
      const widget: WidgetConfig = normalizeWidget(
        {
          id: createId(type),
          type,
          x,
          y,
          w: plugin.defaultSize.w,
          h: plugin.defaultSize.h,
          z: nextLayer(current.widgets),
          props: { ...plugin.defaults },
          data: { source: "live", topic: "visitors" }
        },
        current.grid
      );
      setSelectedId(widget.id);
      return { ...current, widgets: [...current.widgets, widget] };
    });
  }, []);

  const updateWidget = useCallback((id: string, patch: Partial<WidgetConfig>) => {
    setPanelState((current) => ({
      ...current,
      widgets: current.widgets.map((widget) =>
        widget.id === id ? normalizeWidget({ ...widget, ...patch }, current.grid) : widget
      )
    }));
  }, []);

  const updateWidgetProps = useCallback((id: string, patch: WidgetProps) => {
    setPanelState((current) => ({
      ...current,
      widgets: current.widgets.map((widget) =>
        widget.id === id ? { ...widget, props: { ...widget.props, ...patch } } : widget
      )
    }));
  }, []);

  const deleteWidget = useCallback((id: string) => {
    setPanelState((current) => ({
      ...current,
      widgets: current.widgets.filter((widget) => widget.id !== id)
    }));
    setSelectedId((current) => (current === id ? null : current));
  }, []);

  const bringToFront = useCallback((id: string) => {
    setPanelState((current) => ({
      ...current,
      widgets: compactLayers(
        current.widgets.map((widget) => (widget.id === id ? { ...widget, z: nextLayer(current.widgets) } : widget))
      )
    }));
  }, []);

  const sendToBack = useCallback((id: string) => {
    setPanelState((current) => ({
      ...current,
      widgets: compactLayers(current.widgets.map((widget) => (widget.id === id ? { ...widget, z: 0 } : { ...widget, z: widget.z + 1 })))
    }));
  }, []);

  const resetDemo = useCallback(() => {
    setPanelState(createDefaultPanel());
    setSelectedId(null);
  }, []);

  return {
    panel,
    selectedId,
    selectedWidget,
    mode,
    saveState,
    setMode,
    setPanel,
    updatePanel,
    updateGrid,
    setSelectedId,
    addWidget,
    updateWidget,
    updateWidgetProps,
    deleteWidget,
    bringToFront,
    sendToBack,
    resetDemo
  };
}

function nextLayer(widgets: WidgetConfig[]): number {
  return widgets.reduce((max, widget) => Math.max(max, widget.z), -1) + 1;
}

function compactLayers(widgets: WidgetConfig[]): WidgetConfig[] {
  return widgets
    .slice()
    .sort((left, right) => left.z - right.z)
    .map((widget, index) => ({ ...widget, z: index }));
}
