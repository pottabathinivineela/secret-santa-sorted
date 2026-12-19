import { motion } from 'framer-motion';
import { Music, VolumeX } from 'lucide-react';
import StoryScene from '../components/StoryScene.jsx';
import Button from '../components/Button.jsx';
import { usePrefs } from '../context/PrefsContext.jsx';

const CHAPTERS = [
  { scene: 'star', eyebrow: 'Chapter 1', title: 'A birth in Bethlehem', body: [
    'Christmas is the Christian celebration of the birth of Jesus Christ, whom Christians believe to be the Son of God. For Christians, it marks God coming among people in humility, as a child.',
    'The birth is told in two of the four Gospels. In Luke, Mary and Joseph travel to Bethlehem, Jesus is born, and shepherds hear good news of great joy. In Matthew, Magi (wise men) follow a star and bring gifts of gold, frankincense and myrrh.'] },
  { scene: 'calendar', eyebrow: 'Chapter 2', title: 'How 25 December came to be', body: [
    'The Gospels do not give a date for Jesus\'s birth. The earliest surviving evidence of Christians marking his birth on 25 December comes from Rome in the 4th century.',
    'Historians still discuss why that date was chosen, and there are several scholarly theories. What is certain is that over the centuries it became the day Christians around the world celebrate.'] },
  { scene: 'candle', eyebrow: 'Chapter 3', title: 'Light in the darkest season', body: [
    'Many Christians keep Advent, the weeks of preparation before Christmas, often marked by lighting candles. It is a season of waiting, hope and getting ready to welcome something good.',
    'In the Northern Hemisphere the season falls in the darkest part of the year, and lights, candles and gatherings have long been part of how people bring warmth into it.'] },
  { scene: 'globe', eyebrow: 'Chapter 4', title: 'One season, many traditions', body: [
    'Mexico\'s Las Posadas re-enact Mary and Joseph\'s search for shelter over nine nights. In the Philippines, Simbang Gabi gathers families for pre-dawn Masses and homes glow with star-shaped parol lanterns. Sweden marks St. Lucia\'s Day on 13 December with candlelit processions.',
    'Ethiopian Orthodox Christians celebrate Genna on 7 January, and Germany\'s Christmas markets have a history stretching back centuries. In India, Christmas is celebrated by Christian communities, notably in places such as Kerala and Goa.'] },
  { scene: 'heart', eyebrow: 'Chapter 5', title: 'Values we all share', body: [
    'Christian teaching places love, compassion, forgiveness and generosity at the heart of the season. Many people of other faiths and none also celebrate Christmas as a time for family, gratitude and kindness.',
    'Whatever it means to you, the season invites the same few things: love, kindness, generosity, hope, forgiveness, gratitude, togetherness, and giving.'] },
];

const fade = { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 0.8, ease: 'easeOut' } };

export default function Story() {
  const { prefs, set } = usePrefs();
  return (
    <div className="story-page">
      <section className="story-hero container narrow center-text">
        <p className="eyebrow">The Christmas story</p>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>Where it began, and why it still matters</motion.h1>
        <p className="lead">A short, respectful look at the history and meaning of Christmas.</p>
        <button className="chip chip-btn" onClick={() => set({ music: !prefs.music })} aria-pressed={prefs.music}>{prefs.music ? <Music size={14} /> : <VolumeX size={14} />}{prefs.music ? 'Soft music on' : 'Soft music off (tap to play)'}</button>
      </section>
      <div className="container chapters">
        {CHAPTERS.map((c, i) => (
          <motion.article key={c.title} className={`chapter ${i % 2 ? 'flip' : ''}`} {...fade}>
            <div className="chapter-art"><StoryScene kind={c.scene} /></div>
            <div className="chapter-text"><p className="eyebrow">{c.eyebrow}</p><h2>{c.title}</h2>{c.body.map((p) => <p key={p}>{p}</p>)}</div>
          </motion.article>
        ))}
      </div>
      <section className="section">
        <motion.div className="container narrow more-card" {...fade}>
          <p className="eyebrow">Christmas Is More Than Just Gifts</p>
          <h2>Make someone feel remembered.</h2>
          <p>Somewhere right now, someone is wondering whether anyone will think of them this year. A message, a call, a small gift picked with care: these tell a person they matter. The present is the smallest part of it.</p>
          <p>That is why this app exists: so that every person in your circle has someone thinking of them, and so that you have someone to think of.</p>
          <div className="btn-row center"><Button to="/create-exchange" variant="gold">Start an exchange</Button><Button to="/kindness" variant="secondary">Spread some kindness</Button></div>
        </motion.div>
      </section>
      <p className="center-text small muted container narrow">This is a brief overview based on widely accepted history and traditions. Customs vary by community; we welcome corrections.</p>
    </div>
  );
}
