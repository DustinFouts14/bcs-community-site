import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CircleCheck, Info, Package, Utensils } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { IconCircle, Note, PageHead, Quantity, RadioCards, SummaryLines } from '../../components/ui.jsx';
import { CLEANING_FEE, eventSearch, getRoom, isRoomBooked } from '../../data/rooms.js';
import { formatDate } from '../../lib/dates.js';
import { equipment, menus } from '../../data/services.js';
import { money, shortMoney } from '../../lib/format.js';
import { useT } from '../../lib/i18n.js';

const PACKAGE_ITEMS = ['round-table', 'folding-chair', 'tablecloth', 'pa-system'];
const START_QTY = { 'round-table': 15, 'folding-chair': 120, tablecloth: 15, 'pa-system': 1 };

/* Figma: 9.1 Event Package Builder. Totals update live; the 10% bundle discount is applied to all three. */
export default function EventPackageBuilder() {
  const t = useT();
  const room = getRoom('main-hall');
  const [search] = eventSearch.use();
  const roomFree = !isRoomBooked(room, search.date);
  const items = equipment.filter((e) => PACKAGE_ITEMS.includes(e.id));
  const [qty, setQty] = useState(START_QTY);
  const [menuId, setMenuId] = useState('fiesta-buffet');
  const menu = menus.find((m) => m.id === menuId);

  const roomTotal = room.price + CLEANING_FEE;
  const equipTotal = items.reduce((sum, e) => sum + e.price * qty[e.id], 0);
  const cateringTotal = menu.price * search.guests;
  const discount = Math.round((roomTotal + equipTotal + cateringTotal) * 0.1);
  const total = roomTotal + equipTotal + cateringTotal - discount;

  const header = (Icon, title, free = true) => (
    <div className="card-head">
      <div className="row">
        <IconCircle icon={Icon} size="sm" />
        <h2 className="card-title">{t(title)}</h2>
      </div>
      <Badge tone={free ? 'green' : 'coral'}>{t(free ? 'Available' : 'Booked')}</Badge>
    </div>
  );

  return (
    <div className="container page">
      <PageHead
        crumbs={[['Home', '/'], ['Event Packages', '/bundles/event-package'], ['Build a package']]}
        title="Build an event package"
        lead="Pick a room, equipment and catering. We check all three for your date and take 10% off."
      >
        <Badge tone="gold">{t("Save 10%")}</Badge>
      </PageHead>

      {t(roomFree ? (
        <Note icon={CircleCheck} tone="success">
          {t("Room, equipment and catering are all available on")} {formatDate(search.date)} {t("for")} {t(search.guests)} {t("guests.")}
        </Note>
      ) : (
        <Note icon={Info} tone="warm">
          {t(room.name)} {t("is booked on")} {formatDate(search.date)}. <Link to="/events" className="text-link">{t("Pick another date")}</Link> {t("to build this package.")}
        </Note>
      ))}

      <div className="layout-aside" style={{ marginTop: 24 }}>
        <div className="stack">
          <section className="card">
            {header(Building2, '1. Venue', roomFree)}
            <div className="row card--sand" style={{ padding: 10, borderRadius: 12, gap: 16 }}>
              <span className="photo photo--teal" style={{ minHeight: 64, width: 96 }} aria-hidden="true">
                <Building2 size={24} />
              </span>
              <div style={{ flex: 1 }}>
                <p className="strong">{t(room.name)}</p>
                <p className="muted small">
                  {formatDate(search.date, { year: false })} · {t(search.time)} {t("· up to")} {t(room.capacity)} {t("guests")}
                </p>
              </div>
              <Link to="/events" className="text-link" style={{ marginRight: 12 }}>
                {t("Change")}
              </Link>
            </div>
          </section>

          <section className="card">
            {header(Package, '2. Equipment')}
            <ul className="plain" style={{ display: 'grid', gap: 14 }}>
              {items.map((e) => (
                <li key={e.id} className="row row--between">
                  <span>
                    <span style={{ display: 'block' }}>{t(e.name)}</span>
                    <span className="muted small">{shortMoney(e.price)} {t("/ day")}</span>
                  </span>
                  <Quantity
                    label={e.name}
                    value={qty[e.id]}
                    max={e.available}
                    onChange={(v) => setQty({ ...qty, [e.id]: v })}
                  />
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            {header(Utensils, '3. Catering')}
            <RadioCards
              name="Catering menu"
              value={menuId}
              onChange={setMenuId}
              options={menus.slice(0, 3).map((m) => ({
                value: m.id,
                title: m.name,
                desc: m.short,
                price: `$${m.price} / guest`,
              }))}
            />
            <div style={{ marginTop: 16 }}>
              <Field label="Dietary needs" value="6 vegetarian, 2 gluten free" />
            </div>
          </section>
        </div>

        <aside className="stack">
          <div className="card card--shadow">
            <p className="eyebrow">{t("Bundled pricing")}</p>
            <h2 className="card-title" style={{ marginTop: 10 }}>
              {t("Your package")}
            </h2>
            <p className="muted small" style={{ margin: '6px 0 16px' }}>
              {formatDate(search.date)} · {t(search.guests)} {t("guests")}
            </p>
            <hr className="divider" style={{ margin: '0 0 14px' }} />
            <SummaryLines
              lines={[
                ['Main Hall and cleaning', money(roomTotal)],
                ['Equipment, 1 day', money(equipTotal)],
                [`${menu.name} x ${search.guests}`, money(cateringTotal)],
                ['Package discount (10%)', money(-discount)],
              ]}
              total={money(total)}
            />
            <Button to={roomFree ? '/checkout/event-package' : undefined} disabled={!roomFree} block style={{ marginTop: 18 }}>
              {t("Check out once")}
            </Button>
          </div>
          <Note icon={Info}>
            {t("Single checkout: one payment covers all three. You can still change each part later from My Bookings.")}
          </Note>
        </aside>
      </div>
    </div>
  );
}
