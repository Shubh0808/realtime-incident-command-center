# API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /health | Liveness check |
| GET | /api/incidents | Lists projected incidents |
| POST | /api/incidents | Opens an incident |
| POST | /api/incidents/:id/events | Appends timeline event |
| GET | /api/events | Server-Sent Events stream |

All POST requests accept JSON and return JSON. The app stores events in memory
for local demos; production use would replace the store with Postgres or Kafka.
