// FILE: src/core/event-bus.ts
// [EVT-1] Tiny in-process pub/sub
type Handler<T = any> = (payload: T) => void | Promise<void>;

export class EventBus {
  private topics = new Map<string, Set<Handler>>();

  publish<T = any>(topic: string, payload: T) {
    const subs = this.topics.get(topic);
    if (!subs) return;
    for (const handler of subs) {
      void Promise.resolve(handler(payload));
    }
  }

  subscribe<T = any>(topic: string, handler: Handler<T>) {
    const set = this.topics.get(topic) ?? new Set<Handler>();
    set.add(handler as Handler);
    this.topics.set(topic, set);
    return () => set.delete(handler as Handler); // [EVT-2] unsubscribe
  }
}
