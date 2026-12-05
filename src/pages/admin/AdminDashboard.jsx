import { useState } from 'react';
import { Pencil } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { Card, IconCircle } from '../../components/ui.jsx';
import { admin } from '../../data/account.js';
import { ICONS } from '../../lib/icons.js';

const DAYS = ['M', 'T', 'W', 'T', 'F'];

/* Figma: 10.6 Admin Dashboard (start of the Staff admin flow) */
export default function AdminDashboard() {
  const [reviewed, setReviewed] = useState(new Set());
  const [published, setPublished] = useState(false);
  const max = Math.max(...admin.income.map(([, v]) => v));

  const exportCsv = () => {
    const rows = [['Service', 'October income (USD)'], ...admin.income];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'bcs-income-october-2026.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Good morning, Jordan</h1>
          <p className="page-lead" style={{ marginTop: 6 }}>
            Wednesday, Oct 28 · {7 - reviewed.size} items need your review
          </p>
        </div>
        <Button variant="secondary" onClick={exportCsv}>
          Export CSV
        </Button>
      </div>

      <div className="grid-4">
        {admin.stats.map((s) => (
          <div key={s.label} className="card stat">
            <p className="stat__label" style={{ marginTop: 0 }}>
              {s.label}
            </p>
            <p className="stat__value" style={{ margin: '6px 0 10px' }}>
              {s.value}
            </p>
            <Badge tone={s.badge[1]}>{s.badge[0]}</Badge>
          </div>
        ))}
      </div>

      <div className="layout-aside layout-aside--wide" style={{ marginTop: 24 }}>
        <Card title="Income by service, October" action={<Badge tone="teal">Exports to CSV</Badge>}>
          <div className="bars" role="img" aria-label={`Income by service in October: ${admin.income.map(([k, v]) => `${k} $${v}`).join(', ')}`}>
            {admin.income.map(([label, value]) => (
              <div key={label} className="bar" aria-hidden="true">
                <span className="strong small">${value}</span>
                <span
                  className={`bar__fill${label === 'Donations' ? ' bar__fill--accent' : ''}`}
                  style={{ height: `${(value / max) * 130}px` }}
                />
                <span className="muted small">{label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Needs your review">
          <ul className="plain stack" style={{ '--stack': '14px' }}>
            {admin.reviews.map((r) => (
              <li key={r.title} className="row">
                <IconCircle icon={ICONS[r.icon]} size="sm" />
                <span style={{ flex: 1 }}>
                  <span className="strong" style={{ display: 'block' }}>
                    {r.title}
                  </span>
                  <span className="muted small">{r.meta}</span>
                </span>
                {reviewed.has(r.title) ? (
                  <Badge tone="green">Reviewed</Badge>
                ) : (
                  <Button variant="secondary" size="small" onClick={() => setReviewed(new Set(reviewed).add(r.title))}>
                    Review
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="layout-aside layout-aside--wide" style={{ marginTop: 24 }}>
        <Card title="Inventory" action={<Button size="small">Add item</Button>}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>In stock</th>
                  <th>Booked Nov 20 to 22</th>
                  <th>Status</th>
                  <th>
                    <span className="sr-only">Edit</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {admin.inventory.map(([item, stock, booked, status]) => (
                  <tr key={item}>
                    <td className="strong">{item}</td>
                    <td>{stock}</td>
                    <td>{booked}</td>
                    <td>
                      <Badge tone={status[1]}>{status[0]}</Badge>
                    </td>
                    <td>
                      <button type="button" className="icon-btn" aria-label={`Edit ${item}`}>
                        <Pencil size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Staff this week" action={<button type="button" className="text-link">Edit</button>}>
          <div className="shift-grid" role="table" aria-label="Staff shifts this week">
            <span role="columnheader" />
            {DAYS.map((d, i) => (
              <span key={i} role="columnheader" className="muted small strong" style={{ textAlign: 'center' }}>
                {d}
              </span>
            ))}
            {admin.staff.map(([name, days]) => (
              <Row key={name} name={name} days={days} />
            ))}
          </div>
        </Card>
      </div>

      <section id="site-content" className="card" style={{ marginTop: 24 }}>
        <div className="card-head">
          <h2 className="card-title">Home page content</h2>
          <Badge tone="teal">No code needed</Badge>
        </div>
        <form
          className="row row--wrap"
          style={{ alignItems: 'flex-end', gap: 16 }}
          onSubmit={(e) => {
            e.preventDefault();
            setPublished(true);
          }}
        >
          <div style={{ flex: '1 1 360px' }}>
            <Field label="Announcement banner" value="Fall Fundraiser Dinner is Saturday, Nov 21 at 6 PM." />
          </div>
          <div style={{ flex: '0 1 220px' }}>
            <Field type="select" label="Featured cards" value="3 selected" options={['3 selected', '2 selected', '1 selected']} />
          </div>
          <Button type="submit">{published ? 'Published' : 'Publish'}</Button>
        </form>
      </section>
    </>
  );
}

function Row({ name, days }) {
  return (
    <>
      <span role="rowheader">{name}</span>
      {days.map((on, i) => (
        <span key={i} role="cell" className={`shift-grid__cell shift-grid__cell--${on ? 'on' : 'off'}`}>
          {on ? '8 to 4' : <span className="sr-only">Off</span>}
        </span>
      ))}
    </>
  );
}
