import { useEffect, useState } from 'react';
import { Building2, MapPin, Users } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { ChipGroup } from '../../components/Chip.jsx';
import { Calendar, Checkbox, Note, PageHead, Photo } from '../../components/ui.jsx';
import { EVENT_TYPES, allBooked, eventSearch, roomsFor } from '../../data/rooms.js';
import { formatDate, isISODate } from '../../lib/dates.js';

const SORTS = {
  'Best match': () => 0,
  'Price, low to high': (a, b) => a.price - b.price,
  'Price, high to low': (a, b) => b.price - a.price,
  'Largest first': (a, b) => b.capacity - a.capacity,
};

/* Figma: 1.1 Event Space Results. The date field, the calendar and the event type chips share one
 * search (data/rooms.js eventSearch), so the results, header and the next pages always show the
 * picked date. Rooms booked on that date or too small for the group drop out of the list. */
export default function EventResults() {
  const [search, setSearch] = eventSearch.use();
  const [guestsText, setGuestsText] = useState(`${search.guests} guests`);
  const [sort, setSort] = useState('Best match');
  useEffect(() => setGuestsText(`${search.guests} guests`), [search.guests]);

  const applyGuests = (text) => {
    const n = parseInt(String(text).replace(/\D/g, ''), 10);
    if (n > 0) setSearch({ guests: n });
  };
  const setDate = (iso) => isISODate(iso) && setSearch({ date: iso });

  const { available, booked, tooSmall } = roomsFor(search);
  const shown = [...available].sort(SORTS[sort]);
  const dateLabel = formatDate(search.date);

  return (
    <div className="container page">
      <PageHead
        crumbs={[['Home', '/'], ['Event Space', '/events'], ['Search results']]}
        title="Event space"
        lead="Rooms for weddings, community meetings and memorial services."
      />

      <form
        className="card search-bar"
        onSubmit={(e) => {
          e.preventDefault();
          applyGuests(guestsText);
        }}
        aria-label="Search rooms"
      >
        <Field type="select" label="Event type" value={search.eventType} onChange={(e) => setSearch({ eventType: e.target.value })} options={EVENT_TYPES} />
        <Field type="date" label="Date" value={search.date} onChange={(e) => setDate(e.target.value)} />
        <Field
          label="Guests"
          value={guestsText}
          onChange={(e) => setGuestsText(e.target.value)}
          onBlur={(e) => applyGuests(e.target.value)}
          inputMode="numeric"
        />
        <Button type="submit">Update search</Button>
      </form>

      <div className="layout-aside layout-aside--left" style={{ marginTop: 28, gridTemplateColumns: '308px minmax(0, 1fr)' }}>
        <aside className="stack" aria-label="Filters">
          <div className="card">
            <Calendar value={search.date} onChange={setDate} isBooked={(iso) => allBooked(iso, search.guests)} />
          </div>
          <div className="card stack" style={{ '--stack': '18px' }}>
            <div>
              <h2 className="field__label" style={{ fontSize: 14, marginBottom: 12 }}>
                Event type
              </h2>
              <ChipGroup label="Event type" options={EVENT_TYPES} value={search.eventType} onChange={(v) => setSearch({ eventType: v })} />
            </div>
            <hr className="divider" style={{ margin: 0 }} />
            <fieldset className="checks" style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="field__label" style={{ fontSize: 14, marginBottom: 12 }}>
                Amenities
              </legend>
              <Checkbox label="Kitchen access" defaultChecked />
              <Checkbox label="Stage" />
              <Checkbox label="AV system" defaultChecked />
              <Checkbox label="Dance floor" />
            </fieldset>
            <hr className="divider" style={{ margin: 0 }} />
            <fieldset className="checks" style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="field__label" style={{ fontSize: 14, marginBottom: 12 }}>
                Accessibility
              </legend>
              <Checkbox label="Wheelchair accessible" defaultChecked />
              <Checkbox label="Accessible restrooms" defaultChecked />
            </fieldset>
          </div>
        </aside>

        <section aria-labelledby="results-title">
          <div className="row row--between" style={{ alignItems: 'flex-end', marginBottom: 20 }}>
            <div aria-live="polite">
              <h2 id="results-title" style={{ fontSize: 20, fontWeight: 600 }}>
                {shown.length} {shown.length === 1 ? 'room' : 'rooms'} available
              </h2>
              <p className="muted small">
                {dateLabel} · Fits {search.guests} guests
              </p>
            </div>
            <div style={{ width: 214 }}>
              <Field type="select" label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} options={Object.keys(SORTS)} />
            </div>
          </div>

          {shown.length === 0 && (
            <div className="card" style={{ textAlign: 'center' }}>
              <p className="strong">No rooms are free on {dateLabel} for {search.guests} guests.</p>
              <p className="muted small" style={{ marginTop: 6 }}>
                Pick another date in the calendar, or lower the guest count.
              </p>
            </div>
          )}

          <ul className="plain stack">
            {shown.map((room) => (
              <li key={room.id} className="card room-card">
                <Photo icon={Building2} tone={room.tone} height={184} />
                <div style={{ display: 'grid', gap: 6, alignContent: 'start', paddingTop: 6 }}>
                  <div className="row">
                    <h3 className="room-card__name">{room.name}</h3>
                    <Badge tone="green">Available</Badge>
                  </div>
                  <ul className="meta-list plain">
                    <li>
                      <Users size={15} aria-hidden="true" /> Up to {room.capacity} guests · fits your {search.guests}
                    </li>
                    <li>
                      <MapPin size={15} aria-hidden="true" /> {room.location}
                    </li>
                  </ul>
                  <p style={{ fontSize: 14 }}>{room.features.join(' · ')}</p>
                  <div className="row row--between" style={{ marginTop: 4 }}>
                    <p className="price">
                      ${room.price}
                      <small> / day</small>
                    </p>
                    <Button to={`/events/${room.id}`} size="small" aria-label={`View details for ${room.name}`}>
                      View details
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="stack" style={{ marginTop: 20, '--stack': '10px' }}>
            {booked.length > 0 && (
              <Note tone="neutral">
                {listNames(booked)} {booked.length === 1 ? 'is' : 'are'} already booked on {dateLabel}.
              </Note>
            )}
            {tooSmall.length > 0 && (
              <Note tone="neutral">
                {tooSmall.map((r) => `${r.name} (${r.capacity} guests)`).join(', ')} {tooSmall.length === 1 ? 'is' : 'are'} hidden
                because {tooSmall.length === 1 ? 'it is' : 'they are'} too small for your group.
              </Note>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

const listNames = (list) => {
  const names = list.map((r) => r.name);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
};
