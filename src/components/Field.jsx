import { useId, useState } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { formatDate, isISODate } from '../lib/dates.js';
import { useLang, useT } from '../lib/i18n.js';

/**
 * Date type: a real date input (keyboard entry and the browser's date picker), shown in the
 * design's format, "Sat, Nov 21, 2026". value is an ISO day, "2026-11-21"; onChange gets the
 * input's change event, so e.target.value is ISO too.
 */
function DateControl({ id, value, onChange, placeholder, lang, ...rest }) {
  const [own, setOwn] = useState(value ?? '');
  const current = onChange ? value ?? '' : own;
  return (
    <div className="field__control field__control--date">
      <input
        id={id}
        type="date"
        className="field__date-native"
        value={current}
        onChange={(e) => {
          if (!onChange) setOwn(e.target.value);
          onChange?.(e);
        }}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker?.();
          } catch {
            /* some browsers only allow showPicker from certain gestures */
          }
        }}
        {...rest}
      />
      <span className="field__input field__input--icon field__date-display" aria-hidden="true">
        {isISODate(current) ? formatDate(current, { lang }) : <span className="muted">{placeholder ?? (lang === 'es' ? 'Elige una fecha' : 'Pick a date')}</span>}
      </span>
      <CalendarDays className="field__icon" size={18} aria-hidden="true" />
    </div>
  );
}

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
  lang: langProp,
  name = label,
  ...rest
}) {
  const id = useId();
  const t = useT();
  const pageLang = useLang();
  const lang = langProp ?? pageLang;
  if (rest.title) rest.title = t(rest.title);
  const valueProps = onChange ? { value: value ?? '', onChange } : { defaultValue: value };

  let control;
  if (type === 'select') {
    const opts = options.length ? options : value ? [value] : [];
    control = (
      <div className="field__control">
        <select id={id} name={name} className="field__input field__input--icon" {...valueProps} {...rest}>
          {opts.map((opt) => (
            <option key={opt} value={opt}>
              {t(opt)}
            </option>
          ))}
        </select>
        <ChevronDown className="field__icon" size={18} aria-hidden="true" />
      </div>
    );
  } else if (type === 'textarea') {
    control = (
      <div className="field__control">
        <textarea id={id} name={name} className="field__input" placeholder={t(placeholder)} {...valueProps} {...rest} />
      </div>
    );
  } else if (type === 'date') {
    control = <DateControl id={id} value={value} onChange={onChange} placeholder={t(placeholder)} lang={lang} name={name} {...rest} />;
  } else {
    control = (
      <div className="field__control">
        <input id={id} name={name} type={inputType} className="field__input" placeholder={t(placeholder)} {...valueProps} {...rest} />
      </div>
    );
  }

  return (
    <div className={`field ${className}`}>
      {label && (
        <label htmlFor={id} className={hideLabel ? 'sr-only' : 'field__label'}>
          {t(label)}
        </label>
      )}
      {control}
      {hint && <span className="field__hint">{t(hint)}</span>}
    </div>
  );
}
