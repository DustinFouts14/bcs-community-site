import { useState } from 'react';
import { Info, Utensils } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import { ChipGroup } from '../../components/Chip.jsx';
import { Note, PageHead, Photo } from '../../components/ui.jsx';
import { DIETARY_FILTERS, menus } from '../../data/services.js';
import { useT } from '../../lib/i18n.js';

/* Figma: 3.1 Catering Menus. Dietary chips filter the menus. */
export default function CateringMenus() {
  const t = useT();
  const [diet, setDiet] = useState('All menus');
  const shown = diet === 'All menus' ? menus : menus.filter((m) => m.diets.includes(diet));

  return (
    <div className="container page">
      <PageHead
        crumbs={[['Home', '/'], ['Catering']]}
        title="Catering"
        lead="Menus from our community kitchen, priced per guest."
      >
        <Button to="/catering/quote" variant="secondary">
          {t("Request a quote")}
        </Button>
      </PageHead>

      <div className="row row--wrap" style={{ gap: 12, marginBottom: 24 }}>
        <span className="muted">{t("Dietary needs:")}</span>
        <ChipGroup label="Dietary needs" options={DIETARY_FILTERS} value={diet} onChange={setDiet} />
      </div>

      {t(shown.length ? (
        <ul className="plain grid-2" style={{ alignItems: 'start' }}>
          {shown.map((m) => (
            <li key={m.id} className="card menu-card">
              <Photo icon={Utensils} tone={m.tone} height={160} />
              <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
                <div className="row row--between" style={{ alignItems: 'baseline' }}>
                  <h2 className="menu-card__name">{t(m.name)}</h2>
                  <p>
                    <span className="strong text-primary" style={{ fontSize: 17 }}>
                      ${t(m.price)}
                    </span>{' '}
                    <span className="muted small">{t("/ guest")}</span>
                  </p>
                </div>
                <p className="muted small">{t(m.blurb)}</p>
                <p className="small">{t(m.items)}</p>
                <div className="row row--wrap" style={{ gap: 6 }}>
                  {m.tags.map((tag) => (
                    <Badge key={tag} tone="green">
                      {t(tag)}
                    </Badge>
                  ))}
                </div>
                <div>
                  <Button to={`/catering/quote?menu=${m.id}`} variant="secondary" size="small">
                    {t("Choose this menu")}
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="card">
          <p className="muted">{t("No menus match “")}{t(diet)}{t("” yet. Ask our kitchen about a custom menu when you request a quote.")}</p>
        </div>
      ))}

      <div style={{ marginTop: 24 }}>
        <Note icon={Info}>{t("Minimum 20 guests. Our kitchen staff review every quote within one business day before you pay.")}</Note>
      </div>
    </div>
  );
}
