import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { ChipGroup } from '../../components/Chip.jsx';
import { BackLink, Card, Checkbox, Note, PageHead, SummaryLines } from '../../components/ui.jsx';
import { DESIGNATIONS } from '../../data/services.js';

/* Figma: 7.1.1 Manage Monthly Gift (linked from the receipt and My Bookings) */
export default function ManageGift() {
  const navigate = useNavigate();
  return (
    <div className="container page">
      <BackLink to="/my-bookings">Back to My Bookings</BackLink>
      <PageHead
        title="Manage your monthly gift"
        lead="Change the amount, date, designation or card. You can pause or stop any time."
      />

      <div className="layout-aside">
        <div className="stack">
          <Card title="Current gift" action={<Badge tone="green">Active</Badge>}>
            <p className="price">
              $60<small>per month</small>
            </p>
            <p className="muted small" style={{ marginTop: 8 }}>
              Giving since Oct 28, 2026 · $120 given so far
            </p>
            <div className="meta-inline" style={{ marginTop: 12 }}>
              <span>Next gift: Mon, Dec 28, 2026</span>
              <span>Visa ending 4242</span>
              <span>Where it’s needed most</span>
            </div>
          </Card>

          <form
            className="card stack"
            style={{ '--stack': '16px' }}
            onSubmit={(e) => {
              e.preventDefault();
              navigate('/my-bookings');
            }}
          >
            <h2 className="card-title">Change your gift</h2>
            <div>
              <p className="field__label" style={{ marginBottom: 8 }}>
                Monthly amount
              </p>
              <ChipGroup label="Monthly amount" options={['$25', '$40', '$60', '$100', 'Other']} defaultValue="$60" />
            </div>
            <div className="form-grid">
              <Field type="select" label="Charge date" value="28th of each month" options={['1st of each month', '15th of each month', '28th of each month']} />
              <Field type="select" label="Designate my gift" value={DESIGNATIONS[0]} options={DESIGNATIONS} />
              <Field type="select" label="Payment method" value="Visa ending 4242" options={['Visa ending 4242', 'Add a new card']} />
            </div>
            <div className="checks">
              <Checkbox label="Give anonymously" hint="Your name won’t appear on the Wall of Neighbors or in reports." />
              <Checkbox label="Email me a receipt each month" defaultChecked />
            </div>
            <div className="row row--end">
              <Button variant="secondary" to="/my-bookings">
                Cancel
              </Button>
              <Button type="submit">Save changes</Button>
            </div>
          </form>

          <Card title="Stop your monthly gift">
            <p className="muted">Your gift ends after this month. Past receipts stay in My Bookings, and you can restart any time.</p>
            <Button variant="secondary" to="/success/gift-cancelled" style={{ marginTop: 16, color: 'var(--color-coral)', borderColor: 'var(--color-coral)' }}>
              Cancel monthly gift
            </Button>
          </Card>
        </div>

        <aside className="stack">
          <Card title="Gift history">
            <ul className="plain stack" style={{ '--stack': '12px' }}>
              {['Nov 28, 2026', 'Oct 28, 2026'].map((d) => (
                <li key={d} className="row row--between">
                  <span>
                    <span style={{ display: 'block' }}>{d}</span>
                    <span className="muted small">Monthly gift · Receipt sent</span>
                  </span>
                  <span className="strong">$60.00</span>
                </li>
              ))}
            </ul>
            <hr className="divider" />
            <SummaryLines lines={[['Total given in 2026', '$120.00']]} />
            <Button variant="ghost" size="small" style={{ marginTop: 12, paddingLeft: 0 }} onClick={() => window.print()}>
              Download 2026 tax summary
            </Button>
          </Card>
          <Note icon={Heart} tone="warm">
            $60 a month funds a week of companion visits for an older neighbor. Thank you.
          </Note>
        </aside>
      </div>
    </div>
  );
}
