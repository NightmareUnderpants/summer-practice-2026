"use strict";

const crypto = require("crypto");
const fs = require("fs");
const http = require("http");
const path = require("path");

const root = path.resolve(readArg("--dir") || "dist");
const publicRoot = path.resolve("public");
const port = Number(readArg("--port") || process.env.PORT || 4173);
const clients = new Set();
let tick = 0;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4"
};

const server = http.createServer((request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host}`);

  if (url.pathname === "/presets") {
    sendPresetList(response);
    return;
  }

  const relativePath = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const fromDist = safeJoin(root, relativePath);
  const fromPublic = safeJoin(publicRoot, relativePath);
  const filePath = fromDist && fs.existsSync(fromDist) ? fromDist : fromPublic;

  if (!filePath) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }
    response.writeHead(200, { "content-type": mimeTypes[path.extname(filePath)] || "application/octet-stream" });
    response.end(data);
  });
});

server.on("upgrade", (request, socket) => {
  if (request.url !== "/live") {
    socket.destroy();
    return;
  }

  const key = request.headers["sec-websocket-key"];
  if (!key) {
    socket.destroy();
    return;
  }

  const accept = crypto
    .createHash("sha1")
    .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
    .digest("base64");

  socket.write(
    [
      "HTTP/1.1 101 Switching Protocols",
      "Upgrade: websocket",
      "Connection: Upgrade",
      `Sec-WebSocket-Accept: ${accept}`,
      "",
      ""
    ].join("\r\n")
  );

  clients.add(socket);
  socket.write(encodeFrame(JSON.stringify(snapshot())));
  socket.on("close", () => clients.delete(socket));
  socket.on("error", () => clients.delete(socket));
  socket.on("data", () => {});
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Exhibition Panel Builder: http://127.0.0.1:${port}`);
});

setInterval(() => {
  const frame = encodeFrame(JSON.stringify(snapshot()));
  for (const client of clients) {
    if (!client.destroyed) client.write(frame);
  }
}, 1000);

function sendPresetList(response) {
  const presetDir = path.join(publicRoot, "presets");
  fs.readdir(presetDir, { withFileTypes: true }, (error, entries) => {
    if (error) {
      response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      response.end("[]");
      return;
    }

    const presets = entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
      .map((entry) => {
        const filePath = path.join(presetDir, entry.name);
        try {
          const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
          return {
            label: typeof parsed.name === "string" ? parsed.name : entry.name.replace(/\.json$/i, ""),
            url: `/presets/${entry.name}`
          };
        } catch {
          return { label: entry.name.replace(/\.json$/i, ""), url: `/presets/${entry.name}` };
        }
      });

    response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    response.end(JSON.stringify(presets));
  });
}

function snapshot() {
  tick += 1;
  const topics = [
    ["visitors", 1480, 95, ""],
    ["engagement", 76, 10, "%"],
    ["temperature", 22, 2.3, "C"],
    ["noise", 63, 8, "дБ"],
    ["energy", 18, 3.2, "кВт"],
    ["queue", 6, 2.4, "мин"],
    ["devices", 42, 3, ""],
    ["network", 18, 11, "мс"]
  ];
  const data = {};
  topics.forEach(([id, base, amplitude, unit], index) => {
    const value = Number((base + Math.sin((tick + index) / 3) * amplitude).toFixed(id === "energy" || id === "temperature" ? 1 : 0));
    const status = (id === "network" && value > 26) || (id === "temperature" && value > 24) ? "warning" : "online";
    data[id] = {
      value,
      unit,
      trend: Math.cos((tick + index) / 4) > 0 ? "+ поток" : "- поток",
      status,
      detail: status === "warning" ? "Проверьте порог" : "Норма",
      series: Array.from({ length: 18 }, (_, item) => Number(Math.max(0, value + Math.sin((tick + item + index) / 2) * (index + 3)).toFixed(1)))
    };
  });
  return { type: "snapshot", at: Date.now(), data };
}

function encodeFrame(input) {
  const payload = Buffer.from(input);
  const length = payload.length;
  if (length < 126) return Buffer.concat([Buffer.from([0x81, length]), payload]);
  if (length < 65536) {
    const header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(length, 2);
    return Buffer.concat([header, payload]);
  }
  const header = Buffer.alloc(10);
  header[0] = 0x81;
  header[1] = 127;
  header.writeBigUInt64BE(BigInt(length), 2);
  return Buffer.concat([header, payload]);
}

function safeJoin(base, relativePath) {
  const candidate = path.normalize(path.join(base, relativePath));
  return candidate.startsWith(base) ? candidate : null;
}

function readArg(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : null;
}
