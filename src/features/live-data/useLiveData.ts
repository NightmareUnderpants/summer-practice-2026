import { useEffect, useRef, useState } from "react";
import type { LiveSnapshot } from "../../entities/panel/types";
import { makeLiveSnapshot } from "./liveSimulator";

export type LiveStatus = "connecting" | "live" | "simulated" | "offline";

interface LiveMessage {
  type: "snapshot";
  data: LiveSnapshot;
}

export function useLiveData(url: string) {
  const [snapshot, setSnapshot] = useState<LiveSnapshot>(() => makeLiveSnapshot(0));
  const [status, setStatus] = useState<LiveStatus>("connecting");
  const seedRef = useRef(0);

  useEffect(() => {
    let socket: WebSocket | null = null;
    let simulationTimer: number | null = null;
    let disposed = false;

    const startSimulation = () => {
      if (simulationTimer !== null) return;
      setStatus("simulated");
      simulationTimer = window.setInterval(() => {
        seedRef.current += 1;
        setSnapshot(makeLiveSnapshot(seedRef.current));
      }, 1200);
    };

    if (!url || window.location.protocol === "file:") {
      startSimulation();
      return () => {
        if (simulationTimer !== null) window.clearInterval(simulationTimer);
      };
    }

    try {
      const wsUrl = new URL(url, window.location.href);
      wsUrl.protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      socket = new WebSocket(wsUrl);

      socket.addEventListener("open", () => setStatus("live"));
      socket.addEventListener("message", (event) => {
        const message = JSON.parse(event.data) as LiveMessage;
        if (message.type === "snapshot") setSnapshot(message.data);
      });
      socket.addEventListener("close", () => {
        if (!disposed) startSimulation();
      });
      socket.addEventListener("error", () => {
        if (!disposed) setStatus("offline");
      });
    } catch {
      startSimulation();
    }

    return () => {
      disposed = true;
      socket?.close();
      if (simulationTimer !== null) window.clearInterval(simulationTimer);
    };
  }, [url]);

  return { snapshot, status };
}
