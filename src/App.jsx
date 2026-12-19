import { useEffect } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import SnowCanvas from './components/SnowCanvas.jsx';
import DemoBanner from './components/DemoBanner.jsx';
import FestivePopups from './components/FestivePopups.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CreateExchange from './pages/CreateExchange.jsx';
import JoinExchange from './pages/JoinExchange.jsx';
import ExchangeDetails from './pages/ExchangeDetails.jsx';
import Wishlist from './pages/Wishlist.jsx';
import Restrictions from './pages/Restrictions.jsx';
import SecretReveal from './pages/SecretReveal.jsx';
import GiftTracking from './pages/GiftTracking.jsx';
import Story from './pages/Story.jsx';
import Play from './pages/Play.jsx';
import Kindness from './pages/Kindness.jsx';
import NotFound from './pages/NotFound.jsx';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 60);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}
function Layout() {
  const { pathname } = useLocation();
  return (
    <>
      <SnowCanvas />
      <DemoBanner />
      <Navbar />
      <motion.main key={pathname} className="page" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: 'easeOut' }}><Outlet /></motion.main>
      <Footer />
      <FestivePopups />
    </>
  );
}
const P = ({ children }) => <ProtectedRoute>{children}</ProtectedRoute>;

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/story" element={<Story />} />
          <Route path="/play" element={<Play />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<P><Dashboard /></P>} />
          <Route path="/kindness" element={<P><Kindness /></P>} />
          <Route path="/create-exchange" element={<P><CreateExchange /></P>} />
          <Route path="/join-exchange" element={<P><JoinExchange /></P>} />
          <Route path="/exchange/:id" element={<P><ExchangeDetails /></P>} />
          <Route path="/wishlist/:exchangeId" element={<P><Wishlist /></P>} />
          <Route path="/restrictions/:exchangeId" element={<P><Restrictions /></P>} />
          <Route path="/my-secret-santa/:exchangeId" element={<P><SecretReveal /></P>} />
          <Route path="/gift-status/:exchangeId" element={<P><GiftTracking /></P>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
