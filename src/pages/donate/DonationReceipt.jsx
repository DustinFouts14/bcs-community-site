import { Link, Navigate } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import { Card, Checkbox, SummaryLines } from '../../components/ui.jsx';
import { useMember } from '../../data/account.js';
import { giving, lastGift } from '../../data/activity.js';
import { formatDate } from '../../lib/dates.js';
import { money } from '../../lib/format.js';
import { useT } from '../../lib/i18n.js';

const SUPPORTERS = ['Maria Lopez', 'The Becker Family', 'Ames Rotary Club', 'Grace and Tom Miller', 'Anonymous (14 donors)'];

/* Figma: 7.2 Donation Receipt */
const ordinal = (n) => {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  return `${n}${{ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th'}`;
};
const dollars = (n) => money(n).replace('.00', '');

export default function DonationReceipt() {
  const t = useT();
  const member = useMember();
  const [g, setGiving] = giving.use();
  const gift = lastGift(g);
  if (!gift) return <Navigate to="/donate" replace />;
  const monthly = gift.frequency === 'Monthly';
  const first = member.name.split(' ')[0];
  const listed = g.wall && !gift.anonymous;
  const supporters = listed && !SUPPORTERS.includes(member.name) ? [member.name, ...SUPPORTERS] : SUPPORTERS;
  return (
    <div className="container container--narrow page">
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <span className="icon-circle icon-circle--lg icon-circle--gold" style={{ margin: '0 auto' }} aria-hidden="true">
          <Heart size={28} />
        </span>
        <h1 className="page-title" style={{ marginTop: 16 }}>
          {t(`Thank you, ${first}!`)}
        </h1>
        <p className="page-lead" style={{ margin: '12px auto 0', maxWidth: 420 }}>
          {t(monthly ? `Your ${dollars(gift.amount)} monthly gift starts today.` : `Your ${dollars(gift.amount)} gift is on its way to neighbors.`)} {t("A receipt is on its way to")} {t(member.email)}.
        </p>
      </div>

      <div className="grid-2" style={{ marginTop: 32, alignItems: 'start' }}>
        <Card title="Receipt" action={<Badge tone="green">{t("Tax deductible")}</Badge>} className="card--shadow">
          <SummaryLines
            lines={[
              ['Receipt number', gift.receipt],
              ['Date', formatDate(gift.date).replace(/^\w+, /, '')],
              ['Amount', money(gift.amount)],
              ['Frequency', monthly ? `Monthly, on the ${ordinal(Number(gift.date.slice(8)))}` : 'One time'],
              ['Designation', gift.designation],
              ...(gift.honoree ? [['In honor or memory of', gift.honoree]] : []),
              ['Paid with', 'Visa ending 4242'],
            ]}
          />
          <p className="muted small" style={{ marginTop: 12 }}>
            {t("No goods or services were provided in exchange for this gift.")}
          </p>
          <div className="row" style={{ marginTop: 16, gap: 20 }}>
            <Button variant="secondary" size="small" onClick={() => window.print()}>
              {t("Download PDF")}
            </Button>
            {t(g.monthly && (
              <Link to="/donate/manage" className="text-link">
                {t("Manage monthly gift")}
              </Link>
            ))}
          </div>
        </Card>

        <Card title="Wall of Neighbors">
          <Checkbox
            label="List my name on the Wall of Neighbors"
            hint={gift.anonymous ? 'You gave anonymously, so your name stays off the wall.' : 'You can opt out any time from your profile.'}
            checked={listed}
            disabled={gift.anonymous}
            onChange={(e) => setGiving({ wall: e.target.checked })}
          />
          <div className="card--sand" style={{ marginTop: 16, padding: 14, borderRadius: 12 }}>
            <p className="eyebrow" style={{ marginBottom: 8 }}>
              {t("Fall 2026 supporters")}
            </p>
            <ul className="plain meta-list">
              {supporters.map((s) => (
                <li key={s}>
                  <Star size={15} aria-hidden="true" /> {t(s)}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      <div className="card card--soft row row--between row--wrap" style={{ marginTop: 24 }}>
        <p>{t("Want to give your time too? We always need drivers and Spanish tutors.")}</p>
        <Button to="/volunteer" size="small">
          {t("Volunteer with us")}
        </Button>
      </div>
    </div>
  );
}
