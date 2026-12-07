import { useNavigate } from 'react-router-dom';
import { formatDate } from '../../lib/dates.js';
import { formValues } from '../../lib/format.js';
import { addBooking } from '../../data/activity.js';
import { Car, Heart, House, Info, MapPin } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { Card, Checkbox, IconCircle, Note, PageHead, SummaryLines } from '../../components/ui.jsx';
import { useT } from '../../lib/i18n.js';

const PLAN = [
  ['9:00 AM', House, 'teal', 'Caregiver arrives at home', 'Helps Rosa get ready'],
  ['9:20 AM', Car, 'gold', 'Ride picks up', 'Wheelchair van, driver Daniel O.'],
  ['9:45 AM', MapPin, 'teal', 'Arrive at the clinic', 'Caregiver checks Rosa in'],
  ['10:00 AM', Heart, 'gold', 'Appointment', 'Caregiver waits on site'],
  ['11:15 AM', Car, 'teal', 'Ride home', 'Same driver and van'],
  ['11:40 AM', House, 'gold', 'Settle in at home', 'Caregiver visit ends at 12:00 PM'],
];

/* Figma: 9.2 Care and Ride Bundle */
export default function CareRideBundle() {
  const t = useT();
  const navigate = useNavigate();
  return (
    <div className="container page">
      <PageHead
        crumbs={[['Home', '/'], ['Bundles', '/bundles/care-and-ride'], ['Care and Ride']]}
        title="Care and Ride Bundle"
        lead="A caregiver and a ride, scheduled together. For example, a caregiver who rides along to a medical appointment."
      >
        <Badge tone="gold">{t("Coordinated")}</Badge>
      </PageHead>

      <div className="layout-aside">
        <form
          id="bundle-form"
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const v = formValues(e.currentTarget);
            const client = v.Client.replace(' (saved)', '');
            const to = v.Destination.split(',')[0];
            addBooking(
              {
                key: `bundle-${v.Date}`,
                kind: 'Care and ride',
                icon: 'car',
                title: `Caregiver and ride to ${to}`,
                meta: `${formatDate(v.Date, { year: false })} · ${v['Appointment time']} appointment · ${client}`,
                status: ['Requested', 'gold'],
                actions: ['details', 'cancel'],
                date: v.Date,
                change: '/bundles/care-and-ride',
                details: `${v['Appointment type']} appointment, about ${v['Expected length']}. One coordinator schedules the caregiver and the driver together.`,
              },
              { request: `Care and ride bundle to ${to}` },
            );
            navigate('/my-bookings', { state: { added: `Caregiver and ride to ${to} requested.` } });
          }}
        >
          <Card title="Appointment details">
            <div className="form-grid form-grid--3">
              <div className="span-all form-grid">
                <Field type="select" label="Client" value="Rosa Lopez (saved)" options={['Rosa Lopez (saved)', 'Myself', 'Someone new']} />
                <Field type="select" label="Appointment type" value="Medical" options={['Medical', 'Dental', 'Errands', 'Social visit']} />
              </div>
              <Field className="span-all" label="Destination" value="Mary Greeley Medical Center, Cardiology" required minLength={3} />
              <Field type="date" label="Date" value="2026-11-05" required min="2026-10-30" />
              <Field type="select" label="Appointment time" value="10:00 AM" options={['9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM']} />
              <Field type="select" label="Expected length" value="1 hour" options={['30 minutes', '1 hour', '2 hours']} />
            </div>
            <div className="checks" style={{ marginTop: 16 }}>
              <Checkbox label="Caregiver rides along and stays during the visit" defaultChecked />
              <Checkbox label="Wheelchair accessible vehicle" defaultChecked />
            </div>
          </Card>

          <Card title="Your coordinated plan">
            <ol className="timeline">
              {PLAN.map(([time, Icon, tone, title, desc]) => (
                <li key={time}>
                  <span className="timeline__time">{t(time)}</span>
                  <IconCircle icon={Icon} size="sm" tone={tone === 'gold' ? 'gold' : undefined} />
                  <span>
                    <span className="strong" style={{ display: 'block' }}>
                      {t(title)}
                    </span>
                    <span className="muted small">{t(desc)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </form>

        <aside className="stack">
          <div className="card card--shadow">
            <p className="eyebrow">{t("Your bundle")}</p>
            <h2 className="card-title" style={{ margin: '10px 0 16px' }}>
              {t("Thu, Nov 5 · 9:00 AM to 12:00 PM")}
            </h2>
            <hr className="divider" style={{ margin: '0 0 14px' }} />
            <SummaryLines
              lines={[
                ['Caregiver visit, 3 hours', 'Sliding scale'],
                ['Round trip ride', 'Free (65+)'],
              ]}
              total="$0.00"
              totalLabel="Due today"
            />
            <Button type="submit" form="bundle-form" block style={{ marginTop: 18 }}>
              {t("Request bundle")}
            </Button>
          </div>
          <Note icon={Info}>
            {t("One request. A coordinator confirms the caregiver and the driver together, so the times always line up.")}
          </Note>
        </aside>
      </div>
    </div>
  );
}
