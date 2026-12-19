import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Gift, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Button from './Button.jsx';
import PrefsMenu from './PrefsMenu.jsx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const close = () => setOpen(false);
  const signOut = async () => { await logout(); close(); navigate('/'); };
  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="logo" onClick={close}><Gift size={22} aria-hidden="true" /><span>Secret Santa, Sorted</span></Link>
        <div className="nav-right">
          <PrefsMenu />
          <button className="nav-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
        </div>
        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Main">
          <NavLink to="/" end onClick={close}>Home</NavLink>
          <Link to="/#how" onClick={close}>How It Works</Link>
          <Link to="/#features" onClick={close}>Features</Link>
          <NavLink to="/story" onClick={close}>Christmas Story</NavLink>
          <NavLink to="/play" onClick={close}>Play</NavLink>
          {user ? (
            <>
              <NavLink to="/kindness" onClick={close}>Kindness</NavLink>
              <NavLink to="/dashboard" onClick={close}>Dashboard</NavLink>
              <button className="link-btn" onClick={signOut}><LogOut size={16} aria-hidden="true" />Sign out</button>
            </>
          ) : <NavLink to="/login" onClick={close}>Sign In</NavLink>}
          <Button to="/create-exchange" size="sm" variant="gold" onClick={close}>Create Exchange</Button>
        </nav>
      </div>
    </header>
  );
}
