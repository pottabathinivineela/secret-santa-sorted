import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Gift, Plus, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { listActivity, listMyExchanges } from '../services/exchangeService.js';
import { GIFT_STEPS } from '../services/constants.js';
import useLoad from '../utils/useLoad.js';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';
import Countdown from '../components/Countdown.jsx';
import Loading from '../components/Loading.jsx';
import ExchangeCard from '../components/ExchangeCard.jsx';
import { formatDate } from '../utils/dateUtils.js';

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useLoad(async () => { const [ex, act] = await Promise.all([listMyExchanges(), listActivity()]); return { ex, act }; }, []);
  const [tab, setTab] = useState('all');
  if (loading) return <Loading text="Loading your exchanges…" />;
  if (error) return <div className="container page-pad"><Alert>{error}</Alert></div>;
  const { ex: all, act } = data;
  const created = all.filter((e) => e.role === 'Organizer');
  const joined = all.filter((e) => e.role !== 'Organizer');
  const shown = tab === 'created' ? created : tab === 'joined' ? joined : all;
  const upcoming = [...all].filter((e) => e.date >= new Date().toISOString().slice(0, 10)).sort((a, b) => a.date.localeCompare(b.date));
  const pending = all.flatMap((e) => {
    const a = [];
    if (e.status !== 'drawn' && !e.me.wishlistDone) a.push({ k: `${e.id}w`, to: `/wishlist/${e.id}`, text: `Add your wishlist for ${e.name}` });
    if (e.status !== 'drawn' && !e.me.restrictionsDone) a.push({ k: `${e.id}r`, to: `/restrictions/${e.id}`, text: `Set your restrictions for ${e.name}` });
    if (e.status === 'drawn' && e.myGiftStatus !== 'Delivered') a.push({ k: `${e.id}s`, to: `/my-secret-santa/${e.id}`, text: `Your Secret Santa for ${e.name} is ready` });
    return a;
  });
  const drawn = all.filter((e) => e.status === 'drawn');
  const myReady = all.filter((e) => e.me.wishlistDone).length;

  return (
    <div className="container page-pad">
      <header className="dash-hero card">
        <div><p className="eyebrow">{greeting()}</p><h1>{user.name.split(' ')[0]}, welcome to your workshop</h1>
          <p className="muted">{all.length ? `You're part of ${all.length} ${all.length === 1 ? 'exchange' : 'exchanges'}.` : 'Start your first exchange, or join one with a code.'}</p>
          <div className="btn-row"><Button to="/create-exchange" icon={Plus} variant="gold">Create New Exchange</Button><Button to="/join-exchange" variant="secondary" icon={UserPlus}>Join Existing Exchange</Button></div></div>
        {upcoming[0] && <div className="dash-count"><span className="eyebrow">Next: {upcoming[0].name}</span><Countdown date={upcoming[0].date} compact label={upcoming[0].name} /><small className="muted">{formatDate(upcoming[0].date)}</small></div>}
      </header>

      <div className="grid grid-3 dash-panels">
        <section className="card"><h2 className="h3">Pending actions</h2>{pending.length === 0 ? <p className="muted">You're all caught up.</p> : <ul className="plain-list">{pending.map((p) => <li key={p.k}><Link to={p.to}>{p.text}</Link></li>)}</ul>}</section>
        <section className="card"><h2 className="h3">Progress</h2>
          <div className="row-between small"><span>Wishlists completed</span><strong>{myReady}/{all.length}</strong></div><div className="progress"><span style={{ width: `${all.length ? (myReady / all.length) * 100 : 0}%` }} /></div>
          <h3 className="h3 mt">Gift preparation</h3>
          {drawn.length === 0 ? <p className="muted small">Gift tracking opens after a draw.</p> : <ul className="plain-list small">{GIFT_STEPS.map((s) => <li key={s} className="row-between"><span>{s}</span><strong>{drawn.filter((e) => e.myGiftStatus === s).length}</strong></li>)}</ul>}
        </section>
        <section className="card"><h2 className="h3">Recent activity</h2>{act.length === 0 ? <p className="muted">Nothing yet. Activity from your exchanges appears here.</p> : <ul className="plain-list small">{act.slice(0, 5).map((a) => <li key={a.id}>{a.text}<br /><small className="muted">{a.exchangeName} · {new Date(a.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</small></li>)}</ul>}</section>
      </div>

      <div className="tabs" role="tablist">
        {[['all', `My exchanges (${all.length})`], ['created', `Created by me (${created.length})`], ['joined', `Joined (${joined.length})`]].map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      {shown.length === 0 ? (
        <div className="card empty"><div className="empty-art" aria-hidden="true"><Gift size={40} /></div><h3>No exchanges here yet</h3><p className="muted">Create one for your group, or join with a code a friend shared.</p>
          <div className="btn-row"><Button to="/create-exchange" variant="gold">Create an exchange</Button><Button to="/join-exchange" variant="secondary">Join with a code</Button></div></div>
      ) : <div className="grid grid-3">{shown.map((e) => <ExchangeCard key={e.id} ex={e} />)}</div>}
    </div>
  );
}
