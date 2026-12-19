import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Copy, Gift, Lightbulb } from 'lucide-react';
import { getMyAssignment, getSampleSuggestions } from '../services/assignmentService.js';
import { formatDate, formatMoney } from '../utils/dateUtils.js';
import { fireConfetti } from '../utils/confetti.js';
import { usePrefs } from '../context/PrefsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useLoad from '../utils/useLoad.js';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';
import Countdown from '../components/Countdown.jsx';
import Loading from '../components/Loading.jsx';
import WishlistItem from '../components/WishlistItem.jsx';

/** The recipient is fetched ONLY after "Open Your Gift" is pressed, so the name is never in the page or in an earlier network response. */
export default function SecretReveal() {
  const { exchangeId } = useParams();
  const { data: meta, loading, error } = useLoad(() => getMyAssignment(exchangeId), [exchangeId]);
  const [phase, setPhase] = useState('sealed'); // sealed | opening | revealed
  const [full, setFull] = useState(null);
  const [problem, setProblem] = useState('');
  const { play } = usePrefs();
  const { success } = useToast();
  useEffect(() => { setPhase('sealed'); setFull(null); }, [exchangeId]);

  if (loading) return <Loading text="Wrapping your gift…" cards={1} />;
  if (error) return <div className="container page-pad"><Alert>{error}</Alert><Button to="/dashboard" variant="secondary">Back to dashboard</Button></div>;
  if (!meta.ready) return (
    <section className="container narrow page-pad center-text"><h1>Not ready yet</h1><p className="muted">The organizer hasn't made the draw for {meta.exchangeName}. Once it's done, your gift will be waiting here.</p><Button to={`/exchange/${exchangeId}`}>Back to exchange</Button></section>
  );

  const open = async () => {
    setProblem(''); setPhase('opening'); play('good');
    try {
      const [res] = await Promise.all([getMyAssignment(exchangeId, { reveal: true }), new Promise((r) => setTimeout(r, 1300))]);
      setFull(res); setPhase('revealed'); fireConfetti({ count: 190, y: 0.4 }); play('win');
    } catch (e) { setProblem(e.message); setPhase('sealed'); }
  };
  const copyWishlist = async () => {
    const text = full.wishlist.map((w) => `• ${w.name}${w.price !== '' ? ` (≈ ${formatMoney(w.price, full.currency)})` : ''}${w.description ? `: ${w.description}` : ''}`).join('\n');
    try { await navigator.clipboard.writeText(text); success('Wishlist copied (without their name).'); } catch { setProblem('Copying was blocked by your browser.'); }
  };
  const suggestions = full ? getSampleSuggestions([...new Set(full.wishlist.map((w) => w.category))]) : [];

  return (
    <section className="reveal-page">
      <div className="container narrow">
        <AnimatePresence mode="wait">
          {phase !== 'revealed' ? (
            <motion.div key="sealed" className="mystery-card" exit={{ opacity: 0, scale: 0.9 }}>
              <p className="muted-light">{meta.exchangeName}</p>
              <h1>A little Christmas mystery is waiting for you…</h1>
              <div className={`rv-box ${phase === 'opening' ? 'opening' : ''}`} aria-hidden="true">
                <motion.div className="rv-lid" animate={phase === 'opening' ? { rotateX: -125, y: -38 } : { rotateX: 0, y: [0, -4, 0] }} transition={phase === 'opening' ? { duration: 0.9 } : { repeat: Infinity, duration: 2.6 }}><i className="rv-bow" /></motion.div>
                <div className="rv-body"><i className="rv-rib-v" /></div>
                {phase === 'opening' && <motion.div className="rv-light" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 2.2 }} transition={{ duration: 1.1 }} />}
              </div>
              <Alert>{problem}</Alert>
              <Button size="lg" variant="gold" icon={Gift} loading={phase === 'opening'} onClick={open}>Open Your Gift</Button>
              <p className="muted-light small">Make sure no one is looking over your shoulder. Only you can see this.</p>
            </motion.div>
          ) : (
            <motion.div key="revealed" className="revealed" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="reveal-name">
                <p className="muted-light">You are the Secret Santa for</p>
                <motion.h1 initial={{ opacity: 0, scale: 0.6, filter: 'blur(14px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1, type: 'spring', bounce: 0.35 }}>{full.recipientName}</motion.h1>
                <p className="muted-light">Budget {formatMoney(full.budget, full.currency)} · Exchange on {formatDate(full.date)}</p>
                <Countdown date={full.date} label="Exchange day" compact />
              </div>
              <div className="card"><div className="row-between wrap"><h2 className="h3">{full.recipientName}'s wishlist</h2>{full.wishlist.length > 0 && <Button size="sm" variant="ghost" icon={Copy} onClick={copyWishlist}>Copy wishlist</Button>}</div>
                {full.wishlist.length === 0 ? <p className="muted">No items yet. A small, thoughtful gift under budget is perfect.</p> : <ul className="wish-list">{full.wishlist.map((w) => <WishlistItem key={w.id} item={w} currency={full.currency} />)}</ul>}
                <p className="small muted">For privacy, the share option copies only the wishlist, never the name.</p></div>
              <div className="card"><h2 className="h3"><Lightbulb size={18} aria-hidden="true" /> Gift ideas <span className="badge badge-gray">Sample suggestions</span></h2><p className="muted small">Generic examples. Smart AI suggestions are not connected yet.</p><ul className="plain-list">{suggestions.map((s) => <li key={s}>{s}</li>)}</ul></div>
              <div className="btn-row center"><Button to={`/gift-status/${exchangeId}`} variant="gold">Track my gift</Button><Button variant="outline-light" onClick={() => { setPhase('sealed'); setFull(null); }}>Hide again</Button></div>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="center-text small"><Link to={`/exchange/${exchangeId}`} className="light-link">← Back to exchange</Link></p>
      </div>
    </section>
  );
}
