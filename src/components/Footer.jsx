import { Link } from 'react-router-dom';
import { Gift } from 'lucide-react';
import { isDemo } from '../services/config.js';
import { resetDemoData } from '../services/demo/auth.js';

export default function Footer() {
  const reset = () => { if (window.confirm('Delete all demo data in this browser and sign out?')) { resetDemoData(); window.location.href = '/'; } };
  return (
    <footer className="footer">
      <div className="lights" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 7) * 0.35}s` }} />)}</div>
      <div className="container footer-grid">
        <div>
          <div className="logo"><Gift size={20} aria-hidden="true" /><span>Secret Santa, Sorted</span></div>
          <p>Your Secret Santa, perfectly sorted.</p>
          <p className="footer-note">A WinterHacks 2026 project. Because Christmas is about making someone feel remembered.</p>
        </div>
        <div><h4>Explore</h4><Link to="/">Home</Link><Link to="/#how">How it works</Link><Link to="/story">The Christmas story</Link><Link to="/play">Festive games</Link></div>
        <div><h4>Get started</h4><Link to="/register">Create account</Link><Link to="/create-exchange">Create exchange</Link><Link to="/join-exchange">Join exchange</Link><Link to="/kindness">Kindness tree</Link>{isDemo && <button className="link-btn" onClick={reset}>Reset demo data</button>}</div>
      </div>
    </footer>
  );
}
