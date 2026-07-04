import { widgetRegistry } from "../widget/registry";
import { TOPICS } from "./topics";
import type { PanelConfig, TopicId, WidgetConfig, WidgetProps, WidgetType } from "./types";

export const DEFAULT_GRID = { cols: 24, rows: 14 };

export function createDefaultPanel(): PanelConfig {
  const widgets: WidgetConfig[] = [
    widget("text", "hero", 0, 0, 8, 2, { title: "Тихоокеанская техно-выставка", body: "Операционная панель зала A в реальном времени", tone: "teal" }, "visitors"),
    widget("status", "status-main", 8, 0, 4, 2, { label: "Главный экран", status: "online", detail: "Рендерер активен" }, "network"),
    widget("metric", "m-visitors", 12, 0, 3, 2, { label: "Посетители", value: 1468, unit: "", trend: "+12%" }, "visitors"),
    widget("metric", "m-engage", 15, 0, 3, 2, { label: "Вовлеч.", value: 78, unit: "%", trend: "+4%" }, "engagement"),
    widget("metric", "m-energy", 18, 0, 3, 2, { label: "Энергия", value: 18.4, unit: "кВт", trend: "-3%" }, "energy"),
    widget("metric", "m-queue", 21, 0, 3, 2, { label: "Очередь", value: 6, unit: "мин", trend: "стаб." }, "queue"),
    widget("chart", "chart-traffic", 0, 2, 8, 5, { title: "Посетители по минутам", series: [21, 29, 35, 48, 52, 61, 58, 72, 80, 86, 92, 88] }, "visitors"),
    widget("video", "video-entry", 8, 2, 8, 5, { title: "Поток у входа", status: "Live", zone: "Вход 2" }, "devices"),
    widget("chart", "chart-engage", 16, 2, 8, 5, { title: "Глубина взаимодействия", series: [42, 44, 51, 53, 60, 58, 68, 72, 76, 74, 82, 86], tone: "rose" }, "engagement"),
    widget("gauge", "g-engage", 0, 7, 4, 4, { label: "Вовлеченность", min: 0, max: 100, value: 76, unit: "%", tone: "green" }, "engagement"),
    widget("gauge", "g-temp", 4, 7, 4, 4, { label: "Комфорт", min: 15, max: 32, value: 22, unit: "C", tone: "amber" }, "temperature"),
    widget("metric", "m-noise", 8, 7, 4, 2, { label: "Шум", value: 64, unit: "дБ", trend: "+1 дБ" }, "noise"),
    widget("status", "status-audio", 12, 7, 4, 2, { label: "Аудио", status: "online", detail: "4 зоны синхронизированы" }, "devices"),
    widget("metric", "m-temp", 16, 7, 4, 2, { label: "Темп.", value: 22.4, unit: "C", trend: "норма" }, "temperature"),
    widget("status", "status-net", 20, 7, 4, 2, { label: "Сеть", status: "online", detail: "Задержка 18 мс" }, "network"),
    widget("text", "note-curator", 8, 9, 8, 2, { title: "Следующий доклад 18:30", body: "Сцена робототехники, восточный экран", tone: "amber" }, "visitors"),
    widget("metric", "m-devices", 16, 9, 4, 2, { label: "Устройства", value: 42, unit: "", trend: "все подключены" }, "devices"),
    widget("status", "status-light", 20, 9, 4, 2, { label: "Свет", status: "warning", detail: "Зона C нагревается" }, "temperature"),
    widget("text", "sponsor", 0, 11, 6, 3, { title: "Демо партнера", body: "Сканируйте бейджи у западной стойки", tone: "violet" }, "queue"),
    widget("chart", "chart-energy", 6, 11, 6, 3, { title: "Кривая энергии", series: [18, 19, 18, 21, 20, 18, 17, 18], tone: "green" }, "energy"),
    widget("metric", "m-latency", 12, 11, 3, 3, { label: "Задержка", value: 18, unit: "мс", trend: "хорошо" }, "network"),
    widget("metric", "m-sessions", 15, 11, 3, 3, { label: "Сессии", value: 312, unit: "", trend: "+19" }, "visitors"),
    widget("status", "status-kiosk", 18, 11, 3, 3, { label: "Киоск", status: "online", detail: "Готов" }, "devices"),
    widget("metric", "m-score", 21, 11, 3, 3, { label: "NPS", value: 91, unit: "", trend: "+2" }, "engagement")
  ];

  widgets.forEach((item, index) => {
    item.z = index;
  });

  return {
    schemaVersion: 1,
    name: "Интерактивная панель зала A",
    theme: "nocturne",
    grid: { ...DEFAULT_GRID },
    dataSources: [{ id: "live", type: "websocket", url: "/live", topics: TOPICS.map((topic) => topic.id) }],
    widgets
  };
}

function widget(
  type: WidgetType,
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  props: WidgetProps,
  topic: TopicId
): WidgetConfig {
  const plugin = widgetRegistry[type];
  return {
    id,
    type,
    x,
    y,
    w,
    h,
    z: 0,
    props: { ...plugin.defaults, ...props },
    data: { source: "live", topic }
  };
}
