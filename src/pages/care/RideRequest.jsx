import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { formatDate, isISODate } from '../../lib/dates.js';
import { formValues } from '../../lib/format.js';
import { addBooking } from '../../data/activity.js';
import { Car, MapPin } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { Card, Checkbox, Note, PageHead, Photo, RadioCards, SummaryLines } from '../../components/ui.jsx';
import { useT } from '../../lib/i18n.js';

const TRIP_LABELS = { oneway: 'One way', round: 'Round trip', recurring: 'Recurring' };

/* Figma: 6.1 Ride Request */
export default function RideRequest() {
  const t = useT();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState('round');

  return (
    <div className="container page">
      <PageHead
        crumbs={[['Home', '/'], ['Rides', '/rides'], ['Request a ride']]}
        title="Request a ride"
        lead="Rides to appointments, groceries and community events, with wheelchair accessible vans."
      />

      <div className="layout-aside">
        <form
          id="ride-form"
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const v = formValues(e.currentTarget);
            const to = v['Drop off address'].split(',')[0];
            const when = `${formatDate(v.Date, { year: false })} · ${v['Pick up time']} pick up`;
            addBooking(
              {
                key: `ride-${v.Date}`,
                kind: 'Ride',
                icon: 'car',
                title: `${trip === 'round' ? 'Round trip' : 'One way'} to ${to}`,
                meta: trip === 'round' ? `${when} · return ${v['Return pick up']}` : when,
                status: ['Requested', 'gold'],
                actions: ['details', 'cancel'],
                date: v.Date,
                change: '/rides',
                details: `${v['Who is riding?']}. ${v['Wheelchair accessible vehicle'] ? 'Wheelchair van. ' : ''}A coordinator assigns a driver and texts you within 1 business day.`,
              },
              { request: `Ride to ${to}` },
            );
            navigate('/my-bookings', { state: { added: `Ride to ${to} requested. We’ll text you when a driver is assigned.` } });
          }}
        >
          <Card title="Trip type">
            <RadioCards
              name="Trip type"
              value={trip}
              onChange={setTrip}
              options={[
                { value: 'oneway', title: 'One way', desc: 'A single trip' },
                { value: 'round', title: 'Round trip', desc: 'There and back' },
                { value: 'recurring', title: 'Recurring', desc: 'Same trip every week' },
              ]}
            />
            <div className="form-grid form-grid--3" style={{ marginTop: 16 }}>
              <Field className="span-all" label="Pick up address" value="412 Oak St, Ames, IA 50010" required minLength={5} />
              <Field className="span-all" label="Drop off address" value="Mary Greeley Medical Center, 1111 Duff Ave" required minLength={5} />
              <Field type="date" label="Date" value={isISODate(params.get('date')) ? params.get('date') : '2026-11-05'} required min="2026-10-30" />
              <Field type="select" label="Pick up time" value="9:15 AM" options={['8:30 AM', '9:15 AM', '10:00 AM', '1:00 PM']} />
              {t(trip !== 'oneway' ? (
                <Field type="select" label="Return pick up" value="11:30 AM" options={['11:00 AM', '11:30 AM', '12:00 PM', '3:00 PM']} />
              ) : (
                <div />
              ))}
              <Field className="span-all" type="select" label="Who is riding?" value="1 rider and 1 companion" options={['1 rider', '1 rider and 1 companion', '2 riders']} />
            </div>
          </Card>

          <Card title="Accessibility needs">
            <div className="checks">
              <Checkbox label="Wheelchair accessible vehicle" defaultChecked />
              <Checkbox label="Help to and from the door" defaultChecked />
              <Checkbox label="Traveling with a service animal" />
              <Checkbox label="Extra time to board" />
            </div>
            <div style={{ marginTop: 16 }}>
              <Field label="Notes for the driver" value="Use the side entrance. Ring the bell twice." />
            </div>
          </Card>
        </form>

        <aside className="stack">
          <Photo icon={MapPin} label="Route preview" height={176} />
          <div className="card card--shadow">
            <p className="eyebrow" style={{ marginBottom: 12 }}>
              {t("Trip summary")}
            </p>
            <SummaryLines
              lines={[
                ['Trip', TRIP_LABELS[trip]],
                ['Date', trip === 'recurring' ? 'Thursdays from Nov 5' : 'Thu, Nov 5'],
                ['Out', '9:15 AM pick up'],
                ...(trip !== 'oneway' ? [['Back', '11:30 AM pick up']] : []),
                ['Distance', '3.2 miles, about 10 min'],
                ['Vehicle', 'Wheelchair van'],
              ]}
              total="Free for riders 65+"
              totalLabel="Fare"
            />
            <Button type="submit" form="ride-form" block style={{ marginTop: 18 }}>
              {t("Request ride")}
            </Button>
          </div>
          <Note icon={Car}>
            {t("You’ll get a text with your driver and vehicle the day before, and again when they are on the way.")}
          </Note>
        </aside>
      </div>
    </div>
  );
}
