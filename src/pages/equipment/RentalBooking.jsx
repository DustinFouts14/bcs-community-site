import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { BackLink, Card, Checkbox, Note, RadioCards, Stepper, SummaryLines } from '../../components/ui.jsx';
import { RENTAL } from '../../data/services.js';
import { money } from '../../lib/format.js';

const TIMES = ['9:00 AM', '12:00 PM', '3:00 PM', '5:00 PM'];

/* Figma: 2.2 Rental Booking */
export default function RentalBooking() {
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState('deliver');
  const deliveryFee = delivery === 'deliver' ? RENTAL.deliveryFee : 0;
  const lines = [
    ['Round tables x 15', money(240)],
    ['Folding chairs x 120', money(360)],
    ['Tablecloths x 15', money(120)],
    ...(deliveryFee ? [['Delivery and setup', money(deliveryFee)]] : []),
    ['Refundable deposit', money(RENTAL.deposit)],
  ];

  return (
    <div className="container page">
      <BackLink to="/equipment">Back to catalog</BackLink>
      <div className="page-head">
        <h1 className="page-title">Rental details</h1>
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
              <Field type="date" label="Pick up date" value={RENTAL.pickUp} />
              <Field type="select" label="Pick up time" value="3:00 PM" options={TIMES} />
              <Field type="date" label="Return date" value={RENTAL.returnDate} />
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
            {delivery === 'deliver' && (
              <div style={{ marginTop: 16 }}>
                <Field label="Delivery address" value={RENTAL.address} autoComplete="street-address" />
              </div>
            )}
          </Card>

          <Card title="Deposit and returns">
            <Note icon={Info} tone="warm">
              A $100 refundable deposit is held and released when items come back on time and undamaged. Late returns
              are flagged and cost $10 per day.
            </Note>
            <div style={{ marginTop: 16 }}>
              <Checkbox label="I agree to the rental and return policy" defaultChecked required />
            </div>
            <div className="row row--between" style={{ marginTop: 24 }}>
              <BackLink to="/equipment" />
              <Button type="submit">Continue to payment</Button>
            </div>
          </Card>
        </form>

        <aside className="card card--shadow">
          <p className="eyebrow">Your rental</p>
          <h2 className="card-title" style={{ marginTop: 10 }}>
            Equipment rental
          </h2>
          <p className="muted small" style={{ margin: '6px 0 16px' }}>
            Fri, Nov 20 to Sun, Nov 22 · {RENTAL.days} days
          </p>
          <hr className="divider" style={{ margin: '0 0 14px' }} />
          <SummaryLines lines={lines} total={money(720 + deliveryFee + RENTAL.deposit)} />
        </aside>
      </div>
    </div>
  );
}
