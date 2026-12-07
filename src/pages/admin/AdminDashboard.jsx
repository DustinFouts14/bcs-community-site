import { useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { Card, IconCircle } from '../../components/ui.jsx';
import { admin, session, staffState } from '../../data/account.js';
import { activity, approveBooking, pendingRequests } from '../../data/activity.js';
import { formValues } from '../../lib/format.js';
import { ICONS } from '../../lib/icons.js';

const DAYS = ['M', 'T', 'W', 'T', 'F'];

/* Figma: 10.6 Admin Dashboard (start of the Staff admin flow) */
export default function AdminDashboard() {
  const [staff, setStaff] = staffState.use();
  const [a] = activity.use();
  const [editRow, setEditRow] = useState(null); // item name, or 'new'
  const [editShifts, setEditShifts] = useState(false);
  const reviewed = new Set(staff.reviewed);
  const max = Math.max(...admin.income.map(([, v]) => v));
  const memberName = session.get().name;
  // The prototype's sample reviews, plus the member's pending requests (approving updates My Bookings).
  const reviews = [
    ...pendingRequests(a).map((b) => ({ id: b.id, icon: b.icon, title: `${b.kind} request`, meta: `${memberName} · ${b.title}`, member: true })),
    ...admin.reviews.filter((r) => r.title !== 'Catering quote').map((r) => ({ ...r, id: r.title })),
  ];
  const toReview = reviews.filter((r) => !reviewed.has(r.id)).length;
  const review = (r) => {
    if (r.member) approveBooking(r.id);
    setStaff({ reviewed: [...staff.reviewed, r.id] });
  };
  const statusFor = (stock, booked) =>
    booked >= stock ? ['Booked', 'coral'] : stock - booked <= 1 ? ['Low', 'gold'] : ['Available', 'green'];
  const saveItem = (e, original) => {
    e.preventDefault();
    const v = formValues(e.currentTarget);
    const stock = Math.max(0, parseInt(v['In stock'], 10) || 0);
    const booked = Math.min(stock, Math.max(0, parseInt(v.Booked, 10) || 0));
    const row = [v.Item.trim(), stock, booked, statusFor(stock, booked)];
    setStaff({
      inventory: original ? staff.inventory.map((r) => (r[0] === original ? row : r)) : [...staff.inventory, row],
    });
    setEditRow(null);
  };
  const toggleShift = (name, day) =>
    setStaff({ staff: staff.staff.map(([n, days]) => [n, n === name ? days.map((on, i) => (i === day ? (on ? 0 : 1) : on)) : days]) });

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
            Wednesday, Oct 28 · {toReview} {toReview === 1 ? 'item needs' : 'items need'} your review
          </p>
        </div>
        <Button variant="secondary" onClick={exportCsv}>
          Export CSV
        </Button>
      </div>

      <div className="grid-4">
        {admin.stats.map((s) => (s.label === 'Pending approvals' ? { ...s, value: String(toReview), badge: toReview ? s.badge : ['All clear', 'green'] } : s)).map((s) => (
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
          <ul id="reviews" className="plain stack" style={{ '--stack': '14px' }}>
            {reviews.map((r) => (
              <li key={r.id} className="row">
                <IconCircle icon={ICONS[r.icon]} size="sm" />
                <span style={{ flex: 1 }}>
                  <span className="strong" style={{ display: 'block' }}>
                    {r.title}
                  </span>
                  <span className="muted small">{r.meta}</span>
                </span>
                {reviewed.has(r.id) ? (
                  <Badge tone="green">{r.member ? 'Approved' : 'Reviewed'}</Badge>
                ) : (
                  <Button variant="secondary" size="small" onClick={() => review(r)} aria-label={`${r.member ? 'Approve' : 'Review'} ${r.title}`}>
                    {r.member ? 'Approve' : 'Review'}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="layout-aside layout-aside--wide" style={{ marginTop: 24 }}>
        <Card
          title="Inventory"
          action={
            <Button size="small" onClick={() => setEditRow('new')} disabled={editRow === 'new'}>
              Add item
            </Button>
          }
        >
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
                {staff.inventory.map(([item, stock, booked, status]) =>
                  editRow === item ? (
                    <ItemRow key={item} item={item} stock={stock} booked={booked} onSave={(e) => saveItem(e, item)} onCancel={() => setEditRow(null)} />
                  ) : (
                    <tr key={item}>
                      <td className="strong">{item}</td>
                      <td>{stock}</td>
                      <td>{booked}</td>
                      <td>
                        <Badge tone={status[1]}>{status[0]}</Badge>
                      </td>
                      <td>
                        <button type="button" className="icon-btn" aria-label={`Edit ${item}`} onClick={() => setEditRow(item)}>
                          <Pencil size={16} />
                        </button>
                      </td>
                    </tr>
                  ),
                )}
                {editRow === 'new' && <ItemRow onSave={(e) => saveItem(e)} onCancel={() => setEditRow(null)} />}
              </tbody>
            </table>
          </div>
        </Card>

        <Card
          title="Staff this week"
          action={
            <button type="button" className="text-link" aria-pressed={editShifts} onClick={() => setEditShifts(!editShifts)}>
              {editShifts ? 'Done' : 'Edit'}
            </button>
          }
        >
          {editShifts && <p className="muted small" style={{ marginBottom: 10 }}>Click a day to switch a shift on or off.</p>}
          <div className="shift-grid" role="table" aria-label="Staff shifts this week">
            <span role="columnheader" />
            {DAYS.map((d, i) => (
              <span key={i} role="columnheader" className="muted small strong" style={{ textAlign: 'center' }}>
                {d}
              </span>
            ))}
            {staff.staff.map(([name, days]) => (
              <Row key={name} name={name} days={days} editing={editShifts} onToggle={(day) => toggleShift(name, day)} />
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
            const text = formValues(e.currentTarget)['Announcement banner'].trim();
            setStaff({ announcement: text, published: text });
          }}
        >
          <div style={{ flex: '1 1 360px' }}>
            <Field
              label="Announcement banner"
              value={staff.announcement}
              onChange={(e) => setStaff({ announcement: e.target.value })}
              hint={staff.published === staff.announcement ? 'Live on the English home page.' : 'Publish to show this on the home page.'}
            />
          </div>
          <div style={{ flex: '0 1 220px' }}>
            <Field type="select" label="Featured cards" value="3 selected" options={['3 selected', '2 selected', '1 selected']} />
          </div>
          <Button type="submit" disabled={!staff.announcement.trim()}>
            {staff.published === staff.announcement ? 'Published' : 'Publish'}
          </Button>
        </form>
      </section>
    </>
  );
}

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

function Row({ name, days, editing, onToggle }) {
  return (
    <>
      <span role="rowheader">{name}</span>
      {days.map((on, i) => (
        <span key={i} role="cell" className={`shift-grid__cell shift-grid__cell--${on ? 'on' : 'off'}`}>
          {editing ? (
            <button
              type="button"
              aria-pressed={Boolean(on)}
              aria-label={`${name}, ${DAY_NAMES[i]}`}
              onClick={() => onToggle(i)}
              style={{ all: 'unset', cursor: 'pointer', width: '100%', textAlign: 'center' }}
            >
              {on ? '8 to 4' : 'Off'}
            </button>
          ) : on ? (
            '8 to 4'
          ) : (
            <span className="sr-only">Off</span>
          )}
        </span>
      ))}
    </>
  );
}

function ItemRow({ item = '', stock = 1, booked = 0, onSave, onCancel }) {
  const formId = `item-${item || 'new'}`.replace(/\W+/g, '-');
  return (
    <tr>
      <td>
        <form id={formId} onSubmit={onSave} />
        <input form={formId} name="Item" defaultValue={item} required aria-label="Item name" className="field__input" placeholder="Item name" />
      </td>
      <td>
        <input form={formId} name="In stock" defaultValue={stock} type="number" min="0" required aria-label="In stock" className="field__input" style={{ width: 80 }} />
      </td>
      <td>
        <input form={formId} name="Booked" defaultValue={booked} type="number" min="0" aria-label="Booked" className="field__input" style={{ width: 80 }} />
      </td>
      <td />
      <td className="row" style={{ gap: 4 }}>
        <button type="submit" form={formId} className="icon-btn" aria-label="Save item">
          <Check size={16} />
        </button>
        <button type="button" className="icon-btn" aria-label="Cancel" onClick={onCancel}>
          <X size={16} />
        </button>
      </td>
    </tr>
  );
}
