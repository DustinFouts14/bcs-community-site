import { useState } from 'react';

/**
 * Figma: Chip (component set 2:63), State = Default | Selected.
 */
export default function Chip({ selected = false, onClick, children, ...rest }) {
  return (
    <button
      type="button"
      className={`chip${selected ? ' chip--selected' : ''}`}
      aria-pressed={selected}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
}

/** A row of chips where exactly one is selected (filters, tabs). */
export function ChipGroup({ options, value, defaultValue, onChange, label }) {
  const [inner, setInner] = useState(defaultValue ?? options[0]);
  const current = value ?? inner;
  return (
    <div className="row row--wrap" role="group" aria-label={label} style={{ gap: 8 }}>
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

/** A row of chips where any number can be selected (care needs, skills). */
export function MultiChipGroup({ options, defaultSelected = [], label }) {
  const [selected, setSelected] = useState(new Set(defaultSelected));
  const toggle = (opt) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(opt) ? next.delete(opt) : next.add(opt);
      return next;
    });
  return (
    <div className="row row--wrap" role="group" aria-label={label} style={{ gap: 8 }}>
      {options.map((opt) => (
        <Chip key={opt} selected={selected.has(opt)} onClick={() => toggle(opt)}>
          {opt}
        </Chip>
      ))}
    </div>
  );
}
