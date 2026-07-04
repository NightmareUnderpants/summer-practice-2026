import type { PanelConfig } from "../../entities/panel/types";

const STORAGE_KEY = "exhibition-panel-builder-config-v2";

export function loadPanelConfig(): PanelConfig | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PanelConfig) : null;
  } catch {
    return null;
  }
}

export function savePanelConfig(config: PanelConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}
