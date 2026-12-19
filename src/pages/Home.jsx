import { Ban, Eye, Gift, Heart, LifeBuoy, ListChecks, PackageCheck, Shuffle, ShieldCheck, Sparkles, UserPlus, KeyRound, Wallet, Gamepad2, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '../components/Button.jsx';
import ChristmasTree3D from '../components/ChristmasTree3D.jsx';
import GiftBoxOpen from '../components/GiftBoxOpen.jsx';
import Countdown from '../components/Countdown.jsx';
import TiltCard from '../components/TiltCard.jsx';
import { nextChristmas } from '../hooks/useCountdown.js';
import { mode } from '../services/config.js';

const STEPS = [
  [Gift, 'Create your exchange', 'Set the budget, date and rules in a guided flow.'],
  [UserPlus, 'Invite your people', 'Share one invite code. Friends join from any city.'],
  [ListChecks, 'Set preferences', 'Everyone adds a wishlist and private restrictions.'],
  [Shuffle, 'Let the smart draw happen', 'A constraint-aware draw runs securely on the backend.'],
  [KeyRound, 'Reveal your recipient privately', 'Open your gift to meet your person. Only you can.'],
];
const FEATURES = [
  [Shuffle, 'Smart matching', 'Randomised draws where everyone gives exactly one gift and receives exactly one.'],
  [Eye, 'Private wishlists', 'Only the person who drew you sees your wishlist, and only after the draw.'],
  [Wallet, 'Budget management', 'One budget and currency for the whole group.'],
  [Ban, 'Restriction-aware', 'Keep siblings, partners or last year\'s match apart, privately and mutually.'],
  [LifeBuoy, 'Dropout recovery', 'Advanced, on the roadmap: repair only the affected pairs when someone leaves.'],
  [PackageCheck, 'Gift tracking', 'Follow your gift from selected to delivered.'],
];
const reveal = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.6 } };

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="tagline"><Sparkles size={16} aria-hidden="true" />Make gifting magical. We'll handle the mystery.</p>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>Make Christmas a Little More Magical.</motion.h1>
            <p className="lead">The joy of giving, without the guesswork. Create your Secret Santa exchange, share wishlists, and let the magic begin.</p>
            <div className="btn-row">
              <Button to="/create-exchange" size="lg" variant="gold">Create an Exchange</Button>
              <Button to="/join-exchange" size="lg" variant="outline-light">Join an Exchange</Button>
            </div>
            <div className="hero-countdown"><span className="eyebrow">Until Christmas</span><Countdown date={nextChristmas()} label="Christmas" /></div>
            {mode === 'unconfigured' && <p className="hero-note">Backend not connected yet. See the setup guide in the README to enable accounts and exchanges.</p>}
          </div>
          <div className="hero-visual"><ChristmasTree3D /><GiftBoxOpen /></div>
        </div>
      </section>

      <section id="how" className="section">
        <div className="container">
          <motion.h2 className="section-title" {...reveal}>How the magic works</motion.h2>
          <ol className="steps">
            {STEPS.map(([Icon, t, d], i) => (
              <motion.li key={t} className="step" {...reveal} transition={{ duration: 0.5, delay: i * 0.08 }}>
                <span className="step-orb"><Icon size={26} aria-hidden="true" /><b>{i + 1}</b></span><h3>{t}</h3><p>{d}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section id="features" className="section section-alt">
        <div className="container">
          <motion.h2 className="section-title" {...reveal}>Everything a fair exchange needs</motion.h2>
          <div className="grid grid-3">
            {FEATURES.map(([Icon, t, d], i) => (
              <motion.div key={t} {...reveal} transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}>
                <TiltCard className="card feature"><span className="icon-tile"><Icon size={22} aria-hidden="true" /></span><h3>{t}</h3><p>{d}</p></TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container more-than">
          <motion.div {...reveal}>
            <p className="eyebrow">Christmas Is More Than Just Gifts</p>
            <h2>Being remembered is the real present.</h2>
            <p className="lead">A gift is a way of saying "I thought of you." The wrapping fades, but the feeling of being noticed and valued stays. Secret Santa, Sorted is built to make sure nobody is left out and everybody feels remembered.</p>
            <div className="btn-row"><Button to="/story" variant="gold" icon={BookOpen}>Read the Christmas story</Button><Button to="/play" variant="secondary" icon={Gamepad2}>Play festive games</Button></div>
          </motion.div>
          <motion.ul className="values" {...reveal}>
            {['Love', 'Kindness', 'Generosity', 'Hope', 'Forgiveness', 'Gratitude', 'Togetherness'].map((v) => <li key={v}><Heart size={14} aria-hidden="true" />{v}</li>)}
          </motion.ul>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container why">
          <motion.div {...reveal}><h2 className="section-title left">Why Secret Santa, Sorted</h2><p className="lead">Spreadsheets and group chats leak names and miss restrictions. This keeps the mystery intact.</p></motion.div>
          <ul className="why-list">
            {[['No awkward assignments', 'Mutual restrictions keep the wrong pairs apart.'], ['No accidental spoilers', 'Assignments are generated and sealed on the backend. Even organizers cannot read them.'], ['No manual coordination', 'Invites, readiness checks and the draw in one place.'], ['Perfect for long-distance groups', 'Track gift progress and count down to the same day, wherever you live.']].map(([t, d]) => (
              <motion.li key={t} {...reveal}><ShieldCheck size={20} aria-hidden="true" /><div><strong>{t}</strong><p>{d}</p></div></motion.li>
            ))}
          </ul>
        </div>
      </section>

      <section className="cta-band">
        <div className="container center-text">
          <motion.div {...reveal}><h2>Your Secret Santa, perfectly sorted.</h2><p>Create a room in a minute and share the code.</p><Button to="/create-exchange" size="lg" variant="gold">Create an Exchange</Button></motion.div>
        </div>
      </section>
    </>
  );
}
