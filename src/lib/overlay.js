import { useSearchParams } from 'react-router-dom';

/**
 * Figma overlays (Notifications, Language menu, Modify or cancel, Class waitlist joined)
 * are opened with ?overlay=<name> so every overlay frame also has its own URL.
 */
export function useOverlay() {
  const [params, setParams] = useSearchParams();
  const current = params.get('overlay');

  /** extra: more query values for the overlay, e.g. { booking: 'b-room' }. */
  const open = (name, extra = {}) => {
    const next = new URLSearchParams(params);
    next.set('overlay', name);
    Object.entries(extra).forEach(([k, v]) => next.set(k, v));
    setParams(next);
  };

  const close = () => {
    const next = new URLSearchParams(params);
    next.delete('overlay');
    next.delete('booking');
    setParams(next, { replace: true });
  };

  return { current, open, close, params };
}
