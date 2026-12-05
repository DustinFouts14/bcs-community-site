import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Info, Minus, Plus, X } from 'lucide-react';

/* ---------- Navigation helpers ---------- */

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="breadcrumbs plain" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {items.map(([label, to], i) => {
          const last = i === items.length - 1;
          return (
            <li key={label} className="row" style={{ gap: 8 }}>
              {last ? <span aria-current="page">{label}</span> : <Link to={to}>{label}</Link>}
              {!last && <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Back link. With `to` it goes there; without, it goes back in history (Figma "Back" action). */
export function BackLink({ to, children = 'Back', fallback = '/' }) {
  const navigate = useNavigate();
  if (to) {
    return (
      <Link to={to} className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className="back-link"
      onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(fallback))}
    >
      <ArrowLeft size={16} aria-hidden="true" />
      {children}
    </button>
  );
}

export function ArrowLink({ to, children }) {
  return (
    <Link to={to} className="text-link">
      {children}
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}

/** Page title block with optional lead text and a right-side slot. */
export function PageHead({ title, lead, children, crumbs, back }) {
  return (
    <>
      {crumbs && <Breadcrumbs items={crumbs} />}
      {back}
      <div className="page-head">
        <div>
          <h1 className="page-title">{title}</h1>
          {lead && <p className="page-lead">{lead}</p>}
        </div>
        {children}
      </div>
    </>
  );
}

/* ---------- Surfaces ---------- */

export function Card({ title, refId, action, children, className = '', titleDisplay = false, ...rest }) {
  return (
    <section className={`card ${className}`} {...rest}>
      {(title || refId || action) && (
        <div className="card-head">
          {title && <h2 className={`card-title${titleDisplay ? ' card-title--display' : ''}`}>{title}</h2>}
          {refId && <span className="card-head__ref">{refId}</span>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Note({ icon: Icon = Info, tone, children, className = '' }) {
  return (
    <div className={`note${tone ? ` note--${tone}` : ''} ${className}`}>
      <Icon size={16} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function Photo({ icon: Icon, label = 'Photo', tone = 'teal', height = 160, style }) {
  return (
    <div className={`photo photo--${tone}`} style={{ minHeight: height, ...style }} role="img" aria-label={label}>
      {Icon && <Icon size={28} aria-hidden="true" />}
      {label && <span>{label}</span>}
    </div>
  );
}

export function IconCircle({ icon: Icon, tone, size = 'md' }) {
  const cls = ['icon-circle', tone && `icon-circle--${tone}`, size !== 'md' && `icon-circle--${size}`]
    .filter(Boolean)
    .join(' ');
  const px = size === 'sm' ? 16 : size === 'lg' ? 28 : 20;
  return (
    <span className={cls} aria-hidden="true">
      <Icon size={px} />
    </span>
  );
}

export function Avatar({ initials, size }) {
  return (
    <span className={`avatar${size === 'lg' ? ' avatar--lg' : ''}`} aria-hidden="true">
      {initials}
    </span>
  );
}

/* ---------- Checkout pieces ---------- */

export function Stepper({ steps, current }) {
  return (
    <ol className="stepper plain" aria-label="Progress" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {steps.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'todo';
        return (
          <li key={label} className="row" style={{ gap: 10 }}>
            {i > 0 && <span className={`stepper__line${i <= current ? ' stepper__line--done' : ''}`} />}
            <span
              className={`stepper__step stepper__step--${state}`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <span className="stepper__dot">{state === 'done' ? <Check size={14} /> : i + 1}</span>
              <span className="stepper__label">{label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Rows of [label, value] pairs with an optional total row. */
export function SummaryLines({ lines, total, totalLabel = 'Total' }) {
  return (
    <div className="lines">
      {lines.map(([label, value]) => (
        <div className="line" key={label}>
          <span>{label}</span>
          <span>{value}</span>
        </div>
      ))}
      {total !== undefined && (
        <div className="line line--total">
          <span>{totalLabel}</span>
          <span>{total}</span>
        </div>
      )}
    </div>
  );
}

/** Label/value list used on confirmation and receipt pages. */
export function KeyValues({ rows, className = '' }) {
  return (
    <dl className={`kv ${className}`}>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Form controls ---------- */

export function Checkbox({ label, hint, defaultChecked = false, ...rest }) {
  return (
    <label className="check">
      <input type="checkbox" defaultChecked={defaultChecked} {...rest} />
      <span>
        {label}
        {hint && <span className="check__hint">{hint}</span>}
      </span>
    </label>
  );
}

/** Radio choices drawn as cards (service style, delivery, trip type...). */
export function RadioCards({ name, options, value, defaultValue, onChange, cols }) {
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const current = value ?? inner;
  return (
    <div className="radio-cards" role="radiogroup" aria-label={name} style={{ '--cols': cols ?? options.length }}>
      {options.map((opt) => {
        const selected = opt.value === current;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`radio-card${selected ? ' radio-card--selected' : ''}`}
            onClick={() => {
              setInner(opt.value);
              onChange?.(opt.value);
            }}
          >
            <span className="radio-card__dot" />
            <span>
              <span className="radio-card__title">{opt.title}</span>
              {opt.desc && <span className="radio-card__desc">{opt.desc}</span>}
              {opt.price && <span className="radio-card__price">{opt.price}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((opt) => (
        <button key={opt} type="button" aria-pressed={opt === value} onClick={() => onChange(opt)}>
          {opt}
        </button>
      ))}
    </div>
  );
}

export function Quantity({ value, onChange, label, min = 0, max = 999 }) {
  return (
    <div className="qty">
      <button type="button" aria-label={`Fewer ${label}`} onClick={() => onChange(Math.max(min, value - 1))}>
        <Minus size={14} />
      </button>
      <output aria-live="polite" aria-label={`${label} quantity`}>
        {value}
      </output>
      <button type="button" aria-label={`More ${label}`} onClick={() => onChange(Math.min(max, value + 1))}>
        <Plus size={14} />
      </button>
    </div>
  );
}

export function SeatBar({ taken, total }) {
  const full = taken >= total;
  const pct = Math.round((taken / total) * 100);
  return (
    <div className={`seat-bar${full ? ' seat-bar--full' : ''}`} role="img" aria-label={`${taken} of ${total} seats taken`}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

/* ---------- Calendar (November 2026 sample month) ---------- */

export function Calendar({ selected = 21, booked = [7, 14, 28], onSelect }) {
  const [day, setDay] = useState(selected);
  // November 1, 2026 falls on a Sunday.
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  return (
    <div className="calendar">
      <div className="calendar__head">
        <span>November 2026</span>
        <span className="row" style={{ gap: 4 }}>
          <button type="button" className="icon-btn" aria-label="Previous month" style={{ width: 28, height: 28 }}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" className="icon-btn" aria-label="Next month" style={{ width: 28, height: 28 }}>
            <ChevronRight size={18} />
          </button>
        </span>
      </div>
      <div className="calendar__grid">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <span key={i} className="calendar__dow" aria-hidden="true">
            {d}
          </span>
        ))}
        {days.map((d) => {
          const isBooked = booked.includes(d);
          const isSelected = d === day;
          return (
            <button
              key={d}
              type="button"
              className={`calendar__day${isBooked ? ' calendar__day--booked' : ''}${
                isSelected ? ' calendar__day--selected' : ''
              }`}
              disabled={isBooked}
              aria-pressed={isSelected}
              aria-label={`November ${d}${isBooked ? ', booked' : ''}`}
              onClick={() => {
                setDay(d);
                onSelect?.(d);
              }}
            >
              {d}
            </button>
          );
        })}
      </div>
      <div className="calendar__legend">
        <span>Selected</span>
        <span>Booked</span>
      </div>
    </div>
  );
}

/* ---------- Modal ---------- */

export function Modal({ label, onClose, children, size, placement, showClose = true }) {
  const ref = useRef(null);

  useEffect(() => {
    const prev = document.activeElement;
    ref.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className={`modal-backdrop${placement === 'top' ? ' modal-backdrop--top' : ''}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={ref}
        className={`modal${size ? ` modal--${size}` : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
      >
        {showClose && (
          <button type="button" className="icon-btn modal__close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
