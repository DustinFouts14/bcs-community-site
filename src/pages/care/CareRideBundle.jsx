import { useNavigate } from 'react-router-dom';
import { Car, Heart, House, Info, MapPin } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { Card, Checkbox, IconCircle, Note, PageHead, SummaryLines } from '../../components/ui.jsx';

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
  const navigate = useNavigate();
  return (
    <div className="container page">
      <PageHead
        crumbs={[['Home', '/'], ['Bundles', '/bundles/care-and-ride'], ['Care and Ride']]}
        title="Care and Ride Bundle"
        lead="A caregiver and a ride, scheduled together. For example, a caregiver who rides along to a medical appointment."
      >
        <Badge tone="gold">Coordinated</Badge>
      </PageHead>

      <div className="layout-aside">
        <form
          id="bundle-form"
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            navigate('/my-bookings');
          }}
        >
          <Card title="Appointment details">
            <div className="form-grid form-grid--3">
              <div className="span-all form-grid">
                <Field type="select" label="Client" value="Rosa Lopez (saved)" options={['Rosa Lopez (saved)', 'Myself', 'Someone new']} />
                <Field type="select" label="Appointment type" value="Medical" options={['Medical', 'Dental', 'Errands', 'Social visit']} />
              </div>
              <Field className="span-all" label="Destination" value="Mary Greeley Medical Center, Cardiology" />
              <Field type="date" label="Date" value="Thu, Nov 5, 2026" />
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
                  <span className="timeline__time">{time}</span>
                  <IconCircle icon={Icon} size="sm" tone={tone === 'gold' ? 'gold' : undefined} />
                  <span>
                    <span className="strong" style={{ display: 'block' }}>
                      {title}
                    </span>
                    <span className="muted small">{desc}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </form>

        <aside className="stack">
          <div className="card card--shadow">
            <p className="eyebrow">Your bundle</p>
            <h2 className="card-title" style={{ margin: '10px 0 16px' }}>
              Thu, Nov 5 · 9:00 AM to 12:00 PM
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
              Request bundle
            </Button>
          </div>
          <Note icon={Info}>
            One request. A coordinator confirms the caregiver and the driver together, so the times always line up.
          </Note>
        </aside>
      </div>
    </div>
  );
}
