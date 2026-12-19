import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CATEGORIES, PRIORITIES, deleteItem, getMyWishlist, saveItem, setWishlistComplete } from '../services/wishlistService.js';
import { getExchange } from '../services/exchangeService.js';
import { validateWishItem } from '../utils/validators.js';
import useLoad from '../utils/useLoad.js';
import useCelebrate from '../hooks/useCelebrate.js';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import Loading from '../components/Loading.jsx';
import WishlistItem from '../components/WishlistItem.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

const EMPTY = { name: '', description: '', category: 'Other', price: '', url: '', priority: 'Medium' };

export default function Wishlist() {
  const { exchangeId } = useParams();
  const { data, loading, error, reload } = useLoad(async () => ({ ex: await getExchange(exchangeId), wl: await getMyWishlist(exchangeId) }), [exchangeId]);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const celebrate = useCelebrate();

  if (loading && !data) return <Loading />;
  if (error) return <div className="container page-pad"><Alert>{error}</Alert></div>;
  const { ex, wl } = data;
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const act = async (fn, ok) => {
    setBusy(true); setMsg({ type: '', text: '' });
    try { await fn(); setMsg({ type: 'success', text: ok }); await reload(); return true; }
    catch (e) { setMsg({ type: 'error', text: e.message }); setErrors(e.fields || {}); return false; }
    finally { setBusy(false); }
  };
  const submit = async (e) => {
    e.preventDefault();
    const v = validateWishItem(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    if (await act(() => saveItem(exchangeId, form), form.id ? 'Item updated.' : 'Item added.')) setForm(EMPTY);
  };

  return (
    <div className="container page-pad">
      <p className="muted small"><Link to={`/exchange/${exchangeId}`}>← {ex.name}</Link></p>
      <h1>My wishlist</h1>
      <Alert type="info">Private: only the person who draws you can see this, and only after the draw. Nobody can browse wishlists.</Alert>
      <Alert type={msg.type || 'info'}>{msg.text}</Alert>
      <div className="two-panels">
        <form className="card form-grid" onSubmit={submit} noValidate>
          <h2 className="h3">{form.id ? 'Edit item' : 'Add an item'}</h2>
          <Field label="Gift name" name="name" value={form.name} onChange={set} error={errors.name} />
          <Field label="Description" name="description" as="textarea" rows={2} value={form.description} onChange={set} />
          <div className="two-col">
            <Field label="Category" name="category" as="select" value={form.category} onChange={set}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Field>
            <Field label="Priority" name="priority" as="select" value={form.priority} onChange={set}>{PRIORITIES.map((c) => <option key={c}>{c}</option>)}</Field>
          </div>
          <Field label={`Approximate price (${ex.currency})`} name="price" type="number" min="0" value={form.price} onChange={set} error={errors.price} hint={`Group budget is ${ex.budget}`} />
          <Field label="Product URL (optional)" name="url" value={form.url} onChange={set} error={errors.url} placeholder="https://" />
          <div className="btn-row">
            <Button type="submit" loading={busy}>{form.id ? 'Save item' : 'Add item'}</Button>
            {form.id && <Button type="button" variant="ghost" onClick={() => { setForm(EMPTY); setErrors({}); }}>Cancel edit</Button>}
          </div>
        </form>
        <section className="card">
          <div className="row-between"><h2 className="h3">Your items ({wl.items.length})</h2>{wl.done && <span className="badge badge-green">Marked complete</span>}</div>
          <div className="progress"><span style={{ width: `${Math.min(100, (wl.items.length / 3) * 100)}%` }} /></div><small className="muted">{wl.items.length >= 3 ? 'Great variety for your Secret Santa.' : 'Aim for at least 3 ideas.'}</small>
          {wl.items.length === 0 ? <div className="empty small"><p className="muted">Nothing here yet. Add a few ideas so your Secret Santa can shop with confidence.</p></div> : (
            <ul className="wish-list">{wl.items.map((i) => <WishlistItem key={i.id} item={i} currency={ex.currency} onEdit={(it) => { setForm(it); setErrors({}); window.scrollTo({ top: 0, behavior: 'smooth' }); }} onDelete={setToDelete} />)}</ul>
          )}
          <Button variant={wl.done ? 'secondary' : 'gold'} loading={busy} onClick={() => act(() => setWishlistComplete(exchangeId, !wl.done), wl.done ? 'Wishlist reopened.' : 'Wishlist marked complete.').then((ok) => ok && !wl.done && celebrate('wishlist', { confetti: true }))}>{wl.done ? 'Reopen wishlist' : 'Mark wishlist as complete'}</Button>
        </section>
      </div>
      <ConfirmDialog open={!!toDelete} danger title="Delete this item?" message={toDelete ? `"${toDelete.name}" will be removed from your wishlist.` : ''} confirmLabel="Delete item" loading={busy}
        onCancel={() => setToDelete(null)} onConfirm={async () => { await act(() => deleteItem(exchangeId, toDelete.id), 'Item deleted.'); setToDelete(null); }} />
    </div>
  );
}
