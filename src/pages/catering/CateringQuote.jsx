import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { eventSearch } from '../../data/rooms.js';
import { isISODate } from '../../lib/dates.js';
import { CircleCheck, Clock } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { BackLink, RadioCards, Stepper, SummaryLines } from '../../components/ui.jsx';
import { menus } from '../../data/services.js';
import { money } from '../../lib/format.js';

const SERVERS_FEE = 150;
const TABLEWARE = 60;

/* Figma: 3.2 Catering Order and Quote. The instant quote recalculates as you change the form. */
export default function CateringQuote() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [search, setSearch] = eventSearch.use();
  const [menuName, setMenuName] = useState(menus.find((m) => m.id === params.get('menu'))?.name ?? 'Fiesta Buffet');
  const [guests, setGuests] = useState(String(search.guests));
  const [style, setStyle] = useState('buffet');

  const menu = menus.find((m) => m.name === menuName);
  const count = Math.max(0, parseInt(guests, 10) || 0);
  const food = menu.price * count;
  const servers = style === 'buffet' ? SERVERS_FEE : 0;
  const lines = [
    [`${count} guests x $${menu.price}`, money(food)],
    ...(servers ? [['Buffet servers', money(servers)]] : []),
    ['Plates, cutlery and napkins', money(TABLEWARE)],
  ];

  return (
    <div className="container page">
      <BackLink to="/catering">Back to menus</BackLink>
      <div className="page-head">
        <h1 className="page-title">Request a catering quote</h1>
        <Stepper steps={['Order', 'Staff approval', 'Payment']} current={0} />
      </div>

      <div className="layout-aside">
        <form
          id="quote-form"
          className="card card--lg"
          onSubmit={(e) => {
            e.preventDefault();
            navigate('/my-bookings');
          }}
        >
          <h2 className="card-title" style={{ marginBottom: 16 }}>
            Event and menu
          </h2>
          <div className="form-grid">
            <Field type="date" label="Event date" value={search.date} onChange={(e) => isISODate(e.target.value) && setSearch({ date: e.target.value })} />
            <Field type="select" label="Serving time" value="6:00 PM" options={['11:00 AM', '12:00 PM', '5:00 PM', '6:00 PM', '7:00 PM']} />
            <Field type="select" label="Menu" value={menuName} onChange={(e) => setMenuName(e.target.value)} options={menus.map((m) => m.name)} />
            <Field label="Guest count" value={guests} onChange={(e) => setGuests(e.target.value)} inputMode="numeric" hint={count < 20 ? 'Minimum 20 guests' : undefined} />
          </div>

          <p className="field__label" style={{ margin: '20px 0 8px' }}>
            Service style
          </p>
          <RadioCards
            name="Service style"
            value={style}
            onChange={setStyle}
            options={[
              { value: 'dropoff', title: 'Drop off', desc: 'We deliver hot trays and set up', price: 'Included' },
              { value: 'buffet', title: 'Buffet with servers', desc: '3 servers for up to 4 hours', price: '+$150' },
            ]}
          />

          <p className="field__label" style={{ margin: '20px 0 8px' }}>
            Dietary counts
          </p>
          <div className="form-grid form-grid--3">
            <Field label="Vegetarian" value="6" inputMode="numeric" />
            <Field label="Gluten free" value="2" inputMode="numeric" />
            <Field label="Allergies" value="1 peanut" />
          </div>
          <div style={{ marginTop: 16 }}>
            <Field type="textarea" label="Notes for the kitchen" value="Please label vegetarian trays. Serving starts after the toast." />
          </div>
        </form>

        <aside className="card card--shadow">
          <div className="row row--between">
            <p className="eyebrow">Instant quote</p>
            <Badge tone="gold">Draft</Badge>
          </div>
          <h2 className="card-title" style={{ margin: '10px 0 16px' }}>
            {menu.name} for {count}
          </h2>
          <hr className="divider" style={{ margin: '0 0 14px' }} />
          <SummaryLines lines={lines} total={money(food + servers + TABLEWARE)} totalLabel="Estimated total" />
          <ul className="plain card--sand meta-list" style={{ padding: 14, borderRadius: 12, marginTop: 16 }}>
            <li>
              <CircleCheck size={15} className="text-success" aria-hidden="true" /> You send the request
            </li>
            <li>
              <Clock size={15} aria-hidden="true" /> Kitchen staff review and adjust (1 business day)
            </li>
            <li>
              <Clock size={15} aria-hidden="true" /> You approve the final quote and pay
            </li>
          </ul>
          <Button type="submit" form="quote-form" block style={{ marginTop: 16 }} disabled={count < 20}>
            Submit for approval
          </Button>
          <p className="muted small" style={{ marginTop: 10 }}>
            No payment until staff approve your quote.
          </p>
        </aside>
      </div>
    </div>
  );
}
