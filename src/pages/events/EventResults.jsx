import { Building2, Info, MapPin, Users } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { ChipGroup } from '../../components/Chip.jsx';
import { Calendar, Checkbox, Note, PageHead, Photo } from '../../components/ui.jsx';
import { SEARCH, rooms } from '../../data/rooms.js';

/* Figma: 1.1 Event Space Results */
export default function EventResults() {
  return (
    <div className="container page">
      <PageHead
        crumbs={[['Home', '/'], ['Event Space', '/events'], ['Search results']]}
        title="Event space"
        lead="Rooms for weddings, community meetings and memorial services."
      />

      <form className="card search-bar" onSubmit={(e) => e.preventDefault()} aria-label="Search rooms">
        <Field type="select" label="Event type" value={SEARCH.eventType} options={['Wedding', 'Meeting', 'Memorial', 'Party']} />
        <Field type="date" label="Date" value={SEARCH.date} />
        <Field label="Guests" value={`${SEARCH.guests} guests`} />
        <Button type="submit">Update search</Button>
      </form>

      <div className="layout-aside layout-aside--left" style={{ marginTop: 28, gridTemplateColumns: '308px minmax(0, 1fr)' }}>
        <aside className="stack" aria-label="Filters">
          <div className="card">
            <Calendar />
          </div>
          <div className="card stack" style={{ '--stack': '18px' }}>
            <div>
              <h2 className="field__label" style={{ fontSize: 14, marginBottom: 12 }}>
                Event type
              </h2>
              <ChipGroup label="Event type" options={['Wedding', 'Meeting', 'Memorial', 'Party']} />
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
            <div>
              <h2 id="results-title" style={{ fontSize: 20, fontWeight: 600 }}>
                {rooms.length} rooms available
              </h2>
              <p className="muted small">
                {SEARCH.date} · Fits {SEARCH.guests} guests
              </p>
            </div>
            <div style={{ width: 214 }}>
              <Field type="select" label="Sort by" value="Best match" options={['Best match', 'Price, low to high', 'Price, high to low', 'Largest first']} />
            </div>
          </div>

          <ul className="plain stack">
            {rooms.map((room) => (
              <li key={room.id} className="card room-card">
                <Photo icon={Building2} tone={room.tone} height={184} />
                <div style={{ display: 'grid', gap: 6, alignContent: 'start', paddingTop: 6 }}>
                  <div className="row">
                    <h3 className="room-card__name">{room.name}</h3>
                    <Badge tone="green">Available</Badge>
                  </div>
                  <ul className="meta-list plain">
                    <li>
                      <Users size={15} aria-hidden="true" /> Up to {room.capacity} guests · fits your {SEARCH.guests}
                    </li>
                    <li>
                      <MapPin size={15} aria-hidden="true" /> {room.location}
                    </li>
                  </ul>
                  <p style={{ fontSize: 14 }}>{room.features.join(' · ')}</p>
                  <div className="row row--between" style={{ marginTop: 4 }}>
                    <p className="price">
                      ${room.price}
                      <small>/ day</small>
                    </p>
                    <Button to={`/events/${room.id}`} size="small" aria-label={`View details for ${room.name}`}>
                      View details
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div style={{ marginTop: 20 }}>
            <Note tone="neutral">Community Room B (60 guests) is hidden because it is too small for your group.</Note>
          </div>
        </section>
      </div>
    </div>
  );
}
