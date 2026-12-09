import { USER, GUIDES, PLACES, GUIDE_REVIEWS, DEFAULT_REVIEWS, MOODS, LIKED, CHAT_SEED, CHAT_TIMES } from './data.js?v=20261209b';
import { replyFor, suggestionsFor, typingTime } from './chatbot.js?v=20261209b';
import { icon, starFill, verified, bookmarkFill, apple } from './icons.js?v=20261209b';

/* ---------------- state ---------------- */
const KEY = 'crave-demo-v1';
const DEFAULTS = () => ({
  saved: { guides: ['priya', 'tarun'], places: ['laverona', 'jpnagar', 'punjabi'] },
  veg: false, moods: [], chats: {}, unlocked: ['rahul', 'priya', 'aiswarya'], reviews: {},
  bookings: [], settings: { push: true, location: true }, spice: 0,
});
let S;
try { S = { ...DEFAULTS(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { S = DEFAULTS(); }
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

const guide = id => GUIDES.find(g => g.id === id);
const place = id => PLACES.find(p => p.id === id);
const visiblePlaces = list => (S.veg ? list.filter(p => p.veg) : list);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rupee = n => '₹ ' + n.toLocaleString('en-IN');
const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

function chatFor(id) {
  if (!S.chats[id]) {
    const t = CHAT_TIMES[id] === 'Yesterday' ? 'Yesterday' : '2:34 PM';
    S.chats[id] = (CHAT_SEED[id] || []).map(([dir, text]) => ({ dir, text, time: t }));
  }
  return S.chats[id];
}

/* ---------------- small UI pieces ---------------- */
const app = document.getElementById('app');

const statusBar = (light = false) => `
  <div class="statusbar ${light ? 'light' : ''}" aria-hidden="true"><span>9:41</span>
    <span class="sb-icons"><svg width="18" height="11" viewBox="0 0 18 11"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="6" rx="1"/><rect x="10" y="2.5" width="3" height="8.5" rx="1"/><rect x="15" y="0" width="3" height="11" rx="1"/></svg>
    <svg width="16" height="11" viewBox="0 0 16 11"><path d="M8 2.3c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8 .6C5.2.6 2.6 1.7.8 3.5L2 4.7a8.5 8.5 0 0 1 6-2.4zm0 3.4c1.4 0 2.6.5 3.6 1.4l1.2-1.2A6.8 6.8 0 0 0 8 4c-1.9 0-3.6.7-4.8 1.9l1.2 1.2c1-.9 2.2-1.4 3.6-1.4zm0 3.4c.5 0 .9.2 1.2.5L8 10.8 6.8 9.6c.3-.3.7-.5 1.2-.5z"/></svg>
    <svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="19" height="8" rx="2"/><rect x="23.5" y="4" width="1.5" height="4" rx=".7" opacity=".4"/></svg></span>
  </div>`;

const tabs = [['home', 'Home', '#/home'], ['search', 'Explore', '#/explore'], ['chat', 'Chats', '#/chats'], ['bookmark', 'Saved', '#/saved'], ['user', 'Profile', '#/profile']];
const navBar = active => `<nav class="tabbar">${tabs.map(([ic, label, href]) =>
  `<a href="${href}" class="tab ${label === active ? 'on' : ''}" ${label === active ? 'aria-current="page"' : ''}>${icon(ic, 22)}<span>${label}</span></a>`).join('')}</nav>`;

const backBtn = (cls = '') => `<button class="icon-btn back ${cls}" data-action="back" aria-label="Back">${icon('back', 22)}</button>`;
const vegToggle = () => `<label class="veg"><span>Veg Mode</span><button class="switch ${S.veg ? 'on' : ''}" role="switch" aria-checked="${S.veg}" data-action="veg" aria-label="Veg mode"></button></label>`;
const chips = (list, max = 3) => {
  const shown = list.slice(0, max), more = list.length - max;
  return shown.map(t => `<span class="chip">${esc(t)}</span>`).join('') + (more > 0 ? `<span class="chip">+${more}</span>` : '');
};
const saveBtn = (kind, id, cls = '') => {
  const on = S.saved[kind].includes(id);
  return `<button class="save-btn ${cls}" data-action="save" data-kind="${kind}" data-id="${id}" aria-pressed="${on}" aria-label="${on ? 'Remove from saved' : 'Save'}">${bookmarkFill(on)}</button>`;
};
const avatar = (g, size, badge = 18) => `<span class="avatar" style="--s:${size}px"><img src="${g.photo}" alt="">${verified(badge)}</span>`;
const rating = (r, cls = '') => `<span class="rating ${cls}">${r}${starFill(12)}</span>`;
const sectionHead = (title, extra = '') => `<div class="sec-head"><h2>${title}${extra}</h2></div>`;
const viewMore = href => `<div class="view-more"><a href="${href}">View More</a></div>`;
const locationHead = (light = false) => `
  <button class="loc ${light ? 'light' : ''}" data-action="toast" data-msg="Location switching is coming soon">
    ${icon('pin', 22, 'pin')}<span><b>${USER.location.name} ${icon('chevDown', 16)}</b><small>${USER.location.sub}</small></span>
  </button>`;

const guideTile = g => `
  <article class="tile">
    <a class="cover-link" href="#/guide/${g.id}" aria-label="${esc(g.name)}"></a>
    ${saveBtn('guides', g.id, 'corner')}
    <div class="tile-avatar">${avatar(g, 76)}</div>
    <h3>${esc(g.name)}</h3>
    <div class="meta"><span>${esc(g.city)}</span>${rating(g.rating)}</div>
    <div class="chips">${chips(g.tags, 2)}</div>
  </article>`;

const placeTile = p => `
  <article class="tile place">
    <a class="cover-link" href="#/place/${p.id}" aria-label="${esc(p.name)}"></a>
    <div class="tile-img"><img src="${p.photo}" alt="">${saveBtn('places', p.id, 'on-img')}</div>
    <h3>${esc(p.name)}</h3>
    <div class="meta"><span>${esc(p.area)}</span>${rating(p.rating)}</div>
    <div class="chips">${chips(p.tags, 2)}</div>
  </article>`;

const guideRow = g => `
  <article class="row-card">
    <a class="cover-link" href="#/guide/${g.id}" aria-label="${esc(g.name)}"></a>
    ${avatar(g, 96, 22)}
    <div class="row-body">
      <div class="row-title"><h3>${esc(g.name)}</h3>${rating(g.rating, 'muted')}</div>
      <div class="row-sub">${icon('pin', 12)} ${esc(g.city)}</div>
      <div class="chips">${chips(g.tags, 2)}</div>
      <p class="bio">${esc(g.bio)}</p>
      <div class="row-actions"><a class="btn sm" href="#/chat/${g.id}">Chat</a><a class="btn sm ghost" href="#/book/${g.id}">Hire</a></div>
    </div>
    ${saveBtn('guides', g.id, 'corner')}
    <span class="row-chev">${icon('chevRight', 16)}</span>
  </article>`;

const placeRow = p => `
  <article class="row-card place">
    <a class="cover-link" href="#/place/${p.id}" aria-label="${esc(p.name)}"></a>
    <img class="row-img" src="${p.photo}" alt="">
    <div class="row-body">
      <h3>${esc(p.name)}</h3>
      <div class="row-sub">${rating(p.rating, 'muted')} <span>${esc(p.city)}</span></div>
      <div class="chips small">${chips(p.tags, 3)}</div>
      <div class="price">${rupee(p.price)} for 2</div>
      <div class="row-actions"><a class="btn xs" href="${mapsUrl(p)}" target="_blank" rel="noopener">View on Maps</a><a class="btn xs ghost" href="#/table/${p.id}">Book Table</a></div>
    </div>
    ${saveBtn('places', p.id, 'corner')}
    <span class="row-chev">${icon('chevRight', 16)}</span>
  </article>`;

const mapsUrl = p => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${p.name} ${p.city}`);

const stars = (n, size = 14) => Array.from({ length: 5 }, (_, i) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" fill="${i < n ? '#FF8800' : 'none'}" stroke="#FF8800" stroke-width="2" stroke-linejoin="round"/></svg>`).join('');

const reviewCard = (r, img) => `
  <article class="review">
    <div class="review-head">
      ${img ? `<img class="rv-img" src="${img}" alt="">` : `<span class="rv-img initials">${esc(r.name[0])}</span>`}
      <div><div class="rv-top"><b>${esc(r.name)}</b><small>${esc(r.when)}</small></div>
      <div class="rv-stars"><span role="img" aria-label="${r.stars} out of 5 stars">${stars(r.stars)}</span><span class="chip">${esc(r.tag)}</span></div></div>
    </div>
    <p>“${esc(r.text)}”</p>
  </article>`;

const statRow = list => `<div class="stats">${list.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>`;

/* ---------------- screens ---------------- */
const screens = {};

screens.opening = () => ({
  cls: 'opening',
  html: `${statusBar()}<button class="splash" data-go="#/welcome" data-replace aria-label="Open Crave"><img src="assets/logo-full.svg" alt="Crave" width="197" height="165"></button>`,
  after() { this._t = setTimeout(() => location.hash === '#/' || location.hash === '' ? go('#/welcome', true) : 0, 1800); },
});

screens.welcome = () => ({
  cls: 'welcome warm-grad',
  html: `${statusBar()}<div class="welcome-body">
    <img class="mark" src="assets/mark.svg" alt="" width="114" height="109">
    <h1>Welcome to Crave</h1><p>Eat with someone who gets it.</p>
    <a class="btn lg" href="#/login">Get Started</a>
    <button class="link-btn" data-action="soon">Register as a Food Guide</button></div>`,
});

const authTabs = which => `
  <div class="seg" data-on="${which}"><a href="#/login" data-replace class="${which === 'login' ? 'on' : ''}">Login</a><a href="#/signup" data-replace class="${which === 'signup' ? 'on' : ''}">Sign Up</a></div>`;
const socialBtns = `<div class="or"><span>or</span></div>
  <button class="btn outline" data-action="social">${apple} Continue with Apple</button>
  <button class="btn outline" data-action="social"><img src="assets/google.svg" alt="" width="16" height="15"> Continue with Google</button>`;
const field = (label, type = 'text', name = '', auto = '') => `<label class="field"><span>${label}</span><input type="${type}" name="${name}" ${auto ? `autocomplete="${auto}"` : ''} required></label>`;

screens.login = () => ({
  cls: 'auth',
  html: `${statusBar()}<div class="auth-body">
    <img class="logo-sm" src="assets/logo-small.svg" alt="Crave" width="102" height="33">
    <h1 class="auth-title">Welcome Back</h1>${authTabs('login')}
    <form data-form="login" novalidate>
      ${field('Email / Phone Number', 'text', 'id', 'username')}${field('Password', 'password', 'pw', 'current-password')}
      <a class="forgot" href="#/forgot">Forgot Password?</a>
      <p class="demo-note">Demo app: any email and password will work.</p>
      <button class="btn lg block" type="submit">Let’s get you craving!</button>
    </form>${socialBtns}</div>`,
});

screens.signup = () => ({
  cls: 'auth',
  html: `${statusBar()}<div class="auth-body">
    <img class="logo-sm" src="assets/logo-small.svg" alt="Crave" width="102" height="33">
    <h1 class="auth-title">Create your account</h1>${authTabs('signup')}
    <form data-form="signup" novalidate>
      ${field('First Name', 'text', 'fn', 'given-name')}${field('Last Name', 'text', 'ln', 'family-name')}
      ${field('Email / Phone Number', 'text', 'id', 'username')}${field('New Password', 'password', 'pw', 'new-password')}
      ${field('Confirm New Password', 'password', 'pw2', 'new-password')}
      <button class="btn lg block" type="submit">Submit</button>
    </form>${socialBtns}</div>`,
});

const forgotShell = (inner, withBack = true) => `${statusBar()}<div class="auth-body forgot-body">
  <div class="forgot-top">${withBack ? `<button class="icon-btn back" data-action="back" aria-label="Back">${icon('back', 22)}</button>` : ''}<img class="logo-sm" src="assets/logo-small.svg" alt="Crave" width="102" height="33"></div>
  ${inner}</div>`;

screens.forgot = step => {
  if (step === 'otp') return {
    cls: 'auth', html: forgotShell(`<img class="lock" src="assets/lock-q.svg" alt="" width="54" height="71"><h1 class="auth-title">Forgot your password?</h1>
      <form data-form="otp" novalidate><span class="field-label">Enter OTP</span>
      <div class="otp">${Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" maxlength="1" ${i === 0 ? 'autocomplete="one-time-code"' : ''} aria-label="Digit ${i + 1}">`).join('')}</div>
      <button class="btn lg block" type="submit">Submit</button></form>
      <button class="link-btn muted" data-action="toast" data-msg="A new code is on its way (demo)">Resend OTP</button>`),
  };
  if (step === 'new') return {
    cls: 'auth', html: forgotShell(`<img class="lock" src="assets/lock-q.svg" alt="" width="54" height="71"><h1 class="auth-title">Forgot your password?</h1>
      <form data-form="newpw" novalidate>${field('Enter New Password', 'password', 'pw', 'new-password')}${field('Confirm New Password', 'password', 'pw2', 'new-password')}
      <button class="btn lg block" type="submit">Submit</button></form>`, false),
  };
  if (step === 'done') return {
    cls: 'auth', html: forgotShell(`<img class="lock" src="assets/lock-ok.svg" alt="" width="54" height="71"><h1 class="auth-title">Password successfully<br>generated</h1>
      <button class="btn lg block" data-action="back">Go back to login</button>`, false),
  };
  return {
    cls: 'auth', html: forgotShell(`<img class="lock" src="assets/lock-q.svg" alt="" width="54" height="71"><h1 class="auth-title">Forgot your password?</h1>
      <form data-form="forgot" novalidate>${field('Enter your Registered email', 'email', 'email', 'email')}
      <button class="btn lg block" type="submit">Get OTP</button></form>
      <button class="link-btn muted" data-action="back">← Back to login</button>`),
  };
};

screens.mood = () => ({
  cls: 'mood warm-grad',
  html: `${statusBar()}<div class="mood-body">
    <h1>Hi <em>${USER.first}</em>, pick your mood today.</h1>
    <p>Let us know how you’re feeling so we can match you with the perfect food guide/restaurant.</p>
    <div class="mood-list">${MOODS.map(m => `<label class="mood-item"><input type="checkbox" value="${esc(m)}" ${S.moods.includes(m) ? 'checked' : ''}><span class="box">${icon('check', 14)}</span>${esc(m)}</label>`).join('')}</div>
    <button class="btn lg block" data-action="mood-submit">Submit</button>
    <a class="skip" href="#/home" data-replace>Skip this step ${icon('skip', 16)}</a></div>`,
});

screens.home = () => {
  const featured = GUIDES.filter(g => g.featured), near = GUIDES.filter(g => g.near);
  const recs = visiblePlaces(PLACES).slice(0, 3);
  const rahul = guide('rahul'), lv = place('laverona');
  return {
    cls: 'home warm-top', nav: 'Home',
    html: `${statusBar()}<header class="home-head">${locationHead()}${vegToggle()}</header>
      <h1 class="greet">Hi <em>${USER.first}</em>, what are you craving today?</h1>
      <a class="search" href="#/explore?focus=1">${icon('search', 20)}<span>Search mood, cuisine or guide</span></a>
      ${sectionHead('Featured Food Guides', ' <small class="accent">this week</small>')}
      <div class="grid3">${featured.map(guideTile).join('')}</div>
      ${sectionHead('Food Guides Near You')}
      <div class="grid3">${near.map(guideTile).join('')}</div>${viewMore('#/guides')}
      ${sectionHead('Recommended For You')}
      <div class="grid3">${recs.map(placeTile).join('')}</div>${viewMore('#/restaurants')}
      ${sectionHead('Continue Exploring')}
      <div class="stack">${guideRow(rahul)}${S.veg && !lv.veg ? '' : placeRow(lv)}</div>
      <section class="promo">
        <div><h2>Share your Food expertise</h2><p>Know amazing food spots?<br>Join us as our food guide.</p>
        <button class="btn xs" data-action="soon">Register as a Food Guide</button></div>
        <img src="assets/img/guide-mascot.jpg" alt="">
      </section>`,
  };
};

const listHeader = title => `<header class="bar">${backBtn()}${vegToggle()}</header>
  <div class="title-row"><h1>${title}</h1><button class="pill" data-action="sort">Filter ${icon('chevDown', 14)}</button></div>`;

screens.guides = () => ({
  cls: 'list', nav: 'Home',
  html: `${statusBar()}${listHeader('Find Your Food Guide')}<div class="stack" data-sortable="guides">${sortList(GUIDES, 'guides').map(guideRow).join('')}</div>`,
});
screens.restaurants = () => ({
  cls: 'list', nav: 'Home',
  html: `${statusBar()}${listHeader('Recommended For You')}<div class="stack" data-sortable="places">${sortList(visiblePlaces(PLACES), 'places').map(placeRow).join('') || emptyVeg()}</div>`,
});
const emptyVeg = () => `<p class="empty">No places match Veg Mode yet.</p>`;
let sortMode = 'default';
const sortList = list => (sortMode === 'rating' ? [...list].sort((a, b) => b.rating - a.rating) : list);

let exploreChip = 'Trending', exploreQuery = '';
function exploreResults() {
  const q = exploreQuery.trim().toLowerCase();
  const matchG = g => !q || [g.name, g.city, ...g.tags, g.bio].join(' ').toLowerCase().includes(q);
  const matchP = p => !q || [p.name, p.city, p.type, ...p.tags].join(' ').toLowerCase().includes(q);
  let gs = GUIDES.filter(matchG), ps = visiblePlaces(PLACES).filter(matchP);
  if (exploreChip === 'Nearby') { gs = gs.filter(g => g.city === 'Bangalore'); ps = ps.filter(p => /Bangalore|Whitefield/.test(p.city)); }
  if (exploreChip === 'Price') ps = [...ps].sort((a, b) => a.price - b.price);
  if (exploreChip === 'Trending') gs = [...gs].sort((a, b) => b.reviews - a.reviews);
  if (exploreChip === 'New') { gs = [...gs].reverse(); ps = [...ps].reverse(); }
  const sec = (title, list, href) => list.length ? `${sectionHead(title)}<div class="grid3">${list.map(placeTile).join('')}</div>${href ? viewMore(href) : ''}` : '';
  return q
    ? `${gs.length ? `${sectionHead('Guides')}<div class="grid3">${gs.map(guideTile).join('')}</div>` : ''}
       ${sec('Places', ps)}${!gs.length && !ps.length ? `<p class="empty">Nothing found for “${esc(exploreQuery)}”.<br>Try “street food” or “Italian”.</p>` : ''}`
    : `${sectionHead('Top Guides in Town')}<div class="grid3">${gs.slice(0, 3).map(guideTile).join('')}</div>${viewMore('#/guides')}
       ${sec('Hidden Gems you Missed', ps.filter(p => p.sections.includes('hidden')).slice(0, 3), '#/restaurants')}
       ${sec('For Family nights', ps.filter(p => p.sections.includes('family')).slice(0, 3))}
       ${sec('Authentic Local Eats', ps.filter(p => p.sections.includes('local')).slice(0, 3))}`;
}
function updateExplore() {
  const box = app.querySelector('#explore-results'); if (!box) return;
  box.innerHTML = exploreResults();
  if (!reduceMotion.matches) box.animate([{ opacity: .4, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' });
}
screens.explore = params => {
  const chip = (name, ic, label = name) => `<button class="fchip ${exploreChip === name ? 'on' : ''}" data-action="chip" data-chip="${name}">${icon(ic, 16)}${label}</button>`;
  return {
    cls: 'explore', nav: 'Explore',
    html: `${statusBar()}<header class="bar">${backBtn()}<h1 class="bar-title">Explore</h1>${vegToggle()}</header>
      <label class="search input">${icon('search', 20)}<input type="search" placeholder="Search mood, cuisine or guide" value="${esc(exploreQuery)}" data-input="explore" aria-label="Search" enterkeyhint="search">${icon('filter', 18, 'muted')}</label>
      <div class="fchips">${chip('Trending', 'trending')}${chip('Nearby', 'pin')}${chip('Price', 'tag', 'Price: ₹-₹₹₹')}${chip('New', 'plusBox')}</div>
      <div id="explore-results">${exploreResults()}</div>`,
    after() { if (params.get('focus')) setTimeout(() => app.querySelector('[data-input=explore]')?.focus({ preventScroll: true }), 320); },
  };
};

const chatIds = () => [...new Set(Object.keys(CHAT_SEED).concat(Object.keys(S.chats)))].filter(guide);
screens.chats = () => {
  const unique = chatIds();
  return {
    cls: 'chats', nav: 'Chats',
    html: `${statusBar()}<header class="bar shadow">${backBtn()}<h1 class="bar-title">Chats</h1><button class="pill" data-action="toast" data-msg="Filters are coming soon">Filter ${icon('chevDown', 14)}</button></header>
      <ul class="chat-list">${unique.map(id => {
        const g = guide(id), msgs = chatFor(id), last = msgs[msgs.length - 1];
        const unread = id === 'priya' && !S.readPriya;
        return `<li><a href="#/chat/${id}">${avatar(g, 50, 16)}<div class="cl-body"><div class="cl-top"><b>${esc(g.name)}</b><small>${last ? esc(last.time) : ''}</small></div>
          <div class="cl-msg">${last && last.dir === 'out' ? `<span class="ticks">${icon('doubleCheck', 16)}</span>` : ''}<span>${last ? esc(last.text) : 'Say hi!'}</span>${unread ? '<i class="badge">1</i>' : ''}</div></div></a></li>`;
      }).join('')}</ul>
      <button class="closed" data-action="toast" data-msg="No closed conversations yet">Tap for closed conversations</button>`,
  };
};

screens.chat = id => {
  const g = guide(id) || GUIDES[0];
  if (id === 'priya') { S.readPriya = true; save(); }
  if (!S.unlocked.includes(g.id)) return screens.unlock(g);
  const msgs = chatFor(g.id);
  return {
    cls: 'chat',
    html: `${statusBar(true)}<header class="chat-head">${backBtn('light')}<a href="#/guide/${g.id}" class="ch-who">${avatar(g, 43, 14)}<span><h1 class="ch-name">${esc(g.name)}</h1><small>Online</small></span></a>
      <a class="icon-btn light" href="#/book/${g.id}" aria-label="Book a slot">${icon('calendar', 22)}</a></header>
      <div class="msgs" id="msgs">${msgs.map(m => bubble(m)).join('')}</div>
      <div class="chat-foot"><div class="quick" id="quick" data-id="${g.id}">${quickChips(g)}</div>
      <form class="composer" data-form="chat" data-id="${g.id}">
        <button type="button" class="icon-btn" data-action="toast" data-msg="Attachments are coming soon" aria-label="Attach">${icon('clip', 20)}</button>
        <input name="m" placeholder="Type your message..." autocomplete="off" enterkeyhint="send" aria-label="Message">
        <button class="send" type="submit" aria-label="Send">${icon('send', 18)}</button></form></div>`,
    after() { const m = document.getElementById('msgs'); m.scrollTop = m.scrollHeight; },
  };
};
const bubble = (m, isNew = false) => {
  const p = m.place && place(m.place), g = m.action === 'book' && guide(m.guide);
  const card = p ? `<a class="bubble-card" href="#/place/${p.id}"><img src="${p.photo}" alt=""><span><b>${esc(p.name)}</b><small>${esc(p.area)} · ${rupee(p.price)} for 2</small></span>${icon('chevRight', 16)}</a>`
    : g ? `<a class="bubble-card action" href="#/book/${g.id}"><span class="bc-ic">${icon('calendar', 18)}</span><span><b>Book ${esc(g.name.split(' ')[0])}</b><small>${rupee(g.rate)}/hr · pick a date</small></span>${icon('chevRight', 16)}</a>` : '';
  return `<div class="bubble ${m.dir} ${isNew ? 'new' : ''}" ${m.mid ? `data-mid="${m.mid}"` : ''}><p>${esc(m.text)}</p>${card}<small>${esc(m.time)}</small></div>`;
};
const botCtx = id => ((S.bot ||= {})[id] ||= {});
const quickChips = g => suggestionsFor(g, botCtx(g.id), chatFor(g.id).filter(m => m.dir === 'out').map(m => m.text))
  .map(t => `<button type="button" class="qchip" data-action="quick" data-text="${esc(t)}">${esc(t)}</button>`).join('');

function sendChat(id, text) {
  const g = guide(id), msgs = chatFor(id);
  msgs.push({ dir: 'out', text, time: now() }); save();
  const box = document.getElementById('msgs'), quick = document.getElementById('quick');
  box.insertAdjacentHTML('beforeend', bubble(msgs[msgs.length - 1], true));
  if (quick) quick.classList.add('hide');
  scrollMsgs();
  const r = replyFor(g, text, botCtx(id));
  const reply = { mid: Date.now().toString(36), dir: 'in', text: r.text, place: r.place, action: r.action, guide: r.action ? id : undefined, time: now() };
  msgs.push(reply); save(); // saved right away so leaving the chat doesn't lose the reply
  // only animate the reply in if we're still in this chat and it isn't on screen already
  const here = () => { const b = location.hash === '#/chat/' + id && document.getElementById('msgs'); return b && !b.querySelector(`[data-mid="${reply.mid}"]`) ? b : null; };
  setTimeout(() => {
    const b = here(); if (!b) return;
    b.insertAdjacentHTML('beforeend', '<div class="bubble in typing new" aria-label="typing"><p><i></i><i></i><i></i></p></div>'); scrollMsgs();
  }, 450);
  setTimeout(() => {
    const b = here(); if (!b) return;
    b.querySelector('.typing')?.remove(); b.insertAdjacentHTML('beforeend', bubble(reply, true));
    const q = document.getElementById('quick');
    if (q) { q.innerHTML = quickChips(g); q.classList.remove('hide'); }
    scrollMsgs();
  }, 450 + typingTime(r.text));
}

screens.unlock = g => ({
  cls: 'unlock-screen',
  html: `${statusBar()}<header class="bar">${backBtn()}<h1 class="bar-title">Chat with ${esc(g.name.split(' ')[0])}</h1></header>
    <div class="center-card">${avatar(g, 110, 26)}<h2>${esc(g.name)}</h2>
    <p>Unlock a chat to plan your food trail together. Ask anything, get personal picks, then hire ${esc(g.name.split(' ')[0])} to join you.</p>
    <button class="btn lg block" data-action="unlock" data-id="${g.id}">Unlock Chat <small>for only ₹49</small></button>
    <p class="demo-note">Demo app: no payment is taken.</p></div>`,
});

const achIcon = { legend: 'trophy', gem: 'eyeOff', spice: 'sparkle', host: 'users' };

screens.guide = id => {
  const g = guide(id) || GUIDES[0];
  const reviews = [...(S.reviews[g.id] || []), ...(GUIDE_REVIEWS[g.id] || DEFAULT_REVIEWS)];
  const picks = visiblePlaces(g.picks.map(place));
  return {
    cls: 'detail guide-page', nav: 'Home',
    html: `<div class="hero dark">${statusBar(true)}<header class="bar">${backBtn('light')}${locationHead(true)}</header>
      <div class="hero-guide">${avatar(g, 112, 26)}<div><h1>${esc(g.name)}</h1><p>${esc(g.city)}</p>${rating(g.rating, 'light')}<span class="light-sub">(${g.reviews}+ reviews)</span></div>${saveBtn('guides', g.id, 'hero-save')}</div>
      <p class="hero-bio">${esc(g.bio)}</p><div class="match">${icon('sparkle', 14)} ${esc(g.match)}</div></div>
      <div class="pad">
      ${sectionHead('Food Preferences')}<div class="chips big">${g.tags.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>
      ${sectionHead('Achievements')}<div class="ach">${g.achievements.map(([k, t, s]) => `<div class="ach-${k}">${icon(achIcon[k], 20)}<div><b>${esc(t)}</b><small>${esc(s)}</small></div></div>`).join('')}</div>
      ${picks.length ? sectionHead('My Top Picks') + `<div class="stack">${picks.map(pickRow).join('')}</div>` : ''}
      <div class="sec-head row"><h2>Recent Reviews</h2><a class="pill grey" href="#/rate/guide/${g.id}">${icon('plus', 12)} Add Yours</a></div>
      <div class="stack">${reviews.map(r => reviewCard(r, r.mine ? USER.photo : 'assets/img/dhaba.jpg')).join('')}</div>
      ${sectionHead('Social Proof')}${statRow(g.stats)}</div>`,
    overlay: sheet(S.unlocked.includes(g.id) ? `<b>Chat or hire ${esc(g.name.split(' ')[0])}</b>` : `<b>Unlock Chat</b> <small>for only ₹49</small>`,
      `<button class="btn lg block" data-action="unlock" data-id="${g.id}"><b>${S.unlocked.includes(g.id) ? 'Open Chat' : 'Unlock Chat'}</b> ${S.unlocked.includes(g.id) ? '' : '<small>for only ₹49</small>'}</button>
      <a class="btn lg block ghost" href="#/book/${g.id}"><b>Hire to join</b> <small>₹${g.rate}/hr</small></a>`),
    after: sheetAfter,
  };
};
const pickRow = p => `<article class="row-card pick"><a class="cover-link" href="#/place/${p.id}" aria-label="${esc(p.name)}"></a>
  <img class="row-img" src="${p.photo}" alt=""><div class="row-body"><h3>${esc(p.name)}</h3><div class="row-sub">${esc(p.type)}</div>${rating(p.rating, 'muted')}<div class="price">${rupee(p.price)} for 2</div></div>
  ${saveBtn('places', p.id, 'corner')}<span class="row-chev">${icon('chevRight', 16)}</span></article>`;

const sheet = (closedHtml, openHtml) => `
  <div class="sheet" data-sheet>
    <button class="sheet-handle" data-action="sheet" aria-expanded="false" aria-label="Show options">${icon('chevUp', 22)}</button>
    <div class="fold fold-closed"><div><div class="sheet-collapsed" data-action="sheet">${closedHtml}</div></div></div>
    <div class="fold fold-open"><div><div class="sheet-open">${openHtml}</div></div></div>
  </div>`;
function sheetAfter() {
  const sh = app.querySelector('[data-sheet]');
  if (!sh) return;
  // swipe up / down on the sheet
  let y0 = null;
  sh.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  sh.addEventListener('touchend', e => {
    if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null;
    if (dy < -30) setSheet(true); else if (dy > 30) setSheet(false);
  });
}
function setSheet(open) {
  const sh = app.querySelector('[data-sheet]'); if (!sh) return;
  sh.classList.toggle('open', open);
  const h = sh.querySelector('.sheet-handle');
  h.setAttribute('aria-expanded', open); h.setAttribute('aria-label', open ? 'Hide options' : 'Show options');
}

screens.place = id => {
  const p = place(id) || PLACES[0];
  return {
    cls: 'detail place-page', nav: 'Home',
    html: `<div class="hero photo" style="background-image:linear-gradient(rgba(0,0,0,.2),rgba(0,0,0,.6)),url('${p.photo}')">${statusBar(true)}<header class="bar">${backBtn('light')}${locationHead(true)}${saveBtn('places', p.id, 'hero-save')}</header>
      <div class="hero-place"><h1>${esc(p.name)}</h1><p>${esc(p.city)}</p>${rating(p.rating, 'light')}<span class="light-sub">(${p.reviews}+ reviews)</span></div></div>
      <div class="pad">
      ${sectionHead('Specialities')}<div class="chips big">${p.tags.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>
      ${sectionHead('Recommended By')}<div class="stack">${p.recommendedBy.map(r => { const g = guide(r.guide); return `<a href="#/guide/${g.id}" class="plain">${reviewCard({ ...r, name: g.name }, g.photo)}</a>`; }).join('')}
        ${(S.reviews['place:' + p.id] || []).map(r => reviewCard(r, USER.photo)).join('')}</div>
      <div class="sec-head row"><h2>Gallery</h2><a class="pill grey" href="#/rate/place/${p.id}">${icon('plus', 12)} Add Review</a></div>
      <div class="gallery">${p.gallery.map(src => `<img src="${src}" alt="">`).join('')}</div>
      ${sectionHead('Social Proof')}${statRow(p.stats)}</div>`,
    overlay: sheet('<b>Plan your visit</b>',
      `<a class="btn lg block" href="${mapsUrl(p)}" target="_blank" rel="noopener"><b>View on Maps</b></a><a class="btn lg block ghost" href="#/table/${p.id}"><b>Book a Table</b></a>`),
    after: sheetAfter,
  };
};

/* ---- booking ---- */
// Guides can be booked on several separate days, each with its own time slot.
// Tables are a single visit: one date, one time.
let cal = { y: 2025, m: 0, sel: null, days: {}, multi: false, key: null };
const DEFAULT_SLOT = { fh: 6, fm: '00', fa: 'PM', th: 7, tm: '30', ta: 'PM' };
function resetCal(key, multi) { const d = new Date(); cal = { y: d.getFullYear(), m: d.getMonth(), sel: null, days: {}, multi, key, last: null }; }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const toHours = (h, m, ap) => (+h % 12) + (ap === 'PM' ? 12 : 0) + +m / 60;
const slotHours = s => Math.max(0, toHours(s.th, s.tm, s.ta) - toHours(s.fh, s.fm, s.fa));
const fmtTime = (h, m, ap) => `${h}:${m} ${ap}`;
const fmtDay = key => new Date(key).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtHrs = h => `${+h.toFixed(2)} ${h === 1 ? 'hr' : 'hrs'}`;
const sortedDays = () => Object.keys(cal.days).sort((a, b) => new Date(a) - new Date(b));

// Note: design shows Sunday-first headings; use Sunday-first math to match.
function calendarSun() {
  const first = new Date(cal.y, cal.m, 1), start = first.getDay();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(cal.y, cal.m, i - start + 1), inMonth = d.getMonth() === cal.m;
    const key = d.toDateString(), sel = cal.multi ? key in cal.days : cal.sel === key, past = d < today, ok = inMonth && !past;
    cells.push(`<button type="button" class="day ${inMonth ? '' : 'out'} ${past && inMonth ? 'past' : ''} ${key === today.toDateString() ? 'today' : ''} ${sel ? 'sel' : ''}" ${ok ? `data-action="day" data-d="${key}"` : 'disabled tabindex="-1"'} aria-pressed="${sel}" aria-label="${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}">${d.getDate()}</button>`);
  }
  const atStart = cal.y === today.getFullYear() && cal.m === today.getMonth();
  return `<div class="cal"><div class="cal-head"><button type="button" data-action="month" data-dir="-1" aria-label="Previous month" ${atStart ? 'disabled' : ''}>${icon('chevLeft', 26)}</button>
    <b>${MONTHS[cal.m]} &nbsp;${cal.y}</b><button type="button" data-action="month" data-dir="1" aria-label="Next month">${icon('chevRight', 26)}</button></div>
    <div class="dow">${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => `<span>${d}</span>`).join('')}</div>
    <div class="days">${cells.join('')}</div></div>`;
}
const hourOpts = h => Array.from({ length: 12 }, (_, i) => i + 1).map(v => `<option ${v === +h ? 'selected' : ''}>${v}</option>`).join('');
const minOpts = m => ['00', '15', '30', '45'].map(v => `<option ${v === m ? 'selected' : ''}>${v}</option>`).join('');
const apOpts = ap => ['AM', 'PM'].map(v => `<option ${v === ap ? 'selected' : ''}>${v}</option>`).join('');
const timeSel = (name, h, m, ap) => `<div class="time"><select name="${name}h" aria-label="${name} hour">${hourOpts(h)}</select>
  <span>:</span><select name="${name}m" aria-label="${name} minutes">${minOpts(m)}</select>
  <select name="${name}a" aria-label="${name} AM or PM">${apOpts(ap)}</select></div>`;
const slotSel = (key, w, h, m, ap) => `<div class="time"><select data-day="${key}" data-part="${w}h" aria-label="${w === 'f' ? 'From' : 'To'} hour">${hourOpts(h)}</select>
  <span>:</span><select data-day="${key}" data-part="${w}m" aria-label="${w === 'f' ? 'From' : 'To'} minutes">${minOpts(m)}</select>
  <select data-day="${key}" data-part="${w}a" aria-label="${w === 'f' ? 'From' : 'To'} AM or PM">${apOpts(ap)}</select></div>`;

function slotsHtml(newKey) {
  const keys = sortedDays();
  if (!keys.length) return `<p class="slots-hint">${icon('calendar', 16)} Tap one or more dates above. Each day gets its own time slot.</p>`;
  return `<div class="slots-head"><b>${keys.length} ${keys.length === 1 ? 'day' : 'days'} selected</b>${keys.length > 1 ? '<button type="button" class="link-sm" data-action="same-time">Use first time for all</button>' : ''}</div>
    ${keys.map(k => { const sl = cal.days[k], h = slotHours(sl); return `
    <div class="slot ${k === newKey ? 'new' : ''} ${h ? '' : 'invalid'}" data-slot="${k}">
      <div class="slot-top"><b>${fmtDay(k)}</b><span class="slot-hrs">${h ? fmtHrs(h) : 'Check times'}</span>
        <button type="button" class="slot-x" data-action="day" data-d="${k}" aria-label="Remove ${fmtDay(k)}">${icon('x', 14)}</button></div>
      <div class="slot-times"><span>From</span>${slotSel(k, 'f', sl.fh, sl.fm, sl.fa)}<span>To</span>${slotSel(k, 't', sl.th, sl.tm, sl.ta)}</div>
    </div>`; }).join('')}`;
}

function hoursFrom(f) {
  const t = p => toHours(f.get(p + 'h'), f.get(p + 'm'), f.get(p + 'a'));
  return Math.max(0, t('to') - t('from'));
}

screens.book = (id, isTable) => {
  const subject = isTable ? place(id) : guide(id);
  if (!subject) return screens.home();
  const key = (isTable ? 't:' : 'g:') + id;
  if (cal.key !== key) resetCal(key, !isTable);
  return {
    cls: 'book',
    html: `${statusBar()}<header class="bar">${backBtn()}<h1 class="bar-title">${isTable ? 'Book a Table' : 'Book Your Slots'}</h1></header>
      <a class="book-who" href="#/${isTable ? 'place' : 'guide'}/${subject.id}">${isTable ? `<img class="sq" src="${subject.photo}" alt="">` : avatar(subject, 80, 20)}<b>${esc(subject.name)}</b></a>
      <form data-form="book" data-id="${subject.id}" data-table="${isTable ? 1 : ''}">
      ${isTable ? '' : '<p class="cal-tip">Pick as many days as you like. You can set different hours for each day.</p>'}
      <div id="cal">${calendarSun()}</div>
      ${isTable ? `<div class="times"><label>From</label>${timeSel('from', 6, '00', 'PM')}<label>To</label>${timeSel('to', 7, '30', 'PM')}</div>
        <label class="party">Guests <select name="guests">${[1, 2, 3, 4, 5, 6, 8, 10].map(n => `<option ${n === 2 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`
        : `<div id="slots" class="slots">${slotsHtml()}</div>
        <div class="bill"><div><span>Food Guide Charges <small>(per hour)</small></span><b>₹ ${subject.rate}</b></div>
        <div><span>Days Selected</span><b id="ndays">0</b></div>
        <div><span>Total Time <small>(all days)</small></span><b id="hrs">0 Hrs</b></div></div>
        <div class="total"><span>Total <small>(to pay)</small></span><b id="total">₹ 0</b></div>`}
      <p class="form-err" id="book-err" role="alert"></p>
      <button class="btn lg block" type="submit">${isTable ? 'Confirm Table' : 'Confirm & Pay'}</button>
      ${isTable ? '' : '<p class="demo-note center">Demo app: no payment is taken.</p>'}</form>`,
    after() { updateBill(); },
  };
};
function updateBill() {
  const f = app.querySelector('[data-form=book]'); if (!f || f.dataset.table) return;
  const g = guide(f.dataset.id), keys = sortedDays();
  const h = keys.reduce((sum, k) => sum + slotHours(cal.days[k]), 0);
  const set = (sel, txt) => { const el = app.querySelector(sel); if (el.textContent !== txt) { el.textContent = txt; if (!reduceMotion.matches) el.animate([{ transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); } };
  set('#ndays', String(keys.length));
  set('#hrs', `${+h.toFixed(2)} Hrs`);
  set('#total', '₹ ' + Math.round(g.rate * h).toLocaleString('en-IN'));
}
function redrawBooking(newKey) {
  app.querySelector('#cal').innerHTML = calendarSun();
  const sl = app.querySelector('#slots'); if (sl) sl.innerHTML = slotsHtml(newKey);
  app.querySelector('#book-err').textContent = '';
  updateBill();
}

const bookingWho = (b, subj, size) => b.table ? `<img class="sq ${size > 100 ? '' : 'sm'}" src="${subj.photo}" alt="">` : avatar(subj, size, size > 100 ? 26 : 16);
screens.booked = idx => {
  const b = S.bookings[+idx]; if (!b) return screens.bookings();
  const subj = b.table ? place(b.id) : guide(b.id);
  return {
    cls: 'booked',
    html: `${statusBar()}<header class="bar">${backBtn()}</header>
      <a class="book-who big" href="#/${b.table ? 'place' : 'guide'}/${subj.id}">${bookingWho(b, subj, 110)}<b>${esc(subj.name)}</b></a>
      <div class="confirm-card"><span class="ok">${icon('check', 36)}</span><h2>${b.table ? 'Table Reserved' : 'Booking Confirmed'}</h2>
      ${b.slots?.length > 1
        ? `<p><b>${esc(subj.name)}</b> will see you on ${b.slots.length} days:</p>
           <ul class="slot-list">${b.slots.map(x => `<li><em>${esc(x.date)}</em><span>${esc(x.time)} – ${esc(x.until)}</span></li>`).join('')}</ul>`
        : `<p>${b.table ? `Your table for ${b.guests} at <b>${esc(subj.name)}</b> is set for` : `<b>${esc(subj.name)}</b> will see you on`}<br><em>${esc(b.date)}</em> at <em>${esc(b.time)}</em>${b.until && !b.table ? ` until <em>${esc(b.until)}</em>` : ''}</p>`}
      ${b.total ? `<div class="paid"><span>Total${b.hours ? ` <small>(${fmtHrs(b.hours)})</small>` : ''}</span><b>${rupee(b.total)}</b></div>` : ''}</div>
      <button class="btn lg block narrow" data-action="toast" data-msg="Reminder set for ${esc(b.date)}">Send Reminder</button>
      <a class="link-btn muted" href="#/home" data-fade>Back to Home</a>`,
  };
};
screens.bookings = () => {
  const list = S.bookings.map((b, i) => ({ ...b, i, subj: b.table ? place(b.id) : guide(b.id) })).filter(b => b.subj).reverse();
  return {
    cls: 'bookings', nav: 'Profile',
    html: `${statusBar()}<header class="bar">${backBtn()}<h1 class="bar-title">My Bookings</h1></header>
      <div class="stack">${list.length ? list.map(b => `
        <article class="row-card booking"><a class="cover-link" href="#/booked/${b.i}" aria-label="${esc(b.subj.name)} booking"></a>
          ${bookingWho(b, b.subj, 56)}<div class="row-body"><h3>${esc(b.subj.name)}</h3>
          <div class="row-sub">${icon('calendar', 12)} ${esc(b.date)} · ${esc(b.time)}${b.slots?.length > 1 ? ` <span class="more-days">+${b.slots.length - 1} more ${b.slots.length > 2 ? 'days' : 'day'}</span>` : ''}</div>
          <span class="status">${b.table ? `Table for ${b.guests}` : 'Food guide'} · Upcoming</span></div>
          <span class="row-chev">${icon('chevRight', 16)}</span></article>`).join('')
        : `<div class="empty"><p>No bookings yet.</p><p>Hire a food guide or reserve a table and it will show up here.</p><a class="btn lg" href="#/guides">Find a Food Guide</a></div>`}</div>`,
  };
};

let rateState = { stars: 0, liked: '' };
screens.rate = (kind, id) => {
  const subj = kind === 'place' ? place(id) : guide(id);
  if (!subj) return screens.home();
  return {
    cls: 'rate',
    html: `${statusBar()}<header class="bar">${backBtn()}<h1 class="bar-title">${kind === 'place' ? 'Rate this Place' : 'Rate your Food Guide'}</h1></header>
      <div class="rate-who">${kind === 'place' ? `<img class="sq lg" src="${subj.photo}" alt="">` : avatar(subj, 116, 28)}<h2>${esc(subj.name)}</h2></div>
      <form data-form="rate" data-kind="${kind}" data-id="${subj.id}">
      <div class="rate-stars" role="radiogroup" aria-label="Rating">${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" aria-checked="${rateState.stars === n}" aria-label="${n} star${n > 1 ? 's' : ''}" data-action="star" data-n="${n}">${stars(0, 40).split('</svg>')[0]}</svg></button>`).join('')}</div>
      <label class="field-label" for="liked">What you liked best?</label>
      <div class="dd"><select id="liked" name="liked"><option value="">Select one</option>${LIKED.map(l => `<option>${l}</option>`).join('')}</select>${icon('chevDown', 18)}</div>
      <label class="field-label" for="cmt">Add comment</label>
      <textarea id="cmt" name="c" rows="4" placeholder="Write something here..."></textarea>
      <p class="form-err" id="rate-err" role="alert"></p>
      <button class="btn lg block" type="submit">Submit</button></form>`,
    after() { rateState = { stars: 0 }; paintStars(); },
  };
};
function paintStars() {
  app.querySelectorAll('[data-action=star]').forEach(b => {
    const on = +b.dataset.n <= rateState.stars;
    b.querySelector('path').setAttribute('fill', on ? '#FF8800' : 'none');
    b.setAttribute('aria-checked', +b.dataset.n === rateState.stars);
  });
}

screens.saved = which => {
  const guidesTab = which === 'guides';
  const list = guidesTab ? S.saved.guides.map(guide).filter(Boolean) : visiblePlaces(S.saved.places.map(place).filter(Boolean));
  return {
    cls: 'saved', nav: 'Saved',
    html: `${statusBar()}<h1 class="page-title">Saved Picks</h1>
      <div class="seg big" data-on="${guidesTab ? 'signup' : 'login'}"><a href="#/saved" data-replace class="${guidesTab ? '' : 'on'}">Restaurants</a><a href="#/saved/guides" data-replace class="${guidesTab ? 'on' : ''}">Food Guides</a></div>
      <div class="title-row slim">${vegToggle()}<button class="pill" data-action="sort">Filter ${icon('chevDown', 14)}</button></div>
      <div class="stack">${list.length ? sortList(list).map(guidesTab ? guideRow : placeRow).join('')
        : `<p class="empty">Nothing saved yet. Tap the ${bookmarkFill(false, 14)} on any ${guidesTab ? 'guide' : 'restaurant'} to keep it here.</p>`}</div>`,
  };
};

screens.profile = () => {
  const spice = [1, 2, 3].map(n => `<button class="chili ${S.spice >= n ? 'on' : ''}" data-action="spice" data-n="${n}" aria-label="Spice level ${n}" aria-pressed="${S.spice >= n}"><img src="assets/chili.svg" alt=""></button>`).join('');
  const sw = k => `<button class="switch orange ${S.settings[k] ? 'on' : ''}" role="switch" aria-checked="${S.settings[k]}" data-action="setting" data-k="${k}" aria-label="${k}"></button>`;
  const moods = S.moods.length ? S.moods : ['Spicy & Bold'];
  const upcoming = S.bookings.length;
  return {
    cls: 'profile', nav: 'Profile',
    html: `<div class="profile-hero">${statusBar(true)}<header class="bar"><button class="icon-btn back light" data-action="back" aria-label="Back">${icon('back', 22)}</button><h1 class="bar-title light">Profile</h1></header>
      <div class="me-card"><img src="${USER.photo}" alt=""><div><div class="me-name"><b>${USER.first} ${USER.last}</b>${rating(USER.rating, 'muted small')}</div>
      <p>${icon('pin', 14)} ${USER.city}</p><span class="badge-dark">${icon('sparkle', 12)} ${USER.badge}</span></div>
      <button class="icon-btn edit" data-action="toast" data-msg="Profile editing is coming soon" aria-label="Edit profile">${icon('pencil', 14)}</button></div></div>
      <div class="pad">
      ${sectionHead('Food Preferences')}
      <div class="card prefs"><h3>Current Mood</h3><div class="chips">${moods.map(m => `<span class="chip">${esc(m)}</span>`).join('')}</div>
        <h3>Favourite Cuisines</h3><div class="chips"><span class="chip">Italian</span><span class="chip">Mexican</span><span class="chip">Mediterranean</span></div>
        <h3>Dietary Restrictions</h3><div class="chips"><span class="chip">Vegetarian-Friendly</span><span class="chip">Gluten-Free</span></div>
        <h3>Spice Tolerance</h3><div class="spice">${spice}</div></div>
      ${sectionHead('My Activity')}
      <div class="card list-card">
        <a href="#/chats"><span class="li-ic">${icon('chat', 18)}</span><span><b>My Chats</b><small>${chatIds().length} active conversations</small></span>${icon('chevRight', 18)}</a>
        <a href="#/bookings"><span class="li-ic">${icon('calendar', 18)}</span><span><b>Bookings</b><small>${upcoming ? `${upcoming} upcoming` : 'No upcoming bookings'}</small></span>${icon('chevRight', 18)}</a>
        <a href="#/saved"><span class="li-ic">${icon('bookmark', 18)}</span><span><b>Saved Picks</b><small>${S.saved.places.length} restaurants &amp; ${S.saved.guides.length} guides</small></span>${icon('chevRight', 18)}</a></div>
      ${sectionHead('Your Crave Journey')}
      <div class="journey">${statRow([['8', 'Guides Hired'], ['23', 'Restaurants Visited'], ['4.9', 'Avg. Rating']])}</div>
      ${sectionHead('Settings')}
      <div class="card list-card">
        <div class="li">${icon('bell', 20)}<span><b>Push Notifications</b></span>${sw('push')}</div>
        <div class="li">${icon('pin', 20)}<span><b>Location Access</b></span>${sw('location')}</div>
        <button class="li" data-action="toast" data-msg="More languages are coming soon">${icon('globe', 20)}<span><b>Language</b></span><small class="end">English</small>${icon('chevRight', 18)}</button></div>
      ${sectionHead('Help &amp; Support')}
      <div class="card list-card">
        <button class="li" data-action="toast" data-msg="FAQ is coming soon">${icon('help', 20)}<span><b>FAQ &amp; Support</b></span>${icon('chevRight', 18)}</button>
        <button class="li" data-action="toast" data-msg="Thanks for the love! 🧡">${icon('starLine', 20)}<span><b>Rate the App</b></span>${icon('chevRight', 18)}</button></div>
      ${sectionHead('Account')}
      <div class="card list-card"><button class="li" data-action="soon"><span class="li-ic plain">${icon('users', 20)}</span><span><b>Become a Food Guide</b><small>Share your expertise &amp; earn</small></span>${icon('chevRight', 18)}</button></div>
      <button class="btn danger block" data-action="signout">${icon('logout', 18)} Sign Out</button>
      <button class="btn danger block" data-action="reset">${icon('trash', 18)} Delete Account</button>
      <p class="demo-note center">Delete Account only clears this demo's saved data on your device.</p></div>`,
  };
};

/* ---------------- router & transitions ---------------- */
// Each history entry carries an index so we can tell "back" from "forward"
// and play the matching slide, and remember scroll positions per entry.
if (history.state?.idx == null) history.replaceState({ idx: 0 }, '');
let curIdx = history.state.idx;
let maxIdx = Math.max(curIdx, +sessionStorage.getItem('crave-max') || 0);
let pendingMode = null;
const scrollMem = {};
let edgeSwipeAt = 0; // iOS Safari plays its own back-swipe animation; don't double it

function go(hash, replace = false) {
  if (hash === location.hash) { route('fade'); return; }
  if (replace) { history.replaceState({ idx: curIdx }, '', hash); route('fade'); return; }
  location.hash = hash;
}
function parentOf() {
  const [, a, b, c] = (location.hash.slice(1) || '/').split('?')[0].split('/');
  return ({ chat: '#/chats', book: `#/guide/${b}`, table: `#/place/${b}`, rate: `#/${b}/${c}`, forgot: '#/login',
    login: '#/welcome', signup: '#/welcome', booked: '#/bookings', bookings: '#/profile' })[a] || '#/home';
}
function goBack() {
  if (curIdx > 0) history.back(); else go(parentOf(), true);
}

window.addEventListener('hashchange', () => {
  let idx = history.state?.idx;
  if (idx == null) { idx = ++maxIdx; history.replaceState({ idx }, ''); }
  maxIdx = Math.max(maxIdx, idx); sessionStorage.setItem('crave-max', maxIdx);
  let mode = pendingMode || (idx < curIdx ? 'back' : 'forward');
  pendingMode = null;
  if (mode === 'back' && Date.now() - edgeSwipeAt < 1200) mode = 'none';
  scrollMem[curIdx] = app.querySelector(':scope > .scroll')?.scrollTop || 0;
  curIdx = idx;
  route(mode, mode === 'back' || mode === 'none' ? scrollMem[idx] || 0 : 0);
});
document.addEventListener('touchstart', e => { if (e.touches[0].clientX < 24) edgeSwipeAt = Date.now(); }, { passive: true });

function route(mode = 'none', top = 0) {
  const raw = location.hash.slice(1) || '/';
  const [path, qs] = raw.split('?');
  const params = new URLSearchParams(qs || '');
  const [, a = '', b, c] = path.split('/');
  let s;
  switch (a) {
    case '': s = screens.opening(); break;
    case 'welcome': s = screens.welcome(); break;
    case 'login': s = screens.login(); break;
    case 'signup': s = screens.signup(); break;
    case 'forgot': s = screens.forgot(b); break;
    case 'mood': s = screens.mood(); break;
    case 'home': s = screens.home(); break;
    case 'guides': s = screens.guides(); break;
    case 'restaurants': s = screens.restaurants(); break;
    case 'explore': s = screens.explore(params); break;
    case 'chats': s = screens.chats(); break;
    case 'chat': s = screens.chat(b); break;
    case 'guide': s = screens.guide(b); break;
    case 'place': s = screens.place(b); break;
    case 'book': if (mode !== 'none') cal.key = null; s = screens.book(b, false); break;
    case 'table': if (mode !== 'none') cal.key = null; s = screens.book(b, true); break;
    case 'booked': s = screens.booked(b); break;
    case 'bookings': s = screens.bookings(); break;
    case 'rate': s = screens.rate(b, c); break;
    case 'saved': s = screens.saved(b); break;
    case 'profile': s = screens.profile(); break;
    default: s = screens.home();
  }
  render(s, mode, top);
}

const EASE = 'cubic-bezier(.32,.72,0,1)';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current, activeAnims = [], animToken = 0;
function render(s, mode = 'none', top = 0) {
  clearTimeout(current?._t);
  // a new navigation mid-transition: finish the old one instantly
  activeAnims.forEach(a => a.cancel()); activeAnims = []; animToken++;
  app.querySelectorAll(':scope > .leaving').forEach(g => g.remove());
  app.classList.remove('pushing', 'nav-under');
  const animate = mode !== 'none' && !reduceMotion.matches && !document.hidden && current;
  const sharedNav = !!(current?.nav && s.nav);
  let ghost;
  if (animate) {
    // Keep the outgoing screen on screen as a "ghost" layer while the new one moves in.
    const oldScroll = app.querySelector(':scope > .scroll'), st = oldScroll?.scrollTop || 0;
    ghost = document.createElement('div');
    ghost.className = app.className + ' leaving';
    ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
    ghost.append(...app.childNodes);
    if (sharedNav) ghost.querySelector(':scope > .tabbar')?.remove();
    ghost.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    app.append(ghost);
    if (oldScroll) oldScroll.scrollTop = st; // moving nodes resets scroll; put it back
  }
  current = s;
  app.className = 'screen ' + (s.cls || '');
  const html = `<div class="scroll">${s.html}</div>${s.overlay || ''}${s.nav ? navBar(s.nav) : ''}`;
  if (ghost) { ghost.insertAdjacentHTML('beforebegin', html); } else app.innerHTML = html;
  const sc = app.querySelector(':scope > .scroll');
  sc.scrollTop = top;
  s.after?.call(s);
  if (!ghost) return;

  const incoming = [...app.children].filter(el => el !== ghost && !(sharedNav && el.classList.contains('tabbar')));
  const anims = activeAnims, token = animToken;
  const run = (el, frames, opts) => anims.push(el.animate(frames, { easing: EASE, fill: 'both', ...opts }));
  app.classList.toggle('nav-under', mode === 'back' && !sharedNav);
  if (mode === 'forward') {
    ghost.classList.add('under');
    run(ghost, [{ transform: 'none', filter: 'brightness(1)' }, { transform: 'translateX(-28%)', filter: 'brightness(.9)' }], { duration: 420 });
    incoming.forEach(el => run(el, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 420 }));
    app.classList.add('pushing');
  } else if (mode === 'back') {
    ghost.classList.add('over');
    run(ghost, [{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 380 });
    incoming.forEach(el => run(el, [{ transform: 'translateX(-28%)', filter: 'brightness(.9)' }, { transform: 'none', filter: 'brightness(1)' }], { duration: 380 }));
  } else {
    ghost.classList.add('over');
    run(ghost, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-out' });
    incoming.forEach(el => run(el, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 40 }));
  }
  const finish = () => {
    if (token !== animToken) return;
    animToken++; ghost.remove(); activeAnims = [];
    anims.forEach(a => a.cancel());
    app.classList.remove('pushing', 'nav-under');
  };
  Promise.all(anims.map(a => a.finished)).then(finish, () => {});
  setTimeout(finish, 700); // safety net if the tab is backgrounded mid-animation
}
function refresh(soft = true) { // re-render the current route in place, keeping scroll
  const top = app.querySelector(':scope > .scroll')?.scrollTop || 0;
  route('none', top);
  if (soft && !reduceMotion.matches) app.querySelector(':scope > .scroll')?.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
}

/* ---------------- toast & modal ---------------- */
function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.getElementById('phone').appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2400);
}
function comingSoon() {
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="soon-t"><h2 id="soon-t">Coming Soon!</h2>
    <p>We're cooking up something special.<br>The option to register as a Food Guide will be <b>introduced in Part 2</b> of this project.</p>
    <p>For now, we’re focused on giving food lovers like you the best experience possible.</p>
    <p class="accent"><em>Stay tuned, your guide era is just around the corner!</em></p></div>
    <button class="modal-close">Tap anywhere to go back</button>`;
  const close = () => { m.classList.add('closing'); document.removeEventListener('keydown', onKey); setTimeout(() => m.remove(), 200); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  m.addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.getElementById('phone').appendChild(m);
  m.querySelector('.modal-close').focus();
}

/* ---------------- form helpers ---------------- */
function formError(f, msg, bad = []) {
  let p = f.querySelector('.form-err');
  if (!p) { p = document.createElement('p'); p.className = 'form-err'; p.setAttribute('role', 'alert'); f.querySelector('[type=submit]').before(p); }
  p.textContent = msg;
  bad.forEach(i => i.classList.add('invalid'));
  bad[0]?.focus();
  if (!reduceMotion.matches) f.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], { duration: 280 });
  return false;
}
function requireFields(f) {
  const empty = [...f.querySelectorAll('input[required]')].filter(i => !i.value.trim());
  return empty.length ? formError(f, 'Please fill in the highlighted fields.', empty) : true;
}
function passwordsMatch(f) {
  const a = f.elements.pw, b = f.elements.pw2;
  if (a.value.length < 6) return formError(f, 'Use at least 6 characters for your password.', [a]);
  if (a.value !== b.value) return formError(f, 'The two passwords don’t match.', [b]);
  return true;
}

/* ---------------- events ---------------- */
document.addEventListener('click', e => {
  // close the slide-up sheet when tapping outside it
  const openSheet = app.querySelector('.sheet.open');
  if (openSheet && !e.target.closest('.sheet')) setSheet(false);

  const goEl = e.target.closest('[data-go]');
  if (goEl) { go(goEl.dataset.go, goEl.hasAttribute('data-replace')); return; }

  const a = e.target.closest('a[href^="#/"]');
  if (a && !e.defaultPrevented) {
    const href = a.getAttribute('href');
    if (href === location.hash) { // tapping the tab you're already on scrolls to top
      e.preventDefault();
      app.querySelector(':scope > .scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (a.hasAttribute('data-replace')) { e.preventDefault(); go(href, true); return; }
    if (a.closest('.tabbar') || a.hasAttribute('data-fade')) pendingMode = 'fade';
    return;
  }

  const el = e.target.closest('[data-action]');
  if (!el) return;
  const { action, id } = el.dataset;
  switch (action) {
    case 'back': goBack(); break;
    case 'veg': {
      S.veg = !S.veg; save();
      app.querySelectorAll('[data-action=veg]').forEach(b => { b.classList.toggle('on', S.veg); b.setAttribute('aria-checked', S.veg); });
      setTimeout(() => refresh(), 180); // let the switch finish sliding first
      toast(S.veg ? 'Veg Mode on: showing vegetarian-friendly places' : 'Veg Mode off');
      break;
    }
    case 'save': {
      e.preventDefault(); e.stopPropagation();
      const list = S.saved[el.dataset.kind]; const i = list.indexOf(id);
      if (i >= 0) list.splice(i, 1); else list.push(id);
      save();
      const on = list.includes(id);
      app.querySelectorAll(`[data-action=save][data-kind=${el.dataset.kind}][data-id="${id}"]`).forEach(b => {
        b.innerHTML = bookmarkFill(on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Remove from saved' : 'Save');
        if (!reduceMotion.matches) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
      });
      if (location.hash.startsWith('#/saved') && !on) {
        const card = el.closest('article');
        const done = () => refresh(false);
        if (card && !reduceMotion.matches && !document.hidden) {
          card.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).finished.then(done);
        } else done();
      }
      toast(on ? 'Saved to your picks' : 'Removed from saved');
      break;
    }
    case 'soon': comingSoon(); break;
    case 'toast': toast(el.dataset.msg); break;
    case 'quick': if (!el.closest('.quick.hide')) sendChat(el.closest('.quick').dataset.id, el.dataset.text); break;
    case 'social': go('#/mood', true); break;
    case 'mood-submit':
      S.moods = [...app.querySelectorAll('.mood-item input:checked')].map(i => i.value); save(); go('#/home', true); break;
    case 'chip': {
      exploreChip = el.dataset.chip;
      app.querySelectorAll('.fchip').forEach(c => c.classList.toggle('on', c === el));
      updateExplore();
      break;
    }
    case 'sort': sortMode = sortMode === 'rating' ? 'default' : 'rating'; refresh(); toast(sortMode === 'rating' ? 'Sorted by top rated' : 'Showing recommended order'); break;
    case 'sheet': setSheet(!app.querySelector('[data-sheet]').classList.contains('open')); break;
    case 'unlock':
      if (!S.unlocked.includes(id)) S.unlocked.push(id);
      save(); toast('Chat unlocked (demo, no payment taken)');
      if (location.hash === '#/chat/' + id) route('fade'); else go('#/chat/' + id);
      break;
    case 'month': {
      const t = new Date();
      const nm = cal.m + +el.dataset.dir, ny = cal.y + (nm < 0 ? -1 : nm > 11 ? 1 : 0);
      if (ny < t.getFullYear() || (ny === t.getFullYear() && ((nm + 12) % 12) < t.getMonth())) break;
      cal.m = (nm + 12) % 12; cal.y = ny;
      app.querySelector('#cal').innerHTML = calendarSun(); break;
    }
    case 'day':
    {
      const k = el.dataset.d;
      if (!cal.multi) { cal.sel = k; redrawBooking(); break; }
      if (k in cal.days) {
        const row = app.querySelector(`[data-slot="${k}"]`);
        delete cal.days[k];
        if (row && !reduceMotion.matches) {
          app.querySelector('#cal').innerHTML = calendarSun();
          const a = row.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(20px)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' });
          let done = false; const redraw = () => { if (!done) { done = true; redrawBooking(); } };
          a.finished.then(redraw, redraw); setTimeout(redraw, 260);
        } else redrawBooking();
      } else {
        // a new day starts with the time you set most recently
        const keys = sortedDays();
        cal.days[k] = { ...(cal.days[cal.last] || cal.days[keys[keys.length - 1]] || DEFAULT_SLOT) };
        cal.last = k; redrawBooking(k);
      }
      break;
    }
    case 'same-time': {
      const keys = sortedDays(), base = cal.days[keys[0]];
      keys.forEach(k => { cal.days[k] = { ...base }; });
      redrawBooking(); toast(`${fmtDay(keys[0])}'s time applied to all days`); break;
    }
    case 'star': rateState.stars = +el.dataset.n; paintStars(); app.querySelector('#rate-err').textContent = ''; break;
    case 'spice': {
      const n = +el.dataset.n; S.spice = S.spice === n ? n - 1 : n; save();
      app.querySelectorAll('[data-action=spice]').forEach(b => { const on = S.spice >= +b.dataset.n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      break;
    }
    case 'setting': {
      const k = el.dataset.k; S.settings[k] = !S.settings[k]; save();
      el.classList.toggle('on', S.settings[k]); el.setAttribute('aria-checked', S.settings[k]);
      break;
    }
    case 'signout': toast('Signed out'); go('#/welcome', true); break;
    case 'reset':
      if (confirm('Clear all of this demo’s saved data on this device?')) { localStorage.removeItem(KEY); S = DEFAULTS(); go('#/', true); }
      break;
  }
});

document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.day && cal.days[t.dataset.day]) {
    const k = t.dataset.day, sl = cal.days[k];
    sl[t.dataset.part] = t.dataset.part.endsWith('h') ? +t.value : t.value;
    cal.last = k;
    const row = app.querySelector(`[data-slot="${k}"]`), h = slotHours(sl);
    row.classList.toggle('invalid', !h);
    row.querySelector('.slot-hrs').textContent = h ? fmtHrs(h) : 'Check times';
    app.querySelector('#book-err').textContent = '';
  }
  if (t.closest('[data-form=book]')) updateBill();
});

let searchTimer;
document.addEventListener('input', e => {
  e.target.classList?.remove('invalid');
  if (e.target.dataset.input === 'explore') {
    exploreQuery = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(updateExplore, 160);
  }
  if (e.target.closest('.otp')) {
    e.target.value = e.target.value.replace(/\D/g, '').slice(-1);
    if (e.target.value) e.target.nextElementSibling?.focus();
  }
});
document.addEventListener('paste', e => { // paste a full code into the OTP boxes
  const box = e.target.closest('.otp'); if (!box) return;
  const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
  if (!digits) return; e.preventDefault();
  const ins = box.querySelectorAll('input'); digits.split('').forEach((d, i) => { ins[i].value = d; });
  ins[Math.min(digits.length, 5)].focus();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Backspace' && e.target.closest('.otp') && !e.target.value) e.target.previousElementSibling?.focus();
});

document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  const fd = new FormData(f);
  switch (f.dataset.form) {
    case 'login': if (requireFields(f)) go('#/mood', true); break;
    case 'signup': if (requireFields(f) && passwordsMatch(f)) go('#/mood', true); break;
    case 'forgot':
      if (!requireFields(f)) break;
      if (!/^\S+@\S+\.\S+$/.test(f.elements.email.value.trim())) { formError(f, 'That doesn’t look like an email address.', [f.elements.email]); break; }
      toast('We sent a 6-digit code (demo: any digits work)'); go('#/forgot/otp', true); break;
    case 'otp': {
      const ins = [...f.querySelectorAll('.otp input')], empty = ins.filter(i => !i.value);
      if (empty.length) { formError(f, 'Enter all 6 digits of the code.', empty); break; }
      go('#/forgot/new', true); break;
    }
    case 'newpw': if (requireFields(f) && passwordsMatch(f)) go('#/forgot/done', true); break;
    case 'chat': {
      const text = fd.get('m').trim(); if (!text) return;
      f.reset(); sendChat(f.dataset.id, text);
      break;
    }
    case 'book': {
      const err = app.querySelector('#book-err');
      const long = d => new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
      if (f.dataset.table) {
        if (!cal.sel) { formError(f, 'Pick a date on the calendar first.'); app.querySelector('#cal').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        if (hoursFrom(fd) <= 0) { formError(f, 'The “To” time needs to be after the “From” time.'); return; }
        const fmt = p => fmtTime(fd.get(p + 'h'), fd.get(p + 'm'), fd.get(p + 'a'));
        S.bookings.push({ id: f.dataset.id, table: true, guests: fd.get('guests'), date: long(cal.sel), time: fmt('from'), until: fmt('to'), total: 0 });
      } else {
        const keys = sortedDays();
        if (!keys.length) { formError(f, 'Pick at least one date on the calendar.'); app.querySelector('#cal').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        const bad = keys.find(k => !slotHours(cal.days[k]));
        if (bad) {
          formError(f, `On ${fmtDay(bad)}, the “To” time needs to be after the “From” time.`);
          app.querySelector(`[data-slot="${bad}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        const slots = keys.map(k => { const x = cal.days[k]; return { date: long(k), time: fmtTime(x.fh, x.fm, x.fa), until: fmtTime(x.th, x.tm, x.ta), hours: slotHours(x) }; });
        const hours = slots.reduce((a, x) => a + x.hours, 0);
        S.bookings.push({ id: f.dataset.id, table: false, date: slots[0].date, time: slots[0].time, until: slots[0].until, slots, hours,
          total: Math.round(guide(f.dataset.id).rate * hours) });
      }
      err.textContent = '';
      cal.key = null;
      save(); go('#/booked/' + (S.bookings.length - 1), true);
      break;
    }
    case 'rate': {
      if (!rateState.stars) { formError(f, 'Tap the stars to give a rating.'); return; }
      const key = f.dataset.kind === 'place' ? 'place:' + f.dataset.id : f.dataset.id;
      (S.reviews[key] ||= []).unshift({ name: `${USER.first} S.`, stars: rateState.stars, tag: fd.get('liked') || 'Loved it', when: 'Just now', text: fd.get('c').trim() || 'Great experience!', mine: true });
      save(); toast('Thanks! Your review is posted.');
      if (curIdx > 0) history.back(); else go(`#/${f.dataset.kind === 'place' ? 'place' : 'guide'}/${f.dataset.id}`, true);
      break;
    }
  }
});

function scrollMsgs() { const m = document.getElementById('msgs'); m?.scrollTo({ top: m.scrollHeight, behavior: reduceMotion.matches ? 'auto' : 'smooth' }); }

/* warm the image cache so screens don't pop in mid-transition */
function preload() {
  const srcs = new Set([USER.photo, 'assets/img/guide-mascot.jpg', ...GUIDES.map(g => g.photo), ...PLACES.flatMap(p => [p.photo, ...p.gallery])]);
  srcs.forEach(src => { const i = new Image(); i.decoding = 'async'; i.src = src; });
}

route();
(window.requestIdleCallback || setTimeout)(preload);
