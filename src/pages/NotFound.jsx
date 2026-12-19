import Button from '../components/Button.jsx';

export default function NotFound() {
  return (
    <section className="container narrow center-text page-pad">
      <h1>This page isn't on the list</h1>
      <p className="muted">The link may be wrong or the page may have moved.</p>
      <Button to="/">Back to home</Button>
    </section>
  );
}
