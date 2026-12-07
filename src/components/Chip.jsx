import { useState } from 'react';
import { useT } from '../lib/i18n.js';

/**
 * Figma: Chip (component set 2:63), State = Default | Selected.
 */
export default function Chip({ selected = false, onClick, children, ...rest }) {
  const t = useT();
  return (
    <button
      type="button"
      className={`chip${selected ? ' chip--selected' : ''}`}
      aria-pressed={selected}
      onClick={onClick}
      {...rest}
    >
      {t(children)}
    </button>
  );
}

/** A row of chips where exactly one is selected (filters, tabs). */
export function ChipGroup({ options, value, defaultValue, onChange, label }) {
  const [inner, setInner] = useState(defaultValue ?? options[0]);
  const current = value ?? inner;
  const t = useT();
  return (
    <div className="row row--wrap" role="group" aria-label={t(label)} style={{ gap: 8 }}>
      {options.map((opt) => (
        <Chip
          key={opt}
          selected={opt === current}
          onClick={() => {
            setInner(opt);
            onChange?.(opt);
          }}
        >
          {opt}
        </Chip>
      ))}
    </div>
  );
}

/** A row of chips where any number can be selected (care needs, skills).
 * Several choices. Selected values are also sent with the form, as hidden inputs named label. */
export function MultiChipGroup({ options, defaultSelected = [], label, onChange }) {
  const [selected, setSelected] = useState(new Set(defaultSelected));
  const toggle = (opt) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(opt) ? next.delete(opt) : next.add(opt);
      onChange?.([...next]);
      return next;
    });
  const t = useT();
  return (
    <div className="row row--wrap" role="group" aria-label={t(label)} style={{ gap: 8 }}>
      {[...selected].map((opt) => (
        <input key={`h-${opt}`} type="hidden" name={label} value={opt} />
      ))}
      {options.map((opt) => (
        <Chip key={opt} selected={selected.has(opt)} onClick={() => toggle(opt)}>
          {opt}
        </Chip>
      ))}
    </div>
  );
}
