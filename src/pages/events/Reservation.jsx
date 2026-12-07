import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { BackLink, Checkbox, Note, Stepper, SummaryLines } from '../../components/ui.jsx';
import { CLEANING_FEE, eventSearch, eventWhen, getRoom, isRoomBooked } from '../../data/rooms.js';
import { useMember } from '../../data/account.js';
import { formatDate } from '../../lib/dates.js';
import { money } from '../../lib/format.js';
import NotFound from '../NotFound.jsx';
import { useT } from '../../lib/i18n.js';

const TIMES = ['9:00 AM', '10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '8:00 PM', '10:00 PM', '11:00 PM'];

/* Figma: 1.2.1 Reservation Form. Date, times and guests are the shared event search, so the
 * summary here, checkout and the confirmation all show what was picked. */
export default function Reservation() {
  const t = useT();
  const room = getRoom(useParams().roomId);
  const navigate = useNavigate();
  const member = useMember();
  const [search, setSearch] = eventSearch.use();
  const [guestsText, setGuestsText] = useState(String(search.guests));
  useEffect(() => setGuestsText(String(search.guests)), [search.guests]);
  if (!room) return <NotFound />;

  const [start, end] = search.time.split(' to ');
  const problem =
    isRoomBooked(room, search.date)
      ? `${room.name} is booked on ${formatDate(search.date)}. Pick another date.`
      : TIMES.indexOf(end) <= TIMES.indexOf(start)
        ? 'The end time must be after the start time.'
        : search.guests > room.capacity
          ? `${room.name} fits up to ${room.capacity} guests.`
          : null;

  return (
    <div className="container page">
      <BackLink to={`/events/${room.id}`}>{t("Back to")} {t(room.name)}</BackLink>
      <div className="page-head">
        <h1 className="page-title">{t("Reserve")} {t(room.name)}</h1>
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
            {t("Your contact info")}
          </h2>
          <div className="form-grid">
            <Field label="Full name" value={member.name} autoComplete="name" required minLength={2} />
            <Field label="Email" value={member.email} inputType="email" autoComplete="email" required />
            <Field label="Phone" value={member.phone} inputType="tel" autoComplete="tel" required pattern="[\d\s().+\-]{10,}" title="A 10 digit phone number, like (515) 555-0142" />
            <Field type="select" label="Preferred language" value="Español" options={['English', 'Español']} />
          </div>
          <hr className="divider" />
          <h2 className="card-title" style={{ marginBottom: 16 }}>
            {t("Event details")}
          </h2>
          <div className="form-grid">
            <Field type="select" label="Event type" value="Wedding reception" options={['Wedding reception', 'Community meeting', 'Memorial gathering', 'Birthday or quinceañera']} />
            <Field
              label="Expected guests"
              value={guestsText}
              onChange={(e) => setGuestsText(e.target.value)}
              onBlur={(e) => {
                const n = parseInt(e.target.value.replace(/\D/g, ''), 10);
                if (n > 0) setSearch({ guests: n });
              }}
              inputMode="numeric"
            />
            <Field type="select" label="Start time" value={start} onChange={(e) => setSearch({ time: `${e.target.value} to ${end}` })} options={TIMES} />
            <Field type="select" label="End time" value={end} onChange={(e) => setSearch({ time: `${start} to ${e.target.value}` })} options={TIMES} />
            {problem && (
              <p className="small strong text-coral span-all" role="alert">
                {t(problem)}
              </p>
            )}
            <Field
              type="textarea"
              label="Setup notes"
              className="span-all"
              value={t("Round tables for 120, a head table and space for a dance floor.")}
            />
          </div>
          <hr className="divider" />
          <div className="checks">
            <Checkbox label="I agree to the room use and cancellation policy" defaultChecked required />
            <Checkbox label="Text me reminders about this booking" defaultChecked />
          </div>
          <div className="row row--between" style={{ marginTop: 24 }}>
            <BackLink to={`/events/${room.id}`} />
            <Button type="submit" disabled={!!problem}>
              {t("Continue to payment")}
            </Button>
          </div>
        </form>

        <aside className="stack">
          <div className="card card--shadow">
            <p className="eyebrow">{t("Your reservation")}</p>
            <h2 className="card-title" style={{ marginTop: 10 }}>
              {t(room.name)}
            </h2>
            <p className="muted small" style={{ margin: '6px 0 16px' }}>
              {t(`${eventWhen(search)} · ${search.guests} guests`)}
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
          <Note icon={ShieldCheck}>{t("We hold this time for 15 minutes while you finish, so no one else can book it.")}</Note>
        </aside>
      </div>
    </div>
  );
}
