import test from "node:test";
import assert from "node:assert/strict";
import { EventStore } from "../src/domain/event-store.js";
import { IncidentService } from "../src/domain/incident-service.js";
import { calculateBurnRate, severityFromBurnRate } from "../src/domain/slo.js";

test("calculates SLO burn-rate based severity", () => {
  const burnRate = calculateBurnRate({ errorBudgetMinutes: 43.2, consumedMinutes: 12, windowMinutes: 60 });
  assert.ok(burnRate > 6);
  assert.equal(severityFromBurnRate(15), "SEV1");
});

test("projects incidents from immutable events", () => {
  const store = new EventStore();
  const service = new IncidentService(store);
  const opened = service.openIncident({ title: "Checkout errors", service: "checkout", symptoms: ["errors"], consumedMinutes: 10 });
  service.addTimelineEvent(opened.id, { message: "Rolled back deployment", kind: "mitigation", actor: "oncall" });

  const [incident] = service.listIncidents();
  assert.equal(incident.title, "Checkout errors");
  assert.equal(incident.timeline.length, 2);
  assert.ok(service.suggestAutomation(incident).length > 0);
});
