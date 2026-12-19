import { isDemo } from '../services/config.js';

export default function DemoBanner() {
  if (!isDemo) return null;
  return <div className="demo-banner" role="note"><strong>DEMO MODE</strong> Data stays in this browser. Sign-in is simulated and is not Cognito or production security.</div>;
}
