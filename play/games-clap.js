'use strict';
// Clap the Parts (2026-12-09, 대표 sound check #14: "몇 문제 풀고야 알았고 clap 개념을 모르니 혼란" — teach before asking).
//  - First meeting: 👀 watch (the word is said part by part, one dot lights per part) -> 👏 together (the child claps, each clap
//    lights a dot and says that part) -> 🙋 alone (the question). Two wrong answers on one question show it again for that word.
//  - What is asked opens by the child's progress, not by date: stage 1 two-word pictures (cup-cake) and one-part words,
//    stage 2 one or two parts, stage 3 up to three parts and comparing words. Four right-first-time answers open the next stage.
//  - The word is not written before the answer (picture + 🔊), so the letters are not the clue.
(() => {
  const parse = s => s.split(/\||\n/).map(x => x.trim()).filter(Boolean).map(x => { const [w, e, say] = x.split(/\s+/); return { w, e, say: say ? say.split('-') : [w], n: say ? say.split('-').length : 1 }; });
  // word picture spoken-parts (spelled so a voice reads each part right)
  const TWO = parse(`cupcake 🧁 cup-cake|rainbow 🌈 rain-boh|snowman ⛄ snow-man|football 🏈 foot-ball|cowboy 🤠 cow-boy|pancake 🥞 pan-cake|popcorn 🍿 pop-corn|toothbrush 🪥 tooth-brush|mailbox 📫 mail-box`);
  const ONE = parse(`sun ☀️|fish 🐟|pig 🐷|bus 🚌|moon 🌙|star ⭐|duck 🦆|frog 🐸|cake 🎂|tree 🌳|key 🔑|bed 🛏️|shoe 👟|bear 🐻|goat 🐐|sheep 🐑|train 🚆|truck 🚚|book 📘|bell 🔔|sock 🧦|bread 🍞|corn 🌽|leaf 🍃`);
  const PART2 = parse(`tiger 🐯 tie-gur|rabbit 🐰 rab-bit|monkey 🐵 mun-kee|pencil ✏️ pen-sill|apple 🍎 ap-pull|pumpkin 🎃 pump-kin|zebra 🦓 zee-bruh|turtle 🐢 tur-tull|robot 🤖 row-bot
lemon 🍋 lem-un|carrot 🥕 care-rut|rocket 🚀 rock-it|panda 🐼 pan-duh|cookie 🍪 cook-ee|pizza 🍕 peet-suh|penguin 🐧 pen-gwin|dolphin 🐬 doll-fin|spider 🕷️ spy-dur|balloon 🎈 buh-loon|lizard 🦎 liz-urd`);
  const PART3 = parse(`banana 🍌 buh-nan-nuh|elephant 🐘 el-uh-fant|dinosaur 🦖 die-nuh-sore|umbrella ☂️ um-brell-uh|tomato 🍅 tuh-may-toe|potato 🥔 puh-tay-toe|octopus 🐙 ock-tuh-puss|kangaroo 🦘 kang-guh-roo
hamburger 🍔 ham-bur-gur|computer 💻 come-pew-ter|butterfly 🦋 but-ur-fly|pineapple 🍍 pine-ap-pull|koala 🐨 koh-ah-luh|volcano 🌋 vol-kay-noh|tornado 🌪️ tor-nay-doh|flamingo 🦩 fluh-ming-goh`);
  const UP = 4;
  const game = GAMES.find(g => g.id === 'syllable');
  const state = () => { if (!S.clap) S.clap = { st: lvl('syllable') >= 2 ? 3 : 1, run: 0, seen: false }; return S.clap; };
  const stageNow = () => window.__qa ? (lvl('syllable') >= 2 ? 3 : 1 + rnd(2)) : state().st;   // QA pages see every stage
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // ---- teaching screen: pictures, dots and a clapping hand; no reading needed ----
  function teach(words, done) {
    view().innerHTML = `<section class="cl-teach" aria-label="${L(B('Learn to clap the parts', '박수로 나누는 법 배우기'))}">
      <div class="cl-steps" aria-hidden="true"><span data-k="watch">👀</span>➜<span data-k="with">👏</span>➜<span data-k="alone">🙋</span></div>
      <div class="cl-pic emo"></div><div class="cl-dots" aria-hidden="true"></div>
      <button class="cl-hand" aria-label="${L(B('Clap', '박수'))}">👏</button>
      <div class="cl-acts"><button class="say" id="demoSay" aria-label="${L(B('Watch again', '다시 보기'))}">🔁</button><button class="next" id="clGo" aria-label="${L(B('My turn', '내 차례'))}">▶</button></div></section>`;
    const root = $('.cl-teach'), hand = root.querySelector('.cl-hand'), dots = root.querySelector('.cl-dots');
    let run = 0, i = 0, left = 0;
    const live = me => me === run && root.isConnected;
    const step = k => root.querySelectorAll('.cl-steps span').forEach(s => s.classList.toggle('on', s.dataset.k === k));
    const blank = w => { dots.innerHTML = w.say.map(() => '<span></span>').join(''); left = 0; };
    const beat = w => { const d = dots.children[left]; if (!d) return; d.classList.add('on'); hand.classList.remove('beat'); void hand.offsetWidth; hand.classList.add('beat'); say(w.say[left], 'en-US'); left++; };
    const finish = () => { run++; if (root.isConnected) done(); };
    async function show() {
      const me = ++run, w = words[i], p = root.querySelector('.cl-pic');
      p.textContent = w.e; p.setAttribute('role', 'img'); p.setAttribute('aria-label', w.w);
      step('watch'); hand.disabled = true; hand.classList.remove('turn'); dots.classList.remove('full'); blank(w);
      while (live(me) && view().querySelector('.sound-off')) await wait(200);   // the big sound card is open: wait for it
      if (!live(me)) return;
      say(`Watch. ${w.w}.`, 'en-US'); await wait(2000);
      for (let k = 0; k < w.say.length; k++) { if (!live(me)) return; beat(w); await wait(1000); }
      if (!live(me)) return;
      say(w.w, 'en-US'); await wait(1300); if (!live(me)) return;
      step('with'); blank(w); hand.disabled = false; hand.classList.add('turn'); say('Now you clap.', 'en-US');
    }
    hand.onclick = async () => {
      const w = words[i], me = run; if (hand.disabled) return;
      beat(w);
      if (left < w.say.length) return;
      hand.disabled = true; hand.classList.remove('turn'); dots.classList.add('full');
      await wait(1100); if (!live(me)) return;
      if (++i < words.length) return show();
      i = words.length - 1; step('alone'); say('Your turn!', 'en-US'); await wait(900); if (live(me)) finish();
    };
    root.querySelector('#demoSay').onclick = show;
    root.querySelector('#clGo').onclick = finish;
    show();
  }

  // ---- the question ----
  function item(g, w) {
    const st = state();
    let wrongs = 0, hard = false;
    const it = {
      ask: B('Clap the word. How many claps?', '낱말을 말하며 박수 쳐요. 몇 번일까요?'), cue: '👏❓', askExtra: { t: w.w, lang: 'en-US' }, quietShow: true, itemKey: 'syllable|' + w.w,
      show: `<div class="cl-q"><span class="emo cl-pic" role="img" aria-label="${w.w}">${w.e}</span><button class="say" id="hear" aria-label="${L(B('Hear the word', '낱말 듣기'))}">🔊</button></div><button class="pill cl-tap" id="clap" aria-label="${L(B('Clap once for each part', '부분마다 한 번 박수'))}">👏 <span id="cl"></span></button>`,
      opts: [1, 2, 3].map(n => ({ html: `<span class="num">${n}</span>`, label: '👏'.repeat(n), ok: n === w.n })), cls: 'shapes',
      after: B(`${w.w}: ${w.n} ${w.n === 1 ? 'clap' : 'claps'}!`, `${w.w}: 박수 ${w.n}번!`), vocab: w.w,
      onRender() {
        wrongs = 0; let c = 0;
        $('#hear').onclick = () => say(w.w, 'en-US');
        $('#clap').onclick = () => { c = c >= 4 ? 1 : c + 1; $('#cl').textContent = '●'.repeat(c); };
        if (window.__qa || DIAG.active || SESSION.review) return;
        const root = view().firstElementChild;
        $$('.opt').forEach(b => b.addEventListener('click', () => {
          if (b.querySelector('.num')?.textContent === String(w.n)) {
            if (!wrongs && !hard && st.st < 3 && ++st.run >= UP) { st.st++; st.run = 0; }
            save(); return;
          }
          if (b.disabled) return;
          wrongs++; hard = true; st.run = 0; save();
          if (wrongs === 2) { $$('.opt').forEach(o => { o.disabled = true; }); setTimeout(() => { if (view().firstElementChild === root) teach([w], () => quiz(g, it, { resume: true })); }, 1200); }
        }));
      },
      onCorrect() { const d = $('#cl'); if (d) d.textContent = '●'.repeat(w.n); }
    };
    return it;
  }
  game.play = function () {
    const lv = lvl('syllable');
    const stage = stageNow();
    if (stage === 3) {
      if (lv >= 2 && rnd(3)) return quiz(this, rnd(2) ? sylMost(2) : sylMore());
      if (lv < 2 && rnd(4) === 0) return quiz(this, sylMost(1));
      const n = 1 + rnd(3);
      return quiz(this, item(this, pick(n === 1 ? ONE : n === 2 ? PART2.concat(TWO) : PART3)));
    }
    return quiz(this, item(this, pick(rnd(2) ? ONE : stage === 1 ? TWO : PART2.concat(TWO))));
  };
  // The first-meeting lesson goes around the finished play() (adaptive-extra.js and app.js wrap it at load), because the K round
  // picker calls play() to collect questions.
  addEventListener('DOMContentLoaded', () => {
    const play = game.play;
    game.play = (...args) => {
      const st = state();
      if (st.seen || window.__qa || DIAG.active || SESSION.review) return play(...args);
      CUR_EAR = null;
      teach([TWO[0], ONE[0]], () => { st.seen = true; S.demoSeen ||= {}; S.demoSeen.syllable = true; save(); play(...args); });
      soundOffCard(game);
    };
  });
})();
