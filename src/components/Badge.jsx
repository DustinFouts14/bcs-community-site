/**
 * Figma: Badge (component set 2:72), Tone = Teal | Gold | Green | Coral.
 */
import { useT } from '../lib/i18n.js';

export default function Badge({ tone = 'teal', children, className = '' }) {
  const t = useT();
  return <span className={`badge badge--${tone} ${className}`}>{t(children)}</span>;
}
