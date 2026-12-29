'use strict';
// Core: device-local state, speech, helpers, and the shared multiple-choice quiz engine.
// Validators: saved data can come from an old version, a hand-edited file or a restored backup, so it is checked before use.
const RECENT_ITEMS = 20, RECENT_GAMES = 800;
const GRADE_LIST = ['P', 'K', '1', '2', '3', '4', '5'];
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const numOr = (v, d = 0) => (Number.isFinite(v) ? v : d);
function cleanProf(p) {                                   // -> { active, list } or null when no valid child remains
  try {
    const seen = new Set(), list = (p && Array.isArray(p.list) ? p.list : []).filter(k => isObj(k) && typeof k.id === 'string' && /^[A-Za-z0-9_-]{1,24}$/.test(k.id) && !seen.has(k.id) && seen.add(k.id)).slice(0, 5)
      .map(k => ({ id: k.id, name: typeof k.name === 'string' ? k.name.slice(0, 16) : '', avatar: typeof k.avatar === 'string' && k.avatar ? k.avatar.slice(0, 8) : '🍑', grade: GRADE_LIST.includes(k.grade) ? k.grade : 'K' }));
    return list.length ? { active: list.some(k => k.id === p.active) ? p.active : list[0].id, list } : null;
  } catch (e) { return null; }
}
function cleanState(s) {                                  // keeps only known, well-typed fields
  const o = {}; if (!isObj(s)) return o;
  if (isObj(s.recent)) {
    o.recent = Object.fromEntries(Object.entries(s.recent)
      .filter(([id, keys]) => /^[A-Za-z0-9_-]{1,40}$/.test(id) && Array.isArray(keys))
      .slice(-RECENT_GAMES)
      .map(([id, keys]) => [id, keys.slice(-RECENT_ITEMS).filter(k => typeof k === 'string' && /^[a-f0-9]{16}$/.test(k))]));
  }
  if (isObj(s.demoSeen)) o.demoSeen = Object.fromEntries(Object.entries(s.demoSeen).filter(([k,v]) => /^[A-Za-z0-9_-]{1,40}$/.test(k) && v === true).slice(0, 800));
  if (Array.isArray(s.log)) o.log = window.LearnLog.clean(s.log);
  if (isObj(s.mastery) && window.Learner) o.mastery = window.Learner.cleanMastery(s.mastery);
  if (['slow', 'challenge', 'unknown'].includes(s.learningStyle)) o.learningStyle = s.learningStyle;
  if (Array.isArray(s.pickLog)) o.pickLog = window.Learner.cleanPickLog(s.pickLog);
  if (isObj(s.learnDays)) o.learnDays = window.Learner.cleanDays(s.learnDays);
  if (isObj(s.strongAreas) && GRADE_LIST.includes(s.strongAreas.grade) && s.strongAreas.grade !== 'P' && Array.isArray(s.strongAreas.domains)) o.strongAreas = { grade: s.strongAreas.grade, domains: [...new Set(s.strongAreas.domains.filter(key => ['num', 'alg', 'meas', 'geo', 'pa', 'ph', 'hfw', 'voc', 'lit', 'inf'].includes(key)))] };
  if (s.lang === 'en' || s.lang === 'ko') o.lang = s.lang;
  if (s.irkLock === true) o.irkLock = true;   // 11-20: grown-up lock to the i-Ready K section survives closing the app (서연 v5.14)
  if (Number.isFinite(s.peaches) && s.peaches >= 0) o.peaches = Math.floor(s.peaches);
  if (isObj(s.stats)) { o.stats = {}; Object.entries(s.stats).forEach(([k, v]) => { if (isObj(v)) o.stats[k] = { right: Math.max(0, numOr(v.right)), wrong: Math.max(0, numOr(v.wrong)), streak: Math.max(0, numOr(v.streak)), level: Math.min(3, Math.max(1, numOr(v.level, 1))), recent: typeof v.recent === 'string' && /^[01]{0,6}$/.test(v.recent) ? v.recent : '' }; }); }
  if (isObj(s.addr)) o.addr = { street: typeof s.addr.street === 'string' ? s.addr.street.slice(0, 80) : '', city: typeof s.addr.city === 'string' ? s.addr.city.slice(0, 40) : '' };
  if (s.profile === null || isObj(s.profile)) { o.profile = s.profile; if (isObj(o.profile)) { o.profile = Object.assign({}, o.profile); if ('diag' in o.profile && !(isObj(o.profile.diag) && Array.isArray(o.profile.diag.missed) && o.profile.diag.missed.every(x => typeof x === 'string'))) delete o.profile.diag; if ('report' in o.profile && !(isObj(o.profile.report) && Array.isArray(o.profile.report.picks) && o.profile.report.picks.every(p => isObj(p) && typeof p.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(p.id) && Number.isFinite(p.score) && p.score >= 0 && Array.isArray(p.reasons) && p.reasons.every(r => typeof r === 'string')))) delete o.profile.report; } }
  if (isObj(o.profile) && 'school' in o.profile) { const sc = o.profile.school, IRK = ['pa', 'ph', 'hfw', 'voc', 'lit', 'inf', 'num', 'alg', 'meas', 'geo']; if (isObj(sc)) o.profile.school = { at: typeof sc.at === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(sc.at) ? sc.at : '', grade: ['K', '1', '2', '3', '4', '5'].includes(sc.grade) ? sc.grade : 'K', ir: Object.fromEntries(Object.entries(isObj(sc.ir) ? sc.ir : {}).filter(([k, v]) => IRK.includes(k) && ['m', 'e', 'b'].includes(v))), miss: Array.isArray(sc.miss) ? [...new Set(sc.miss.filter(k => typeof k === 'string' && /^[a-z0-9]{1,20}$/.test(k)))].slice(0, 40) : [] }; else delete o.profile.school; }
  if (Array.isArray(s.checks)) o.checks = s.checks.filter(c => isObj(c) && Array.isArray(c.items)).slice(-40).map(c => {
    const items = c.items.filter(it => isObj(it) && typeof it.id === 'string' && it.id.length <= 40 && typeof it.ok === 'boolean').map(it => ({ id: it.id, lv: Math.min(3, Math.max(1, numOr(it.lv, 1))), ok: it.ok }));
    return { at: typeof c.at === 'string' ? c.at.slice(0, 16) : '', scope: typeof c.scope === 'string' ? c.scope.slice(0, 12) : 'all', ...(Array.isArray(c.est) ? { est: c.est.filter(e => Array.isArray(e) && e.length === 2 && ['num','alg','meas','geo','pa','ph','hfw','voc','lit','inf'].includes(e[0]) && Number.isInteger(e[1]) && e[1] >= 0 && e[1] <= 7) } : {}), grade: GRADE_LIST.includes(c.grade) ? c.grade : 'K', items, ok: items.filter(x => x.ok).length, total: items.length };
  }).filter(c => c.items.length);
  if (Array.isArray(s.stickers)) o.stickers = s.stickers.filter(x => typeof x === 'string').slice(0, 200);
  if (isObj(s.bp)) o.bp = { level: Math.min(31, Math.max(1, Math.floor(numOr(s.bp.level, 1)))), best: Math.max(0, numOr(s.bp.best)), stars: isObj(s.bp.stars) ? Object.fromEntries(Object.entries(s.bp.stars).filter(([, v]) => Number.isFinite(v)).map(([k, v]) => [k, Math.min(3, Math.max(0, v))])) : {}, friends: Array.isArray(s.bp.friends) ? s.bp.friends.filter(Number.isInteger) : [], skin: typeof s.bp.skin === 'string' ? s.bp.skin : 'plain', daily: isObj(s.bp.daily) ? s.bp.daily : null };
  if (typeof s.last === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(s.last)) o.last = s.last;
  o.skin = ['auto', 'peachy', 'explorer'].includes(s.skin) ? s.skin : 'auto';
  o.rounds = isObj(s.rounds) ? Object.fromEntries(Object.entries(s.rounds).filter(([key, value]) => ['math', 'read', 'write', 'ss', 'sci', 'life', 'create', 'gifted', 'brain'].includes(key) && Number.isFinite(value)).map(([key, value]) => [key, Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(value)))])) : {};
  if (['light', 'dark', 'system'].includes(s.theme)) o.theme = s.theme;
  if (Array.isArray(s.fav)) o.fav = s.fav.filter(x => typeof x === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(x)).slice(0, 30);
  if (Array.isArray(s.review)) {
    const seen = new Set();
    o.review = s.review.filter(x => isObj(x) && typeof x.key === 'string' && /^[A-Za-z0-9_-]{1,60}$/.test(x.key) && typeof x.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(x.id) && Number.isInteger(x.lv) && x.lv >= 1 && x.lv <= 3 && !seen.has(x.key) && seen.add(x.key)).slice(-50).map(x => ({ key: x.key, id: x.id, lv: x.lv }));
  }
  if (Array.isArray(s.spacing) && window.Spacing) o.spacing = window.Spacing.clean(s.spacing);
  if (isObj(s.today) && window.Today) o.today = window.Today.clean(s.today);
  if (isObj(s.homecard) && window.HomeCard) { const hc = window.HomeCard.clean(s.homecard); if (hc) o.homecard = hc; }
  if (Array.isArray(s.fluency) && window.Fluency) o.fluency = window.Fluency.clean(s.fluency);
  if (isObj(s.clap)) o.clap = { st: Math.min(3, Math.max(1, Math.floor(numOr(s.clap.st, 1)))), run: Math.min(9, Math.max(0, Math.floor(numOr(s.clap.run, 0)))), seen: s.clap.seen === true };
  if (isObj(s.ladder)) o.ladder = { r: Math.min(99, Math.max(1, Math.floor(numOr(s.ladder.r, 1)))), low: s.ladder.low === 1 ? 1 : 0, best: Math.min(99, Math.max(1, Math.floor(numOr(s.ladder.best, 1)))), h: (Array.isArray(s.ladder.h) ? s.ladder.h : []).filter(e => Array.isArray(e) && e.length === 6 && /^\d{4}-\d{2}-\d{2}$/.test(e[0]) && e.slice(1).every(Number.isFinite)).slice(-40) };   // Number Ladder rung (games-ladder.js re-checks with Ladder.clean)
  ['muted', 'introSeen', 'showK', 'koHelp', 'koHelpNote', 'sfxOff', 'voiceOff', 'calm', 'readable'].forEach(k => { if (typeof s[k] === 'boolean') o[k] = s[k]; });
  if (isObj(s.hist)) { o.hist = {}; Object.entries(s.hist).forEach(([d, v]) => { if (/^\d{4}-\d{2}-\d{2}$/.test(d) && isObj(v)) { const g = {}; if (isObj(v.g)) Object.entries(v.g).forEach(([id, x]) => { if (Array.isArray(x) && x.length === 2 && x.every(Number.isFinite)) g[id] = [Math.max(0, x[0]), Math.max(0, x[1])]; }); o.hist[d] = { r: Math.max(0, numOr(v.r)), w: Math.max(0, numOr(v.w)), g }; } }); }
  if (isObj(s.metWords)) {
    o.metWords = Object.fromEntries(Object.entries(s.metWords).filter(([word, date]) =>
      /^[a-z]+(?: [a-z]+)*$/.test(word) && word.length <= 40 && typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      Number.isFinite(Date.parse(date + 'T00:00:00Z')) && new Date(date + 'T00:00:00Z').toISOString().slice(0, 10) === date &&
      (typeof window.cleanDictionaryHistory !== 'function' || window.cleanDictionaryHistory({ [word]: date })[word])
    ).slice(-300));
  }
  return o;
}
// Children on this device: each has its own saved data (the first child keeps the original key).
const PKEY = 'sag.profiles';
let PROF = { active: 'p1', list: [{ id: 'p1', name: '', avatar: '🍑', grade: 'K' }] };
try { const raw = localStorage.getItem(PKEY); if (raw) PROF = cleanProf(JSON.parse(raw)) || PROF; } catch (e) {}
const KEY = PROF.active === 'p1' ? 'sag.v2' : 'sag.v2.' + PROF.active;
const saveProf = () => { try { localStorage.setItem(PKEY, JSON.stringify(PROF)); } catch (e) {} };
const curKid = () => PROF.list.find(k => k.id === PROF.active) || PROF.list[0];
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const freshStat = () => ({ right: 0, wrong: 0, streak: 0, level: 1 });
let S = { lang: 'en', peaches: 0, stats: {}, addr: { street: '', city: '' } };
try { const raw = localStorage.getItem(KEY); if (raw) { S = Object.assign(S, cleanState(JSON.parse(raw))); if (typeof S.koHelp !== 'boolean') { S.koHelp = S.lang === 'ko'; if (S.koHelp) S.koHelpNote = true; } } } catch (e) {}   // 12-07: a device that used Korean keeps Korean help on
// fix91: a ?lang= link changes the language for this visit only. keptLang holds the language to save
// (chosen in Settings, or English); the language button clears it because that is a real choice.
let keptLang = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(keptLang ? { ...S, lang: keptLang } : S)); } catch (e) {} };
const T = () => I18N[S.lang];
// 12-07 (대표: "소리는 다 영어로. 한글은 보조" — children here learn at a US school): game screens always play in English
// (text and voice). S.lang stays the grown-up's language for home, settings, reports and help; while a game is on screen
// S.lang is 'en' and PLAY_FROM keeps the grown-up's choice (keptLang makes save() store it). Korean is help only: koHelpOn()
// adds a small Korean line and a 🔊한 button under the English question (quiz) and Korean under English word labels.
let PLAY_FROM = null, PLAY_KEPT = false, KO_HELP_VISIT = false;
const koHelpOn = () => !!(S.koHelp || KO_HELP_VISIT);
function playEnglish() {
  if (S.lang === 'en' || window.__qaKeepLang) return;   // QA harness only: keeps Korean so the Korean text (used by Korean help) is still checked
  PLAY_FROM = S.lang; if (!keptLang) { keptLang = S.lang; PLAY_KEPT = true; }
  S.lang = 'en'; document.documentElement.lang = 'en';
  if (typeof renderNav === 'function') renderNav(); if (typeof renderProfBtn === 'function') renderProfBtn();
}
function leavePlay() {
  if (!PLAY_FROM) return;
  S.lang = PLAY_FROM; PLAY_FROM = null; if (PLAY_KEPT) { keptLang = null; PLAY_KEPT = false; }
  document.documentElement.lang = S.lang;
}
// Remember bilingual render strings so language changes can preserve live controls,
// closures, drawings, option order and pending answer/next-button state.
const LANGUAGE_PAIRS = new Map();
const LANGUAGE_NODES = new WeakMap();
const L = (o) => {
  if (typeof o === 'string') return o;
  if (o.en && o.ko && o.en !== o.ko) LANGUAGE_PAIRS.set(o.en, o.ko);
  return o[S.lang] || o.en;
};
// Dynamic UI messages also need their original arguments when translated live.
Object.keys(I18N.en).forEach(key => {
  const en = I18N.en[key], ko = I18N.ko[key];
  if (typeof en !== 'function' || typeof ko !== 'function') return;
  for (const language of ['en', 'ko']) I18N[language][key] = (...args) => { const pair = { en: en(...args), ko: ko(...args) }; L(pair); return pair[language]; };
});
function translateLiveScreen(from) {
  const pairs = new Map();
  const add = (en, ko) => {
    if (typeof en !== 'string' || typeof ko !== 'string' || en === ko) return;
    pairs.set(from === 'en' ? en : ko, from === 'en' ? ko : en);
  };
  LANGUAGE_PAIRS.forEach((ko, en) => {
    add(en, ko);
    const enLines = en.split('\n'), koLines = ko.split('\n');
    if (enLines.length === koLines.length && enLines.length > 1) enLines.forEach((line, i) => add(line, koLines[i]));
    if (en.includes('<') || ko.includes('<')) {
      const a = document.createElement('template'), b = document.createElement('template');
      a.innerHTML = en; b.innerHTML = ko;
      const texts = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), out = []; while (w.nextNode()) out.push(w.currentNode.nodeValue); return out; };
      const at = texts(a.content), bt = texts(b.content);
      if (at.length === bt.length) at.forEach((t, i) => add(t, bt[i]));
    }
  });
  const collect = (en, ko) => {
    if (typeof en === 'string') add(en, ko);
    else if (en && ko && typeof en === 'object') Object.keys(en).forEach(k => collect(en[k], ko[k]));
  };
  collect(I18N.en, I18N.ko);
  const current = view().languageRefresh;
  const legacy = current?.root === view().firstElementChild && current.legacyPairs || LANGUAGE_LEGACY[SESSION.id] || [];
  legacy.forEach(([en, ko]) => add(en, ko));
  const fragments = [...pairs].filter(([source]) => source.length > 8 && !source.includes('<')).sort((a, b) => b[0].length - a[0].length);
  // Match whole fragments first, then long phrases embedded beside icons.
  const translate = value => {
    if (pairs.has(value)) return pairs.get(value);
    const trimmed = value.trim();
    if (pairs.has(trimmed)) return value.replace(trimmed, pairs.get(trimmed));
    for (const [source, target] of fragments) {
      if (value.includes(source)) return value.replace(source, target);
    }
    return value;
  };
  const translateNode = (node, key, value) => {
    let records = LANGUAGE_NODES.get(node);
    if (!records) { records = {}; LANGUAGE_NODES.set(node, records); }
    const previous = records[key];
    if (previous && previous[from] === value) return previous[S.lang];
    const translated = translate(value);
    records[key] = { [from]: value, [S.lang]: translated };
    return translated;
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.parentElement.closest('script,style,textarea') && (!node.parentElement.closest('#view [lang="en"]') || node.parentElement.closest('button'))) node.nodeValue = translateNode(node, 'text', node.nodeValue);
  }
  document.querySelectorAll('[aria-label],[title],[placeholder]').forEach(el => {
    for (const key of ['aria-label', 'title', 'placeholder']) if (el.hasAttribute(key)) el.setAttribute(key, translateNode(el, key, el.getAttribute(key)));
  });
  document.querySelectorAll('[data-pk-en]').forEach(el => el.setAttribute('aria-label', el.getAttribute('data-pk-' + S.lang)));
  const refresh = view().languageRefresh;
  if (refresh && refresh.root === view().firstElementChild) refresh.update();
  else { const prompt = view().querySelector('.prompt'); if (prompt) say(prompt.textContent); }
  // A translated prompt/label can need another line. Keep maps and answers visible.
  const map = view().querySelector('.real-map');
  if (map) {
    map.style.width = '';
    const originalWidth = map.getBoundingClientRect().width;
    for (let i = 0; i < 2; i++) {
      const overflow = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - innerHeight;
      const rect = map.getBoundingClientRect();
      if (overflow <= 1 || !rect.height) break;
      map.style.width = Math.max(originalWidth * 0.8, rect.width * (rect.height - overflow - 2) / rect.height) + 'px';
    }
  }
}

// 11-17 (user panel, sample 38): "분수은(는)" showed the placeholder particle. Pick the right one from the last syllable.
const KO_PARTICLES = { '은(는)': ['은', '는'], '는(은)': ['은', '는'], '을(를)': ['을', '를'], '를(을)': ['을', '를'], '이(가)': ['이', '가'], '가(이)': ['이', '가'], '과(와)': ['과', '와'], '와(과)': ['과', '와'], '(으)로': ['으로', '로'], '으로(로)': ['으로', '로'] };
const koParticles = ko => typeof ko !== 'string' || !ko.includes('(') ? ko : ko.replace(/([가-힣])(은\(는\)|는\(은\)|을\(를\)|를\(을\)|이\(가\)|가\(이\)|과\(와\)|와\(과\)|\(으\)로|으로\(로\))/g, (m, c, p) => {
  const jong = (c.charCodeAt(0) - 0xac00) % 28, [a, b] = KO_PARTICLES[p];
  return c + (a === '으로' ? (jong === 0 || jong === 8 ? b : a) : jong ? a : b);
});
// 12-03 math check: a number before the placeholder ("5을(를)", "77은(는)") was left as is. Read the last digit:
// 2 이, 4 사, 5 오, 9 구 end in a vowel; 1 일, 7 칠, 8 팔 end in ㄹ (로); 0 (십·백·천·만·영), 3 삼, 6 육 end in a consonant.
const koParticlesNum = ko => typeof ko !== 'string' || !ko.includes('(') ? ko : ko.replace(/([0-9])(은\(는\)|는\(은\)|을\(를\)|를\(을\)|이\(가\)|가\(이\)|과\(와\)|와\(과\)|\(으\)로|으로\(로\))/g, (m, c, p) => {
  const jong = '2459'.includes(c) ? 0 : '178'.includes(c) ? 8 : 1, [a, b] = KO_PARTICLES[p];
  return c + (a === '으로' ? (jong === 0 || jong === 8 ? b : a) : jong ? a : b);
});
const B = (en, ko) => ({ en, ko: koParticlesNum(koParticles(ko)) });
// art90: finished action pictures (src/art/*.svg, precached in sw.js). alt is a short B(en, ko); h is the CSS height of the slot.
const artPic = (name, alt, h = 'clamp(52px,10dvh,80px)') => `<img class="artpic" src="art/${name}.svg" alt="${L(alt).replace(/"/g, '&quot;')}" draggable="false" style="height:${h};width:auto;max-width:100%;vertical-align:middle">`;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const view = () => $('#view');
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = rnd(i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const others = (arr, not, n) => shuffle(arr.filter(x => x !== not)).slice(0, n);
const stat = (id) => (S.stats[id] = S.stats[id] || freshStat());
const DIAG = { active: false };                    // quick-check mode (see profile.js)
const lvl = (id) => (DIAG.active ? (DIAG.lv || 1) : SESSION.review ? SESSION.review[SESSION.n].lv : SESSION.easyLevel ? 1 : stat(id).level);

// Speech is always paired with visible text/visuals, so muted devices (and missing voices) still work.
// 12-07: what was asked to be spoken, newest last, so quiz() can tell whether a question's extra words were already said.
const SAID_LOG = [];
function say(text, lang, keepQueue) {
  try {
    if (text) { SAID_LOG.push(String(text)); if (SAID_LOG.length > 60) SAID_LOG.splice(0, 30); }
    if (S.muted || S.voiceOff || !('speechSynthesis' in window) || !text) return;
    if (!keepQueue) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang || T().speech; u.rate = 0.85;
    if (window.Voice) window.Voice.apply(u, u.lang);
    speechSynthesis.speak(u);
  } catch (e) {}
}

// 11-11 (sweep after the user's child found shortcuts): generic number distractors were always on the same side
// (answer +1/+10 -> always the smallest; answer +-step -> always the middle). spreadNums gives two distractors at the
// same distances but on a random side, so the answer's place in size order changes. Never below 0, never a duplicate.
// 12-06 (12-03 math check: "21000 ; 20999", "0.025 ; 0.026" — a neighbour by 1 is not a mistake a child makes): one distractor
// is a near miss at a sensible place (1 / 10 / 100, or the step), the other a real slip: place shift (x10, /10), the two
// last digits swapped, or off by the 'big' amount. Sides stay random, so the answer's size order still varies.
function spreadNums(a, step = 1, big = 10, place = !Number.isInteger(a) || a < 10) {   // place: ten times / a tenth is a fair slip here (decimals, powers of ten, unit changes); on other whole numbers it gave the answer away (12-21)
  const r = x => Math.round(x * 1e6) / 1e6, ok = x => x >= 0 && x !== a && Number.isFinite(x);
  const s = big ? (a >= 1000 ? pick([10, 100]) : a >= 100 ? pick([1, 10]) : 1) : step;
  const swap = big && a >= 10 && Number.isInteger(a) && a % 10 !== Math.floor(a / 10) % 10 ? Math.floor(a / 100) * 100 + (a % 10) * 10 + Math.floor(a / 10) % 10 : -1;
  const near = shuffle([r(a + s), r(a - s)]).filter(ok);
  const fs = (big ? [r(a + big), r(a - big), swap, ...(a >= 100 ? [r(a + 100), r(a - 100)] : []), ...(a >= 1000 ? [r(a + 1000), r(a - 1000)] : []), ...(a >= 100 && a % 100 === 0 ? [r(a * 10), r(a / 10)] : [])] : [r(a + 2 * step), r(a - 2 * step), ...(place ? [r(a * 10), r(a / 10)] : a >= 100 ? [r(a + 100), r(a - 100)] : [r(a + 10), r(a - 10)])]).filter(x => ok(x) && x !== near[0]);
  const up = fs.filter(x => x > a), down = fs.filter(x => x < a), far = shuffle(up.length && down.length ? pick([up, down]) : fs);
  const two = [near[0], far[0]].filter(x => x !== undefined);
  return two.length === 2 && two[0] !== two[1] ? shuffle(two) : [r(a + step), r(a + (big || 2 * step))];
}

// 11-11 (user: sight word "pronunciation is not good"): a lone short word (to, do, of) said once by a speech
// voice is clipped. Say it twice, a little slower, as two separate utterances so there is a natural pause.
function sayWord(word, keepQueue) {
  try {
    if (word) { SAID_LOG.push(String(word)); if (SAID_LOG.length > 60) SAID_LOG.splice(0, 30); }
    if (S.muted || S.voiceOff || !('speechSynthesis' in window) || !word) return;
    if (!keepQueue) speechSynthesis.cancel();
    for (let k = 0; k < 2; k++) {
      const u = new SpeechSynthesisUtterance(word); u.lang = 'en-US';
      if (window.Voice) window.Voice.apply(u, 'en-US');
      u.rate = Math.max(0.6, (u.rate || 0.85) * 0.8);
      speechSynthesis.speak(u);
    }
  } catch (e) {}
}

function renderPeaches() {
  const b = Math.floor(S.peaches / 10), r = S.peaches % 10;
  $('#peaches').textContent = (b ? `🧺${b} ` : '') + `🍑${r}`;
  const sc = $('#stkChip'); if (sc) sc.textContent = `🏆${(S.stickers || []).length}`;
}
function addPeach() { S.peaches++; save(); renderPeaches(); }

// 4 clean answers in a row -> level up (max 2); every 3rd miss -> level down.
const MISS = {};                                     // games whose current round already logged a miss (so the finish is not logged twice)
function record(id, ok, thinking = false) {
  window.LearnLog.answer(id, ok ? 1 : 0);
  // Optional questions keep their first answer in LearnLog, but never change ordinary performance or review queues.
  if (thinking) { if (ok && !MISS[id]) SESSION.done = (SESSION.done || 0) + 1; if (!ok) MISS[id] = true; return; }
  if (gradeOf(gameById(id) || {}) === 'P') { if (SESSION.review) { if (ok) reviewSolved(); return; } if (ok) { SESSION.done++; const st=stat(id); st.right++; PK.recordPlay(id); save(); } return; }
  if (DIAG.active) return;
  if (SESSION.review) {
    if (ok) reviewSolved();
    else { MISS[id] = true; if (window.Spacing) window.Spacing.missed(SESSION.review[SESSION.n]); }
    return;
  }
  if (window.Spacing && id !== 'blockpuzzle') window.Spacing.note(id, lvl(id), ok, !!MISS[id]);   // 1·3·7-day spaced review
  if (!ok && !MISS[id] && id !== 'blockpuzzle') { // puzzle score is not a first-attempt question; its bonus questions use their own IDs
    const list = S.review = S.review || [];
    list.push({ key: Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 12), id, lv: lvl(id) });
    S.review = list.slice(-50);
  }
  if (!ok) MISS[id] = true;
  const s = stat(id);
  if (SESSION.id === id) { SESSION.done = (SESSION.done || 0) + (ok ? 1 : 0); }
  const h = ((S.hist = S.hist || {})[today()] = S.hist[today()] || { r: 0, w: 0, g: {} }), hg = (h.g[id] = h.g[id] || [0, 0]);
  if (ok) { h.r++; hg[0]++; } else { h.w++; hg[1]++; }
  // level follows RECENT play (last 6 rounds): 5 clean answers in a row go up (a 2-option guess does that 1 time in 32), 3 misses in the last 5 go down
  s.recent = ((s.recent || '') + (ok ? '1' : '0')).slice(-6);
  if (ok) { s.right++; s.streak++; if (s.streak >= (SESSION.learnerMode === 'challenge' ? 4 : 5) && s.level < 2 && window.Learner.canRise(id)) { s.level++; s.streak = 0; s.recent = ''; } }
  else { s.wrong++; s.streak = 0; if (s.level > 1 && (s.recent.slice(-5).match(/0/g) || []).length >= 3) { s.level--; window.Learner.holdRise(id); s.recent = '';  } }
  save();
}

// End of a round: a clean first-try finish counts as right; a round that had a miss counts as wrong once (not again if the miss was already logged).
function recordFinal(id, missed, thinking = false) { window.LearnLog.answer(id, missed ? 0 : 1); if (SESSION.review) { if (missed && window.Spacing) window.Spacing.missed(SESSION.review[SESSION.n]); reviewSolved(); MISS[id] = false; return; } if (!missed) record(id, true, thinking); else if (!MISS[id]) record(id, false, thinking); MISS[id] = false; }
// ---- sound effects, mascot, confetti, session bar ----
let audioCtx = null;
function tone(freq, ms, when = 0, type = 'sine', gain = 0.14) {
  try {
    if (S.muted || S.sfxOff) return; audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime + when, o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + ms / 1000);
    o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + ms / 1000 + 0.02);
  } catch (e) {}
}
const beep = (freq, ms = 280) => tone(freq, ms);
function sfx(kind) {
  if (kind === 'ok') { tone(523, 150, 0); tone(659, 150, 0.12); tone(784, 280, 0.24); }
  else if (kind === 'no') { tone(220, 260, 0, 'triangle', 0.16); tone(165, 340, 0.18, 'triangle', 0.16); }
  else if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, 300, i * 0.15));
}
function confetti(count = 60) {
  confetti.clear?.();
  try {
    const c = document.getElementById('fx'); if (!c) return;
    const ctx = c.getContext('2d'); let frame;
    confetti.screen = view().firstElementChild;
    if (!confetti.observer) { confetti.observer = new MutationObserver(() => { if (view().firstElementChild !== confetti.screen) confetti.clear?.(); }); confetti.observer.observe(view(), { childList: true }); }
    confetti.clear = () => { cancelAnimationFrame(frame); ctx.clearRect(0, 0, c.width, c.height); };
    if (S.calm || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    c.width = innerWidth; c.height = innerHeight;
    const cols = ['#ff7e5f', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#8338ec'];
    const ps = Array.from({ length: count }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 140, y: innerHeight * .45, vx: (Math.random() - .5) * 10, vy: -Math.random() * 10 - 3, r: 4 + Math.random() * 5, c: pick(cols), rot: Math.random() * 6 }));
    const start = performance.now(); let prev = start;
    const step = now => {
      ctx.clearRect(0, 0, c.width, c.height);
      if (now - start >= 1600 || S.calm || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const dt = Math.min(3, (now - prev) / (1000 / 60)); prev = now;
      ps.forEach(p => { p.vy += .35 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += .1 * dt; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); });
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  } catch (e) {}
}
// Peachy, the peach mascot
const PEACH_SVG = (mood = 'happy') => `<svg viewBox="0 0 64 64" class="peachy ${mood}" aria-hidden="true"><defs><radialGradient id="pg" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffd9bd"/><stop offset=".55" stop-color="#ff9a76"/><stop offset="1" stop-color="#ef6a58"/></radialGradient></defs>
<path d="M32 12c-14 0-24 10-24 25 0 12 10 20 24 20s24-8 24-20C56 22 46 12 32 12z" fill="url(#pg)"/><path d="M32 14c1-7 6-11 13-11-1 7-6 11-13 11z" fill="#4caf50"/><path d="M32 13c3-3 6-5 9-6" stroke="#2e7d32" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<circle cx="19" cy="40" r="4.2" fill="#ff7f8a" opacity=".55"/><circle cx="45" cy="40" r="4.2" fill="#ff7f8a" opacity=".55"/>
${['oops', 'think'].includes(mood) ? '<path d="M19 27q5-3 9-1M36 26q5-2 9 1" stroke="#3a2a2a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="25" cy="33" r="3.2" fill="#3a2a2a"/><circle cx="41" cy="33" r="3.2" fill="#3a2a2a"/><circle cx="26.2" cy="31.6" r="1.1" fill="#fff"/><circle cx="42.2" cy="31.6" r="1.1" fill="#fff"/><path d="M28 45q5 2 9-1" stroke="#3a2a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/><text x="50" y="20" font-size="14" font-weight="900" fill="#1d4ed8">?</text>' : mood === 'yay' ? '<path d="M20 35q4-6 8 0M36 35q4-6 8 0" stroke="#3a2a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M23 42q9 12 18 0z" fill="#3a2a2a"/><path d="M27 46q5 4 10 0" fill="#ff7f8a"/>' : '<circle cx="24" cy="34" r="3.4" fill="#3a2a2a"/><circle cx="40" cy="34" r="3.4" fill="#3a2a2a"/><circle cx="25.2" cy="32.8" r="1.1" fill="#fff"/><circle cx="41.2" cy="32.8" r="1.1" fill="#fff"/><path d="M24 43q8 9 16 0" stroke="#3a2a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>'}</svg>`;
// <pk-cheer>: assigning textContent shows the mascot, plays a sound and (for good answers) throws confetti
class PkCheer extends HTMLElement {
  connectedCallback() { this.setAttribute("role", "status"); this.setAttribute("aria-live", "polite"); }
  set textContent(v) {
    this._t = v || ''; this.classList.remove('is-wrong'); this.replaceChildren(); if (!this._t) return;
    const bad = (this._t === T().again || this._t === T().tooMany);
    this.classList.toggle('is-wrong', bad);
    this.insertAdjacentHTML('beforeend', PEACH_SVG(bad ? 'oops' : 'happy')); const s = document.createElement('span'); s.textContent = this._t; this.appendChild(s);
    if (bad) sfx('no'); else { sfx('ok'); confetti(34); try { navigator.vibrate && navigator.vibrate(25); } catch (e) {} }
  }
  get textContent() { return this._t || ''; }
}
if (!customElements.get('pk-cheer')) customElements.define('pk-cheer', PkCheer);
function updateBar() {
  const bar = $('#sbar'); if (!bar) return;
  const max = SESSION.rounds || ROUNDS, n = Math.min(max, SESSION.n);
  bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', L(B('Round progress', '한 판 진행')));
  bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', max); bar.setAttribute('aria-valuenow', n);
  const dots = kidGrade() !== 'P' && gradeOf(gameById(SESSION.id) || {}) !== 'P' && max <= 12 && !DIAG.active && !SESSION.review;
  bar.classList.toggle('dots-progress', dots);
  bar.innerHTML = dots ? `<span class="round-dots" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<b class="round-dot${i < n ? ' done' : i === n ? ' current' : ''}"></b>`).join('')}</span><span class="round-count">${n}/${max}</span>` : `<i style="width:${Math.round(100 * n / max)}%"></i>`;
  if (n === 0) { SESSION.startPeaches = S.peaches; SESSION.roundCounted = false; const chip = $('#cleanStreak'); if (chip) { chip.hidden = true; chip.replaceChildren(); } }
}
// a new screen always starts at the top (the home list may have been scrolled)
new MutationObserver((ms) => { if (ms.some(m => [...m.addedNodes].some(n => n.id !== 'nx'))) window.scrollTo(0, 0); }).observe(document.getElementById('view'), { childList: true });
new MutationObserver(() => { const b = document.getElementById('sbar'); if (b) b.style.visibility = (document.querySelector('#view > .prompt') && !DIAG.active) ? 'visible' : 'hidden'; }).observe(document.getElementById('view'), { childList: true });

const ALL_STICKERS = ['🦄', '🐶', '🐱', '🐼', '🦁', '🐯', '🐸', '🐙', '🦋', '🐢', '🐬', '🦖', '🚀', '🏆', '🎈', '🍦', '🎨', '⚽', '🌈', '⭐', '🌻', '🍉', '🚂', '🐝', '🦊', '🐧', '🐘', '🦒', '🦆', '🐞', '🍓', '🎸', '🚁', '🌙', '☀️', '🍩', '🧸', '🎁', '🔔', '🍑'];
S.stickers = S.stickers || [];

// A play session = a few rounds of one game (or a mixed run), so rounds never repeat endlessly.
const ROUNDS = 10;
const SESSION = { id: null, n: 0, mix: false, done: 0 };
// Generated rounds can contain closures and interactive state: store only game + level.
function reviewSolved() {
  const it = SESSION.review[SESSION.n];
  if (!SESSION.reviewAnswered) { SESSION.done++; SESSION.reviewAnswered = true; }
  S.review = (S.review || []).filter(x => x.key !== it.key); save();
  if (window.Spacing) window.Spacing.solved(it);
}
function startReview() {
  quitDiag(); playEnglish();
  const eligible = (cleanState({ review: S.review }).review || []).filter(x => gameById(x.id) && !CHECK_SKIP.includes(x.id));
  const pool = kidGrade() === 'P' ? eligible.filter(x => gradeOf(gameById(x.id)) === 'P' && !gameById(x.id).pkOpen) : eligible.filter(x => gradeOf(gameById(x.id)) !== 'P');
  // Keep other grades' saved review entries intact.
  S.review = eligible; save();
  if (!pool.length) return home();
  const rounds = kidGrade() === 'P' ? 5 : ROUNDS;
  const items = Array.from({ length: rounds }, (_, i) => pool[i % Math.min(pool.length, rounds)]);
  NEXT_TOK++;
  Object.assign(SESSION, { review: items, n: 0, done: 0, mix: false, rounds, prevPeek: null });
  reviewStep();
}
function reviewStep() {
  if (SESSION.n >= SESSION.rounds) {
    window.LearnLog.finish();
    SESSION.review = null;
    const kbFocus = document.activeElement?.closest?.('#view');
    view().innerHTML = `<h1>🎉 ${T().roundDone}</h1><p class="tag">${kidGrade() === 'P' ? T().prekDone : T().gotRight(SESSION.done, SESSION.rounds)}</p><button class="next" id="reviewHome">🏠 ${T().pickAnother}</button>`;
    $('#reviewHome').onclick = home; if (kbFocus) $('#reviewHome').focus({ preventScroll: true }); say(T().roundDone); if (window.Today) window.Today.afterReview(); return;
  }
  const it = SESSION.review[SESSION.n]; SESSION.id = it.id; SESSION.reviewAnswered = false;
  MISS[it.id] = false; updateBar(); gameById(it.id).play();
}
// Two 32-bit fingerprints keep even SVG question keys short enough to save locally.
function recentKey(key) {
  const text = String(key);
  let a = 2166136261, b = 0x9e3779b9;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 16777619);
    b = Math.imul(b ^ code, 1597334677);
  }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}

// Retry at most 20 times so a small pool can still deliver a round. 12-06 (plan A, K core audit): 8 tries still let one
// repeat through in about 1 of 30 rounds in addsub, numline and shapes3d; 20 tries cost only a few extra item builds.
function dup(game, key) {
  if (SESSION.review) return false;
  const history = S.recent ||= Object.create(null);
  const id = game.id;
  if (!Object.hasOwn(history, id)) {
    const ids = Object.keys(history);
    if (ids.length >= RECENT_GAMES) delete history[ids[0]];
    history[id] = [];
  }
  const keys = history[id], hash = recentKey(key);
  game._tries ||= 0;
  if (keys.includes(hash) && game._tries < 20) { game._tries++; return true; }
  game._tries = 0;
  keys.push(hash);
  if (keys.length > RECENT_ITEMS) keys.shift();
  save();
  return false;
}
function launch(game, mix) {
  playEnglish();
  document.body.classList.remove('grown');
  window.LearnLog.leave();
  window.Learner.choose(game);
  SESSION.pkMixed=false;
  document.body.classList.toggle('pk-playing', game.grade === 'P');
  if (game.grade === 'P' && DIAG.active) quitDiag();
  SESSION.review = null; NEXT_TOK++;
  if (!DIAG.active && !mix) { S.last = game.id; save(); }                     // for the home screen's Continue button
  Object.keys(MISS).forEach(k => { MISS[k] = false; });
  Object.assign(SESSION, { soundAsked: null, id: game.id, n: 0, mix: !!mix, done: 0, rounds: mix ? Math.min(3, game.rounds || 3) : (game.rounds || ROUNDS) });
  SESSION.misses = 0; SESSION.easyNext = false; SESSION.easyLevel = false; SESSION.prevPeek = null;
  SESSION.learnerMode = kidGrade() === 'P' || gradeOf(game) === 'P' ? 'unknown' : window.Learner.style();
  SESSION.styleWeak = kidGrade() !== 'P' && gradeOf(game) !== 'P' && window.Learner.weakDomain(window.Learner.domainFor(game.id));
  SESSION.styleCompleted = false; SESSION.cleanStreak = 0;
  if (SESSION.learnerMode === 'slow') SESSION.rounds = Math.min(5, SESSION.rounds);
  SESSION.easyLevel = kidGrade() !== 'P' && !DIAG.active && currentPicks(3).some(item => item.id === game.id && item.why.includes('__warm__'));
  try { updateBar(); game.play(); } finally { SESSION.easyLevel = false; }
}
// 12-27 (태오 지시 "게임까지 가는 길도 말없이"): a child's first three rounds (K and grade 1) come only from games that work with
// the sound off and without reading — the 12-08/12-18 mute-audit ① games. From the fourth round, Surprise me works as before.
const FIRST_SILENT = {
// 12-27 지안 검토 뒤: 글을 가린 첫 문제를 게임마다 10번 뽑아 시범까지 보고 답이 하나로 정해지는 것만 (docs/review/first-screen-2026-12-27).
  K: ['count', 'addsub', 'teens', 'pattern', 'ladder'],   // numline out (서연 12-27: the question has no hop arcs, so "one step right" is not seen)
  1: ['missingnum', 'tenmoreless'],
};
const roundsDone = () => Object.values(S.rounds || {}).reduce((a, n) => a + (Number(n) || 0), 0);
const firstRounds = () => roundsDone() < 3 && !!FIRST_SILENT[kidGrade()];
function surprise() {
  if (window.IReadyK && window.IReadyK.locked()) return window.IReadyK.open();   // 11-20: app locked to the i-Ready K section
  if (kidGrade() === 'P') { const pool=visibleGames(); if (!pool.length) return home(); SESSION.pkMixed=true; launch(pick(pool)); SESSION.pkMixed=true; return; }
  SESSION.pkMixed=false;                                // mixed run: different game every couple of rounds
  if (firstRounds()) {
    const list = FIRST_SILENT[kidGrade()].map(gameById).filter(Boolean), fresh = list.filter(g => g.id !== SESSION.id && !(SESSION.hist || []).slice(-4).includes(g.id));
    const firstPool = fresh.length ? fresh : list.filter(g => g.id !== SESSION.id).length ? list.filter(g => g.id !== SESSION.id) : list;   // a short list (grade 1 has 2) never runs dry
    if (firstPool.length) { const g = pick(firstPool); SESSION.hist = [...(SESSION.hist || []), g.id]; launch(g); return; }   // an ordinary round (not a mixed run): the demo plays and the round counts toward the three
  }
  const picks = (typeof currentPicks === 'function' ? currentPicks(3) : []).map(p => p.id);
  const pool = visibleGames().filter(g => g.id !== SESSION.id && !(SESSION.hist || []).slice(-4).includes(g.id));
  const g = window.Learner.mixGame() || (picks.length && rnd(2) === 0 ? GAMES.find(x => x.id === pick(picks)) : null) || pick(pool);
  SESSION.hist = [...(SESSION.hist || []), g.id]; launch(g, true);
}
function sessionEnd(game) {
  window.LearnLog.finish();
  window.Learner.complete();
  const t = T(), pk = game.grade === 'P', free = ALL_STICKERS.filter(s => !S.stickers.includes(s)), sticker = free.length && !SESSION.mix ? pick(free) : null;
  if (sticker) { S.stickers.push(sticker); save(); renderPeaches(); }
  let newly = false;
  if (!pk && !SESSION.roundCounted) {
    S.rounds ||= {}; S.rounds[game.subject] = Math.min(Number.MAX_SAFE_INTEGER, (S.rounds[game.subject] || 0) + 1);
    SESSION.roundCounted = true; newly = ROUND_BADGES.some(([at]) => at === S.rounds[game.subject]); save();
  }
  const reward = sticker ? `<div class="newsticker"><div class="stk">${sticker}</div><div>${t.newSticker} (${S.stickers.length}/${ALL_STICKERS.length})</div></div>` : '';
  const peaches = Math.max(0, S.peaches - (SESSION.startPeaches ?? S.peaches));
  confetti.clear?.();
  const kbFocus = document.activeElement?.closest?.('#view'), irkOn = !!(window.IReadyK && window.IReadyK.active());   // keyboard play: keep focus on the end screen; 11-20: no exits from the i-Ready K section
  view().innerHTML = `${pk ? `<h1>🎉 ${t.roundDone}</h1><p class="tag">${t.prekDone}</p>${reward}` : `<h1 class="round-title">${PEACH_SVG('yay')}${L(B('Round complete! Nice work!', '한 판 끝! 멋져요!'))}</h1><div class="round-rewards"><div class="round-reward" aria-label="${L(B(`${peaches} peaches this round`, `이번 판에 받은 복숭아 ${peaches}개`))}">🍑 +${peaches}</div>${reward}</div>${goalHtml(true)}${document.body.classList.contains('skin-explorer') ? roundBadgeHtml(game.subject, newly) : ''}`}
    ${!pk && firstRounds() ? `<div class="controw home-primary first-home"><button class="big cont first-play" id="firstNext" aria-label="${L(B('Play', '놀기'))}"><span class="first-tri" aria-hidden="true">▶</span><span>${L(B('Play', '놀기'))}</span></button></div>` : ''}
    <div class="menu intro${pk ? '' : ' round-actions'}"><button class="big math${pk ? '' : ' round-primary'}" id="again"><span class="gi">🔁</span>${t.playAgain}<small>${t.againSub}</small></button>
    ${irkOn ? '' : `<button class="big read" id="mixbtn"><span class="gi">🎲</span>${t.surprise}<small>${t.surpriseSub}</small></button>`}
    <button class="big ss" id="goHome"><span class="gi">${irkOn ? '📝' : '🏠'}</span>${irkOn ? L(B('Back to i-Ready practice', 'i-Ready 준비로')) : t.pickAnother}<small>${irkOn ? L(B('Pick another game', '다른 게임 고르기')) : t.anotherSub}</small></button></div>`;
  $('#again').onclick = () => launch(game); if ($('#mixbtn')) $('#mixbtn').onclick = surprise; $('#goHome').onclick = home;
  if ($('#firstNext')) $('#firstNext').onclick = surprise;   // 12-27 (지안): in a new child's first three rounds the top button is ▶, the next game
  if (kbFocus) $('#again').focus({ preventScroll: true });
  say(t.roundDone); sfx('win'); confetti(150);
  if (window.Today) window.Today.afterRound(game);
}
let NEXT_TOK = 0;
// Shows a "Next" button and moves on by itself after a short pause (tap to go sooner).
// Previous question (2026-10-26; all games 2026-10-26 night): nextButton keeps a read-only copy of the solved screen,
// and the next question shows ⏮️ next to 🔊 to look back at it. Canvas drawings are copied as pictures.
function snapPrev() {
  const c = document.createElement('div');
  [...view().children].filter(e => !e.matches('.cheer,.fact,.next,#nx,script,style')).forEach(e => {
    const w = document.createElement('div'); w.append(e.cloneNode(true));
    const src = e.tagName === 'CANVAS' ? [e] : [...e.querySelectorAll('canvas')];
    [...w.querySelectorAll('canvas')].forEach((d, i) => { try { const img = document.createElement('img'); img.src = src[i].toDataURL(); img.style.cssText = `width:${src[i].style.width || src[i].width + 'px'};max-width:100%;height:auto`; img.alt = ''; d.replaceWith(img); } catch (err) { d.remove(); } });
    c.append(...w.childNodes);
  });
  c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); c.querySelectorAll('.say,.z-tools,.trace-tools').forEach(e => e.remove()); c.querySelectorAll('button,input').forEach(e => { e.disabled = true; e.tabIndex = -1; }); c.querySelectorAll('.no').forEach(e => e.classList.remove('no'));
  if (c.textContent.trim() || c.querySelector('img,svg,canvas')) SESSION.prevPeek = c.innerHTML;
}
function addPrevButton() {
  const sp = $('#sp');
  if (!SESSION.prevPeek || DIAG.active || !sp || $('#prevQ')) return;
  const pb = document.createElement('button'); pb.className = 'say'; pb.id = 'prevQ'; pb.textContent = '⏮️'; pb.setAttribute('aria-label', L(B('Previous question', '이전 문제')));
  const peek = SESSION.prevPeek;
  pb.onclick = () => {
    try { speechSynthesis.cancel(); } catch (e) {}
    const box = document.createElement('div'); box.className = 'prevpeek'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', L(B('Previous question', '이전 문제')));
    box.innerHTML = `<div class="peektag">⏮️ ${L(B('Previous question', '이전 문제'))}</div><div class="peekbody">${peek}</div><button class="next" id="peekBack">▶ ${L(B('Back to this question', '지금 문제로'))}</button>`;
    document.body.append(box); box.querySelector('#peekBack').onclick = () => box.remove(); box.querySelector('#peekBack').focus();
  };
  sp.before(pb);
}
function nextButton(fn, opts = {}) {
  if (!DIAG.active && SESSION.n + 1 >= SESSION.rounds) window.LearnLog.finish();
  const tok = ++NEXT_TOK;
  if (!DIAG.active) setTimeout(() => { if (tok === NEXT_TOK) snapPrev(); }, 0);   // after the game has filled in the answer
  setTimeout(() => {
    const cheer = $('#cheer'); if (!cheer || tok !== NEXT_TOK) return;
    cheer.insertAdjacentHTML('afterend', `<button class="next" id="nx">${T().next}</button>`);
    const btn = $('#nx');
    // Keyboard play (Chromebook): focus was on the answer, so hand it to Next instead of making the child Tab to it.
    if (document.activeElement?.closest?.('#view')) btn.focus({ preventScroll: true });
    const go = () => {
      if (tok !== NEXT_TOK || !document.body.contains(btn)) return;
      NEXT_TOK++; SESSION.n++; updateBar();
      if (SESSION.review) return reviewStep();
      Object.keys(MISS).forEach(k => { MISS[k] = false; });
      const g = GAMES.find(x => x.id === SESSION.id);
      if (g && g.grade === 'P' && SESSION.pkMixed && SESSION.n < SESSION.rounds) { const next=pick(visibleGames()); SESSION.id=next.id; return next.play(); }
      if (!g || SESSION.n < SESSION.rounds) {
        SESSION.easyLevel = !!SESSION.easyNext; SESSION.easyNext = false;
        try { return fn(); } finally { SESSION.easyLevel = false; addPrevButton(); }
      }
      window.LearnLog.finish(); if (SESSION.mix) window.Learner.complete(); return SESSION.mix ? surprise() : sessionEnd(g);
    };
    btn.onclick = go;
    // Auto-advance waits for Peachy to finish talking (e.g. "40, 50, 60, 70" after a count-by-tens answer was cut off, 2026-11-01),
    // then 600 ms more; capped at 15 s so a stuck speech engine never freezes the round. Next still works at any time.
    if (opts.auto !== false && !DIAG.active) {
      const f = $('#fact'), t0 = Date.now(); let waited = false;
      const talking = () => { try { return speechSynthesis.speaking || speechSynthesis.pending; } catch (e) { return false; } };
      const wait = () => { if (tok !== NEXT_TOK) return; if (talking() && Date.now() - t0 < 15000) { waited = true; return setTimeout(wait, 250); } setTimeout(go, waited && !talking() ? (opts.tail || 600) : 0); };
      setTimeout(wait, opts.auto || Math.min(4200, 1300 + 45 * (f ? f.textContent.length : 0)));
    }
  }, 450);
}

// Reading-goal games (age-fit §5): hearing these choices/material before answering would replace decoding or spelling with sound matching.
// A game or item can also set readGoal: true | 'both' | 'opts' | 'show'.
// quietShow: the question's 🔊 already reads the material (askSay), so the material gets no second speaker (2026-10-28 samples).
const READ_GOAL = { letters: 'both', sight: 'opts', silly: 'opts', silly2: 'opts', tricky1: 'opts', tricky2: 'opts', twosyl: 'opts', syllables2: 'opts', vowels2: 'opts', spell3: 'opts', spell4: 'opts', spell5: 'opts', decode4: 'opts', decode5: 'opts' };
// Visible words of an element for speech: no pictures/emoji, no buttons' own icons.
function speakable(el) {
  const c = el.cloneNode(true);
  c.querySelectorAll('svg,canvas,img,.say,.sr-only,[aria-hidden="true"],#sps').forEach(e => e.remove());
  c.querySelectorAll('br').forEach(e => e.replaceWith(' ')); c.querySelectorAll('div,p,li,tr,td').forEach(e => e.append(' '));
  const t = c.textContent.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}\u{1F3FB}-\u{1F3FF}]/gu, ' ');
  return t.replace(/(^|\s)(?:\?|_{2,})(?=$|[\s.,!])/g, '$1' + (/[가-힣]/.test(t) ? '빈칸' : 'blank')).replace(/\s+/g, ' ').trim();   // a lone ? or ___ is a fill-in blank, named in the sentence's language
}
const hasReplay = el => [...el.querySelectorAll('button,[role="button"]')].some(e => /🔊|🔉/.test(e.textContent) || e.classList.contains('say')) || !!el.querySelector('[onclick*="say"]');
const speechLang = t => /[가-힣]/.test(t) ? 'ko-KR' : /[A-Za-z]/.test(t) ? 'en-US' : undefined;

// ---- Step-down and picture fading (JUMP Math, 2026-10-28; docs/review/impl-stepdown.md) ----
// Step-down: a game may offer game.stepDown(item) -> a smaller item (or null). On the 2nd miss of the same question,
// quiz shows that smaller step once, then the same question again (re-shuffled). Steps are not scored or logged.
// Off for Pre-K, the quick check (DIAG) and review rounds, which must stay as they were.
const stepDownReady = (game) => typeof game.stepDown === 'function' && !DIAG.active && !SESSION.review && gradeOf(game) !== 'P' && kidGrade() !== 'P';
// Picture fading (a "support step", separate from levels): per game + question type, first-try answers in a row
// move the picture from objects (0) to plain dots (1) to numbers only (2); a miss puts the full picture back.
// In memory only (not saved); full pictures in Pre-K, DIAG and review. Thresholds 2/4 are a starting guess.
const SCAFFOLD = {};
function scaffoldStep(game, type) {
  if (DIAG.active || SESSION.review || gradeOf(game) === 'P' || kidGrade() === 'P') return 0;
  const c = SCAFFOLD[game.id + ':' + type] || 0;
  return c >= 4 ? 2 : c >= 2 ? 1 : 0;
}
function scaffoldNote(game, type, ok) { const k = game.id + ':' + type; SCAFFOLD[k] = ok ? Math.min(9, (SCAFFOLD[k] || 0) + 1) : 0; }

// 11-11 sweep (after the user's child found shortcuts): in many number questions the wrong numbers were always on the
// same side of the answer, so "always the middle" or "always the smallest" was right without the math (answer-skew.js).
// When every choice is a plain number, keep each wrong number's distance from the answer but pick the side at random:
// as written, mirrored, all above or all below. Never below 0, never a duplicate; decimals keep their places.
// Only the games answer-skew.js flagged (11-11): other number games may use look-alike numbers (6/9) on purpose.
const BALANCE_IDS = new Set(['skipcount', 'savespend', 'soilwater3', 'dotplot4', 'wordprob', 'ruler', 'round3', 'ladder', 'arrays', 'count120', 'tenmoreless', 'equalgroups', 'phonemes1', 'place3', 'addsub3', 'barstory3', 'array3', 'divide3', 'factfamily3', 'splitmultiply3', 'multiplytens3', 'multpattern3', 'multstory3', 'elapsed3', 'graph3', 'sundata3', 'market3', 'round4', 'decimal4', 'daylight4', 'budget4', 'decimalround5']);
// 12-26 (지안·서연: 4×10에 66): when each wrong number IS a mistake a child makes (added instead of multiplied, one group
// more or less, dropped zero, copied a number from the question), the balancer below must not move it. slipChoices picks two
// of those mistakes so the answer is the smallest, the middle or the largest choice about equally often; the game then
// returns its item with keepNumbers: true. Works on numbers and on numeric strings such as '0.77'.
function slipChoices(ans, cands) {
  const a = +ans, key = x => String(x), seen = new Set([key(ans)]), c = [];
  for (const x of cands) { const n = +x; if (!isFinite(n) || n <= 0 || n === a || seen.has(key(x)) || c.some(y => +y === n)) continue; seen.add(key(x)); c.push(x); }
  const lo = shuffle(c.filter(x => +x < a)), hi = shuffle(c.filter(x => +x > a));
  const ways = [() => hi.length >= 2 && hi.slice(0, 2), () => lo.length && hi.length && [lo[0], hi[0]], () => lo.length >= 2 && lo.slice(0, 2)];
  const can = ways.map(f => f()).filter(Boolean); if (can.length) return can[rnd(can.length)];   // an even pick among the places these numbers allow
  return c.slice(0, 2);
}
const keepSlips = item => ({ ...item, keepNumbers: true });
function balanceNumberOptions(item, id) {
  if (!item || item.__bal || !BALANCE_IDS.has(id) || !Array.isArray(item.opts) || item.opts.length < 3 || item.keepNumbers) return;
  item.__bal = true;
  const txt = h => String(h ?? '').replace(/<[^>]*>/g, '').trim();
  if (item.opts.some(o => o.label || !/^\d+(\.\d+)?$/.test(txt(o.html)))) return;
  const right = item.opts.find(o => o.ok); if (!right || item.opts.filter(o => o.ok).length !== 1) return;
  const a = +txt(right.html), wrong = item.opts.filter(o => !o.ok), w = wrong.map(o => +txt(o.html));
  const dec = Math.max(...item.opts.map(o => (txt(o.html).split('.')[1] || '').length)), r = x => Math.round(x * 1e6) / 1e6;
  // Every choice of side for every wrong number (same distance; a repeated distance doubles so it never collides).
  const d = w.map(v => Math.abs(v - a)), ways = [];
  for (let m = 0; m < 1 << d.length; m++) ways.push(d.map((x, i) => { const sign = m >> i & 1 ? -1 : 1, same = d.slice(0, i).filter((y, j) => y === x && (m >> j & 1 ? -1 : 1) === sign).length; return r(a + sign * x * (1 + same)); }));
  for (let k = ways.length - 1; k >= 0; k--) if (!ways[k].every(x => x >= 0 && x !== a) || new Set(ways[k]).size !== ways[k].length) ways.splice(k, 1);
  // 12-26 (지안): four side choices put the answer in the middle twice as often (1:2:1), so "pick the middle number" won half the time.
  // Choose where the answer sits first (smallest / middle / largest, each as often as the numbers allow), then a way with that place.
  const place = v => v.filter(x => x < a).length, places = [...new Set(ways.map(place))];
  const at = places.length ? places[rnd(places.length)] : 0, fit = ways.filter(v => place(v) === at);
  const pickd = fit[rnd(fit.length)]; if (!pickd) return;
  wrong.forEach((o, i) => {
    const t = txt(o.html), n = dec ? pickd[i].toFixed(dec) : String(pickd[i]), h = String(o.html);
    o.html = /</.test(h) ? h.replace('>' + t + '<', '>' + n + '<') : n;
  });
}

// 12-08 (대표: "소리가 안 나올 때가 많으니 소리 없이 화면으로 다 말할 수 있게"; 서연 mute review: a small 🔇 is not noticed):
// in games whose content IS sound (hear the letter, the word, the rhyme, the sentence), sound off gets a big picture card
// at the start of the round — 🔇 ➜ 🔊 — with a big 🔊 that turns sound on and a small ⏭ to play anyway. No reading needed.
// How to play stays wordless in every game (the example); this card is only about the sound itself. Once per round.
const SOUND_GAMES = new Set(['letters', 'sounds', 'rhyme', 'readmatch', 'sight', 'syllable', 'phoneme', 'wordchain', 'soundswap', 'soundplay', 'directions', 'listenpic', 'endsound', 'adwordsK', 'admeaningK', 'adstoryK', 'adstoryorderK', 'adinfoK', 'adinfotopicK', 'rhymeP', 'listenP']);
// 12-09 (대표: "소리 없이 푸는 게 기본, 소리가 꼭 필요한 문제엔 listen 표시를 꼭"): a question that cannot be answered without hearing it gets 🎧
// and a bigger 🔊. Sound games count as listening unless the item says listen: false (its pictures are enough). In grade 1 reading, a
// question whose spoken word is not written on the screen counts too.
let CUR_EAR = null;
function needsEar(game, item) {
  if (item.listen !== undefined) return !!item.listen;
  if (SOUND_GAMES.has(game.id) || game.needsSound) return true;
  if (gradeOf(game) !== '1' || game.subject !== 'read' || !item.askExtra?.t) return false;
  const words = t => String(t).toLowerCase().match(/[a-z0-9가-힣]+/g) || [], d = document.createElement('div');
  d.innerHTML = (item.show || '') + ' ' + L(item.ask); d.querySelectorAll('[class*="ow-say"],.sr-only').forEach(e => e.remove());
  const shown = new Set(words(d.textContent));
  return !words(item.askExtra.t).every(w => shown.has(w));
}
function soundOn() { S.muted = false; S.voiceOff = false; save(); if (typeof renderMute === 'function') renderMute(); if (typeof applyPrefs === 'function') applyPrefs(); }
// Reads the choices one by one and lights up the one being read (대표 12-09, #11·12·28·30).
const AUTO_READ = new Set(['rhyme', 'adstoryK', 'adstoryorderK', 'adinfoK', 'adinfotopicK', 'admeaningK']);
let RC_TOK = 0;
function readChoices(keepQueue) {
  const my = ++RC_TOK, list = $$('.opt').map(b => [b, speakable(b)]).filter(x => x[1]);
  $$('.opt.reading').forEach(b => b.classList.remove('reading'));
  list.forEach(([, t]) => { SAID_LOG.push(t); if (SAID_LOG.length > 60) SAID_LOG.splice(0, 30); });
  if (soundIsOff()) return;
  try {
    if (!keepQueue) speechSynthesis.cancel();
    list.forEach(([b, t]) => {
      const u = new SpeechSynthesisUtterance(t), off = () => b.classList.remove('reading');
      u.lang = speechLang(t) || T().speech; u.rate = 0.85; if (window.Voice) window.Voice.apply(u, u.lang);
      u.onstart = () => { if (my !== RC_TOK || !b.isConnected || b.disabled) return; $$('.opt.reading').forEach(x => x.classList.remove('reading')); b.classList.add('reading'); };
      u.onend = off; u.onerror = off;
      speechSynthesis.speak(u);
    });
  } catch (e) {}
}
const soundIsOff = () => !!(S.muted || S.voiceOff || !('speechSynthesis' in window));
function soundOffCard(game) {
  if (!game || !(CUR_EAR ?? (SOUND_GAMES.has(game.id) || game.needsSound)) || !soundIsOff() || SESSION.soundAsked === game.id || DIAG.active) return;
  if (window.__qa && !window.__qa.soundCard) return;   // QA harness pages mute on purpose
  if (!view().firstElementChild || view().querySelector('.sound-off')) return;
  SESSION.soundAsked = game.id;
  const c = document.createElement('div'); c.className = 'sound-off'; c.setAttribute('role', 'dialog');
  c.setAttribute('aria-label', L(B('This game needs sound. Turn sound on?', '이 게임은 소리가 필요해요. 소리를 켤까요?')));
  c.innerHTML = `<div class="so-card"><div class="so-pic" aria-hidden="true"><span class="so-off">🔇</span><span class="so-arrow">➜</span><span class="so-onpic">🔊</span><span class="so-ear">👂</span></div>
    <button class="so-on" id="soOn" aria-label="${L(B('Turn sound on', '소리 켜기'))}">🔊</button><button class="so-skip" id="soSkip" aria-label="${L(B('Play without sound', '소리 없이 하기'))}">⏭</button></div>`;
  view().append(c);
  $('#soOn').onclick = () => { soundOn(); c.remove(); ($('#demoSay') || $('#sp'))?.click(); };
  $('#soSkip').onclick = () => c.remove();
}

// Generic multiple-choice round.
// item: { ask, show?, opts:[{html,label?,ok?}], after?, vocab?, onRender?, onCorrect?, cls?, fade?, sd? }
// ctx (engine only): { step: originalItem } = the smaller step; { resume: true } = the original question again after it.
// 12-08 night (대표: "소리 없이 화면으로 다 말하게"): item.cue is a small picture next to the question that says the question word
// without words (longer, taller, heavier, which way to hop). It never shows the answer itself. cueCmp draws "pick this one":
// bars (len / tall) or a balance (heavy), the one to pick in orange, the others grey.
function cueCmp(kind, more, n = 2) {
  const on = '#e4572e', off = '#c3cddb';
  if (kind === 'heavy') {
    const d = 7, pick = more ? 'down' : 'up';   // left pan is the low (heavy) one
    return `<svg viewBox="0 0 64 34" class="cue-svg"><polygon points="29,33 35,33 32,16" fill="#8d99ae"/><line x1="8" y1="${16 + d}" x2="56" y2="${16 - d}" stroke="#435269" stroke-width="2.4" stroke-linecap="round"/>`
      + `<circle cx="10" cy="${11 + d}" r="6" fill="${pick === 'down' ? on : off}"/><circle cx="54" cy="${11 - d}" r="6" fill="${pick === 'up' ? on : off}"/></svg>`;
  }
  const sizes = n === 3 ? [10, 19, 28] : [12, 28], target = more ? sizes.length - 1 : 0;
  const order = n === 3 ? [1, 2, 0] : [0, 1];   // mixed order, so "pick the last one" is not the rule
  if (kind === 'tall') return `<svg viewBox="0 0 ${n * 12 + 4} 32" class="cue-svg">${order.map((k, i) => `<rect x="${4 + i * 12}" y="${31 - sizes[k]}" width="8" height="${sizes[k]}" rx="2" fill="${k === target ? on : off}"/>`).join('')}<line x1="0" y1="31.5" x2="${n * 12 + 4}" y2="31.5" stroke="#7a5230" stroke-width="1.4"/></svg>`;
  return `<svg viewBox="0 0 34 ${n * 10 + 2}" class="cue-svg">${order.map((k, i) => `<rect x="2" y="${2 + i * 10}" width="${sizes[k]}" height="7" rx="2" fill="${k === target ? on : off}"/>`).join('')}</svg>`;
}
// 12-11 (grade 1, the same rule): cueBal = a level or tilted balance, cueSame(n) = n equal blocks, cueMark = one side / corner / face in orange.
const cueBal = level => `<svg viewBox="0 0 40 30" class="cue-svg"><polygon points="16,29 24,29 20,14" fill="#8d99ae"/><line x1="3" y1="${level ? 14 : 20}" x2="37" y2="${level ? 14 : 8}" stroke="#435269" stroke-width="2.4" stroke-linecap="round"/><circle cx="5" cy="${level ? 9 : 15}" r="4.5" fill="#e4572e"/>${level ? '' : '<circle cx="14" cy="11.4" r="4.5" fill="#e4572e"/>'}<circle cx="35" cy="${level ? 9 : 3.6}" r="4.5" fill="#e4572e"/></svg>`;   // 12-11 panel: two balls against one, or the tilt has no reason
const cueSame = n => Array.from({ length: n }, () => '<svg viewBox="0 0 14 24" class="cue-svg"><rect x="2" y="4" width="10" height="16" rx="1" fill="#8ec9b4" stroke="#1d3557" stroke-width="2"/></svg>').join('=');
// 12-20: cueWord = where in the word to listen (orange box = the asked part, grey = the rest); cueSounds = "one box for each sound: how many?".
const cueWord = end => `<svg viewBox="0 0 62 26" class="cue-svg"><rect x="${end ? 2 : 24}" y="9" width="36" height="9" rx="4" fill="#c3cddb"/><rect x="${end ? 40 : 2}" y="3" width="20" height="20" rx="4" fill="#fff" stroke="#e4572e" stroke-width="3" stroke-dasharray="4 2.5"/><text x="${end ? 50 : 12}" y="18.5" font-size="15" font-weight="800" text-anchor="middle" fill="#e4572e">?</text></svg>`;
// cueVowel = a long or a short bar: how long the vowel sounds. Used beside the question and on the long / short choices.
const cueVowel = long => `<svg viewBox="0 0 44 20" class="cue-svg" aria-hidden="true"><rect x="2" y="6" width="${long ? 40 : 10}" height="8" rx="4" fill="#e4572e"/></svg>`;
const cueSounds = `<svg viewBox="0 0 66 26" class="cue-svg">${[1, 2].map(i => `<rect x="${i * 24 - 22}" y="3" width="20" height="20" rx="4" fill="#fff" stroke="#1d3557" stroke-width="2.4"/><text x="${i * 24 - 12}" y="18" font-size="14" font-weight="800" text-anchor="middle" fill="#1d3557">${i}</text>`).join('')}<text x="57" y="18" font-size="16" font-weight="800" text-anchor="middle" fill="#1d3557">…</text></svg>❓`;
const cueSlices = n => Array.from({ length: n }, (_, i) => `<svg viewBox="0 0 24 24" class="cue-svg"><g transform="rotate(${i * 360 / n} 12 12)"><path d="${n === 2 ? 'M13 2A10 10 0 0 1 13 22Z' : 'M13 2A9 9 0 0 1 22 11H13Z'}" fill="#8ec9b4" stroke="#1d3557" stroke-width="2"/></g></svg>`).join('');
const cueMark = part => part === 'face' ? '<svg viewBox="0 0 34 30" class="cue-svg"><path d="M4 10L12 3H30L22 10ZM22 10L30 3V20L22 27Z" fill="#dfe5ee" stroke="#8d99ae" stroke-width="1.6"/><rect x="4" y="10" width="18" height="17" fill="#e4572e"/></svg>❓'
  : `<svg viewBox="0 0 36 30" class="cue-svg"><path d="M6 4V24H32" fill="none" stroke="#c3cddb" stroke-width="3"/>${part === 'side' ? '<path d="M6 24H32" stroke="#e4572e" stroke-width="5" stroke-linecap="round"/>' : '<circle cx="6" cy="24" r="5.5" fill="#e4572e"/>'}</svg>❓`;
function quiz(game, item, ctx = {}) {
  const follow = !!(ctx.step || ctx.resume);         // same question continues: no new dup/log entry, misses kept
  if (!follow && window.MathThinking?.eligible(game)) item = window.MathThinking.build(game);
  if (!follow) balanceNumberOptions(item, game.id);
  const ear = CUR_EAR = needsEar(game, item);
  if (!follow && window.PictureDemo?.intercept(game, item)) return;
  confetti.clear?.();
  const pk=game.grade === 'P';
  document.body.classList.toggle('pk-playing', pk);
  if (!follow) MISS[game.id] = false;
  const boss = !ctx.step && !pk && kidGrade() !== 'P' && !DIAG.active && !SESSION.review && SESSION.learnerMode === 'challenge' && lvl(game.id) >= 2;
  const thinking = !!item.thinking;
  const heading = () => boss ? L(B('🐉 Boss question: ', '🐉 보스 문제: ')) : thinking ? L(B('🧩 Thinking question: ', '🧩 생각 문제: ')) : '';
  const askText = (ctx.step ? '👣 ' : '') + heading() + L(item.ask);
  // 11-18 (user: "repeats"): the recent-item key is the question + material + RIGHT answer only. Before, the wrong options were
  // part of the key, so the same question with reshuffled distractors counted as new and came back in the same round.
  const right = item.opts.find(o => o.ok);
  const key = item.itemKey || askText + '|' + (item.show || '').replace(/style="[^"]*"/g, '') + '|' + (right ? right.html + '|' + (right.label ? labelText(right.label) : '') : '');
  if (!follow && dup(game, key)) return game.play();
  if (!follow) window.PictureDemo?.accepted?.(game, item);
  if (DIAG.confirm) window.Learner.confirmOptions(item.opts.length);
  if (!follow) window.LearnLog.begin(game, lvl(game.id), thinking);
  const opts = shuffle(item.opts);
  if (item.keepOrder) opts.splice(0, opts.length, ...item.opts);   // keepOrder: A on the left, B on the right (대표 12-09 #2)
  // 12-07: Korean help (grown-up setting) — the same question in Korean, small, under the English one; 🔊한 reads it only when tapped.
  const koOf = v => v && typeof v === 'object' && typeof v.ko === 'string' && v.ko !== v.en ? v.ko : '';
  const koLine = koHelpOn() && S.lang === 'en' ? koOf(item.ask) : '';
  view().innerHTML = `
    <div class="prompt${ear ? ' listen' : ''}"${pk ? ` aria-label="${askText.replace(/"/g, '&quot;')}"` : ''}>${ear ? `<button class="say ear" id="ear" aria-label="${L(B('Listening question: hear it', '듣기 문제: 소리 듣기'))}">🎧</button>` : ''}${pk ? '' : askText}${item.cue ? `<span class="ask-cue" aria-hidden="true">${item.cue}</span>` : ''}<button class="say" id="sp" aria-label="${T().listen}">🔊</button></div>
    ${koLine ? `<div class="ko-help" lang="ko"><button class="say ko-say" id="spk" aria-label="한국어로 듣기">🔊한</button><span class="ko-t">${koLine}</span></div>` : ''}
    ${pk ? `<div class="pk-adult">${T().prekTogether}${koHelpOn() ? `<br><span lang="ko">${I18N.ko.prekTogether}</span>` : ''}</div>` : ''}
    ${item.show ? `<div class="show">${item.show}</div>` : ''}
    <div class="opts ${item.cls || ''}">${opts.map((o, i) => `<button class="opt" data-i="${i}">${o.html}${o.label ? `<span class="ol">${labelText(o.label)}</span>` : ''}</button>`).join('')}</div>
    ${pk ? '<div class="cheer" id="cheer" role="status" aria-live="polite"></div>' : '<pk-cheer class="cheer" id="cheer"></pk-cheer>'}<div class="fact" id="fact" role="status"></div>`;
  const question = value => {
    let text = L(value);
    // Some older English templates interpolated L(action) while Korean was active.
    if (S.lang === 'en') LANGUAGE_PAIRS.forEach((ko, en) => { if (/[가-힣]/.test(ko) && !/[가-힣]/.test(en)) text = text.replaceAll(ko, en); });
    return text;
  };
  // 12-07 (live listen check, user: sound is English first): askExtra — the word to listen to, the clue, the sentence — was
  // spoken only in Korean, so in English 42 games never said it (endsound "moon", "Spell it." with no word). English now says
  // it too, after the question, unless the question or the game's own handler (run in the same turn) already said it.
  const extraSay = () => item.askExtra.word ? sayWord(item.askExtra.t, true) : say(item.askExtra.t, item.askExtra.lang, true);
  const flat = x => String(x).toLowerCase().replace(/[^a-z0-9가-힣]+/g, ' ').trim();
  const ask = () => {
    const mark = SAID_LOG.length;
    say(item.askSay ? question(item.askSay) : heading() + question(item.ask));
    if (!item.askExtra || !item.askExtra.t) return;
    if (S.lang === 'ko') return extraSay();
    setTimeout(() => { if (view().firstElementChild !== root0) return; const need = flat(item.askExtra.t).split(' ').filter(Boolean), heard = new Set(flat(SAID_LOG.slice(mark).join(' ')).split(' ')); if (need.length && !need.every(w => heard.has(w))) extraSay(); }, 0);
  };
  const root0 = view().firstElementChild;
  $('#sp').onclick = ask; ask();
  if (ear) $('#ear').onclick = () => { if (soundIsOff()) soundOn(); $('#sp')?.click(); };
  if ($('#spk')) $('#spk').onclick = () => { const t = $('.ko-help .ko-t').textContent.trim(); if (t) say(t, 'ko-KR'); };
  if (!ctx.step) addPrevButton();
  const root = view().firstElementChild, still = () => view().firstElementChild === root;
  view().languageRefresh = { root: view().firstElementChild,
    legacyPairs: game.id === 'symmetry' ? (item.ask.en.includes('Does it have a line of symmetry?') ? [['Yes', '네, 있어요'], ['No', '아니요, 없어요']] : [['Yes, they match', '네, 맞아요'], ['No, they do not match', '아니요, 안 맞아요']]) : null,
    update: () => {
    const prompt = $('#sp').parentElement;
    const text = heading() + question(item.ask);
    if (pk) prompt.setAttribute('aria-label', text);
    else { for (const node of [...prompt.childNodes]) if (node.nodeType === Node.TEXT_NODE) node.remove(); prompt.prepend(document.createTextNode(text)); }
    opts.forEach((o, i) => { const label = view().querySelector(`[data-i="${i}"] .ol`); if (label && o.label) label.innerHTML = labelText(o.label); });
    // Older generators conditionally append vocabulary help instead of using labels.
    const hints = game.id === 'days' ? DAYS : game.id === 'logic' ? NAMES : game.id === 'clock1' || game.id === 'clock2g' ? [['AM', '오전'], ['PM', '오후']] : game.id === 'poems2' && item.ask.en === 'Which line repeats the same beginning sound?' ? [...ALLIT.map(row => [row[0].en, row[0].ko]), ['The dog ran home.', '개가 집에 달려갔어요.'], ['We eat lunch at noon.', '우리는 점심을 먹어요.'], ['My bike is red.', '내 자전거는 빨개요.']] : [];
    if (hints.length) opts.forEach((o, i) => {
      const original = document.createElement('div'); original.innerHTML = o.html;
      const word = original.querySelector('.word'); if (!word) return;
      const hint = hints.find(([en]) => word.textContent === en || word.textContent.startsWith(en + ' · ') || word.textContent.startsWith(en + ' (') || word.firstChild?.textContent === en);
      if (!hint) return;
      const button = view().querySelector(`[data-i="${i}"]`), target = button.querySelector('.word');
      if (game.id === 'days') {
        target.textContent = hint[0]; button.querySelector('.ol')?.remove();
        if (S.lang === 'ko') { const label = document.createElement('span'); label.className = 'ol'; label.textContent = hint[1]; button.append(label); }
      } else if (game.id === 'poems2') {
        target.textContent = hint[0];
        if (S.lang === 'ko') { target.append(document.createElement('br')); const small = document.createElement('small'); small.textContent = hint[1]; target.append(small); }
      } else target.textContent = hint[0] + (S.lang === 'ko' ? (game.id === 'logic' ? ' · ' + hint[1] : ' (' + hint[1] + ')') : '');
    });
    if ($('#fact').textContent && item.after) $('#fact').textContent = L(item.after);
    ask();
  } };
  if (pk) {
    $$('[data-pk-en]').forEach(e=>e.setAttribute('aria-label',e.getAttribute('data-pk-'+S.lang)));
    const rb=document.createElement('button'); rb.className='say'; rb.id='pkReadChoices'; rb.textContent='🔉'; rb.setAttribute('aria-label',L(B('Hear the pictures','그림 이름 듣기')));
    rb.onclick=()=>opts.forEach((o,i)=>{ const temp=document.createElement('div'); temp.innerHTML=o.html; const e=temp.querySelector('[aria-label]'); const label=e?.getAttribute('data-pk-'+S.lang)||e?.getAttribute('aria-label'); say(o.say ? L(o.say) : label || L(B('Picture '+(i+1),'그림 '+(i+1))), item.pkChoiceLang, i>0); }); $('#sp').after(rb);
  }
  // Shared read-aloud (age-fit §3): text choices and text material get a small replay button unless the game already has one.
  // Not auto-started; reading-goal games (§5) skip the part that would turn decoding into sound matching.
  const readGoal = item.readGoal || game.readGoal || READ_GOAL[game.id] || '';
  const skipOpts = readGoal === true || readGoal === 'both' || readGoal === 'opts', skipShow = readGoal === true || readGoal === 'both' || readGoal === 'show';
  const optTexts = pk
    ? () => $$('.opt').map(b => (b.querySelector('.word,.num') || b).innerText.replace(/\s+/g, ' ').trim()).filter(t => /[A-Za-zㄱ-힝0-9]{2,}/.test(t))
    : () => $$('.opt').map(b => speakable(b)).filter(Boolean);
  if (pk ? optTexts().length >= 2 && optTexts().join('').length >= 8 && !$$('.opt svg').length : !skipOpts && optTexts().some(t => /\p{L}/u.test(t))) {
    const rb = document.createElement('button'); rb.className = pk ? 'say' : 'say auto-say'; rb.id = 'spo'; rb.textContent = '🔉'; rb.setAttribute('aria-label', L(B('Read the choices', '보기 읽어 주기')));
    rb.onclick = pk ? () => optTexts().forEach((t, i) => say(t, speechLang(t), i > 0)) : () => readChoices(false);
    $('#sp').after(rb);
  }
  $$('.storytext').forEach(st => { const txt = st.innerText; const b = document.createElement('button'); b.className = 'say rd'; b.setAttribute('aria-label', T().listen); b.textContent = '🔊'; b.onclick = () => say(txt); st.prepend(b); });   // read-aloud for stories and passages
  if (item.onRender) item.onRender();
  // A K listening story is read by itself after the question (12-09): 🎧 must never ask about something not heard yet.
  if (ear && item.hearText && gradeOf(game) === 'K') { say(item.hearText, 'en-US', true); const sp = $('#sp'), old = sp?.onclick; if (sp) sp.onclick = () => { old?.(); say(item.hearText, 'en-US', true); }; }
  const autoRead = item.autoRead ?? (AUTO_READ.has(game.id) || undefined);
  if (autoRead === true && !ctx.step && !DIAG.active) setTimeout(() => { if (view().firstElementChild === root0 && !$('.opt.ok')) readChoices(true); }, 60);
  const showBox = $('.show');
  if (!pk && !skipShow && !item.quietShow && showBox && !hasReplay(showBox) && /\p{L}/u.test(speakable(showBox))) {
    const mb = document.createElement('button'); mb.className = 'say auto-say auto-show'; mb.id = 'sps'; mb.textContent = '🔊'; mb.setAttribute('aria-label', L(B('Read this aloud', '자료 읽어 주기')));
    mb.onclick = e => { e.stopPropagation(); const t = speakable(showBox); if (t) say(t, speechLang(t)); };
    showBox.classList.add('auto-say-host');
    const cap = showBox.lastElementChild;   // a text-only box under the picture takes the button, so it never covers the picture
    if (cap && cap !== mb && !cap.querySelector('img,svg,canvas,button,input,.emo') && /\p{L}/u.test(cap.innerText || '')) { cap.classList.add('auto-cap'); cap.after(mb); const place = () => { if (!mb.isConnected) return removeEventListener('resize', place); const r = showBox.getBoundingClientRect(), c = cap.getBoundingClientRect(); mb.style.right = Math.max(0, r.right - c.right + 6) + 'px'; mb.style.bottom = Math.max(0, r.bottom - c.bottom + Math.max(2, (c.height - 32) / 2)) + 'px'; }; requestAnimationFrame(place); addEventListener('resize', place); }
    else showBox.prepend(mb);
  }
  const showStreak = () => {
    const chip = $('#cleanStreak'); if (!chip) return;
    const show = !pk && kidGrade() !== 'P' && !DIAG.active && !SESSION.review && document.body.classList.contains('skin-explorer') && SESSION.cleanStreak >= 3;
    chip.hidden = !show;
    if (!show) chip.replaceChildren();
    else chip.innerHTML = `<span aria-hidden="true">🔥 ${SESSION.cleanStreak}</span><span class="sr-only">${L(B(`${SESSION.cleanStreak} in a row`, `${SESSION.cleanStreak}번 연속`))}</span>`;
  };
  showStreak();
  let missed = !!ctx.resume, wrongs = 0;
  // Sound games remain guided picture practice: browser audio success is not observable reliably.
  const practice = pk && item.pkSound;
  if (DIAG.active) DIAG.decorate(game);
  $$('.opt').forEach(btn => btn.onclick = () => {
    if (btn.disabled || !still() || btn.classList.contains('no')) return;
    if (DIAG.active) { DIAG.answer(game, !!opts[+btn.dataset.i].ok, btn); return; }
    if (ctx.step) {                                  // the smaller step: feedback only, then back to the question
      if (!opts[+btn.dataset.i].ok) { btn.classList.add('no'); $('#cheer').textContent = T().again; say(T().again); setTimeout(() => btn.classList.remove('no'), 400); return; }
      btn.classList.add('ok'); $$('.opt').forEach(o => o.disabled = true);
      const back = L(B('Good! Now the first question again.', '좋아요! 이제 처음 문제를 다시 풀어요.'));
      $('#cheer').textContent = back; say(back);
      setTimeout(() => { if (still()) quiz(game, ctx.step, { resume: true }); }, 1900);
      return;
    }
    if (thinking && boss && !missed) window.Learner.noteBoss();
    if (item.fade && !pk && kidGrade() !== 'P' && !missed && !SESSION.review) scaffoldNote(game, item.fade, !!opts[+btn.dataset.i].ok);
    if (!thinking && !pk && kidGrade() !== 'P' && !missed && !SESSION.review) {
      SESSION.cleanStreak = opts[+btn.dataset.i].ok ? (SESSION.cleanStreak || 0) + 1 : 0;
      showStreak();
      if (boss) window.Learner.noteBoss();
      SESSION.misses = opts[+btn.dataset.i].ok ? 0 : (SESSION.misses || 0) + 1;
      if (SESSION.misses >= 3) { SESSION.easyNext = true; SESSION.misses = 0; }
    }
    if (opts[+btn.dataset.i].ok) {
      btn.classList.add('ok'); RC_TOK++; $$('.opt.reading').forEach(x => x.classList.remove('reading'));
      if (practice) { if (SESSION.review) reviewSolved(); else SESSION.done++; PK.recordPlay(game.id); } else recordFinal(game.id, pk ? false : missed, thinking); if (pk || !missed) addPeach();
      $('#cheer').textContent = pk ? T().prekNice : SESSION.learnerMode === 'slow' ? L(B('Great try!', '잘 도전했어요!')) : pick(T().right) + (SESSION.learnerMode === 'challenge' && !document.body.classList.contains('skin-explorer') && SESSION.cleanStreak ? ` 🏅${SESSION.cleanStreak}` : '');
      if (typeof window.rememberDictionaryWords === 'function') window.rememberDictionaryWords(item.vocab);
      if (item.after) $('#fact').textContent = L(item.after);
      say(item.vocab && S.lang !== 'en' ? item.vocab : (item.after ? L(item.after) : ''), item.vocab && S.lang !== 'en' ? 'en-US' : undefined);
      if (item.vocab && S.lang !== 'en' && item.after) say(L(item.after), undefined, true);
      $$('.opt').forEach(o => o.disabled = true);
      if (item.onCorrect) item.onCorrect();
      // 11-11 (user): a Pre-K pattern's "?" gets the chosen picture, so the row looks finished.
      if (pk) { const q = [...$$('.show span')].find(e => !e.children.length && e.textContent.trim() === '?'); if (q) q.outerHTML = opts[+btn.dataset.i].html; }
      // 11-11 (user: "it does not move on by itself"): Pre-K moves on too, a little slower than K (praise, then 1.5 s). Next still works any time.
      nextButton(() => game.play(), pk ? { auto: 2200, tail: 1500 } : {});
    } else {
      if (pk) { $('#cheer').textContent=T().prekAgain; say(T().prekAgain); return; }
      if (!thinking) SESSION.cleanStreak = 0; showStreak();
      btn.classList.add('no'); missed = true; record(game.id, false, thinking);
      $('#cheer').textContent = T().again; say(T().again);
      if (autoRead === 'miss') readChoices(true);
      setTimeout(() => btn.classList.remove('no'), 400);
      if (++wrongs === 2 && !thinking && !ctx.resume && stepDownReady(game)) {
        let small = null; try { small = game.stepDown(item); } catch (e) { small = null; }
        if (small && small.opts?.length) {
          $$('.opt').forEach(o => o.disabled = true);
          say(L(B("Let's try a smaller step first.", '먼저 작은 단계를 해 봐요.')), undefined, true);
          setTimeout(() => { if (still()) quiz(game, small, { step: item }); }, 1500);
        }
      }
    }
  });
}
// Bilingual labels: English mode shows English; Korean mode shows English + Korean (vocabulary help).
function labelText(l) { if (typeof l === 'string') return l; return S.lang === 'en' && !koHelpOn() ? l.en : `${l.en}<br>${l.ko}`; }   // 12-07: Korean under the English word only with Korean help on

// Helpers for building visuals
const emojiRow = (n, e, cls = '') => `<div class="grp ${cls}">${Array.from({ length: n }, () => `<span>${e}</span>`).join('')}</div>`;
// 12-27 (지안 "가운데 수" 1단계): wrong numbers stay one or two away from the answer (distance only, inside lo..hi), but the
// answer's place - smallest, middle or largest - is chosen first, evenly among the places lo..hi allow. Picking 1-2 away at random
// put the answer in the middle about 65% of the time (answer-place). placeNear is shared with other distance-only helpers.
const placeNear = (ans, lo, hi, n = 3) => {
  const ok = v => v >= lo && v <= hi && v !== ans, up = [1, 2].map(d => ans + d).filter(ok), down = [1, 2].map(d => ans - d).filter(ok);
  if (n !== 3) { const set = new Set([ans]); let guard = 0; while (set.size < n && guard++ < 50) { const v = ans + pick([-2, -1, 1, 2]); if (v >= lo && v <= hi) set.add(v); } return [...set].slice(1); }
  const ways = [up.length === 2 && up, up.length && down.length && [pick(down), pick(up)], down.length === 2 && down].filter(Boolean);
  return ways.length ? pick(ways) : [...up, ...down].slice(0, 2);
};
const numOpts = (ans, lo, hi, n = 3) => [ans, ...placeNear(ans, lo, hi, n)].map(v => ({ html: `<span class="num">${v}</span>`, ok: v === ans }));

const GAMES = [];
const registerGame = (g) => GAMES.push(g);
// Which games a child sees: K games for K, 1st-grade games for grade 1; thinking games (brain/create/gifted) and handwriting are shared.
const gradeOf = (g) => g.grade || (['brain', 'create', 'gifted'].includes(g.subject) || ['trace', 'draw'].includes(g.id) ? 'both' : 'K');
const GRADES = ['P', 'K', '1', '2', '3', '4', '5'];
const kidGrade = () => (GRADES.includes(curKid().grade) ? curKid().grade : 'K');
const prevGrade = (g) => GRADES[GRADES.indexOf(g) - 1] || null;
const heldGame = (g) => g.retired || (g.grade === 'P' && !PREK_READY) || g.grade === '5' && g.subject === 'ss' && !(typeof GRADE5_SS_READY !== 'undefined' && GRADE5_SS_READY);   // opened later; still reachable by ?game= for review
const visibleGames = () => GAMES.filter(g => { const gr = gradeOf(g); return !heldGame(g) && (kidGrade() === 'P' ? gr === 'P' : (gr === 'both' || gr === kidGrade() || (S.showK && gr === prevGrade(kidGrade())))); });
