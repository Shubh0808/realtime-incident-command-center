import { calculateBurnRate, severityFromBurnRate } from "./slo.js";

export class IncidentService {
  constructor(store) {
    this.store = store;
  }

  openIncident(input) {
    const burnRate = calculateBurnRate({
      errorBudgetMinutes: input.errorBudgetMinutes ?? 43.2,
      consumedMinutes: input.consumedMinutes ?? 1,
      windowMinutes: input.windowMinutes ?? 60
    });
    return this.store.append("incident.opened", {
      title: input.title,
      service: input.service,
      symptoms: input.symptoms ?? [],
      status: "open",
      burnRate,
      severity: input.severity ?? severityFromBurnRate(burnRate),
      commander: input.commander ?? "unassigned"
    });
  }

  addTimelineEvent(incidentId, input) {
    return this.store.append("incident.timeline_added", {
      incidentId,
      kind: input.kind ?? "note",
      message: input.message,
      actor: input.actor ?? "system"
    });
  }

  listIncidents() {
    const incidents = new Map();
    for (const event of this.store.all()) {
      if (event.type === "incident.opened") {
        incidents.set(event.id, { id: event.id, ...event.payload, timeline: [event] });
      }
      if (event.type === "incident.timeline_added") {
        const incident = incidents.get(event.payload.incidentId);
        if (incident) {
          incident.timeline.push(event);
          if (event.payload.kind === "resolved") {
            incident.status = "resolved";
          }
        }
      }
    }
    return [...incidents.values()].sort((left, right) => right.severity.localeCompare(left.severity));
  }

  suggestAutomation(incident) {
    const symptoms = new Set(incident.symptoms ?? []);
    const suggestions = [];
    if (symptoms.has("latency") || incident.burnRate >= 6) {
      suggestions.push("Scale service replicas and check saturation dashboards.");
    }
    if (symptoms.has("errors")) {
      suggestions.push("Compare latest deployment SHA with error spike timestamp.");
    }
    if (incident.service?.includes("payment")) {
      suggestions.push("Validate webhook retries, queue lag, and gateway health.");
    }
    return suggestions;
  }
}
