import { Link } from 'react-router-dom';
import { useLang, useT } from '../lib/i18n.js';
import { homeFor } from './ui.jsx';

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
  'aria-label': ariaLabel,
  title,
  ...rest
}) {
  const t = useT();
  const lang = useLang();
  const text = { 'aria-label': t(ariaLabel), title: t(title) };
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
      <Link to={homeFor(to, lang)} className={classes} {...text} {...rest}>
        {t(children)}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} {...text} {...rest}>
      {t(children)}
    </button>
  );
}
