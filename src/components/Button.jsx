import { Link } from 'react-router-dom';

/**
 * Figma: Button (component set 2:36)
 * Style = Primary | Secondary | Accent | Ghost, Size = Default | Small.
 * Renders a router Link when `to` is set, otherwise a <button>.
 */
export default function Button({
  variant = 'primary',
  size = 'default',
  to,
  block = false,
  className = '',
  type = 'button',
  children,
  ...rest
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    size === 'small' && 'btn--sm',
    block && 'btn--block',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (to !== undefined) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
