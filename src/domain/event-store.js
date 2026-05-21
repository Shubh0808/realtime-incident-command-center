import { randomUUID } from "node:crypto";
import { EventEmitter } from "node:events";

export class EventStore extends EventEmitter {
  #events = [];

  append(type, payload) {
    const event = {
      id: randomUUID(),
      type,
      payload,
      createdAt: new Date().toISOString()
    };
    this.#events.push(event);
    this.emit("event", event);
    return event;
  }

  all() {
    return [...this.#events];
  }
}
