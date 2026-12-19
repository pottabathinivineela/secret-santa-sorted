/**
 * Static festive CONTENT (wishes, facts, quiz, kind acts). This is editorial copy, not user data.
 * Facts are widely documented; keep them modest and sourced if you add more.
 */
export const WISHES = [
  'Wishing you a Christmas full of warmth and people who love you.',
  'May your season be gentle, bright and full of small joys.',
  'May someone remember you today, and may you remember someone too.',
  'Wishing you peace in your heart and laughter around your table.',
  'May the kindness you give find its way back to you.',
  'Here is to good company, good food and good news.',
  'Wishing you rest, wonder and a little bit of magic.',
  'May this Christmas bring hope for the year ahead.',
];
export const FUN_FACTS = [
  'The word "Christmas" comes from "Christ\'s Mass", from the Old English Cristes mæsse.',
  'In Mexico, Las Posadas re-enact the journey of Mary and Joseph over nine nights, from 16 to 24 December.',
  'In the Philippines, Simbang Gabi is a series of nine early-morning Masses before Christmas, and star-shaped parol lanterns decorate many homes.',
  'In Sweden, St. Lucia\'s Day on 13 December is marked with candlelit processions and saffron buns.',
  'Ethiopian Orthodox Christians celebrate Christmas, called Genna, on 7 January.',
  'The first commercially produced Christmas card was commissioned in London in 1843 by Henry Cole.',
  'Dresden\'s Striezelmarkt is one of Germany\'s oldest Christmas markets, with roots going back to 1434.',
  'The poinsettia, a Christmas favourite, is native to Mexico.',
  'Saint Nicholas, a 4th-century bishop of Myra in what is now Turkey, is the historical inspiration for Santa Claus.',
  'In the Netherlands, Sinterklaas brings gifts on the evening of 5 December.',
];
export const GIFT_TIPS = [
  'A handwritten note adds a personal touch to any gift.',
  'Check the wishlist first, then add one small surprise that shows you paid attention.',
  'Wrapping with care makes even a simple gift feel special.',
  'Ship early if your recipient lives in another city. Delays are the most common gift problem.',
  'Stay inside the budget. Thoughtful beats expensive.',
];
export const KINDNESS_ACTS = [
  { id: 'call-a-friend', title: 'Call someone you have not spoken to in a while', detail: 'Five honest minutes can mean a lot.' },
  { id: 'write-a-note', title: 'Write a thank-you note by hand', detail: 'Tell someone exactly what they changed for you.' },
  { id: 'thank-someone', title: 'Thank someone who usually goes unthanked', detail: 'The delivery person, the guard, the cleaner.' },
  { id: 'check-on-neighbour', title: 'Check in on a neighbour', detail: 'Especially anyone who may be spending the season alone.' },
  { id: 'share-a-meal', title: 'Share a meal or a treat', detail: 'Invite someone, or drop something over.' },
  { id: 'donate-warm-clothes', title: 'Donate warm clothes you no longer need', detail: 'Local shelters and charities often collect them in winter.' },
  { id: 'donate-food', title: 'Donate food or support a food drive', detail: 'Choose a local organisation you trust.' },
  { id: 'listen-fully', title: 'Listen without interrupting', detail: 'Put the phone down and just listen.' },
  { id: 'forgive-small', title: 'Let go of a small grudge', detail: 'Forgiveness is a gift to yourself as well.' },
  { id: 'pay-compliment', title: 'Give a sincere compliment', detail: 'Make it specific and true.' },
  { id: 'help-carry', title: 'Offer practical help', detail: 'Carry something, run an errand, fix a small thing.' },
  { id: 'volunteer-hour', title: 'Give an hour of your time', detail: 'Volunteer, mentor, or simply help a friend with a task.' },
];
export const ENCOURAGE = {
  created: ['Your exchange is live. Now invite your people.', 'Wonderful. Someone is going to feel remembered this Christmas.'],
  joined: ['You\'re in! Add your wishlist next.', 'Welcome to the exchange.'],
  wishlist: ['Wishlist complete. Your Secret Santa will thank you.', 'Lovely. That makes gift-shopping so much easier for someone.'],
  restrictions: ['Saved privately. Only the matching system uses this.', 'All set. Your choices stay private.'],
  drawn: ['The draw is done. Everyone can now reveal their person.', 'Magic made. Assignments are sealed and private.'],
  status: ['Progress saved. Thank you for being thoughtful.', 'Nice. One step closer to a happy surprise.'],
  delivered: ['Delivered! Someone is about to have a lovely day.', 'Gift delivered. That is real kindness.'],
  ornament: ['Ornament hung. Small kindnesses add up.', 'Beautiful. The tree glows a little brighter.'],
  wall: ['Your wish is on the wall. Thank you for the kind words.'],
};
export const MILESTONES = { ornament: { 1: 'Your first kindness ornament. A beautiful start.', 5: 'Five acts of kindness. Your tree is shining.', 10: 'Ten acts of kindness. You are spreading real warmth.', 25: 'Twenty-five acts of kindness. Remarkable.' } };
export const LUCKY = [
  ...WISHES.map((t) => ({ kind: 'Message', text: t })),
  ...KINDNESS_ACTS.slice(0, 8).map((a) => ({ kind: 'Challenge', text: `${a.title}. ${a.detail}` })),
  ...FUN_FACTS.map((t) => ({ kind: 'Fun fact', text: t })),
];
export const QUIZ = [
  { q: 'According to the Gospel of Matthew, which gifts did the Magi bring?', a: ['Gold, frankincense and myrrh', 'Silver, spices and silk', 'Gold, wheat and oil', 'Frankincense, wine and salt'], c: 0, why: 'Matthew 2 names gold, frankincense and myrrh.' },
  { q: 'Which two Gospels contain the nativity narratives?', a: ['Matthew and Luke', 'Mark and John', 'Luke and John', 'Mark and Matthew'], c: 0, why: 'Only Matthew and Luke tell the story of Jesus\'s birth in detail.' },
  { q: 'The word "Christmas" comes from which phrase?', a: ['Christ\'s Mass', 'Christ\'s Mast', 'Holy Night', 'Chris Mass'], c: 0, why: 'It developed from the Old English Cristes mæsse.' },
  { q: 'Las Posadas, nine nights of processions before Christmas, are most associated with which country?', a: ['Mexico', 'Norway', 'Japan', 'Egypt'], c: 0, why: 'Las Posadas run from 16 to 24 December in Mexico and parts of Latin America.' },
  { q: 'Simbang Gabi, a series of nine pre-dawn Masses, is a tradition of which country?', a: ['The Philippines', 'Portugal', 'Canada', 'Kenya'], c: 0, why: 'Simbang Gabi is a much-loved Filipino Christmas custom.' },
  { q: 'St. Lucia\'s Day, with candle crowns on 13 December, is celebrated in which country?', a: ['Sweden', 'Spain', 'Brazil', 'Ireland'], c: 0, why: 'Sweden marks Lucia with candlelit processions.' },
  { q: 'On which date do Ethiopian Orthodox Christians celebrate Christmas (Genna)?', a: ['7 January', '25 December', '6 December', '1 January'], c: 0, why: 'The Ethiopian Orthodox Church follows a different calendar, so Genna falls on 7 January.' },
  { q: 'Which historical figure inspired the story of Santa Claus?', a: ['Saint Nicholas', 'Saint Francis', 'Saint George', 'Saint Patrick'], c: 0, why: 'Nicholas was a 4th-century bishop of Myra known for generosity.' },
  { q: 'The poinsettia, a Christmas favourite, is native to which country?', a: ['Mexico', 'Finland', 'Italy', 'India'], c: 0, why: 'The poinsettia originates in Mexico.' },
  { q: 'In which city was the first commercially produced Christmas card sent in 1843?', a: ['London', 'Paris', 'Vienna', 'New York'], c: 0, why: 'Henry Cole commissioned it in London.' },
];
