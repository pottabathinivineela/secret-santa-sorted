import { CloudOff } from 'lucide-react';
import { missingEnv } from '../services/config.js';

/** Shown instead of data when the AWS backend isn't configured. We never fake data. */
export default function SetupRequired() {
  return (
    <section className="container narrow page-pad">
      <div className="card setup-card">
        <CloudOff size={34} aria-hidden="true" />
        <h1>Connect your AWS backend</h1>
        <p className="muted">Secret Santa, Sorted keeps real accounts and exchanges in AWS. No backend is configured yet, so there is nothing to show, and we won't pretend otherwise.</p>
        <h2 className="h3">Missing settings</h2>
        <ul className="env-list">{missingEnv.map((k) => <li key={k}><code>{k}</code></li>)}</ul>
        <ol className="muted">
          <li>Deploy the backend: <code>cd backend &amp;&amp; sam build &amp;&amp; sam deploy --guided</code></li>
          <li>Copy the stack outputs into a <code>.env</code> file (see <code>.env.example</code>).</li>
          <li>Restart <code>npm run dev</code>.</li>
        </ol>
        <p className="small muted">Want to explore without AWS? Set <code>VITE_DEMO_MODE=true</code> for a clearly labelled DEMO MODE where data stays in this browser.</p>
      </div>
    </section>
  );
}
