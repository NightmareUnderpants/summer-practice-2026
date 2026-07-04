import { formatNumber, clamp } from "../../shared/lib/math";
import type { WidgetRendererProps } from "./types";
import { readNumber, readSeries, readString, toneColor, topicColor } from "./visual";

export function TextWidget({ widget }: WidgetRendererProps) {
  const color = toneColor(widget.props.tone);
  return (
    <div className="flex h-full flex-col justify-center border-l-4 pl-3" style={{ borderColor: color }}>
      <h2 className="text-lg font-semibold text-white">{readString(widget.props.title)}</h2>
      <p className="mt-2 text-sm leading-5 text-slate-300">{readString(widget.props.body)}</p>
    </div>
  );
}

export function MetricWidget({ widget, live }: WidgetRendererProps) {
  const packet = live[widget.data.topic];
  const value = packet?.value ?? readNumber(widget.props.value);
  const trend = packet?.trend ?? readString(widget.props.trend);
  const color = topicColor(widget, packet);

  return (
    <div className="flex h-full flex-col justify-between border-l-4 pl-3" style={{ borderColor: color }}>
      <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {readString(widget.props.label)}
      </span>
      <div className="flex items-end gap-1">
        <strong className="text-3xl font-semibold leading-none" style={{ color }}>
          {formatNumber(value)}
        </strong>
        <span className="text-sm text-slate-400">{packet?.unit || readString(widget.props.unit)}</span>
      </div>
      <span className="text-xs text-slate-300">{trend}</span>
    </div>
  );
}

export function ChartWidget({ widget, live }: WidgetRendererProps) {
  const packet = live[widget.data.topic];
  const series = packet?.series?.length ? packet.series : readSeries(widget.props.series);
  const color = topicColor(widget, packet);
  const points = buildChartPoints(series);
  const area = `0,96 ${points.join(" ")} 100,96`;

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-2 text-sm font-medium text-white">
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
        <span>{readString(widget.props.title)}</span>
      </div>
      <svg className="min-h-0 flex-1" viewBox="0 0 100 100" preserveAspectRatio="none" role="img">
        {[24, 52, 80].map((y) => (
          <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="rgba(148, 163, 184, 0.2)" />
        ))}
        <polygon points={area} fill={color} opacity="0.16" />
        <polyline points={points.join(" ")} fill="none" stroke={color} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

export function GaugeWidget({ widget, live }: WidgetRendererProps) {
  const packet = live[widget.data.topic];
  const min = readNumber(widget.props.min);
  const max = readNumber(widget.props.max, 100);
  const value = packet?.value ?? readNumber(widget.props.value);
  const pct = clamp((value - min) / Math.max(1, max - min), 0, 1);
  const color = topicColor(widget, packet);

  return (
    <div className="gauge-widget flex h-full min-h-0 flex-col items-center justify-center overflow-hidden text-center">
      <svg className="gauge-arc w-full shrink min-h-0" viewBox="0 0 120 80" role="img" preserveAspectRatio="xMidYMid meet">
        <path d="M 20 66 A 42 42 0 0 1 100 66" fill="none" stroke="rgba(148,163,184,.25)" strokeWidth="12" strokeLinecap="round" />
        <path
          d="M 20 66 A 42 42 0 0 1 100 66"
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${Math.round(pct * 100)} 100`}
        />
      </svg>
      <div className="gauge-copy min-h-0 max-w-full shrink-0">
        <div className="truncate text-[11px] uppercase leading-tight text-slate-400" style={{ color }}>
          {readString(widget.props.label)}
        </div>
        <strong className="block truncate text-xl font-semibold leading-tight" style={{ color }}>
          {formatNumber(value)} {packet?.unit || readString(widget.props.unit)}
        </strong>
      </div>
    </div>
  );
}

export function StatusWidget({ widget, live }: WidgetRendererProps) {
  const packet = live[widget.data.topic];
  const status = packet?.status ?? readString(widget.props.status, "online");
  const detail = packet?.detail ?? readString(widget.props.detail);
  const statusClass = status === "critical" ? "bg-rose-500" : status === "warning" ? "bg-amber-400" : "bg-emerald-400";

  return (
    <div className="flex h-full flex-col justify-center gap-3">
      <span className="text-sm text-slate-400">{readString(widget.props.label)}</span>
      <div className="flex items-center gap-3">
        <span className={`h-3 w-3 rounded-full ${statusClass}`} />
        <div>
          <div className="font-medium text-white">{statusLabel(status)}</div>
          <div className="text-xs text-slate-400">{detail}</div>
        </div>
      </div>
    </div>
  );
}

export function VideoWidget({ widget, mode }: WidgetRendererProps) {
  const src = readString(widget.props.src).trim();

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="font-medium text-white">{readString(widget.props.title)}</span>
        <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
          {readString(widget.props.status, "Live")}
        </span>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-md border border-white/10 bg-slate-950">
        {src ? (
          <video className="h-full w-full object-cover" src={src} autoPlay muted loop playsInline controls={mode === "edit"} />
        ) : (
          <div className="video-placeholder h-full w-full" />
        )}
        <span className="absolute bottom-2 left-2 rounded bg-black/55 px-2 py-1 text-xs text-white">
          {readString(widget.props.zone)}
        </span>
      </div>
    </div>
  );
}

export function ChatWidget({ widget }: WidgetRendererProps) {
  const lines = readString(widget.props.messages)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(-9);
  const color = toneColor(widget.props.tone);

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-start justify-between">
        <div>
          <div className="font-medium text-white">{readString(widget.props.title)}</div>
          <div className="text-xs text-slate-400">{readString(widget.props.channel)}</div>
        </div>
        <span className="mt-1 h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      </div>
      <div className="styled-scroll min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {lines.map((line, index) => {
          const [author, ...rest] = line.split(":");
          const text = rest.length ? rest.join(":").trim() : line;
          return (
            <div key={`${line}-${index}`} className="flex gap-2">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs text-white" style={{ borderColor: color }}>
                {(author || "U").slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 rounded-md bg-white/7 px-2 py-1">
                <div className="truncate text-[11px] text-slate-300">{rest.length ? author : `Гость ${index + 1}`}</div>
                <div className="line-clamp-2 text-xs text-white">{text}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function buildChartPoints(series: number[]): string[] {
  const safe = series.length >= 2 ? series : [0, 1];
  const min = Math.min(...safe);
  const max = Math.max(...safe);
  const range = Math.max(1, max - min);
  return safe.map((value, index) => {
    const x = (index / Math.max(1, safe.length - 1)) * 100;
    const y = 88 - ((value - min) / range) * 72;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
}

function statusLabel(status: string): string {
  if (status === "critical") return "Критично";
  if (status === "warning") return "Внимание";
  return "Онлайн";
}
