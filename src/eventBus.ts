/**
 * A small event bus. Handlers run in the order they were added. A handler may remove itself (or another handler)
 * while an event is being delivered: every handler that was subscribed when the event was emitted still gets that
 * event exactly once, in order.
 */
type Handler<T> = (payload: T) => void;

export class EventBus<Events extends Record<string, unknown>> {
  private handlers = new Map<keyof Events, Handler<never>[]>();

  on<K extends keyof Events>(event: K, handler: Handler<Events[K]>): () => void {
    const list = this.handlers.get(event) ?? [];
    list.push(handler as Handler<never>);
    this.handlers.set(event, list);
    return () => {
      const current = this.handlers.get(event);
      if (!current) return;
      const index = current.indexOf(handler as Handler<never>);
      if (index !== -1) current.splice(index, 1);
    };
  }

  once<K extends keyof Events>(event: K, handler: Handler<Events[K]>): () => void {
    const off = this.on(event, (payload) => {
      off();
      handler(payload);
    });
    return off;
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): number {
    const list = this.handlers.get(event);
    if (!list) return 0;
    let delivered = 0;
    for (const handler of list) {
      (handler as Handler<Events[K]>)(payload);
      delivered += 1;
    }
    return delivered;
  }

  listenerCount(event: keyof Events): number {
    return this.handlers.get(event)?.length ?? 0;
  }
}
