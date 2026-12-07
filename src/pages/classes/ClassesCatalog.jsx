import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarDays, User } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { ChipGroup } from '../../components/Chip.jsx';
import { PageHead, SeatBar } from '../../components/ui.jsx';
import { CLASS_TYPES, DATE_FILTERS, classes as baseClasses, inDateRange, isFull, liveClass, priceLabel } from '../../data/classes.js';
import { classSignups } from '../../data/activity.js';
import { useT } from '../../lib/i18n.js';

/* Figma: 4.1 Classes Catalog. Type, date and level filters work on the sample data, and start from
 * ?type=, ?dates= and ?level= so the Home page's Classes search lands on matching classes. */
export default function ClassesCatalog() {
  const t = useT();
  const [params] = useSearchParams();
  const [signups] = classSignups.use();
  const classes = baseClasses.map((c) => liveClass(c, signups));
  const pick = (key, allowed, fallback) => (allowed.includes(params.get(key)) ? params.get(key) : fallback);
  const [type, setType] = useState(() => pick('type', CLASS_TYPES, 'All'));
  const [dates, setDates] = useState(() => pick('dates', Object.keys(DATE_FILTERS), 'November and December'));
  const [level, setLevel] = useState(() => pick('level', ['Beginner', 'Intermediate'], 'All levels'));
  // A new search from Home while this page is open replaces the filters.
  const query = params.toString();
  useEffect(() => {
    if (!query) return;
    setType(pick('type', CLASS_TYPES, 'All'));
    setDates(pick('dates', Object.keys(DATE_FILTERS), 'November and December'));
    setLevel(pick('level', ['Beginner', 'Intermediate'], 'All levels'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const matches = (c) =>
    (type === 'All' || c.type === type) &&
    (level === 'All levels' || c.level === level || c.level === 'All levels') &&
    inDateRange(c, dates);
  const groups = CLASS_TYPES.map((type) => [type, classes.filter((c) => c.type === type && matches(c))]).filter(
    ([, list]) => list.length,
  );

  return (
    <div className="container page">
      <PageHead
        crumbs={[['Home', '/'], ['Classes']]}
        title="Classes"
        lead="Taught by volunteers. Most are free or low cost, and many are bilingual."
      />

      <div className="card row row--between row--wrap" style={{ alignItems: 'flex-end', gap: 20 }}>
        <div>
          <p className="field__label" style={{ marginBottom: 8 }}>
            {t("Class type")}
          </p>
          <ChipGroup label="Class type" options={['All', ...CLASS_TYPES]} value={type} onChange={setType} />
        </div>
        <div className="row row--wrap" style={{ gap: 16 }}>
          <div style={{ width: 208 }}>
            <Field type="select" label="Dates" value={dates} onChange={(e) => setDates(e.target.value)} options={Object.keys(DATE_FILTERS)} />
          </div>
          <div style={{ width: 160 }}>
            <Field
              type="select"
              label="Level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              options={['All levels', 'Beginner', 'Intermediate']}
            />
          </div>
        </div>
      </div>

      {t(groups.length === 0 && (
        <p className="muted" style={{ marginTop: 32 }}>
          {t("No classes match those filters.")}
        </p>
      ))}

      {groups.map(([groupName, list]) => (
        <section key={groupName} style={{ marginTop: 36 }} aria-labelledby={`group-${groupName}`}>
          <h2 id={`group-${groupName}`} className="section-title">
            {t(groupName)}
          </h2>
          <ul className="plain grid-3" style={{ marginTop: 18 }}>
            {list.map((c) => {
              const full = isFull(c);
              return (
                <li key={c.slug} className="card class-card">
                  <div className="row" style={{ gap: 6 }}>
                    <Badge tone="teal">{t(c.level)}</Badge>
                    <Badge tone={c.price === 0 ? 'green' : 'gold'}>{priceLabel(c)}</Badge>
                  </div>
                  <h3 className="class-card__title">{t(c.title)}</h3>
                  <ul className="plain meta-list">
                    <li>
                      <CalendarDays size={15} aria-hidden="true" /> {t(c.when)}
                    </li>
                    <li>
                      <User size={15} aria-hidden="true" /> {t("Instructor:")} {t(c.instructor)}
                    </li>
                  </ul>
                  <div className="row row--between small">
                    {t(c.registered ? (
                      <span className="text-success strong">{t("You’re registered")}</span>
                    ) : c.waitlisted ? (
                      <span className="strong">{t("You’re on the waitlist ·")} {t(c.waitlist)} {t("waiting")}</span>
                    ) : full ? (
                      <>
                        <span className="text-coral strong">{t("Class full")}</span>
                        <span className="muted">{t(c.waitlist)} {t("on waitlist")}</span>
                      </>
                    ) : (
                      <span className="strong">
                        {t(c.seatsLeft)} {t("of")} {t(c.seats)} {t("seats left")}
                      </span>
                    ))}
                  </div>
                  <SeatBar taken={c.seats - c.seatsLeft} total={c.seats} />
                  <div style={{ marginTop: 6 }}>
                    <Button
                      to={`/classes/${c.slug}`}
                      size="small"
                      variant={full ? 'secondary' : 'primary'}
                      aria-label={`${full ? 'Join waitlist for' : 'Register for'} ${c.title}`}
                    >
                      {t(full ? 'Join waitlist' : 'Register')}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
