import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { ChipGroup } from '../../components/Chip.jsx';
import { BackLink, Card, Checkbox, Note, PageHead, SummaryLines } from '../../components/ui.jsx';
import { DESIGNATIONS } from '../../data/services.js';
import { cancelMonthlyGift, giving, nextGiftDate, yearTotal } from '../../data/activity.js';
import { formatDate } from '../../lib/dates.js';
import { money } from '../../lib/format.js';
import { GiftChanges, NoMonthlyGift, useGiftForm } from './giftForm.jsx';
import { useT } from '../../lib/i18n.js';

/* Figma: 7.1.1 Manage Monthly Gift (linked from the receipt and My Bookings) */
export default function ManageGift() {
  const t = useT();
  const navigate = useNavigate();
  const form = useGiftForm(['$25', '$40', '$60', '$100', 'Other']);
  const [g] = giving.use();
  const m = g.monthly;
  const [saved, setSaved] = useState('');
  const gifts = [...g.gifts].reverse();
  if (!m) return <NoMonthlyGift />;
  return (
    <div className="container page">
      <BackLink to="/my-bookings">{t("Back to My Bookings")}</BackLink>
      <PageHead
        title="Manage your monthly gift"
        lead="Change the amount, date, designation or card. You can pause or stop any time."
      />

      <div className="layout-aside">
        <div className="stack">
          <Card title="Current gift" action={<Badge tone="green">{t("Active")}</Badge>}>
            <p className="price">
              {money(m.amount).replace('.00', '')}
              <small>{t("per month")}</small>
            </p>
            <p className="muted small" style={{ marginTop: 8 }}>
              {t("Giving since")} {formatDate(m.since).replace(/^\w+, /, '')} · {money(yearTotal(g)).replace('.00', '')} {t("given so far")}
            </p>
            <div className="meta-inline" style={{ marginTop: 12 }}>
              <span>{t("Next gift:")} {formatDate(nextGiftDate(m))}</span>
              <span>{t("Visa ending 4242")}</span>
              <span>{t(m.designation)}</span>
            </div>
          </Card>

          <form
            className="card stack"
            style={{ '--stack': '16px' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (form.save(e.currentTarget)) setSaved('Saved. Your next gift uses these settings.');
            }}
          >
            <h2 className="card-title">{t("Change your gift")}</h2>
            <GiftChanges form={form} />
            <div className="checks">
              <Checkbox label="Give anonymously" hint="Your name won’t appear on the Wall of Neighbors or in reports." />
              <Checkbox label="Email me a receipt each month" defaultChecked />
            </div>
            <div className="row row--end">
              {t(saved && (
                <span className="small text-success strong" role="status" style={{ marginRight: 'auto' }}>
                  {t(saved)}
                </span>
              ))}
              <Button variant="secondary" to="/my-bookings">
                {t("Cancel")}
              </Button>
              <Button type="submit" disabled={!form.dollars}>
                {t("Save changes")}
              </Button>
            </div>
          </form>

          <Card title="Stop your monthly gift">
            <p className="muted">{t("Your gift ends after this month. Past receipts stay in My Bookings, and you can restart any time.")}</p>
            <Button
              variant="secondary"
              onClick={() => {
                cancelMonthlyGift();
                navigate('/success/gift-cancelled');
              }}
              style={{ marginTop: 16, color: 'var(--color-coral)', borderColor: 'var(--color-coral)' }}
            >
              {t("Cancel monthly gift")}
            </Button>
          </Card>
        </div>

        <aside className="stack">
          <Card title="Gift history">
            <ul className="plain stack" style={{ '--stack': '12px' }}>
              {gifts.map((x) => (
                <li key={x.receipt} className="row row--between">
                  <span>
                    <span style={{ display: 'block' }}>{formatDate(x.date).replace(/^\w+, /, '')}</span>
                    <span className="muted small">
                      {t(x.frequency === 'Monthly' ? 'Monthly gift' : 'One time gift')} {t("· Receipt")} {t(x.receipt)}
                    </span>
                  </span>
                  <span className="strong">{money(x.amount)}</span>
                </li>
              ))}
            </ul>
            <hr className="divider" />
            <SummaryLines lines={[['Total given in 2026', money(yearTotal(g))]]} />
            <Button variant="ghost" size="small" style={{ marginTop: 12, paddingLeft: 0 }} onClick={() => window.print()}>
              {t("Download 2026 tax summary")}
            </Button>
          </Card>
          <Note icon={Heart} tone="warm">
            {t(m.amount >= 60
              ? `${money(m.amount).replace('.00', '')} a month funds a week of companion visits for an older neighbor. Thank you.`
              : `${money(m.amount).replace('.00', '')} a month covers a round trip ride to a medical appointment. Thank you.`)}
          </Note>
        </aside>
      </div>
    </div>
  );
}
