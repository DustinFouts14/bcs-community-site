import { useId } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';

/**
 * Figma: Field (component set 2:58)
 * Type = Text | Select | Date | Textarea. Label sits 6px above a 46px input.
 * Uncontrolled by default (sample data goes in `value`); pass `onChange` to control it.
 */
export default function Field({
  label,
  type = 'text',
  value,
  placeholder,
  options = [],
  hint,
  onChange,
  inputType = 'text',
  className = '',
  hideLabel = false,
  ...rest
}) {
  const id = useId();
  const valueProps = onChange ? { value: value ?? '', onChange } : { defaultValue: value };

  let control;
  if (type === 'select') {
    const opts = options.length ? options : value ? [value] : [];
    control = (
      <div className="field__control">
        <select id={id} className="field__input field__input--icon" {...valueProps} {...rest}>
          {opts.map((opt) => (
            <option key={opt}>{opt}</option>
          ))}
        </select>
        <ChevronDown className="field__icon" size={18} aria-hidden="true" />
      </div>
    );
  } else if (type === 'textarea') {
    control = (
      <div className="field__control">
        <textarea id={id} className="field__input" placeholder={placeholder} {...valueProps} {...rest} />
      </div>
    );
  } else if (type === 'date') {
    control = (
      <div className="field__control">
        <input
          id={id}
          type="text"
          className="field__input field__input--icon"
          placeholder={placeholder}
          {...valueProps}
          {...rest}
        />
        <CalendarDays className="field__icon" size={18} aria-hidden="true" />
      </div>
    );
  } else {
    control = (
      <div className="field__control">
        <input id={id} type={inputType} className="field__input" placeholder={placeholder} {...valueProps} {...rest} />
      </div>
    );
  }

  return (
    <div className={`field ${className}`}>
      {label && (
        <label htmlFor={id} className={hideLabel ? 'sr-only' : 'field__label'}>
          {label}
        </label>
      )}
      {control}
      {hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}
