import { useState } from 'react';
import { Flag, Trash2 } from 'lucide-react';
import { deletePost, listWall, postWall, reportPost } from '../services/communityService.js';
import { useToast } from '../context/ToastContext.jsx';
import useCelebrate from '../hooks/useCelebrate.js';
import useLoad from '../utils/useLoad.js';
import Button from './Button.jsx';
import Alert from './Alert.jsx';

/** Members-only wall of kind wishes. Server-side moderation: length, links, contact details, reports, organizer removal. */
export default function ExchangeWall({ exchangeId, isOrganizer }) {
  const { data: posts, loading, error, reload } = useLoad(() => listWall(exchangeId), [exchangeId]);
  const [text, setText] = useState('');
  const [anon, setAnon] = useState(true);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const { success, error: toastError } = useToast();
  const celebrate = useCelebrate();

  const submit = async (e) => {
    e.preventDefault(); setProblem(''); setBusy(true);
    try { await postWall(exchangeId, { text, anonymous: anon }); setText(''); celebrate('wall'); await reload(); }
    catch (err) { setProblem(err.message); } finally { setBusy(false); }
  };
  const act = async (fn, ok) => { try { await fn(); success(ok); await reload(); } catch (err) { toastError(err.message); } };

  return (
    <section className="card wall">
      <h2 className="h3">Wishes wall</h2>
      <p className="muted small">Visible only to members of this exchange. Share a kind word. Anonymous posts show as "A fellow elf" (the organizer can still remove inappropriate messages). Links and contact details aren't allowed.</p>
      <form onSubmit={submit} className="wall-form">
        <label className="sr-only" htmlFor="wall-text">Your wish</label>
        <textarea id="wall-text" rows={2} maxLength={280} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a kind wish for the group…" />
        <div className="row-between wrap">
          <label className="inline-check"><input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} /> Post anonymously</label>
          <Button type="submit" size="sm" loading={busy} disabled={text.trim().length < 3}>Post wish</Button>
        </div>
        <Alert>{problem}</Alert>
      </form>
      {loading && !posts ? <div className="skeleton sk-line" /> : error ? <Alert>{error}</Alert> : posts.length === 0 ? <p className="muted">No wishes yet. Be the first to leave one.</p> : (
        <ul className="wall-list">
          {posts.map((p) => (
            <li key={p.id}>
              <p>{p.text}</p>
              <div className="row-between"><small className="muted">{p.author}{p.mine ? ' (you)' : ''}</small>
                <span className="wall-actions">
                  {!p.mine && <button className="icon-btn" aria-label="Report this message" onClick={() => act(() => reportPost(exchangeId, p.id), 'Thanks. We will review it.')}><Flag size={15} /></button>}
                  {(p.mine || isOrganizer) && <button className="icon-btn danger" aria-label="Delete this message" onClick={() => act(() => deletePost(exchangeId, p.id), 'Message removed.')}><Trash2 size={15} /></button>}
                </span></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
