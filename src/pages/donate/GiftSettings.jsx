import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { ChipGroup } from '../../components/Chip.jsx';
import { BackLink, Card, Checkbox, Note, PageHead, RadioCards, SummaryLines } from '../../components/ui.jsx';
import { giving, lastGift, nextGiftDate, pauseMonthlyGift, cancelMonthlyGift, yearTotal } from '../../data/activity.js';
import { formatDate } from '../../lib/dates.js';
import { money } from '../../lib/format.js';
import { GiftChanges, NoMonthlyGift, useGiftForm } from './giftForm.jsx';
import { useT } from '../../lib/i18n.js';

/* Figma: 7.3 Manage Monthly Gift (the alternate gift settings frame) */
export default function GiftSettings() {
  const t = useT();
  const navigate = useNavigate();
  const [choice, setChoice] = useState('pause1');
  const [status, setStatus] = useState('');
  const [saved, setSaved] = useState('');
  const form = useGiftForm(['$25', '$60', '$100', '$150', 'Other']);
  const [g] = giving.use();
  const m = g.monthly;
  const upcoming = nextGiftDate(m && { ...m, pausedUntil: null });
  const short = (iso) => formatDate(iso, { year: false }).replace(/^\w+, /, '');
  const after = (n) => {
    if (!upcoming) return '';
    const [y, mo] = upcoming.split('-').map(Number);
    return new Date(Date.UTC(y, mo - 1 + n, m.day)).toISOString().slice(0, 10);
  };

  const confirm = () => {
    if (choice === 'cancel') {
      cancelMonthlyGift();
      navigate('/success/gift-cancelled');
      return;
    }
    const restart = pauseMonthlyGift(choice === 'pause1' ? 1 : 3);
    setStatus(
      choice === 'pause1'
        ? `Paused. Your ${short(upcoming)} gift is skipped.`
        : `Paused for 3 months. Your gift restarts on ${short(restart)}.`,
    );
  };
  if (!m) return <NoMonthlyGift />;

  return (
    <div className="container page">
      <BackLink to="/my-bookings">{t("Back to My Bookings")}</BackLink>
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
              if (form.save(e.currentTarget)) setSaved('Saved. Your next gift uses these settings.');
            }}
          >
            <h2 className="card-title">{t("Gift details")}</h2>
            <GiftChanges form={form} />
            <Checkbox label="Give anonymously" hint="Your name is never shown in public lists or reports." defaultChecked={Boolean(m.anonymous)} />
            <div className="row row--end">
              {t(saved && (
                <span className="small text-success strong" role="status" style={{ marginRight: 'auto' }}>
                  {t(saved)}
                </span>
              ))}
              <Button type="submit" disabled={!form.dollars}>
                {t("Save changes")}
              </Button>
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
                { value: 'pause1', title: 'Pause 1 month', desc: `Skip the ${short(upcoming)} gift` },
                { value: 'pause3', title: 'Pause 3 months', desc: `Restart on ${short(after(3))}` },
                { value: 'cancel', title: 'Cancel monthly gift', desc: 'No more charges' },
              ]}
            />
            <div className="row row--end" style={{ marginTop: 16 }}>
              {t(status && (
                <span className="text-success small strong" role="status">
                  {t(status)}
                </span>
              ))}
              <Button variant="secondary" onClick={confirm}>
                {t("Confirm")}
              </Button>
            </div>
          </Card>
        </div>

        <aside className="stack">
          <Card title="Your giving" action={<Badge tone="green">{t("Active")}</Badge>}>
            <p className="price">
              {money(m.amount).replace('.00', '')}
              <small>{t("per month")}</small>
            </p>
            <div style={{ marginTop: 16 }}>
              <SummaryLines
                lines={[
                  ['Next gift', formatDate(nextGiftDate(m)).replace(/^\w+, /, '')],
                  ['Giving since', formatDate(m.since).replace(/^\w+, /, '')],
                  ['Given this year', money(yearTotal(g))],
                  ['Card', 'Visa ending 4242'],
                ]}
              />
            </div>
          </Card>
          <Card title="History">
            {t(lastGift(g) && (
            <div className="row row--between">
              <span>
                <span style={{ display: 'block' }}>
                  {formatDate(lastGift(g).date).replace(/^\w+, /, '')} · {money(lastGift(g).amount)}
                </span>
                <span className="muted small">{t("Receipt")} {t(lastGift(g).receipt)}</span>
              </span>
              <Link to="/donate/receipt" className="text-link">
                {t("Receipt")}
              </Link>
            </div>
            ))}
          </Card>
          <Note icon={Mail} tone="neutral">
            {t("Tax receipts are emailed after every gift. A yearly summary is sent each January.")}
          </Note>
        </aside>
      </div>
    </div>
  );
}
