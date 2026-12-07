import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Accessibility, Check, CircleCheck, Gift, Image, MapPin, Users } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { BackLink, Breadcrumbs, Calendar, Card, Photo, SummaryLines } from '../../components/ui.jsx';
import { CLEANING_FEE, EVENT_TIMES, POLICIES, eventSearch, getRoom, isRoomBooked } from '../../data/rooms.js';
import { formatDate, isISODate } from '../../lib/dates.js';
import { money } from '../../lib/format.js';
import NotFound from '../NotFound.jsx';
import { useT } from '../../lib/i18n.js';

/* Figma: 1.1.3 Room Details. One template for every room in data/rooms.js.
 * The date, time and guests are the shared event search; the calendar marks this room's booked days. */
export default function RoomDetails() {
  const t = useT();
  const room = getRoom(useParams().roomId);
  const navigate = useNavigate();
  const [search, setSearch] = eventSearch.use();
  const [guestsText, setGuestsText] = useState(`${search.guests} guests`);
  useEffect(() => setGuestsText(`${search.guests} guests`), [search.guests]);
  if (!room) return <NotFound />;

  const setDate = (iso) => isISODate(iso) && setSearch({ date: iso });
  const problem = isRoomBooked(room, search.date)
    ? `${room.name} is booked on ${formatDate(search.date)}. Pick another date.`
    : search.guests > room.capacity
      ? `${room.name} fits up to ${room.capacity} guests.`
      : null;
  const ok = !problem;
  const tones = ['gold', 'coral'];

  return (
    <div className="container page">
      <div className="row row--between row--wrap">
        <BackLink to="/events">{t("Back to results")}</BackLink>
        <Breadcrumbs items={[['Home', '/'], ['Event Space', '/events'], [room.name]]} />
      </div>

      <h1 className="page-title" style={{ marginTop: 28 }}>
        {t(room.name)}
      </h1>
      <div className="meta-inline" style={{ marginTop: 10 }}>
        <span className="meta">
          <Users size={15} aria-hidden="true" /> {t("Up to")} {t(room.capacity)} {t("guests")}
        </span>
        <span className="meta">
          <MapPin size={15} aria-hidden="true" /> {t(room.location)}
        </span>
        <span className="meta">
          <Accessibility size={15} aria-hidden="true" /> {t(room.access)}
        </span>
      </div>

      <div className="gallery" style={{ marginTop: 28 }}>
        <Photo icon={Image} tone={room.tone} label={`${room.name} photo`} height="100%" />
        {room.gallery.map((label, i) => (
          <Photo key={label} icon={Image} tone={tones[i]} label={label} height="100%" />
        ))}
      </div>

      <div className="layout-aside" style={{ marginTop: 32 }}>
        <div className="stack">
          <Card title="About this room">
            <p className="muted">{t(room.about)}</p>
          </Card>
          <Card title="Amenities">
            <ul className="check-list">
              {room.amenities.map((a) => (
                <li key={a}>
                  <Check size={16} aria-hidden="true" /> {t(a)}
                </li>
              ))}
            </ul>
          </Card>
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <Card title="Policies">
              <ul className="plain meta-list">
                {POLICIES.map((p) => (
                  <li key={p} style={{ alignItems: 'flex-start' }}>
                    <CircleCheck size={15} aria-hidden="true" style={{ marginTop: 3, flexShrink: 0 }} /> {t(p)}
                  </li>
                ))}
              </ul>
            </Card>
            <Card aria-label="Availability calendar">
              <Calendar value={search.date} onChange={setDate} isBooked={(iso) => isRoomBooked(room, iso)} />
            </Card>
          </div>
        </div>

        <aside className="stack">
          <form
            className="card card--shadow stack"
            style={{ '--stack': '16px' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (ok) navigate(`/events/${room.id}/reserve`);
            }}
          >
            <p className="price">
              ${t(room.price)}
              <small> {t("per day")}</small>
            </p>
            <Field type="date" label="Date" value={search.date} onChange={(e) => setDate(e.target.value)} />
            <Field type="select" label="Time" value={search.time} onChange={(e) => setSearch({ time: e.target.value })} options={EVENT_TIMES} />
            <Field
              label="Guests"
              value={guestsText}
              onChange={(e) => setGuestsText(e.target.value)}
              onBlur={(e) => {
                const n = parseInt(e.target.value.replace(/\D/g, ''), 10);
                if (n > 0) setSearch({ guests: n });
              }}
              inputMode="numeric"
            />
            {t(problem && (
              <p className="small strong text-coral" role="alert">
                {t(problem)}
              </p>
            ))}
            <hr className="divider" style={{ margin: '4px 0' }} />
            <SummaryLines
              lines={[
                ['Room fee', money(room.price)],
                ['Cleaning fee', money(CLEANING_FEE)],
              ]}
              total={money(room.price + CLEANING_FEE)}
            />
            <Button type="submit" block disabled={!ok}>
              {t("Reserve this room")}
            </Button>
            <p className="muted small">{t("You will not be charged yet.")}</p>
          </form>
          <div className="card card--soft">
            <p className="row strong" style={{ gap: 10 }}>
              <Gift size={18} className="text-primary" aria-hidden="true" /> {t("Save 10% with a package")}
            </p>
            <p className="muted small" style={{ margin: '8px 0 14px' }}>
              {t("Add equipment and catering to this room and check out once.")}
            </p>
            <Button to="/bundles/event-package" variant="secondary" size="small">
              {t("Build a package")}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
