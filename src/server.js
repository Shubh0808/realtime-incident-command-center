import { createReadStream } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { EventStore } from "./domain/event-store.js";
import { IncidentService } from "./domain/incident-service.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const publicRoot = join(root, "web");

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {};
}

function send(response, status, body) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body, null, 2));
}

function serveStatic(pathname, response) {
  const file = pathname === "/" ? "index.html" : pathname.slice(1);
  const fullPath = join(publicRoot, file);
  const type = extname(fullPath) === ".css" ? "text/css" : extname(fullPath) === ".js" ? "text/javascript" : "text/html";
  response.writeHead(200, { "content-type": type + "; charset=utf-8" });
  createReadStream(fullPath).on("error", () => send(response, 404, { error: "not_found" })).pipe(response);
}

export function createIncidentServer({ store = new EventStore(), service = new IncidentService(store) } = {}) {
  const clients = new Set();
  store.on("event", (event) => {
    for (const client of clients) {
      client.write("event: incident\ndata: " + JSON.stringify(event) + "\n\n");
    }
  });

  return createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://localhost");
      if (request.method === "GET" && url.pathname === "/health") {
        return send(response, 200, { ok: true });
      }
      if (request.method === "GET" && url.pathname === "/api/events") {
        response.writeHead(200, {
          "content-type": "text/event-stream",
          "cache-control": "no-cache",
          connection: "keep-alive"
        });
        response.write("\n");
        clients.add(response);
        request.on("close", () => clients.delete(response));
        return;
      }
      if (request.method === "GET" && url.pathname === "/api/incidents") {
        const incidents = service.listIncidents().map((incident) => ({
          ...incident,
          automation: service.suggestAutomation(incident)
        }));
        return send(response, 200, { incidents });
      }
      if (request.method === "POST" && url.pathname === "/api/incidents") {
        const event = service.openIncident(await readJson(request));
        return send(response, 201, event);
      }
      const eventRoute = url.pathname.match(/^\/api\/incidents\/([^/]+)\/events$/);
      if (request.method === "POST" && eventRoute) {
        const event = service.addTimelineEvent(eventRoute[1], await readJson(request));
        return send(response, 201, event);
      }
      if (request.method === "GET") {
        return serveStatic(url.pathname, response);
      }
      return send(response, 404, { error: "route_not_found" });
    } catch (error) {
      return send(response, 500, { error: "server_error", message: error.message });
    }
  });
}

if (import.meta.url === "file://" + process.argv[1]) {
  const port = Number(process.env.PORT ?? 8090);
  createIncidentServer().listen(port, () => {
    console.log("realtime-incident-command-center listening on http://localhost:" + port);
  });
}
