import { useSearchParams } from 'react-router-dom';

/**
 * Figma overlays (Notifications, Language menu, Modify or cancel, Class waitlist joined)
 * are opened with ?overlay=<name> so every overlay frame also has its own URL.
 */
export function useOverlay() {
  const [params, setParams] = useSearchParams();
  const current = params.get('overlay');

  const open = (name) => {
    const next = new URLSearchParams(params);
    next.set('overlay', name);
    setParams(next);
  };

  const close = () => {
    const next = new URLSearchParams(params);
    next.delete('overlay');
    setParams(next, { replace: true });
  };

  return { current, open, close };
}
