import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { BackLink, Card, Checkbox, Note, PageHead } from '../../components/ui.jsx';
import { volunteer } from '../../data/account.js';

const TIMES = ['8:00 AM', '8:30 AM', '9:00 AM', '9:30 AM', '12:00 PM', '12:15 PM', '12:30 PM', '1:00 PM'];
const toHours = (t) => {
  const [hm, ap] = t.split(' ');
  let [h, m] = hm.split(':').map(Number);
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h + m / 60;
};

/* Figma: 8.2.2 Log Hours. Total hours are worked out from the start and end time. */
export default function LogHours() {
  const navigate = useNavigate();
  const [start, setStart] = useState('9:00 AM');
  const [end, setEnd] = useState('12:15 PM');
  const total = Math.max(0, toHours(end) - toHours(start));

  return (
    <div className="container page">
      <BackLink to="/volunteer/schedule">Back to my schedule</BackLink>
      <PageHead title="Log volunteer hours" lead="Record the time from a shift. A coordinator verifies new entries within a week." />

      <div className="layout-aside">
        <form
          className="card card--lg"
          onSubmit={(e) => {
            e.preventDefault();
            navigate('/volunteer/schedule');
          }}
        >
          <h2 className="card-title" style={{ marginBottom: 16 }}>
            Shift details
          </h2>
          <div className="form-grid">
            <Field
              className="span-all"
              type="select"
              label="Shift"
              value="Thu, Nov 5 · Driver · 9:00 AM to 12:00 PM"
              options={['Thu, Nov 5 · Driver · 9:00 AM to 12:00 PM', 'Thu, Nov 5 · Teacher · 6:30 PM to 8:00 PM']}
            />
            <Field type="date" label="Date" value="Thu, Nov 5, 2026" />
            <Field type="select" label="Role" value="Driver" options={['Driver', 'Teacher', 'Event setup', 'Caregiver']} />
            <Field type="select" label="Start time" value={start} onChange={(e) => setStart(e.target.value)} options={TIMES} />
            <Field type="select" label="End time" value={end} onChange={(e) => setEnd(e.target.value)} options={TIMES} />
            <Field label="Total hours" value={total.toFixed(2)} onChange={() => {}} readOnly />
            <Field label="Miles driven (drivers only)" value="18" inputMode="numeric" />
            <Field
              className="span-all"
              type="textarea"
              label="Notes for the coordinator"
              value="Drove 3 riders. Mrs. Lopez’s appointment ran 15 minutes long."
            />
          </div>
          <div style={{ marginTop: 16 }}>
            <Checkbox label="This shift happened as scheduled" defaultChecked />
          </div>
          <div className="row row--end" style={{ marginTop: 24 }}>
            <Button variant="secondary" to="/volunteer/schedule">
              Cancel
            </Button>
            <Button type="submit">Submit hours</Button>
          </div>
        </form>

        <aside className="stack">
          <div className="card card--soft">
            <p className="eyebrow">This month</p>
            <p className="stat__value" style={{ marginTop: 6 }}>
              14.5 <span className="muted" style={{ fontSize: 16, fontFamily: 'var(--font-body)' }}>hours</span>
            </p>
            <p className="muted small">{(14.5 + total).toFixed(2).replace(/\.?0+$/, '')} hours after this entry</p>
          </div>
          <Card title="Recent entries">
            <ul className="plain stack" style={{ '--stack': '10px' }}>
              {volunteer.hours.slice(0, 4).map(([date, role, hrs], i) => (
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
          </Card>
          <Note icon={Mail} tone="neutral">
            Need to fix an older entry? Email <a href="mailto:volunteers@bestcommunity.org">volunteers@bestcommunity.org</a>.
          </Note>
        </aside>
      </div>
    </div>
  );
}
