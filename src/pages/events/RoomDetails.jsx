import { useParams } from 'react-router-dom';
import { Accessibility, Check, CircleCheck, Gift, Image, MapPin, Users } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { BackLink, Breadcrumbs, Calendar, Card, Photo, SummaryLines } from '../../components/ui.jsx';
import { CLEANING_FEE, POLICIES, SEARCH, getRoom } from '../../data/rooms.js';
import { money } from '../../lib/format.js';
import NotFound from '../NotFound.jsx';

/* Figma: 1.1.3 Room Details. One template for every room in data/rooms.js. */
export default function RoomDetails() {
  const room = getRoom(useParams().roomId);
  if (!room) return <NotFound />;
  const tones = ['gold', 'coral'];

  return (
    <div className="container page">
      <div className="row row--between row--wrap">
        <BackLink to="/events">Back to results</BackLink>
        <Breadcrumbs items={[['Home', '/'], ['Event Space', '/events'], [room.name]]} />
      </div>

      <h1 className="page-title" style={{ marginTop: 28 }}>
        {room.name}
      </h1>
      <div className="meta-inline" style={{ marginTop: 10 }}>
        <span className="meta">
          <Users size={15} aria-hidden="true" /> Up to {room.capacity} guests
        </span>
        <span className="meta">
          <MapPin size={15} aria-hidden="true" /> {room.location}
        </span>
        <span className="meta">
          <Accessibility size={15} aria-hidden="true" /> {room.access}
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
            <p className="muted">{room.about}</p>
          </Card>
          <Card title="Amenities">
            <ul className="check-list">
              {room.amenities.map((a) => (
                <li key={a}>
                  <Check size={16} aria-hidden="true" /> {a}
                </li>
              ))}
            </ul>
          </Card>
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <Card title="Policies">
              <ul className="plain meta-list">
                {POLICIES.map((p) => (
                  <li key={p} style={{ alignItems: 'flex-start' }}>
                    <CircleCheck size={15} aria-hidden="true" style={{ marginTop: 3, flexShrink: 0 }} /> {p}
                  </li>
                ))}
              </ul>
            </Card>
            <Card aria-label="Availability calendar">
              <Calendar />
            </Card>
          </div>
        </div>

        <aside className="stack">
          <form className="card card--shadow stack" style={{ '--stack': '16px' }} onSubmit={(e) => e.preventDefault()}>
            <p className="price">
              ${room.price}
              <small>per day</small>
            </p>
            <Field type="date" label="Date" value={SEARCH.date} />
            <Field type="select" label="Time" value={SEARCH.time} options={[SEARCH.time, '9:00 AM to 4:00 PM', '10:00 AM to 2:00 PM']} />
            <Field label="Guests" value={`${SEARCH.guests} guests`} />
            <hr className="divider" style={{ margin: '4px 0' }} />
            <SummaryLines
              lines={[
                ['Room fee', money(room.price)],
                ['Cleaning fee', money(CLEANING_FEE)],
              ]}
              total={money(room.price + CLEANING_FEE)}
            />
            <Button to={`/events/${room.id}/reserve`} block>
              Reserve this room
            </Button>
            <p className="muted small">You will not be charged yet.</p>
          </form>
          <div className="card card--soft">
            <p className="row strong" style={{ gap: 10 }}>
              <Gift size={18} className="text-primary" aria-hidden="true" /> Save 10% with a package
            </p>
            <p className="muted small" style={{ margin: '8px 0 14px' }}>
              Add equipment and catering to this room and check out once.
            </p>
            <Button to="/bundles/event-package" variant="secondary" size="small">
              Build a package
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
