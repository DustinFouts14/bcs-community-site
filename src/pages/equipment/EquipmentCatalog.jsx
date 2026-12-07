import { useState } from 'react';
import { Package } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { ChipGroup } from '../../components/Chip.jsx';
import { PageHead, Photo, Quantity } from '../../components/ui.jsx';
import { EQUIPMENT_CATEGORIES, equipment, rentalDates, rentalDays, rentalRange } from '../../data/services.js';
import { addDays, isISODate } from '../../lib/dates.js';
import { shortMoney } from '../../lib/format.js';
import { useT } from '../../lib/i18n.js';

/* Figma: 2.1 Equipment Catalog. Quantities, dates and the rental bar are live; the dates are shared
 * with Rental Booking, checkout and the confirmation (data/services.js rentalDates). */
export default function EquipmentCatalog() {
  const t = useT();
  const [category, setCategory] = useState('Tables and chairs');
  const [waitlisted, setWaitlisted] = useState(new Set());
  const [dates, setDates] = rentalDates.use();
  const qty = dates.qty;
  const setQty = (next) => setDates({ qty: next });
  const days = rentalDays(dates);
  // Moving the pick up date keeps the same rental length.
  const setPickUp = (iso) => {
    if (!isISODate(iso)) return;
    setDates({ pickUp: iso, returnDate: addDays(iso, Math.max(days, 1)) });
  };

  // The prototype shows every item under "Tables and chairs"; "All" and that tab list everything.
  const shown = ['All', 'Tables and chairs'].includes(category)
    ? equipment
    : equipment.filter((e) => e.category === category);

  const inCart = equipment.filter((e) => qty[e.id] > 0);
  const perDay = inCart.reduce((sum, e) => sum + e.price * qty[e.id], 0);
  const summary = inCart.map((e) => `${qty[e.id]} ${e.short.toLowerCase()}`).join(', ');

  return (
    <div className="container page">
      <PageHead
        crumbs={[['Home', '/'], ['Equipment Rental']]}
        title="Equipment rental"
        lead="Tables, chairs, linens and sound for your event, with live counts for your dates."
      />

      <form className="card search-bar" onSubmit={(e) => e.preventDefault()} aria-label={t("Rental dates")}>
        <Field type="date" label="Pick up" value={dates.pickUp} onChange={(e) => setPickUp(e.target.value)} />
        <Field
          type="date"
          label="Return"
          value={dates.returnDate}
          min={addDays(dates.pickUp, 1)}
          onChange={(e) => isISODate(e.target.value) && setDates({ returnDate: e.target.value })}
        />
        <Field
          type="select"
          label="Delivery"
          value={dates.delivery === 'deliver' ? 'Deliver and set up' : 'Pick up at the center'}
          onChange={(e) => setDates({ delivery: e.target.value === 'Deliver and set up' ? 'deliver' : 'pickup' })}
          options={['Pick up at the center', 'Deliver and set up']}
        />
        <Button type="submit">{t("Check availability")}</Button>
      </form>

      <div style={{ margin: '24px 0' }}>
        <ChipGroup label="Category" options={EQUIPMENT_CATEGORIES} value={category} onChange={setCategory} />
      </div>

      <ul className="plain grid-3">
        {shown.map((e) => {
          const booked = e.available === 0;
          const n = qty[e.id];
          return (
            <li key={e.id} className="card product-card">
              <Photo icon={Package} tone={e.tone} height={136} style={{ borderRadius: 0 }} />
              <div className="product-card__body">
                <h2 className="product-card__name">{t(e.name)}</h2>
                <p className="price" style={{ fontSize: 22 }}>
                  {shortMoney(e.price)}
                  <small>{t("/ day")}</small>
                </p>
                <div>
                  {t(booked ? (
                    <Badge tone="coral">{t("Booked for these dates")}</Badge>
                  ) : (
                    <Badge tone={e.low ? 'gold' : 'green'}>
                      {t(e.available)} {t("of")} {t(e.total)} {t("available")}
                    </Badge>
                  ))}
                </div>
                <div className="row row--between" style={{ marginTop: 6 }}>
                  <Quantity
                    label={e.name}
                    value={n}
                    max={booked ? 0 : e.available}
                    onChange={(v) => setQty({ ...qty, [e.id]: v })}
                  />
                  {t(booked ? (
                    <Button
                      variant="secondary"
                      size="small"
                      onClick={() => setWaitlisted(new Set(waitlisted).add(e.id))}
                      disabled={waitlisted.has(e.id)}
                    >
                      {t(waitlisted.has(e.id) ? 'On waitlist' : 'Join waitlist')}
                    </Button>
                  ) : (
                    <Button
                      size="small"
                      onClick={() => n === 0 && setQty({ ...qty, [e.id]: 1 })}
                      aria-label={n > 0 ? `${e.name} added` : `Add ${e.name}`}
                    >
                      {t(n > 0 ? 'Added' : 'Add')}
                    </Button>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="sticky-bar" style={{ marginTop: 28 }} aria-live="polite">
        <div>
          <p className="strong">{t("Your rental:")} {t(summary || 'nothing added yet')}</p>
          {t(days > 0 ? (
            <p className="muted small">
              {shortMoney(perDay)} {t("per day ·")} {t(days)} {t(days === 1 ? 'day' : 'days')} ({rentalRange(dates)}) ·{' '}
              {t(dates.delivery === 'deliver' ? 'delivery and setup' : 'pick up at the center')}
            </p>
          ) : (
            <p className="small strong text-coral" role="alert">
              {t("The return date must be after the pick up date.")}
            </p>
          ))}
        </div>
        <Button
          to={days > 0 && inCart.length ? '/equipment/booking' : undefined}
          disabled={days === 0 || !inCart.length}
          aria-disabled={!inCart.length || days === 0}
        >
          {t("Continue to booking")}
        </Button>
      </div>
    </div>
  );
}
