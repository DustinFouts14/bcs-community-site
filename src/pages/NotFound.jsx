import Button from '../components/Button.jsx';

export default function NotFound() {
  return (
    <div className="container page">
      <section className="card status-card">
        <h1 className="page-title">We couldn’t find that page</h1>
        <p className="status-card__lead">The link may be old, or the page may have moved.</p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}>
          <Button to="/">Back to home</Button>
          <Button to="/support" variant="secondary">
            Get help
          </Button>
        </div>
      </section>
    </div>
  );
}
