export const CATEGORIES = ['Books', 'Tech', 'Home', 'Fashion', 'Food', 'Stationery', 'Games', 'Beauty', 'Experiences', 'Other'];
export const PRIORITIES = ['High', 'Medium', 'Low'];
export const GIFT_STEPS = ['Not Started', 'Gift Selected', 'Purchased', 'Wrapped', 'Delivered'];

/** SAMPLE ideas only. No AI service is connected. Later: Lambda + Amazon Bedrock. */
const SAMPLES = {
  Books: ['A hardcover journal with a bookmark', 'A clip-on book light'], Tech: ['Braided charging cable set', 'Compact desk organiser'],
  Home: ['Hand-poured soy candle', 'Small ceramic planter'], Fashion: ['Soft woollen scarf', 'Canvas tote with a custom print'],
  Food: ['Local artisan chocolate box', 'Tea or coffee sampler'], Stationery: ['Gel pen set and washi tape', 'Pocket sketchbook'],
  Games: ['Travel card game', 'Mini puzzle cube'], Beauty: ['Lip balm trio', 'Hand cream gift set'],
  Experiences: ['Voucher for a café visit', 'Online class gift card'], Other: ['A handwritten note with a small treat', 'Photo print in a mini frame'],
};
export const getSampleSuggestions = (cats = []) => [...new Set((cats.length ? cats : ['Other']).flatMap((c) => SAMPLES[c] || SAMPLES.Other))].slice(0, 4);
