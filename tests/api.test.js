import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createIncidentServer } from "../src/server.js";

test("http api opens and lists incidents", async () => {
  const server = createIncidentServer();
  server.listen(0);
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;

  const created = await fetch(base + "/api/incidents", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: "API latency", service: "edge-api", symptoms: ["latency"], consumedMinutes: 4 })
  });
  assert.equal(created.status, 201);

  const listed = await fetch(base + "/api/incidents");
  const body = await listed.json();
  assert.equal(body.incidents.length, 1);
  assert.equal(body.incidents[0].service, "edge-api");

  server.close();
});
