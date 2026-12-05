/**
 * Figma: Badge (component set 2:72), Tone = Teal | Gold | Green | Coral.
 */
export default function Badge({ tone = 'teal', children, className = '' }) {
  return <span className={`badge badge--${tone} ${className}`}>{children}</span>;
}
