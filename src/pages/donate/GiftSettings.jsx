import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { ChipGroup } from '../../components/Chip.jsx';
import { BackLink, Card, Checkbox, Note, PageHead, RadioCards, SummaryLines } from '../../components/ui.jsx';
import { DESIGNATIONS } from '../../data/services.js';

/* Figma: 7.3 Manage Monthly Gift (the alternate gift settings frame) */
export default function GiftSettings() {
  const navigate = useNavigate();
  const [choice, setChoice] = useState('pause1');
  const [status, setStatus] = useState('');

  const confirm = () => {
    if (choice === 'cancel') navigate('/success/gift-cancelled');
    else setStatus(choice === 'pause1' ? 'Paused. Your Dec 28 gift is skipped.' : 'Paused for 3 months. Your gift restarts on Mar 28.');
  };

  return (
    <div className="container page">
      <BackLink to="/my-bookings">Back to My Bookings</BackLink>
      <PageHead
        title="Manage your monthly gift"
        lead="Change your amount, date, designation or card any time. Changes apply to your next gift."
      />

      <div className="layout-aside">
        <div className="stack">
          <form
            className="card stack"
            style={{ '--stack': '16px' }}
            onSubmit={(e) => {
              e.preventDefault();
              navigate('/my-bookings');
            }}
          >
            <h2 className="card-title">Gift details</h2>
            <div>
              <p className="field__label" style={{ marginBottom: 8 }}>
                Monthly amount
              </p>
              <ChipGroup label="Monthly amount" options={['$25', '$60', '$100', '$150', 'Other']} defaultValue="$60" />
            </div>
            <div className="form-grid">
              <Field type="select" label="Charge date" value="28th of each month" options={['1st of each month', '15th of each month', '28th of each month']} />
              <Field type="select" label="Designate my gift" value={DESIGNATIONS[0]} options={DESIGNATIONS} />
              <Field type="select" label="Payment method" value="Visa ending 4242" options={['Visa ending 4242', 'Add a new card']} />
            </div>
            <Checkbox label="Give anonymously" hint="Your name is never shown in public lists or reports." />
            <div className="row row--end">
              <Button type="submit">Save changes</Button>
            </div>
          </form>

          <Card title="Pause or cancel">
            <RadioCards
              name="Pause or cancel"
              cols={3}
              value={choice}
              onChange={(v) => {
                setChoice(v);
                setStatus('');
              }}
              options={[
                { value: 'pause1', title: 'Pause 1 month', desc: 'Skip the Dec 28 gift' },
                { value: 'pause3', title: 'Pause 3 months', desc: 'Restart on Mar 28' },
                { value: 'cancel', title: 'Cancel monthly gift', desc: 'No more charges' },
              ]}
            />
            <div className="row row--end" style={{ marginTop: 16 }}>
              {status && (
                <span className="text-success small strong" role="status">
                  {status}
                </span>
              )}
              <Button variant="secondary" onClick={confirm}>
                Confirm
              </Button>
            </div>
          </Card>
        </div>

        <aside className="stack">
          <Card title="Your giving" action={<Badge tone="green">Active</Badge>}>
            <p className="price">
              $60<small>per month</small>
            </p>
            <div style={{ marginTop: 16 }}>
              <SummaryLines
                lines={[
                  ['Next gift', 'Nov 28, 2026'],
                  ['Giving since', 'Oct 28, 2026'],
                  ['Given this year', '$60.00'],
                  ['Card', 'Visa ending 4242'],
                ]}
              />
            </div>
          </Card>
          <Card title="History">
            <div className="row row--between">
              <span>
                <span style={{ display: 'block' }}>Oct 28, 2026 · $60.00</span>
                <span className="muted small">Receipt BCS-D-20931</span>
              </span>
              <Link to="/donate/receipt" className="text-link">
                Receipt
              </Link>
            </div>
          </Card>
          <Note icon={Mail} tone="neutral">
            Tax receipts are emailed after every gift. A yearly summary is sent each January.
          </Note>
        </aside>
      </div>
    </div>
  );
}
