import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { BackLink, Card, Checkbox, Note, RadioCards, Stepper, SummaryLines } from '../../components/ui.jsx';
import { RENTAL, rentalDates, rentalDays, rentalLines, rentalRange, rentalTotal } from '../../data/services.js';
import { addDays, isISODate } from '../../lib/dates.js';
import { money } from '../../lib/format.js';
import { useT } from '../../lib/i18n.js';

const TIMES = ['9:00 AM', '12:00 PM', '3:00 PM', '5:00 PM'];

/* Figma: 2.2 Rental Booking */
export default function RentalBooking() {
  const t = useT();
  const navigate = useNavigate();
  const [dates, setDates] = rentalDates.use();
  const delivery = dates.delivery;
  const setDelivery = (v) => setDates({ delivery: v });
  const days = rentalDays(dates);
  const lines = rentalLines(dates, money);
  const empty = !Object.values(dates.qty ?? {}).some((n) => n > 0);

  return (
    <div className="container page">
      <BackLink to="/equipment">{t("Back to catalog")}</BackLink>
      <div className="page-head">
        <h1 className="page-title">{t("Rental details")}</h1>
        <Stepper steps={['Details', 'Payment', 'Confirmation']} current={0} />
      </div>

      <div className="layout-aside">
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            navigate('/checkout/equipment-rental');
          }}
        >
          <Card title="Pick up and return">
            <div className="form-grid">
              <Field
                type="date"
                label="Pick up date"
                value={dates.pickUp}
                onChange={(e) => isISODate(e.target.value) && setDates({ pickUp: e.target.value, returnDate: addDays(e.target.value, Math.max(days, 1)) })}
              />
              <Field type="select" label="Pick up time" value="3:00 PM" options={TIMES} />
              <Field
                type="date"
                label="Return date"
                value={dates.returnDate}
                min={addDays(dates.pickUp, 1)}
                onChange={(e) => isISODate(e.target.value) && setDates({ returnDate: e.target.value })}
              />
              {t(days === 0 && (
                <p className="small strong text-coral span-all" role="alert">
                  {t("The return date must be after the pick up date.")}
                </p>
              ))}
              <Field type="select" label="Return time" value="12:00 PM" options={TIMES} />
            </div>
          </Card>

          <Card title="Delivery">
            <RadioCards
              name="Delivery"
              value={delivery}
              onChange={setDelivery}
              options={[
                { value: 'pickup', title: 'I’ll pick it up', desc: 'Loading dock, 8 AM to 6 PM', price: 'Free' },
                { value: 'deliver', title: 'Deliver and set up', desc: 'We deliver and set up anywhere in Ames', price: '$40' },
              ]}
            />
            {t(delivery === 'deliver' && (
              <div style={{ marginTop: 16 }}>
                <Field label="Delivery address" value={RENTAL.address} autoComplete="street-address" />
              </div>
            ))}
          </Card>

          <Card title="Deposit and returns">
            <Note icon={Info} tone="warm">
              {t("A $100 refundable deposit is held and released when items come back on time and undamaged. Late returns are flagged and cost $10 per day.")}
            </Note>
            <div style={{ marginTop: 16 }}>
              <Checkbox label="I agree to the rental and return policy" defaultChecked required />
            </div>
            <div className="row row--between" style={{ marginTop: 24 }}>
              <BackLink to="/equipment" />
              <Button type="submit" disabled={days === 0 || empty}>
                {t("Continue to payment")}
              </Button>
            </div>
          </Card>
        </form>

        <aside className="card card--shadow">
          <p className="eyebrow">{t("Your rental")}</p>
          <h2 className="card-title" style={{ marginTop: 10 }}>
            {t("Equipment rental")}
          </h2>
          <p className="muted small" style={{ margin: '6px 0 16px' }}>
            {rentalRange(dates)} · {t(days)} {t(days === 1 ? 'day' : 'days')}
          </p>
          <hr className="divider" style={{ margin: '0 0 14px' }} />
          {t(empty ? (
            <p className="small strong text-coral" role="alert">
              {t("Nothing is in your rental yet. Go back to the catalog to add items.")}
            </p>
          ) : (
            <SummaryLines lines={lines} total={money(rentalTotal(dates))} />
          ))}
        </aside>
      </div>
    </div>
  );
}
