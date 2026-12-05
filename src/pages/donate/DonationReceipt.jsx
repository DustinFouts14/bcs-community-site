import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import { Card, Checkbox, SummaryLines } from '../../components/ui.jsx';
import { member } from '../../data/account.js';

const SUPPORTERS = ['Maria Lopez', 'The Becker Family', 'Ames Rotary Club', 'Grace and Tom Miller', 'Anonymous (14 donors)'];

/* Figma: 7.2 Donation Receipt */
export default function DonationReceipt() {
  return (
    <div className="container container--narrow page">
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <span className="icon-circle icon-circle--lg icon-circle--gold" style={{ margin: '0 auto' }} aria-hidden="true">
          <Heart size={28} />
        </span>
        <h1 className="page-title" style={{ marginTop: 16 }}>
          Thank you, Maria!
        </h1>
        <p className="page-lead" style={{ margin: '12px auto 0', maxWidth: 420 }}>
          Your $60 monthly gift starts today. A receipt is on its way to {member.email}.
        </p>
      </div>

      <div className="grid-2" style={{ marginTop: 32, alignItems: 'start' }}>
        <Card title="Receipt" action={<Badge tone="green">Tax deductible</Badge>} className="card--shadow">
          <SummaryLines
            lines={[
              ['Receipt number', 'BCS-D-20931'],
              ['Date', 'Oct 28, 2026'],
              ['Amount', '$60.00'],
              ['Frequency', 'Monthly, on the 28th'],
              ['Designation', 'Where it’s needed most'],
              ['Paid with', 'Visa ending 4242'],
            ]}
          />
          <p className="muted small" style={{ marginTop: 12 }}>
            No goods or services were provided in exchange for this gift.
          </p>
          <div className="row" style={{ marginTop: 16, gap: 20 }}>
            <Button variant="secondary" size="small" onClick={() => window.print()}>
              Download PDF
            </Button>
            <Link to="/donate/manage" className="text-link">
              Manage monthly gift
            </Link>
          </div>
        </Card>

        <Card title="Wall of Neighbors">
          <Checkbox label="List my name on the Wall of Neighbors" hint="You can opt out any time from your profile." defaultChecked />
          <div className="card--sand" style={{ marginTop: 16, padding: 14, borderRadius: 12 }}>
            <p className="eyebrow" style={{ marginBottom: 8 }}>
              Fall 2026 supporters
            </p>
            <ul className="plain meta-list">
              {SUPPORTERS.map((s) => (
                <li key={s}>
                  <Star size={15} aria-hidden="true" /> {s}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      <div className="card card--soft row row--between row--wrap" style={{ marginTop: 24 }}>
        <p>Want to give your time too? We always need drivers and Spanish tutors.</p>
        <Button to="/volunteer" size="small">
          Volunteer with us
        </Button>
      </div>
    </div>
  );
}
