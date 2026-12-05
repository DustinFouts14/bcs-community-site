import { useNavigate, useParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { BackLink, Checkbox, Note, Stepper, SummaryLines } from '../../components/ui.jsx';
import { CLEANING_FEE, SEARCH, getRoom } from '../../data/rooms.js';
import { member } from '../../data/account.js';
import { money } from '../../lib/format.js';
import NotFound from '../NotFound.jsx';

const TIMES = ['9:00 AM', '10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '8:00 PM', '10:00 PM', '11:00 PM'];

/* Figma: 1.2.1 Reservation Form */
export default function Reservation() {
  const room = getRoom(useParams().roomId);
  const navigate = useNavigate();
  if (!room) return <NotFound />;

  return (
    <div className="container page">
      <BackLink to={`/events/${room.id}`}>Back to {room.name}</BackLink>
      <div className="page-head">
        <h1 className="page-title">Reserve {room.name}</h1>
        <Stepper steps={['Details', 'Payment', 'Confirmation']} current={0} />
      </div>

      <div className="layout-aside">
        <form
          className="card card--lg"
          onSubmit={(e) => {
            e.preventDefault();
            navigate(`/checkout/room-${room.id}`);
          }}
        >
          <h2 className="card-title" style={{ marginBottom: 16 }}>
            Your contact info
          </h2>
          <div className="form-grid">
            <Field label="Full name" value={member.name} autoComplete="name" />
            <Field label="Email" value={member.email} inputType="email" autoComplete="email" />
            <Field label="Phone" value={member.phone} inputType="tel" autoComplete="tel" />
            <Field type="select" label="Preferred language" value="Español" options={['English', 'Español']} />
          </div>
          <hr className="divider" />
          <h2 className="card-title" style={{ marginBottom: 16 }}>
            Event details
          </h2>
          <div className="form-grid">
            <Field type="select" label="Event type" value="Wedding reception" options={['Wedding reception', 'Community meeting', 'Memorial gathering', 'Birthday or quinceañera']} />
            <Field label="Expected guests" value={String(SEARCH.guests)} inputMode="numeric" />
            <Field type="select" label="Start time" value="4:00 PM" options={TIMES} />
            <Field type="select" label="End time" value="11:00 PM" options={TIMES} />
            <Field
              type="textarea"
              label="Setup notes"
              className="span-all"
              value="Round tables for 120, a head table and space for a dance floor."
            />
          </div>
          <hr className="divider" />
          <div className="checks">
            <Checkbox label="I agree to the room use and cancellation policy" defaultChecked required />
            <Checkbox label="Text me reminders about this booking" defaultChecked />
          </div>
          <div className="row row--between" style={{ marginTop: 24 }}>
            <BackLink to={`/events/${room.id}`} />
            <Button type="submit">Continue to payment</Button>
          </div>
        </form>

        <aside className="stack">
          <div className="card card--shadow">
            <p className="eyebrow">Your reservation</p>
            <h2 className="card-title" style={{ marginTop: 10 }}>
              {room.name}
            </h2>
            <p className="muted small" style={{ margin: '6px 0 16px' }}>
              {SEARCH.date} · {SEARCH.time} · {SEARCH.guests} guests
            </p>
            <hr className="divider" style={{ margin: '0 0 14px' }} />
            <SummaryLines
              lines={[
                ['Room fee', money(room.price)],
                ['Cleaning fee', money(CLEANING_FEE)],
              ]}
              total={money(room.price + CLEANING_FEE)}
            />
          </div>
          <Note icon={ShieldCheck}>We hold this time for 15 minutes while you finish, so no one else can book it.</Note>
        </aside>
      </div>
    </div>
  );
}
