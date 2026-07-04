import { Activity, BarChart3, Gauge, Hash, MessageSquareText, Text, Video, Wifi } from "lucide-react";
import type { WidgetPlugin } from "./types";
import { ChartWidget, ChatWidget, GaugeWidget, MetricWidget, StatusWidget, TextWidget, VideoWidget } from "./renderers";

export const widgetRegistry: Record<string, WidgetPlugin> = {
  text: {
    type: "text",
    title: "Текст",
    hint: "Заголовок и пояснение",
    Icon: Text,
    defaultSize: { w: 6, h: 3 },
    defaults: { title: "Новый блок", body: "Описание для посетителей выставки", tone: "teal" },
    fields: [
      { key: "title", label: "Заголовок", type: "text" },
      { key: "body", label: "Текст", type: "textarea" },
      { key: "tone", label: "Акцент", type: "select", options: ["teal", "rose", "amber", "green", "violet", "blue"] }
    ],
    Renderer: TextWidget
  },
  metric: {
    type: "metric",
    title: "Метрика",
    hint: "Число из live-данных",
    Icon: Hash,
    defaultSize: { w: 4, h: 2 },
    defaults: { label: "Посетители", value: 1240, unit: "", trend: "+8%", tone: "teal" },
    fields: [
      { key: "label", label: "Подпись", type: "text" },
      { key: "value", label: "Значение", type: "number" },
      { key: "unit", label: "Ед. изм.", type: "text" },
      { key: "trend", label: "Тренд", type: "text" },
      { key: "tone", label: "Акцент", type: "select", options: ["teal", "rose", "amber", "green", "violet", "blue"] }
    ],
    Renderer: MetricWidget
  },
  chart: {
    type: "chart",
    title: "График",
    hint: "Линейная динамика",
    Icon: BarChart3,
    defaultSize: { w: 8, h: 4 },
    defaults: { title: "Динамика", series: [20, 34, 29, 48, 42, 59, 71, 63], tone: "teal" },
    fields: [
      { key: "title", label: "Заголовок", type: "text" },
      { key: "series", label: "Ряд", type: "series" },
      { key: "tone", label: "Акцент", type: "select", options: ["teal", "rose", "amber", "green", "violet", "blue"] }
    ],
    Renderer: ChartWidget
  },
  gauge: {
    type: "gauge",
    title: "Индикатор",
    hint: "Шкала состояния",
    Icon: Gauge,
    defaultSize: { w: 4, h: 4 },
    defaults: { label: "Комфорт", min: 0, max: 100, value: 76, unit: "%", tone: "green" },
    fields: [
      { key: "label", label: "Подпись", type: "text" },
      { key: "min", label: "Минимум", type: "number" },
      { key: "max", label: "Максимум", type: "number" },
      { key: "value", label: "Значение", type: "number" },
      { key: "unit", label: "Ед. изм.", type: "text" },
      { key: "tone", label: "Акцент", type: "select", options: ["teal", "rose", "amber", "green", "violet", "blue"] }
    ],
    Renderer: GaugeWidget
  },
  status: {
    type: "status",
    title: "Статус",
    hint: "Состояние системы",
    Icon: Wifi,
    defaultSize: { w: 4, h: 2 },
    defaults: { label: "Сеть", status: "online", detail: "Норма" },
    fields: [
      { key: "label", label: "Подпись", type: "text" },
      { key: "status", label: "Статус", type: "select", options: ["online", "warning", "critical"] },
      { key: "detail", label: "Детали", type: "text" }
    ],
    Renderer: StatusWidget
  },
  video: {
    type: "video",
    title: "Видео",
    hint: "Поток или файл",
    Icon: Video,
    defaultSize: { w: 8, h: 5 },
    defaults: { title: "Камера входа", status: "Live", zone: "Вход 2", src: "" },
    fields: [
      { key: "title", label: "Заголовок", type: "text" },
      { key: "status", label: "Бейдж", type: "text" },
      { key: "zone", label: "Зона", type: "text" },
      { key: "src", label: "Источник видео", type: "text" }
    ],
    Renderer: VideoWidget
  },
  chat: {
    type: "chat",
    title: "Чат",
    hint: "Сообщения посетителей",
    Icon: MessageSquareText,
    defaultSize: { w: 6, h: 4 },
    defaults: {
      title: "Live-чат",
      channel: "#main-stage",
      messages: "Анна: Когда следующий доклад?\nМодератор: Через 5 минут.\nДима: Очередь в demo zone стала быстрее.",
      tone: "teal"
    },
    fields: [
      { key: "title", label: "Заголовок", type: "text" },
      { key: "channel", label: "Канал", type: "text" },
      { key: "messages", label: "Сообщения", type: "textarea" },
      { key: "tone", label: "Акцент", type: "select", options: ["teal", "rose", "amber", "green", "violet", "blue"] }
    ],
    Renderer: ChatWidget
  }
};

export const widgetPlugins = Object.values(widgetRegistry);
