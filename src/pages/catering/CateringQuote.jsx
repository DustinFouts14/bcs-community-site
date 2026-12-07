import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { eventSearch } from '../../data/rooms.js';
import { isISODate } from '../../lib/dates.js';
import { CircleCheck, Clock } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { BackLink, RadioCards, Stepper, SummaryLines } from '../../components/ui.jsx';
import { CATERING_FEES, cateringQuote, menus, quoteTotal } from '../../data/services.js';
import { addBooking } from '../../data/activity.js';
import { formatDate } from '../../lib/dates.js';
import { money } from '../../lib/format.js';
import { useT } from '../../lib/i18n.js';

const SERVERS_FEE = CATERING_FEES.servers;
const TABLEWARE = CATERING_FEES.tableware;

/* Figma: 3.2 Catering Order and Quote. The instant quote recalculates as you change the form. */
export default function CateringQuote() {
  const t = useT();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [search, setSearch] = eventSearch.use();
  const [quote, setQuote] = cateringQuote.use();
  // A menu picked on the Catering Menus page (?menu=) replaces the one in the quote.
  const fromMenus = menus.find((m) => m.id === params.get('menu'))?.name;
  useEffect(() => {
    if (fromMenus) setQuote({ menu: fromMenus });
  }, [fromMenus, setQuote]);
  const menuName = fromMenus ?? quote.menu;
  const setMenuName = (menu) => setQuote({ menu });
  const guests = String(quote.guests);
  const setGuests = (v) => setQuote({ guests: v === '' ? '' : Math.max(0, parseInt(v.replace(/[^\d]/g, ''), 10) || 0) });
  const style = quote.style;
  const setStyle = (v) => setQuote({ style: v });

  const menu = menus.find((m) => m.name === menuName) ?? menus[0];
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
      <BackLink to="/catering">{t("Back to menus")}</BackLink>
      <div className="page-head">
        <h1 className="page-title">{t("Request a catering quote")}</h1>
        <Stepper steps={['Order', 'Staff approval', 'Payment']} current={0} />
      </div>

      <div className="layout-aside">
        <form
          id="quote-form"
          className="card card--lg"
          onSubmit={(e) => {
            e.preventDefault();
            if (count < 20) return;
            const total = quoteTotal({ ...quote, menu: menu.name, guests: count });
            addBooking(
              {
                key: `catering-${search.date}`,
                kind: 'Catering',
                icon: 'utensils',
                title: `${menu.name} for ${count}`,
                meta: `${formatDate(search.date, { year: false })} · Quote ${money(total).replace('.00', '')}`,
                status: ['Awaiting staff approval', 'gold'],
                actions: ['quote', 'cancel'],
                quote: total,
                date: search.date,
                change: '/catering/quote',
              },
              { request: `Catering quote, ${menu.name} for ${count}` },
            );
            navigate('/my-bookings', { state: { added: `Catering quote for ${count} guests sent for staff approval.` } });
          }}
        >
          <h2 className="card-title" style={{ marginBottom: 16 }}>
            {t("Event and menu")}
          </h2>
          <div className="form-grid">
            <Field type="date" label="Event date" value={search.date} onChange={(e) => isISODate(e.target.value) && setSearch({ date: e.target.value })} />
            <Field
              type="select"
              label="Serving time"
              value={quote.time}
              onChange={(e) => setQuote({ time: e.target.value })}
              options={['11:00 AM', '12:00 PM', '5:00 PM', '6:00 PM', '7:00 PM']}
            />
            <Field type="select" label="Menu" value={menuName} onChange={(e) => setMenuName(e.target.value)} options={menus.map((m) => m.name)} />
            <Field
              label="Guest count"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              inputMode="numeric"
              aria-invalid={count < 20}
              hint={count < 20 ? 'Minimum 20 guests' : undefined}
            />
          </div>

          <p className="field__label" style={{ margin: '20px 0 8px' }}>
            {t("Service style")}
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
            {t("Dietary counts")}
          </p>
          <div className="form-grid form-grid--3">
            <Field label="Vegetarian" value="6" inputMode="numeric" />
            <Field label="Gluten free" value="2" inputMode="numeric" />
            <Field label="Allergies" value="1 peanut" />
          </div>
          <div style={{ marginTop: 16 }}>
            <Field type="textarea" label="Notes for the kitchen" value={t("Please label vegetarian trays. Serving starts after the toast.")} />
          </div>
        </form>

        <aside className="card card--shadow">
          <div className="row row--between">
            <p className="eyebrow">{t("Instant quote")}</p>
            <Badge tone="gold">{t("Draft")}</Badge>
          </div>
          <h2 className="card-title" style={{ margin: '10px 0 16px' }}>
            {t(menu.name)} {t("for")} {t(count)}
          </h2>
          <hr className="divider" style={{ margin: '0 0 14px' }} />
          <SummaryLines lines={lines} total={money(food + servers + TABLEWARE)} totalLabel="Estimated total" />
          <ul className="plain card--sand meta-list" style={{ padding: 14, borderRadius: 12, marginTop: 16 }}>
            <li>
              <CircleCheck size={15} className="text-success" aria-hidden="true" /> {t("You send the request")}
            </li>
            <li>
              <Clock size={15} aria-hidden="true" /> {t("Kitchen staff review and adjust (1 business day)")}
            </li>
            <li>
              <Clock size={15} aria-hidden="true" /> {t("You approve the final quote and pay")}
            </li>
          </ul>
          <Button type="submit" form="quote-form" block style={{ marginTop: 16 }} disabled={count < 20}>
            {t("Submit for approval")}
          </Button>
          <p className="muted small" style={{ marginTop: 10 }}>
            {t("No payment until staff approve your quote.")}
          </p>
        </aside>
      </div>
    </div>
  );
}
