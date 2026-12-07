import { useLocation, useNavigate } from 'react-router-dom';
import { CircleCheck } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import { Card, SummaryLines } from '../../components/ui.jsx';
import { volunteer } from '../../data/account.js';
import { shiftFromOpen, volunteerTotals, volunteering } from '../../data/activity.js';
import { useT } from '../../lib/i18n.js';

const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, ''));

/* Figma: 8.2 Volunteer Schedule (start of the Volunteer flow) */
export default function VolunteerSchedule() {
  const t = useT();
  const navigate = useNavigate();
  const added = useLocation().state?.added;
  const [v, setV] = volunteering.use();
  const totals = volunteerTotals(v);
  const mine = volunteer.open.filter((s) => v.signedUp.includes(s.id)).map(shiftFromOpen);
  const open = volunteer.open.filter((s) => !v.signedUp.includes(s.id));
  const stats = volunteer.stats.map(([value, label]) => {
    if (label === 'Hours this month') return [fmt(Number(value) + totals.october), label];
    if (label === 'Hours this year') return [fmt(Number(value) + totals.logged), label];
    if (label === 'Shifts completed') return [String(Number(value) + totals.shifts), label];
    return [value, label];
  });
  const signUp = (id) => {
    setV((x) => ({ signedUp: [...new Set([...x.signedUp, id])] }));
    navigate(`/success/shift-${id}`);
  };
  const drop = (id) => setV((x) => ({ signedUp: x.signedUp.filter((s) => s !== id) }));
  const recent = [
    ...[...v.hours].reverse().map((h) => [h.date, h.role, `${fmt(h.hours)} hrs`, false]),
    ...volunteer.hours.map(([d, r, h]) => [d, r, h, true]),
  ];
  return (
    <div className="container page">
      <div className="page-head" style={{ marginTop: 0 }}>
        <div>
          <div className="row" style={{ gap: 6 }}>
            <Badge tone="green">{t("Approved volunteer")}</Badge>
            <Badge tone="teal">{t("Driver")}</Badge>
            <Badge tone="teal">{t("Spanish teacher")}</Badge>
          </div>
          <h1 className="page-title" style={{ marginTop: 10 }}>
            {t("Hi,")} {t(volunteer.name)}
          </h1>
        </div>
        <Button to="/volunteer/log-hours" variant="secondary">
          {t("Log hours")}
        </Button>
      </div>

      {t(added && (
        <p className="row" role="status" style={{ gap: 10, marginBottom: 16, padding: '12px 16px', borderRadius: 12, background: 'var(--color-primary-soft)' }}>
          <CircleCheck size={18} aria-hidden="true" className="text-success" /> {t(added)}
        </p>
      ))}
      <div className="grid-4">
        {stats.map(([value, label], i) => (
          <div key={label} className={`card stat${i === 0 ? ' card--soft' : ''}`}>
            <p className="stat__value">{t(value)}</p>
            <p className="stat__label">{t(label)}</p>
          </div>
        ))}
      </div>

      <div className="layout-aside layout-aside--wide" style={{ marginTop: 24 }}>
        <div className="stack">
          <Card title="My upcoming shifts">
            <ul className="plain stack" style={{ '--stack': '12px' }}>
              {[...volunteer.upcoming, ...mine].map((s) => (
                <li key={s.role + s.date} className="card--sand row row--wrap" style={{ padding: '14px 16px', borderRadius: 12, gap: 20 }}>
                  <span style={{ width: 100, flexShrink: 0 }}>
                    <span className="strong small" style={{ display: 'block' }}>
                      {t(s.date)}
                    </span>
                    <span className="muted small">{t(s.time)}</span>
                  </span>
                  <span style={{ flex: 1 }}>
                    <span className="strong" style={{ display: 'block' }}>
                      {t(s.role)}
                    </span>
                    <span className="muted small">{t(s.detail)}</span>
                  </span>
                  <Badge tone={s.status[1]}>{t(s.status[0])}</Badge>
                  {t(s.id && (
                    <Button variant="ghost" size="small" onClick={() => drop(s.id)} aria-label={`Drop shift: ${s.role}, ${s.date}`}>
                      {t("Drop")}
                    </Button>
                  ))}
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Open shifts that match your skills">
            <ul className="plain stack" style={{ '--stack': '14px' }}>
              {t(open.length === 0 && <li className="muted small">{t("You’ve signed up for every open shift. Thank you!")}</li>)}
              {open.map((s) => (
                <li key={s.id} className="row row--between">
                  <span>
                    <span className="strong" style={{ display: 'block' }}>
                      {t(s.title)}
                    </span>
                    <span className="muted small">{t(s.detail)}</span>
                  </span>
                  <Button onClick={() => signUp(s.id)} variant="secondary" size="small" aria-label={`Sign up: ${s.title}`}>
                    {t("Sign up")}
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card title="Recent hours">
          <ul className="plain stack" style={{ '--stack': '10px' }}>
            {recent.map(([date, role, hrs, verified], i) => (
              <li key={i} className="row small">
                <span className="muted" style={{ width: 54 }}>
                  {t(date)}
                </span>
                <span style={{ flex: 1 }}>{t(role)}</span>
                <span className="strong">{t(hrs)}</span>
                <Badge tone={verified ? 'green' : 'gold'}>{t(verified ? 'Verified' : 'Pending')}</Badge>
              </li>
            ))}
          </ul>
          <hr className="divider" style={{ margin: '14px 0' }} />
          <SummaryLines
            lines={[
              ['October total', <strong key="t">{(11 + totals.october).toFixed(1)} {t("hrs")}</strong>],
              ...(totals.logged - totals.october > 0
                ? [['November total', <strong key="n">{(totals.logged - totals.october).toFixed(1)} {t("hrs")}</strong>]]
                : []),
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
