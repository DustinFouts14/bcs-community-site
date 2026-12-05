import { useState } from 'react';
import { CalendarDays, User } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { ChipGroup } from '../../components/Chip.jsx';
import { PageHead, SeatBar } from '../../components/ui.jsx';
import { CLASS_TYPES, classes, isFull, priceLabel } from '../../data/classes.js';

/* Figma: 4.1 Classes Catalog. Type and level filters work on the sample data. */
export default function ClassesCatalog() {
  const [type, setType] = useState('All');
  const [level, setLevel] = useState('All levels');

  const matches = (c) => (type === 'All' || c.type === type) && (level === 'All levels' || c.level === level);
  const groups = CLASS_TYPES.map((t) => [t, classes.filter((c) => c.type === t && matches(c))]).filter(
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
            Class type
          </p>
          <ChipGroup label="Class type" options={['All', ...CLASS_TYPES]} value={type} onChange={setType} />
        </div>
        <div className="row row--wrap" style={{ gap: 16 }}>
          <div style={{ width: 208 }}>
            <Field type="select" label="Dates" value="November and December" options={['November and December', 'November', 'December']} />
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

      {groups.length === 0 && (
        <p className="muted" style={{ marginTop: 32 }}>
          No classes match those filters.
        </p>
      )}

      {groups.map(([groupName, list]) => (
        <section key={groupName} style={{ marginTop: 36 }} aria-labelledby={`group-${groupName}`}>
          <h2 id={`group-${groupName}`} className="section-title">
            {groupName}
          </h2>
          <ul className="plain grid-3" style={{ marginTop: 18 }}>
            {list.map((c) => {
              const full = isFull(c);
              return (
                <li key={c.slug} className="card class-card">
                  <div className="row" style={{ gap: 6 }}>
                    <Badge tone="teal">{c.level}</Badge>
                    <Badge tone={c.price === 0 ? 'green' : 'gold'}>{priceLabel(c)}</Badge>
                  </div>
                  <h3 className="class-card__title">{c.title}</h3>
                  <ul className="plain meta-list">
                    <li>
                      <CalendarDays size={15} aria-hidden="true" /> {c.when}
                    </li>
                    <li>
                      <User size={15} aria-hidden="true" /> Instructor: {c.instructor}
                    </li>
                  </ul>
                  <div className="row row--between small">
                    {full ? (
                      <>
                        <span className="text-coral strong">Class full</span>
                        <span className="muted">{c.waitlist} on waitlist</span>
                      </>
                    ) : (
                      <span className="strong">
                        {c.seatsLeft} of {c.seats} seats left
                      </span>
                    )}
                  </div>
                  <SeatBar taken={c.seats - c.seatsLeft} total={c.seats} />
                  <div style={{ marginTop: 6 }}>
                    <Button
                      to={`/classes/${c.slug}`}
                      size="small"
                      variant={full ? 'secondary' : 'primary'}
                      aria-label={`${full ? 'Join waitlist for' : 'Register for'} ${c.title}`}
                    >
                      {full ? 'Join waitlist' : 'Register'}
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
