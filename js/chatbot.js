// A small, rule-based chat partner for the demo. Each guide replies in their own
// voice, reads what you typed (keywords), remembers the last place it suggested,
// and recommends from its own picks. No AI service or network calls involved.
import { PLACES } from './data.js?v=20261209b';

const VOICE = {
  rahul: { hey: 'Arre, hello Rhea!', yes: 'Bilkul!', sign: ' 🌶️' },
  alex: { hey: 'Hey hey, Rhea!', yes: 'Absolutely!', sign: ' 🌊' },
  neha: { hey: 'Sat Sri Akal, Rhea!', yes: 'Haanji!', sign: ' 🙏' },
  priya: { hey: 'Hi Rhea!', yes: 'Yay!', sign: ' 🍰' },
  tarun: { hey: 'Yo Rhea!', yes: 'Done deal!', sign: ' 🔥' },
  aiswarya: { hey: 'Heyy Rhea!', yes: 'Love it!', sign: ' 🌱' },
};
const voiceOf = g => VOICE[g.id] || { hey: 'Hi Rhea!', yes: 'Sure!', sign: '' };

// What to order at each place
const DISH = {
  laverona: 'the wood-fired pizza, and save room for the panna cotta',
  jpnagar: 'a masala dosa at the corner stall, then work your way down the bhajji carts',
  punjabi: 'sarson da saag with makki di roti and a tall glass of lassi',
  karims: 'the mutton korma, and finish with shahi tukda',
  parathe: 'a stuffed paratha fried in desi ghee (the rabri one if you’re brave)',
  cafeturtle: 'the lemon tart, with a book from their shelves',
};
// Words that point at a specific place
const PLACE_WORDS = [
  ['laverona', /verona|pizza|italian/], ['jpnagar', /j\.?\s?p\.?\s?nagar|food street|dosa|bhajj?i/],
  ['punjabi', /punjabi|dhaba|saag|lassi/], ['karims', /karim|korma|mughlai/],
  ['parathe', /parath|gali/], ['cafeturtle', /turtle|cafe|tart/],
];

const R = {
  confused: /\b(what idea|what do you mean|what\?|huh|confus\w*|didn'?t get|don'?t (get|understand)|makes no sense|what are you talking|which (place|idea|list))\b/,
  thanks: /\b(thanks?|thank you|thx|ty|appreciate)\b/,
  bye: /\b(bye|see (you|ya)|cya|good ?night|ttyl)\b/,
  fee: /\b(charge|charges|fees?|your rate|per hour|hourly|how much (do|for|would) you|cost to hire|price to hire)\b/,
  about: /\b(who are you|about (you|yourself)|tell me about you|how long have you|your favou?rite|where are you from|yourself)\b/,
  more: /\b(tell me more|more about|details?|what'?s it like|vibe|atmosphere|ambien\w*|menu|what (should|do) i order|what to order|what to get)\b/,
  where: /\b(how far|distance|address|directions?|maps?|located|location|where is it|how do i get)\b/,
  book: /\b(free|available|availability|book|hire|join me|take me|come with|weekend|saturday|sunday|tomorrow|tonight|slot|meet( up)?|plan a)\b/,
  yes: /^(yes|yeah|yep|yup|sure|ok(ay)?|sounds (good|great)|perfect|great|cool|deal|done|let'?s do it|let'?s go|awesome|nice)\b/,
  no: /^(no|nah|nope|not really|maybe not)\b/,
  greet: /^(hi+|hey+|hello+|hola|namaste|yo|heya|hii+|good (morning|afternoon|evening))\b/,
  rec: /\b(recommend\w*|suggest\w*|where should|any (good|place|spot)s?|try|best|must|eat|food|hungry|craving|place|spot|go to|options?|else|another|other|nearby|favou?rites?)\b/,
  nonveg: /\b(non.?veg|chicken|mutton|meat|kebabs?|biryani|fish|seafood|eggs?)\b/,
  veg: /\b(veg|vegetarian|vegan|plant.?based|no meat|jain)\b/,
  sweet: /\b(sweets?|desserts?|cakes?|tarts?|ice ?cream|mithai|chocolate|sugar)\b/,
  spicy: /\b(spic\w*|hot|chil+i\w*|heat)\b/,
  cheap: /\b(cheap\w*|budget|affordable|inexpensive|low cost|pocket|price|cost|expensive|how much)\b/,
  date: /\b(date night|date|romantic|anniversary|partner|boyfriend|girlfriend|special)\b/,
  group: /\b(family|friends|group|kids|parents|gang|team)\b/,
  quick: /\b(quick|fast|late night|midnight|snacks?)\b/,
};

const pick = (arr, n) => arr[n % arr.length];
const firstSentences = (s, max = 170) => {
  const parts = s.match(/[^.!?]+[.!?]+/g) || [s];
  let out = '';
  for (const p of parts) { if ((out + p).length > max && out) break; out += p; }
  return out.trim();
};
const inr = n => '₹' + n.toLocaleString('en-IN');

function detect(text) {
  const t = text.toLowerCase().replace(/[’']/g, "'").trim();
  const f = {};
  for (const [k, re] of Object.entries(R)) f[k] = re.test(t);
  if (f.nonveg) f.veg = false;
  f.placeId = (PLACE_WORDS.find(([, re]) => re.test(t)) || [])[0];
  f.short = t.split(/\s+/).length <= 3;
  f.cheaper = /cheaper|less expensive|lower/.test(t);
  return f;
}

function candidates(g, f, ctx) {
  const own = g.picks.map(id => PLACES.find(p => p.id === id)).filter(Boolean);
  let list = [...own, ...PLACES.filter(p => !g.picks.includes(p.id))];
  if (ctx.veg || f.veg) list = list.filter(p => p.veg);
  if (f.nonveg) list = list.filter(p => !p.veg).concat(list.filter(p => p.veg && p.tags.includes('Street Food')));
  if (f.sweet) list = list.filter(p => p.tags.includes('Sweet Tooth') || p.id === 'laverona');
  if (f.spicy) list = list.filter(p => p.tags.some(t => /Street|Mughlai|Punjabi/.test(t)) || p.type === 'Street Food');
  if (f.date) list = list.filter(p => p.tags.some(t => /Date|Fancy|Cafe/.test(t)));
  if (f.group) list = list.filter(p => p.sections.includes('family'));
  if (f.quick) list = list.filter(p => p.tags.includes('Street Food'));
  if (f.cheap) {
    const last = PLACES.find(p => p.id === ctx.lastPlace);
    if (f.cheaper && last) list = list.filter(p => p.price < last.price);
    list = [...list].sort((a, b) => a.price - b.price);
  }
  return list;
}

function why(f) {
  if (f.sweet) return 'For something sweet';
  if (f.spicy) return 'If you want some heat';
  if (f.cheap) return 'Easy on the wallet';
  if (f.date) return 'For a date night';
  if (f.group) return 'Perfect for a group';
  if (f.quick) return 'For something quick';
  if (f.veg) return 'Fully veg-friendly';
  if (f.nonveg) return 'For the meat lovers';
  return null;
}

/** Returns { text, place?, action? } and updates ctx in place. */
export function replyFor(g, userText, ctx) {
  const v = voiceOf(g), f = detect(userText);
  ctx.n = (ctx.n || 0) + 1; ctx.shown ||= [];
  const first = g.name.split(' ')[0];
  const lastPlace = PLACES.find(p => p.id === ctx.lastPlace);
  const say = (intent, text, extra = {}) => { ctx.lastIntent = intent; return { text, ...extra }; };

  const recommend = () => {
    let list = candidates(g, f, ctx);
    const fresh = list.filter(p => !ctx.shown.includes(p.id));
    if (f.cheaper && !list.length && lastPlace) {
      return say('rec', `${lastPlace.name} is already the best value I know around here, about ${inr(lastPlace.price)} for two. Want to go there?`, { place: lastPlace.id });
    }
    const p = (fresh.length ? fresh : list)[0];
    if (!p) return say('rec', `Hmm, nothing on my list fits that exactly. Tell me a little more: sweet, spicy, veg or budget?`);
    ctx.shown.push(p.id); ctx.lastPlace = p.id;
    const reason = why(f);
    const opener = pick(['Okay, here’s my pick.', 'You’ll love this one.', 'Trust me on this one.', 'Got just the place.'], ctx.n);
    const mine = g.picks.includes(p.id) ? ' It’s one of my personal favourites.' : '';
    return say('rec', `${opener} ${reason ? reason + ': ' : ''}${p.name} in ${p.area}. Get ${DISH[p.id]}. Around ${inr(p.price)} for two.${mine}`, { place: p.id });
  };

  // a place mentioned by name becomes the topic
  if (f.placeId && !f.rec) { ctx.lastPlace = f.placeId; }
  const topic = PLACES.find(p => p.id === ctx.lastPlace);

  if (f.confused) {
    return say('confused', topic && ctx.lastIntent === 'rec'
      ? `Sorry, I should’ve been clearer! I meant ${topic.name}: ${DISH[topic.id]}. Want details, or something different?`
      : `Sorry, I got ahead of myself there 😅 Let’s start fresh: what are you in the mood for? Sweet, spicy, veg or easy on the wallet?`, topic ? { place: topic.id } : {});
  }
  if (f.thanks && !f.book && !f.rec) return say('thanks', `Anytime, Rhea! Enjoy every bite.${v.sign}`);
  if (f.bye) return say('bye', `Catch you soon! Message me whenever you’re hungry.${v.sign}`);
  if (f.fee) {
    return say('fee', `I charge ${inr(g.rate)} an hour. Most food trails take 2 to 3 hours, so roughly ${inr(g.rate * 2)} to ${inr(g.rate * 3)}. Food is paid separately at each stop.`, { action: 'book' });
  }
  if (f.about) {
    const fav = PLACES.find(p => p.id === g.picks[0]);
    return say('about', `${g.bio} I’ve done ${g.achievements[0][2]} so far, and my all-time favourite is ${fav.name}.`, { place: fav.id });
  }
  if ((f.more || (f.placeId && !f.rec && !f.book && !f.where)) && topic) {
    const rv = topic.recommendedBy[0];
    const by = rv.guide === g.id ? 'I always say' : 'Fellow guides say';
    return say('more', `${topic.name} is a ${topic.type.toLowerCase()} rated ${topic.rating}★ by ${topic.reviews}+ people. ${by}: “${firstSentences(rv.text)}”`, { place: topic.id });
  }
  if (f.where) {
    if (!topic) return say('where', `Which place are you thinking of? Ask me for a suggestion first and I’ll send you the pin.`);
    return say('where', `${topic.name} is in ${topic.city}. Tap the card below and hit “View on Maps” for directions.`, { place: topic.id });
  }
  if (f.book) {
    const start = topic && ctx.lastIntent !== 'book' ? ` We can start at ${topic.name} and walk it off after.` : '';
    return say('book', `${v.yes} I’m usually free evenings and weekends.${start} Pick a date on my calendar below, it’s ${inr(g.rate)}/hr.`, { action: 'book' });
  }
  if (f.rec || f.veg || f.nonveg || f.sweet || f.spicy || f.cheap || f.date || f.group || f.quick) return recommend();
  if (f.greet && f.short) {
    const again = ctx.greeted; ctx.greeted = true;
    return say('greet', again
      ? `Hey again! What can I help you find?`
      : `${v.hey} What are you craving today? I can suggest a spot, or we can plan a whole food trail together.${v.sign}`);
  }
  if (f.yes) {
    if (ctx.lastIntent === 'rec' || ctx.lastIntent === 'more') return say('book', `${v.yes} Want me to come along? Pick a slot on my calendar and I’ll plan the route.`, { action: 'book' });
    if (ctx.lastIntent === 'book' || ctx.lastIntent === 'fee') return say('book', `Great, tap below to lock in a date and I’ll take it from there.`, { action: 'book' });
    return recommend();
  }
  if (f.no) return say('no', `No worries! What sounds better: something sweet, something spicy, or easy on the wallet?`);
  if (f.thanks) return say('thanks', `Anytime, Rhea!${v.sign}`);
  return say('fallback', pick([
    `I’m best with food questions! Ask me where to eat, what to order, or when I’m free to join you.`,
    `Not sure I followed, but I’m all ears. Craving anything in particular: sweet, spicy, veg or budget?`,
  ], ctx.n));
}

/** Up to three quick replies that make sense right now. */
export function suggestionsFor(g, ctx, asked = []) {
  const byIntent = {
    rec: ['Tell me more about it', 'Something cheaper?', 'Can you take me there?'],
    more: ['Can you take me there?', 'How do I get there?', 'Any other favourites?'],
    where: ['Can you take me there?', 'Any other favourites?', 'Thanks!'],
    book: ['How much do you charge?', 'What should I order there?', 'Thanks!'],
    fee: ['Sounds good!', 'What should I try first?', 'Something sweet?'],
    about: ['What should I try first?', 'Are you free this weekend?', 'How much do you charge?'],
    thanks: ['Any other favourites?', 'Are you free this weekend?', 'Bye!'],
    bye: ['What should I try first?', 'Something spicy 🌶️'],
  };
  const pool = ['What should I try first?', 'Something sweet?', 'Any veg spots?', 'Something spicy 🌶️', 'Budget options?', 'Are you free this weekend?', 'Tell me about yourself', 'How much do you charge?'];
  const want = [...(byIntent[ctx.lastIntent] || []), ...pool];
  const seen = new Set(asked.slice(-4).map(s => s.toLowerCase()));
  return [...new Set(want)].filter(s => !seen.has(s.toLowerCase())).slice(0, 3);
}

/** How long the guide "types" before replying, in ms. */
export const typingTime = text => Math.min(2400, 700 + text.length * 14);
