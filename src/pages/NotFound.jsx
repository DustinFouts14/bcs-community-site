import Button from '../components/Button.jsx';
import { useT } from '../lib/i18n.js';

export default function NotFound() {
  const t = useT();
  return (
    <div className="container page">
      <section className="card status-card">
        <h1 className="page-title">{t("We couldn’t find that page")}</h1>
        <p className="status-card__lead">{t("The link may be old, or the page may have moved.")}</p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}>
          <Button to="/">{t("Back to home")}</Button>
          <Button to="/support" variant="secondary">
            {t("Get help")}
          </Button>
        </div>
      </section>
    </div>
  );
}
