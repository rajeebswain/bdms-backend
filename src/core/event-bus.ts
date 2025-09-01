// FILE: src/core/event-bus.ts
// [CORE-3] Simple pub/sub (may extend later)
export type EventPayload = Record<string, unknown>;
export type EventHandler = (payload: EventPayload) => void | Promise<void>;

export class EventBus {
  private handlers = new Map<string, EventHandler[]>();
  on(event: string, handler: EventHandler) {
    const arr = this.handlers.get(event) ?? [];
    arr.push(handler);
    this.handlers.set(event, arr);
  }
  async emit(event: string, payload: EventPayload) {
    const arr = this.handlers.get(event) ?? [];
    for (const h of arr) await h(payload);
  }
}
