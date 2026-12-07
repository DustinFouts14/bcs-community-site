import { Link, useParams } from 'react-router-dom';
import { CalendarDays, CircleCheck, Info } from 'lucide-react';
import Button from '../components/Button.jsx';
import { KeyValues, Note } from '../components/ui.jsx';
import { getSuccess } from '../data/orders.js';
import { eventSearch } from '../data/rooms.js';
import { rentalDates } from '../data/services.js';
import NotFound from './NotFound.jsx';

/* Figma: 1.2.2 Booking Confirmation and every confirmation, "Registration Successful",
 * "Shift Sign Up Successful", "Application Submitted", "Tickets Requested" and
 * "Monthly Gift Cancelled" frame. One template, data in data/orders.js. */
export default function Success() {
  const base = getSuccess(useParams().id);
  const [search] = eventSearch.use();
  const [rental] = rentalDates.use();
  if (!base) return <NotFound />;
  const s = base.withState ? { ...base, ...base.withState({ search, rental }) } : base;

  return (
    <div className="container page">
      <section className="card card--shadow status-card" aria-labelledby="status-title">
        <span className="icon-circle icon-circle--lg status-card__icon">
          <CircleCheck size={30} aria-hidden="true" />
        </span>
        <h1 id="status-title" className="page-title">
          {s.title}
        </h1>
        <p className="status-card__lead">{s.lead}</p>

        <KeyValues rows={s.rows} />

        {s.steps && (
          <div style={{ marginTop: 24, textAlign: 'left' }}>
            <h2 className="card-title" style={{ fontSize: 16, marginBottom: 12 }}>
              What happens next
            </h2>
            <ol className="numbered">
              {s.steps.map((step, i) => (
                <li key={step}>
                  <span className="numbered__n">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        )}

        {s.note && (
          <div style={{ marginTop: 16, textAlign: 'left' }}>
            <Note icon={s.noteIcon === 'calendar' ? CalendarDays : Info}>{s.note}</Note>
          </div>
        )}

        <div className="row row--wrap" style={{ justifyContent: 'center', marginTop: 24 }}>
          {s.actions.map((a, i) => (
            <Button key={a.to} to={a.to} variant={a.variant ?? (i === 0 ? 'primary' : 'secondary')}>
              {a.label}
            </Button>
          ))}
        </div>
        {s.extra && (
          <p style={{ marginTop: 18 }}>
            <Link to={s.extra.to} className="text-link">
              {s.extra.label}
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}
