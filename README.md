# Realtime Incident Command Center

[![CI](https://github.com/Shubh0808/realtime-incident-command-center/actions/workflows/ci.yml/badge.svg)](https://github.com/Shubh0808/realtime-incident-command-center/actions/workflows/ci.yml)
![Full stack](https://img.shields.io/badge/full--stack-node%20%2B%20web-0A66C2)

A full-stack SRE/DevOps application for coordinating production incidents.
It uses event sourcing, SLO burn-rate calculation, and Server-Sent Events for a
real-time browser experience without requiring external services.

## Features

- Incident lifecycle API with immutable timeline events.
- Real-time event stream over SSE.
- Burn-rate calculation for SLO-based severity.
- Automation suggestions based on affected service and symptoms.
- Browser UI served by the same Node backend.
- Unit tests for domain logic and HTTP behavior.

## Architecture

```mermaid
flowchart LR
  Browser --> API[Incident API]
  API --> Events[Event Store]
  Events --> Projection[Incident Projection]
  Projection --> SLO[SLO Burn Rate]
  Events --> SSE[Live Event Stream]
  SSE --> Browser
```

## Run

```bash
npm test
npm start
# open http://localhost:8090
```

## Why this project stands out

It demonstrates full-stack engineering in an operational domain: domain models,
API contracts, real-time UX, reliability logic, Docker, and CI quality gates.
