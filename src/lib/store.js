import { useSyncExternalStore } from 'react';

/**
 * A tiny shared store, saved in the browser so a choice made on one page shows on the next.
 * storage: 'session' (cleared when the tab closes) or 'local' (kept).
 * Usage: const [state, set] = myStore.use(); set({ date: '2026-11-22' }).
 */
export function createStore(key, initial, storage = 'session') {
  const area = () => {
    try {
      return storage === 'local' ? window.localStorage : window.sessionStorage;
    } catch {
      return null;
    }
  };
  const load = () => {
    try {
      const saved = area()?.getItem(key);
      return saved ? { ...initial, ...JSON.parse(saved) } : initial;
    } catch {
      return initial;
    }
  };

  let state = load();
  const subscribers = new Set();

  const get = () => state;
  const set = (patch) => {
    state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
    try {
      area()?.setItem(key, JSON.stringify(state));
    } catch {
      /* storage full or blocked: keep the change in memory */
    }
    subscribers.forEach((fn) => fn());
  };
  const subscribe = (fn) => {
    subscribers.add(fn);
    return () => subscribers.delete(fn);
  };

  return {
    get,
    set,
    reset: () => set(initial),
    use: () => [useSyncExternalStore(subscribe, get, get), set],
  };
}
