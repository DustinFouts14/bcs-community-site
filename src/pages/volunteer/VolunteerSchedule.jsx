import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import { Card, SummaryLines } from '../../components/ui.jsx';
import { volunteer } from '../../data/account.js';

/* Figma: 8.2 Volunteer Schedule (start of the Volunteer flow) */
export default function VolunteerSchedule() {
  return (
    <div className="container page">
      <div className="page-head" style={{ marginTop: 0 }}>
        <div>
          <div className="row" style={{ gap: 6 }}>
            <Badge tone="green">Approved volunteer</Badge>
            <Badge tone="teal">Driver</Badge>
            <Badge tone="teal">Spanish teacher</Badge>
          </div>
          <h1 className="page-title" style={{ marginTop: 10 }}>
            Hi, {volunteer.name}
          </h1>
        </div>
        <Button to="/volunteer/log-hours" variant="secondary">
          Log hours
        </Button>
      </div>

      <div className="grid-4">
        {volunteer.stats.map(([value, label], i) => (
          <div key={label} className={`card stat${i === 0 ? ' card--soft' : ''}`}>
            <p className="stat__value">{value}</p>
            <p className="stat__label">{label}</p>
          </div>
        ))}
      </div>

      <div className="layout-aside layout-aside--wide" style={{ marginTop: 24 }}>
        <div className="stack">
          <Card title="My upcoming shifts">
            <ul className="plain stack" style={{ '--stack': '12px' }}>
              {volunteer.upcoming.map((s) => (
                <li key={s.role + s.date} className="card--sand row" style={{ padding: '14px 16px', borderRadius: 12, gap: 20 }}>
                  <span style={{ width: 100, flexShrink: 0 }}>
                    <span className="strong small" style={{ display: 'block' }}>
                      {s.date}
                    </span>
                    <span className="muted small">{s.time}</span>
                  </span>
                  <span style={{ flex: 1 }}>
                    <span className="strong" style={{ display: 'block' }}>
                      {s.role}
                    </span>
                    <span className="muted small">{s.detail}</span>
                  </span>
                  <Badge tone={s.status[1]}>{s.status[0]}</Badge>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Open shifts that match your skills">
            <ul className="plain stack" style={{ '--stack': '14px' }}>
              {volunteer.open.map((s) => (
                <li key={s.id} className="row row--between">
                  <span>
                    <span className="strong" style={{ display: 'block' }}>
                      {s.title}
                    </span>
                    <span className="muted small">{s.detail}</span>
                  </span>
                  <Button to={`/success/shift-${s.id}`} variant="secondary" size="small" aria-label={`Sign up: ${s.title}`}>
                    Sign up
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card title="Recent hours">
          <ul className="plain stack" style={{ '--stack': '10px' }}>
            {volunteer.hours.map(([date, role, hrs], i) => (
              <li key={i} className="row small">
                <span className="muted" style={{ width: 54 }}>
                  {date}
                </span>
                <span style={{ flex: 1 }}>{role}</span>
                <span className="strong">{hrs}</span>
                <Badge tone="green">Verified</Badge>
              </li>
            ))}
          </ul>
          <hr className="divider" style={{ margin: '14px 0' }} />
          <SummaryLines lines={[['October total', <strong key="t">11.0 hrs</strong>]]} />
        </Card>
      </div>
    </div>
  );
}
