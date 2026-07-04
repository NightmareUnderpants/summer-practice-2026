import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import type { FieldType, LiveSnapshot, WidgetConfig, WidgetProps, WidgetType } from "../panel/types";

export interface WidgetField {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
}

export interface WidgetRendererProps {
  widget: WidgetConfig;
  live: LiveSnapshot;
  mode: "edit" | "preview";
}

export interface WidgetPlugin {
  type: WidgetType;
  title: string;
  hint: string;
  Icon: LucideIcon;
  defaultSize: {
    w: number;
    h: number;
  };
  defaults: WidgetProps;
  fields: WidgetField[];
  Renderer: ComponentType<WidgetRendererProps>;
}
