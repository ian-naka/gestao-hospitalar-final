type EventMap = {
  flash: { message: string; type: 'success' | 'error' };
};

const bus = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  events: {} as Record<string, Array<(data: any) => void>>,

  emit<K extends keyof EventMap>(event: K, data: EventMap[K]) {
    if (!this.events[event]) return;
    this.events[event].forEach((callback) => callback(data));
  },

  addListener<K extends keyof EventMap>(event: K, callback: (data: EventMap[K]) => void) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.events[event].push(callback as (data: any) => void);
  },
};

export default bus;