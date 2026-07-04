export type ThemeName = "nocturne" | "gallery";

export type TopicId =
  | "visitors"
  | "engagement"
  | "temperature"
  | "noise"
  | "energy"
  | "queue"
  | "devices"
  | "network";

export type WidgetType = "text" | "metric" | "chart" | "gauge" | "status" | "video" | "chat";

export type FieldType = "text" | "textarea" | "number" | "select" | "series";

export interface GridConfig {
  cols: number;
  rows: number;
}

export interface DataSourceConfig {
  id: "live";
  type: "websocket";
  url: string;
  topics: TopicId[];
}

export interface WidgetDataBinding {
  source: "live";
  topic: TopicId;
}

export type WidgetProps = Record<string, string | number | number[]>;

export interface WidgetConfig {
  id: string;
  type: WidgetType;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  props: WidgetProps;
  data: WidgetDataBinding;
}

export interface PanelConfig {
  schemaVersion: 1;
  name: string;
  theme: ThemeName;
  grid: GridConfig;
  dataSources: DataSourceConfig[];
  widgets: WidgetConfig[];
}

export interface LivePacket {
  value: number;
  unit: string;
  trend: string;
  status: "online" | "warning" | "critical";
  detail: string;
  series: number[];
}

export type LiveSnapshot = Partial<Record<TopicId, LivePacket>>;
