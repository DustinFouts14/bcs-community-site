import { Link, useParams } from 'react-router-dom';
import { CalendarDays, CircleCheck, Info } from 'lucide-react';
import Button from '../components/Button.jsx';
import { KeyValues, Note } from '../components/ui.jsx';
import { getSuccess, resolveEntry, useOrderContext } from '../data/orders.js';
import NotFound from './NotFound.jsx';
import { useT } from '../lib/i18n.js';

/* Figma: 1.2.2 Booking Confirmation and every confirmation, "Registration Successful",
 * "Shift Sign Up Successful", "Application Submitted", "Tickets Requested" and
 * "Monthly Gift Cancelled" frame. One template, data in data/orders.js. */
export default function Success() {
  const t = useT();
  const base = getSuccess(useParams().id);
  const ctx = useOrderContext();
  if (!base) return <NotFound />;
  const s = resolveEntry(base, ctx);

  return (
    <div className="container page">
      <section className="card card--shadow status-card" aria-labelledby="status-title">
        <span className="icon-circle icon-circle--lg status-card__icon">
          <CircleCheck size={30} aria-hidden="true" />
        </span>
        <h1 id="status-title" className="page-title">
          {t(s.title)}
        </h1>
        <p className="status-card__lead">{t(s.lead)}</p>

        <KeyValues rows={s.rows} />

        {t(s.steps && (
          <div style={{ marginTop: 24, textAlign: 'left' }}>
            <h2 className="card-title" style={{ fontSize: 16, marginBottom: 12 }}>
              {t("What happens next")}
            </h2>
            <ol className="numbered">
              {s.steps.map((step, i) => (
                <li key={step}>
                  <span className="numbered__n">{t(i + 1)}</span>
                  {t(step)}
                </li>
              ))}
            </ol>
          </div>
        ))}

        {t(s.note && (
          <div style={{ marginTop: 16, textAlign: 'left' }}>
            <Note icon={s.noteIcon === 'calendar' ? CalendarDays : Info}>{t(s.note)}</Note>
          </div>
        ))}

        <div className="row row--wrap" style={{ justifyContent: 'center', marginTop: 24 }}>
          {s.actions.map((a, i) => (
            <Button key={a.to} to={a.to} variant={a.variant ?? (i === 0 ? 'primary' : 'secondary')}>
              {t(a.label)}
            </Button>
          ))}
        </div>
        {t(s.extra && (
          <p style={{ marginTop: 18 }}>
            <Link to={s.extra.to} className="text-link">
              {t(s.extra.label)}
            </Link>
          </p>
        ))}
      </section>
    </div>
  );
}
