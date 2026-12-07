import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Info, Minus, Plus, X } from 'lucide-react';
import { isISODate, longDate, monthGrid, monthName, monthOf, toISO } from '../lib/dates.js';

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

/** On/off switch (role="switch"); shows "On" or "Off" beside the track. */
export function Switch({ label, checked, onChange, hint }) {
  return (
    <div className="switch-row">
      <span>
        <span style={{ display: 'block' }}>{label}</span>
        {hint && <span className="muted small">{hint}</span>}
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} className="switch" onClick={() => onChange(!checked)}>
        <span className={`switch__text ${checked ? 'text-success' : 'muted'}`}>{checked ? 'On' : 'Off'}</span>
        <span className="switch__track" aria-hidden="true">
          <span className="switch__thumb" />
        </span>
      </button>
    </div>
  );
}

export function Checkbox({ label, hint, defaultChecked = false, checked, ...rest }) {
  const state = checked === undefined ? { defaultChecked } : { checked };
  return (
    <label className="check">
      <input type="checkbox" {...state} {...rest} />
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

/**
 * Month calendar. value is an ISO day ("2026-11-21"); onChange(iso) runs when a free day is picked.
 * isBooked(iso) marks days that can't be picked. The arrows move between months, and the view
 * follows value when it is changed somewhere else (for example in a date field).
 */
export function Calendar({ value, onChange, isBooked = () => false }) {
  const [view, setView] = useState(() => (isISODate(value) ? monthOf(value) : { year: 2026, month: 10 }));
  useEffect(() => {
    if (!isISODate(value)) return;
    const { year, month } = monthOf(value);
    setView((v) => (v.year === year && v.month === month ? v : { year, month }));
  }, [value]);

  const { firstWeekday, days } = monthGrid(view.year, view.month);
  const step = (n) =>
    setView(({ year, month }) => {
      const d = new Date(Date.UTC(year, month + n, 1));
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
    });
  const title = `${monthName(view.month)} ${view.year}`;

  return (
    <div className="calendar">
      <div className="calendar__head">
        <span aria-live="polite">{title}</span>
        <span className="row" style={{ gap: 4 }}>
          <button type="button" className="icon-btn" aria-label="Previous month" style={{ width: 28, height: 28 }} onClick={() => step(-1)}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" className="icon-btn" aria-label="Next month" style={{ width: 28, height: 28 }} onClick={() => step(1)}>
            <ChevronRight size={18} />
          </button>
        </span>
      </div>
      <div className="calendar__grid" role="group" aria-label={title}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <span key={i} className="calendar__dow" aria-hidden="true">
            {d}
          </span>
        ))}
        {Array.from({ length: days }, (_, i) => i + 1).map((d) => {
          const iso = toISO(view.year, view.month, d);
          const booked = isBooked(iso);
          const selected = iso === value;
          return (
            <button
              key={iso}
              type="button"
              className={`calendar__day${booked ? ' calendar__day--booked' : ''}${selected ? ' calendar__day--selected' : ''}`}
              style={d === 1 ? { gridColumnStart: firstWeekday + 1 } : undefined}
              disabled={booked}
              aria-pressed={selected}
              aria-label={`${longDate(iso)}${booked ? ', booked' : ''}`}
              onClick={() => onChange?.(iso)}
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
