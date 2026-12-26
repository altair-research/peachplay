'use strict';
// Grade 1 reading, writing and language (Georgia's K-12 ELA Standards, 2023, K-2 band): phonological awareness, phonics, word study, texts, grammar.
// All words, stories and sentences are original. Hints for the standards: PA.4-6, P.1-3, F.1, T (stories/informational), L.GC.1 (grammar), L.V (word meaning).
const AREA1R = (u) => B(`Grade 1 Reading · ${u}`, `1학년 읽기 · ${U_KO[u] || u}`);
const AREA1W = (u) => B(`Grade 1 Writing · ${u}`, `1학년 쓰기 · ${U_KO[u] || u}`);
const G1R = (g) => registerGame(Object.assign({ grade: '1', subject: 'read' }, g, { area: AREA1R(g.u) }));
const G1W = (g) => registerGame(Object.assign({ grade: '1', subject: 'write' }, g, { area: AREA1W(g.u) }));
const wordOpts = (right, wrongs, cls = 'word') => [right, ...wrongs].map(w => ({ html: `<span class="${cls}">${w}</span>`, ok: w === right }));
const picOpt = (e, label, ok) => ({ html: `<span class="emo">${e}</span>`, label, ok });

// ---------- 1. Syllable play ----------
const COMPOUNDS = [['sunset', 'sun', 'set', '🌅'], ['cupcake', 'cup', 'cake', '🧁'], ['rainbow', 'rain', 'bow', '🌈'], ['football', 'foot', 'ball', '🏈'], ['starfish', 'star', 'fish', '⭐'], ['pancake', 'pan', 'cake', '🥞'], ['sunflower', 'sun', 'flower', '🌻'], ['bedtime', 'bed', 'time', '🛏️'], ['baseball', 'base', 'ball', '⚾'], ['goldfish', 'gold', 'fish', '🐠'], ['doghouse', 'dog', 'house', '🐕'], ['playtime', 'play', 'time', '🧸'], ['snowman', 'snow', 'man', '⛄'], ['popcorn', 'pop', 'corn', '🍿'], ['raincoat', 'rain', 'coat', '🧥']];
G1R({
  // 12-27: the second line of the big word ("− part = ?", "part ➜ part") is a hint, drawn at 0.6 size; at full size long words
  // (basket·ball / basket ➜ snow) pushed the choices off a 360×640 screen.
  id: 'sylplay', icon: '🥁', title: B('Syllable Play', '음절 놀이'), sub: B('Take apart and put together words', '낱말을 나누고 합쳐요'), u: 'Syllables',
  play() {
    const kind = lvl('sylplay')===2?'swap':pick(['delete', 'delete', 'add', 'swap']), c = pick(COMPOUNDS), [w, a, b, e] = c;
    if (kind === 'delete') {
      const first = rnd(2) === 0, ans = first ? b : a, drop = first ? a : b, ds = shuffle([...new Set(COMPOUNDS.flatMap(x => [x[1], x[2]]).filter(p => p !== a && p !== b))]).slice(0, 1).concat(drop);   // 12-20: the part to drop is a choice too, or the answer is the only choice printed in the word
      quiz(this, { ask: B(`Say "${w}" without "${drop}": what is left?`, `"${w}"에서 "${drop}" 소리를 빼면?`), show: `<div class="bigword">${e} ${w}<br><span aria-hidden="true" style="font-size:.6em">− ${drop} = ?</span></div>`, opts: wordOpts(ans, ds), cls: 'words', after: B(`${w} without ${drop} is ${ans}.`, `${w}에서 ${drop} 부분을 빼면 ${ans}.`), vocab: ans });
    } else if (kind === 'add') {
      const rev = b + a, ds = [rev, a + a].filter(x => x !== w);
      quiz(this, { ask: B(`Put the word parts together: ${a} + ${b}`, `낱말 조각을 합쳐요: ${a} + ${b}`), show: `<div class="bigword">${a} + ${b} = ?</div>`, opts: wordOpts(w, ds), cls: 'words', after: B(`${a} and ${b} make ${w}!`, `${a} + ${b} = ${w}!`), vocab: w });
    } else {
      const groups = { cake: ['cup', 'pan', 'cheese'], ball: ['foot', 'base', 'basket', 'snow'], fish: ['star', 'gold', 'jelly', 'cat'], house: ['dog', 'tree', 'doll', 'bird'], time: ['bed', 'play', 'lunch', 'day'], book: ['note', 'cook', 'text', 'work'], light: ['sun', 'moon', 'flash', 'spot'], room: ['class', 'bed', 'bath', 'play'] }, key = pick(Object.keys(groups)), [p, q] = shuffle(groups[key]).slice(0, 2), from = p + key, to = q + key;
      quiz(this, { ask: B(`Change "${p}" in "${from}" to "${q}": what word?`, `"${from}"의 "${p}"를 "${q}"(으)로 바꾸면?`), show: `<div class="bigword">${p}·${key}<br><span aria-hidden="true" style="font-size:.6em">${p} ➜ ${q}</span></div>`, opts: wordOpts(to, [key + q, p + q]), cls: 'words', after: B(`${to}!`, `${to}!`), vocab: to });
    }
  }
});

// ---------- 2. Chunks: onsets and rimes ----------
const ONR = [['bl', 'ock', 'block', '🧱'], ['fl', 'ag', 'flag', '🚩'], ['fr', 'og', 'frog', '🐸'], ['dr', 'um', 'drum', '🥁'], ['cr', 'ab', 'crab', '🦀'], ['cl', 'ock', 'clock', '🕒'], ['sw', 'im', 'swim', '🏊'], ['sp', 'oon', 'spoon', '🥄'], ['sn', 'ail', 'snail', '🐌'], ['st', 'ar', 'star', '⭐'], ['sh', 'ip', 'ship', '🚢'], ['ch', 'ip', 'chip', '🍟'], ['th', 'umb', 'thumb', '👍'], ['ch', 'ick', 'chick', '🐥'], ['sh', 'eep', 'sheep', '🐑'], ['sh', 'ell', 'shell', '🐚'], ['br', 'ush', 'brush', '🖌️'], ['tr', 'uck', 'truck', '🚚'], ['tr', 'ain', 'train', '🚂'], ['sk', 'unk', 'skunk', '🦨']];
G1R({
  id: 'onsetrime1', icon: '🧩', title: B('Chunks', '앞소리와 뒷소리'), sub: B('Blend and break words', '합치고 나눠요'), u: 'Onsets and rimes',
  play() {
    const lv = lvl('onsetrime1'), t = pick(ONR), [on, ri, w, e] = t, pool = ONR.filter(x => x !== t);
    if (rnd(2) === 0 || lv === 1) {
      const ds = shuffle(pool.filter(x => x[2] !== w && x[0] !== on && x[1] !== ri)).slice(0, 2);
      quiz(this, { ask: B(`Blend the chunks: ${on} + ${ri}`, `조각을 합쳐요: ${on} + ${ri}`), askSay: B(`${on} ${ri}. What word is it?`, `${on} ${ri}. 어떤 낱말일까요?`), show: `<div class="bigword">${on} + ${ri} = ?</div>`, opts: [t, ...ds].map(x => picOpt(x[3], x[2], x === t)), cls: 'hidelab', after: B(`${on} + ${ri} = ${w}`, `${on} + ${ri} = ${w}`), vocab: w });
    } else {
      const bad = []; for (let g = 0; g < 60 && bad.length < 2; g++) { const v = rnd(2) === 0 ? [pick(ONR.filter(x => x[0] !== on))[0], ri] : [on, pick(ONR.filter(x => x[1] !== ri))[1]]; if (!ONR.some(x => x[0] === v[0] && x[1] === v[1]) && !bad.some(q => q[0] === v[0] && q[1] === v[1])) bad.push(v); } const cand = [[on, ri], ...bad];
      quiz(this, { ask: B('Which chunks make this word?', '이 낱말은 어떤 조각으로 이루어져 있을까요?'), show: `<span class="emo">${e}</span>`, opts: cand.map((v, i) => ({ html: `<span class="word">${v[0]} + ${v[1]}</span>`, ok: i === 0 })), cls: 'words', after: B(`${w} = ${on} + ${ri}`, `${w} = ${on} + ${ri}`), vocab: w });
    }
  }
});

// ---------- 3. Sound boxes ----------
const PHON = [['ship', ['sh', 'i', 'p'], '🚢'], ['frog', ['f', 'r', 'o', 'g'], '🐸'], ['fish', ['f', 'i', 'sh'], '🐟'], ['stop', ['s', 't', 'o', 'p'], '🛑'], ['tree', ['t', 'r', 'ee'], '🌳'], ['flag', ['f', 'l', 'a', 'g'], '🚩'], ['jump', ['j', 'u', 'm', 'p'], '🦘'], ['hand', ['h', 'a', 'n', 'd'], '✋'], ['cake', ['c', 'a', 'k'], '🎂'], ['bike', ['b', 'i', 'k'], '🚲'], ['chip', ['ch', 'i', 'p'], '🍟'], ['moon', ['m', 'oo', 'n'], '🌙'], ['crab', ['c', 'r', 'a', 'b'], '🦀'], ['sun', ['s', 'u', 'n'], '☀️'], ['drum', ['d', 'r', 'u', 'm'], '🥁'], ['milk', ['m', 'i', 'l', 'k'], '🥛']];
const CHG = [['cat', 'hat', B('Change /k/ in "cat" to /h/.', '"cat"의 첫소리 /k/를 /h/로 바꿔요.'), ['mat', 'cap']], ['map', 'mat', B('Change the last sound /p/ in "map" to /t/.', '"map"의 끝소리 /p/를 /t/로 바꿔요.'), ['cap', 'mop']], ['sit', 'sat', B('Change the middle sound /i/ in "sit" to /a/.', '"sit"의 가운데 소리 /i/를 /a/로 바꿔요.'), ['sip', 'sun']], ['pig', 'big', B('Change /p/ in "pig" to /b/.', '"pig"의 첫소리 /p/를 /b/로 바꿔요.'), ['pin', 'wig']], ['hop', 'hot', B('Change the last sound /p/ in "hop" to /t/.', '"hop"의 끝소리 /p/를 /t/로 바꿔요.'), ['top', 'hat']], ['bed', 'red', B('Change /b/ in "bed" to /r/.', '"bed"의 첫소리 /b/를 /r/로 바꿔요.'), ['bad', 'bud']], ['bus', 'bug', B('Change the last sound /s/ in "bus" to /g/.', '"bus"의 끝소리 /s/를 /g/로 바꿔요.'), ['bun', 'bat']], ['cup', 'pup', B('Change /k/ in "cup" to /p/.', '"cup"의 첫소리 /k/를 /p/로 바꿔요.'), ['cut', 'sup']]];
G1R({
  id: 'phonemes1', icon: '🔈', title: B('Sound Boxes', '소리 상자'), sub: B('Count and change sounds', '소리를 세고 바꿔요'), u: 'Sounds in words',
  play() {
    const lv = lvl('phonemes1'), kind = pick(lv === 1 ? ['count', 'count', 'pos'] : ['count', 'pos', 'pos', 'change']), t = pick(PHON), [w, sn, e] = t;
    if (kind === 'count') {
      quiz(this, { ask: B(`How many sounds do you hear in "${w}"?`, `"${w}"에는 소리가 몇 개 있을까요?`), cue: '👄' + cueSounds, show: `<div class="story"><span class="emo">${e}</span></div>`, opts: numO(sn.length, [sn.length - 1, sn.length + 1, w.length], 2, 6), after: B(`${w}: ${sn.join(' - ')} (${sn.length} sounds)`, `${w}: ${sn.join(' - ')} (소리 ${sn.length}개)`), vocab: w });
    } else if (kind === 'pos') {
      const vi = Math.max(1, sn.findIndex(x => 'aeiou'.includes(x[0]))), idx = rnd(3) === 0 ? 0 : rnd(2) === 0 ? sn.length - 1 : vi, name = idx === 0 ? B('FIRST', '첫') : idx === sn.length - 1 ? B('LAST', '끝') : B('MIDDLE', '가운데'), right = sn[idx];
      const pool = [...new Set(PHON.flatMap(x => x[1]))].filter(x => !sn.includes(x) || x === right);
      const ds = shuffle(pool.filter(x => x !== right && (idx === vi && idx !== 0 && idx !== sn.length - 1 ? 'aeiou'.includes(x[0]) : !'aeiou'.includes(x[0])) )).slice(0, 2);
      let g = 0; while (ds.length < 2 && g++ < 20) { const x = pick(pool); if (x !== right && !ds.includes(x)) ds.push(x); }
      quiz(this, { ask: B(`What is the ${L(name)} sound in "${w}"?`, `"${w}"의 ${name.ko} 소리는 무엇일까요?`), askSay: B(`What is the ${L(name).toLowerCase()} sound in ${w}?`, `"${w}"의 ${name.ko} 소리는 무엇일까요?`), show: `<div class="story"><span class="emo">${e}</span><div class="sbox">${sn.map((x, i) => `<i class="${i === idx ? 'on' : ''}">${i === idx ? '?' : ''}</i>`).join('')}</div></div>`, opts: [right, ...ds].map(x => ({ html: `<span class="num">${x}</span>`, ok: x === right })), cls: 'shapes', after: B(`${w}: ${sn.join(' - ')}`, `${w}: ${sn.join(' - ')}`), vocab: w });
    } else {
      const c = pick(CHG);
      quiz(this, { ask: c[2], show: '<div class="bigword">?</div>', opts: wordOpts(c[1], c[3]), cls: 'words', after: B(`${c[0]} → ${c[1]}`, `${c[0]} → ${c[1]}`), vocab: c[1] });
    }
  }
});

// ---------- 4. Blends and digraphs ----------
const INIT_PICS = [['bl', 'block', '🧱'], ['fl', 'flag', '🚩'], ['pl', 'plane', '✈️'], ['gl', 'glove', '🧤'], ['cl', 'clock', '🕒'], ['br', 'brush', '🖌️'], ['cr', 'crab', '🦀'], ['dr', 'drum', '🥁'], ['fr', 'frog', '🐸'], ['gr', 'grapes', '🍇'], ['tr', 'tree', '🌳'], ['sk', 'skunk', '🦨'], ['sn', 'snail', '🐌'], ['sp', 'spider', '🕷️'], ['st', 'star', '⭐'], ['sh', 'ship', '🚢'], ['ch', 'chair', '🪑'], ['th', 'thumb', '👍'], ['wh', 'whale', '🐋']];
const FINAL_PICS = [['nd', 'hand', '✋'], ['nt', 'tent', '⛺'], ['mp', 'lamp', '💡'], ['sk', 'disk', '💿'], ['st', 'nest', '🪺'], ['ng', 'ring', '💍'], ['ck', 'duck', '🦆'], ['sh', 'fish', '🐟'], ['ch', 'lunch', '🍱'], ['th', 'bath', '🛁'], ['nk', 'skunk', '🦨'], ['ft', 'raft', '🛶']];
G1R({
  id: 'blends', icon: '🔠', title: B('Blends and Digraphs', '합쳐진 소리'), sub: B('sh, ch, th, bl, st...', 'sh, ch, th, bl, st...'), u: 'Blends and digraphs',
  play() {
    const lv = lvl('blends'), finalMode = lv === 2 && rnd(2) === 0, pool = finalMode ? FINAL_PICS : INIT_PICS, t = pick(pool), ds = shuffle(pool.filter(x => x[0] !== t[0])).slice(0, 2);
    if (rnd(2) === 0) {
      quiz(this, { ask: finalMode ? B(`Which letters does "${t[1]}" END with?`, `"${t[1]}" 낱말은 어떤 글자로 끝날까요?`) : B(`Which letters does "${t[1]}" START with?`, `"${t[1]}" 낱말은 어떤 글자로 시작할까요?`), cue: cueWord(finalMode), show: `<span class="emo">${t[2]}</span>`, opts: [t, ...ds].map(x => ({ html: `<span class="num">${x[0]}</span>`, ok: x === t })), cls: 'shapes', after: B(`${t[1]}: ${finalMode ? 'ends with' : 'starts with'} ${t[0]}`, `${t[1]}: ${t[0]}${finalMode ? '(으)로 끝나요' : '(으)로 시작해요'}`), vocab: t[1] });
    } else {
      quiz(this, { ask: finalMode ? B(`Which picture ENDS with "${t[0]}"?`, `끝 글자가 "${t[0]}"인 그림은?`) : B(`Which picture STARTS with "${t[0]}"?`, `첫 글자가 "${t[0]}"인 그림은?`), cue: cueWord(finalMode), show: `<div class="bigword">${t[0]}</div>`, opts: [t, ...ds].map(x => picOpt(x[2], x[1], x === t)), cls: 'hidelab', after: B(`${t[1]}: ${t[0]}`, `${t[1]}: ${t[0]}`), vocab: t[1] });
    }
  }
});

// ---------- 5. Long and short vowels ----------
const VOW = {
  a: { long: [['cake', '🎂'], ['snake', '🐍'], ['rain', '🌧️'], ['train', '🚂'], ['gate', '🚪'], ['plate', '🍽️']], short: [['cat', '🐱'], ['hat', '🎩'], ['bag', '👜'], ['map', '🗺️'], ['van', '🚐'], ['ant', '🐜']] },
  e: { long: [['tree', '🌳'], ['bee', '🐝'], ['leaf', '🍃'], ['feet', '🦶🦶'], ['sheep', '🐑'], ['queen', '👑']], short: [['bed', '🛏️'], ['pen', '🖊️'], ['hen', '🐔'], ['net', '🥅'], ['web', '🕸️'], ['nest', '🪺']] },
  i: { long: [['kite', '🪁'], ['bike', '🚲'], ['pie', '🥧'], ['ice', '🧊'], ['smile', '😊'], ['five', '🖐️']], short: [['pig', '🐷'], ['fish', '🐟'], ['six', '6️⃣'], ['lip', '👄'], ['ship', '🚢'], ['brick', '🧱']] },
  o: { long: [['boat', '⛵'], ['goat', '🐐'], ['nose', '👃'], ['rose', '🌹'], ['bone', '🦴'], ['home', '🏠'], ['coat', '🧥']], short: [['dog', '🐶'], ['fox', '🦊'], ['box', '📦'], ['pot', '🍲'], ['sock', '🧦'], ['frog', '🐸']] },
  u: { long: [['unicorn', '🦄'], ['music', '🎵'], ['tulip', '🌷'], ['cube', '🧊']], short: [['bus', '🚌'], ['sun', '☀️'], ['cup', '🥤'], ['bug', '🐛'], ['duck', '🦆'], ['drum', '🥁']] }
};
const MAGIC = [['cap', 'cape'], ['tap', 'tape'], ['kit', 'kite'], ['hop', 'hope'], ['cub', 'cube'], ['pin', 'pine'], ['rob', 'robe'], ['mad', 'made'], ['not', 'note'], ['slid', 'slide'], ['hat', 'hate'], ['bit', 'bite']];
G1R({
  id: 'longvowels', icon: '🅰️', title: B('Long and Short Vowels', '긴 모음, 짧은 모음'), sub: B('Say the vowel name or its short sound', '모음 이름? 짧은 소리?'), u: 'Vowel sounds',
  play() {
    const lv = lvl('longvowels'), v = pick(Object.keys(VOW)), kind = pick(lv === 1 ? ['findLong', 'findShort', 'sort'] : ['findLong', 'findShort', 'sort', 'magic', 'magic']);
    if (kind === 'findLong' || kind === 'findShort') {
      const wantLong = kind === 'findLong', right = pick(VOW[v][wantLong ? 'long' : 'short']), ds = shuffle(VOW[v][wantLong ? 'short' : 'long']).slice(0, 2);
      quiz(this, { ask: wantLong ? B(`Which word has the LONG ${v} sound, like its name?`, `알파벳 이름처럼 긴 ${v} 소리가 나는 낱말은?`) : B(`Which word has the SHORT ${v} sound?`, `짧은 ${v} 소리가 나는 낱말은?`), cue: `${v} ${cueVowel(wantLong)}`, askSay: wantLong ? B(`Which word has the long ${v} sound?`, `긴 ${v} 소리가 나는 낱말은?`) : B(`Which word has the short ${v} sound?`, `짧은 ${v} 소리가 나는 낱말은?`), opts: [right, ...ds].map((x, i) => picOpt(x[1], x[0], i === 0)), after: B(`${right[0]} has a ${wantLong ? 'long' : 'short'} ${v}.`, `"${right[0]}": ${wantLong ? '긴' : '짧은'} ${v} 소리예요.`), vocab: right[0] });
    } else if (kind === 'sort') {
      const long = rnd(2) === 0, w = pick(VOW[v][long ? 'long' : 'short']);
      quiz(this, { ask: B(`Is the ${v} in "${w[0]}" long or short?`, `"${w[0]}"의 ${v}는 긴 소리일까요, 짧은 소리일까요?`), show: `<div class="story"><span class="emo">${w[1]}</span></div>`, opts: ['long', 'short'].map(k => ({ html: `<span class="word">${k === 'long' ? L(B('long', '긴 소리')) : L(B('short', '짧은 소리'))} ${v} ${cueVowel(k === 'long')}</span>`, ok: (k === 'long') === long })), cls: 'words', after: B(`${w[0]}: ${long ? 'long' : 'short'} ${v}`, `${w[0]}: ${long ? '긴' : '짧은'} ${v}`), vocab: w[0] });
    } else {
      const [a, b] = pick(MAGIC);
      quiz(this, { ask: B(`Add magic e to "${a}": what word?`, `"${a}"에 마법의 e를 붙이면 어떤 낱말?`), show: `<div class="bigword">${a} + e = ?</div>`, opts: wordOpts(b, [a, a + a.slice(-1)]), cls: 'words', after: B(`${a} + e = ${b}. The magic e makes the vowel say its name.`, `${a} + e = ${b}. 마법의 e가 모음을 긴 소리로 만들어요.`), vocab: b });
    }
  }
});

// ---------- 6. Silly words ----------
const SILLY = { cvc: ['zop', 'vib', 'jud', 'kem', 'lub', 'nep', 'rit', 'wug', 'bap', 'fid', 'hib', 'mep', 'pob', 'sud', 'tib', 'dax', 'zeb', 'quib'], cvce: ['mape', 'tibe', 'sone', 'lupe', 'dibe', 'rike', 'pote', 'zane', 'lete', 'vome'], ccvc: ['blop', 'frem', 'clid', 'stup', 'glan', 'trib', 'plon', 'drit'], cvcc: ['jamp', 'felp', 'nust', 'mamp', 'dilp', 'bimp', 'vunt', 'fonk'] };
const REAL1 = ['cat', 'dog', 'sun', 'hat', 'pig', 'bus', 'cup', 'bed', 'fox', 'hen', 'map', 'sit', 'hop', 'run', 'fan', 'pin', 'log', 'mud', 'tub', 'net', 'jam', 'rug', 'wet', 'ham', 'van', 'pot', 'kid', 'zip', 'frog', 'jump', 'milk', 'flag', 'drum', 'stop'];
const RHYME_SILLY = [['cat', 'zat'], ['dog', 'zog'], ['sit', 'vit'], ['hop', 'zop'], ['bed', 'ked'], ['cup', 'dup'], ['fan', 'yan'], ['pin', 'vin'], ['mud', 'vud'], ['run', 'zun']];
G1R({
  id: 'silly', icon: '🤪', title: B('Silly Words', '엉터리 낱말'), sub: B('Sound it out!', '소리 내어 읽어요'), u: 'Decoding',
  play() {
    const lv = lvl('silly'), kind = pick(lv === 1 ? ['which', 'which', 'rhyme'] : ['which', 'long', 'rhyme', 'blend']);
    if (kind === 'which') {
      const pool = lv === 1 ? SILLY.cvc : [...SILLY.cvc, ...SILLY.ccvc, ...SILLY.cvcc], silly = pick(pool), reals = shuffle(REAL1.filter(w => w.length === silly.length || lv === 2)).slice(0, 2);
      quiz(this, { ask: B('Sound them out: which one is not a real word?', '소리 내어 읽고 진짜가 아닌 낱말은?'), askSay: B('Which one is a silly word, not a real word?', '진짜 낱말이 아닌 엉터리 낱말은 어느 것일까요?'), cue: '🤪❓', opts: wordOpts(silly, reals), cls: 'words', after: B(`"${silly}" is a silly word. You can still sound it out!`, `"${silly}" 낱말은 엉터리 낱말이에요. 그래도 소리 내어 읽을 수 있어요!`), vocab: silly });
    } else if (kind === 'long') {
      const right = pick(SILLY.cvce), ds = shuffle(SILLY.cvc).slice(0, 2);
      quiz(this, { ask: B('Which silly word has a LONG vowel sound (magic e)?', '긴 모음 소리(마법의 e)가 나는 엉터리 낱말은?'), opts: wordOpts(right, ds), cls: 'words', after: B(`"${right}" ends with a magic e, so the vowel says its name.`, `"${right}" 낱말은 마법의 e가 있어서 모음이 긴 소리로 나요.`), vocab: right });
    } else if (kind === 'rhyme') {
      const [real, sil] = pick(RHYME_SILLY), ds = shuffle(RHYME_SILLY.filter(x => x[0] !== real && x[1].slice(1) !== sil.slice(1))).slice(0, 2).map(x => x[1]);
      quiz(this, { ask: B(`Which silly word rhymes with "${real}"?`, `"${real}" 낱말과 끝소리가 같은(라임이 맞는) 엉터리 낱말은?`), cue: cueWord(true), show: `<div class="bigword">${real}</div>`, opts: wordOpts(sil, ds), cls: 'words', after: B(`${real} and ${sil} rhyme.`, `${real}, ${sil}: 끝소리가 같아서 라임이 맞아요.`), vocab: sil });
    } else {
      const right = pick(SILLY.ccvc), ds = [pick(SILLY.cvc), pick(SILLY.cvcc)];
      quiz(this, { ask: B('Which silly word starts with two consonant sounds?', '자음 소리 두 개로 시작하는 엉터리 낱말은?'), cue: cueWord(false), opts: wordOpts(right, ds), cls: 'words', after: B(`"${right}" starts with ${right.slice(0, 2)}.`, `"${right}" 낱말은 ${right.slice(0, 2)}(으)로 시작해요.`), vocab: right });
    }
  }
});

// ---------- 7. Two-syllable words ----------
const SYL2 = [['rabbit', 'rab-bit', '🐰'], ['sunset', 'sun-set', '🌅'], ['pencil', 'pen-cil', '✏️'], ['basket', 'bas-ket', '🧺'], ['butter', 'but-ter', '🧈'], ['kitten', 'kit-ten', '🐱'], ['puppy', 'pup-py', '🐶'], ['magnet', 'mag-net', '🧲'], ['picnic', 'pic-nic', '🧺'], ['tiger', 'ti-ger', '🐯'], ['robot', 'ro-bot', '🤖'], ['music', 'mu-sic', '🎵'], ['paper', 'pa-per', '📄'], ['flower', 'flow-er', '🌸'], ['spider', 'spi-der', '🕷️'], ['window', 'win-dow', '🪟'], ['pumpkin', 'pump-kin', '🎃'], ['candy', 'can-dy', '🍬'], ['monkey', 'mon-key', '🐵'], ['cactus', 'cac-tus', '🌵']];
const SYL3 = [['butterfly', 'but-ter-fly', '🦋'], ['banana', 'ba-na-na', '🍌'], ['elephant', 'el-e-phant', '🐘'], ['dinosaur', 'di-no-saur', '🦖'], ['umbrella', 'um-brel-la', '☂️']];
G1R({
  id: 'twosyl', icon: '✂️', title: B('Two-Syllable Words', '두 음절 낱말'), sub: B('Split, count, join', '나누고 세고 합쳐요'), u: 'Syllables',
  play() {
    const lv = lvl('twosyl'), kind = pick(lv === 1 ? ['split', 'split', 'join'] : ['split', 'join', 'count', 'count']), t = pick(kind === 'count' && lv === 2 ? [...SYL2, ...SYL3] : SYL2), [w, sp, e] = t, parts = sp.split('-');
    if (kind === 'split') {
      const other = (() => { const out = []; for (let i = 1; i < w.length; i++) { const c = w.slice(0, i) + '-' + w.slice(i); if (c !== sp) out.push(c); } return out; })(), ds = shuffle(other).slice(0, 2);
      quiz(this, { ask: B(`How do you split "${w}" into syllables?`, `"${w}" 낱말을 음절로 나누면 어떻게 될까요?`), cue: '✂️', show: `<div class="bigword">${e} ${w}</div>`, opts: wordOpts(sp, ds), cls: 'words', after: B(`${sp}`, `${sp}`), vocab: w });
    } else if (kind === 'join') {
      quiz(this, { ask: B(`Put the syllables together: ${parts.join(' + ')}`, `음절을 합쳐요: ${parts.join(' + ')}`), show: `<div class="bigword">${e} ${parts.join(' + ')} = ?</div>`, opts: wordOpts(w, [parts.slice().reverse().join(''), parts[0] + parts[0]].filter(x => x !== w)), cls: 'words', after: B(`${parts.join(' + ')} = ${w}`, `${parts.join(' + ')} = ${w}`), vocab: w });
    } else {
      quiz(this, { ask: B(`How many syllables are in "${w}"?`, `"${w}" 낱말은 음절이 몇 개일까요?`), cue: '👏❓', show: `<div class="bigword">${e} ${w}</div>`, opts: numO(parts.length, [1, 2, 3, 4], 1, 4), after: B(`${sp} (${parts.length})`, `${sp} (${parts.length})`), vocab: w });
    }
  }
});

// ---------- 8. Tricky words ----------
const TRICKY = [['said', 'My mom ___ hello.', '엄마가 안녕이라고 ___.', ['sed', 'sayd']], ['was', 'It ___ a fun day.', '재미있는 날이 ___.', ['wuz', 'woz']], ['they', '___ like to play.', '___ 놀기를 좋아해요.', ['thay', 'thea']], ['there', 'Put it over ___.', '저기에 놓아요: ___.', ['thier', 'ther']], ['where', '___ is my hat?', '내 모자가 ___ 있어요?', ['wear', 'wher']], ['what', '___ is that?', '그건 ___이에요?', ['wat', 'whut']], ['who', '___ is at the door?', '문 앞에 ___ 있어요?', ['hoo', 'whoo']], ['come', 'Please ___ here.', '여기로 ___.', ['kome', 'coem']], ['some', 'I want ___ milk.', '우유 ___ 주세요.', ['sum', 'soum']], ['one', 'I have ___ dog.', '강아지가 ___ 마리 있어요.', ['wun', 'won']], ['two', 'I see ___ birds.', '새가 ___ 마리 보여요.', ['too', 'tu']], ['because', 'I smile ___ I am happy.', '행복해서 웃어요: ___.', ['becuz', 'becaus']], ['again', 'Let us try ___!', '___ 해 봐요!', ['agen', 'agan']], ['friend', 'She is my ___.', '그 애는 내 ___예요.', ['frend', 'freind']], ['people', 'Many ___ came.', '많은 ___이 왔어요.', ['peple', 'peeple']], ['would', 'I ___ like a snack.', '간식을 ___ 좋겠어요.', ['wud', 'woud']], ['could', 'I ___ jump high.', '나는 높이 뛸 수 ___.', ['cud', 'coud']], ['very', 'It is ___ hot.', '___ 더워요.', ['verry', 'vary']], ['give', 'Please ___ me a pen.', '펜을 ___ 주세요.', ['giv', 'gif']], ['have', 'We ___ a cat.', '우리는 고양이를 ___.', ['hav', 'haf']], ['are', 'We ___ happy.', '우리는 행복___.', ['ar', 'arr']], ['your', 'Is this ___ coat?', '이것이 ___ 코트예요?', ['yor', 'youre']], ['of', 'A cup ___ milk.', '우유 한 컵 ___.', ['uv', 'ov']], ['do', 'What will you ___?', '무엇을 ___ 거예요?', ['doo', 'du']], ['from', 'A gift ___ Grandma.', '할머니___ 온 선물.', ['frum', 'frm']], ['want', 'I ___ a cookie.', '쿠키를 ___.', ['wont', 'wunt']], ['school', 'I go to ___.', '나는 ___에 가요.', ['skool', 'scool']], ['great', 'That was a ___ game!', '___ 경기였어요!', ['grait', 'greit']], ['away', 'The bird flew ___.', '새가 ___ 날아갔어요.', ['awey', 'awae']], ['love', 'I ___ my dog.', '나는 내 강아지를 ___.', ['luv', 'lov']], ['mother', 'My ___ is kind.', '내 ___는 친절해요.', ['mothur', 'muther']], ['father', 'My ___ reads to me.', '내 ___가 책을 읽어 줘요.', ['fathur', 'fahter']], ['together', 'We play ___.', '우리는 ___ 놀아요.', ['togethur', 'toegether']], ['around', 'Run ___ the tree.', '나무 ___를 달려요.', ['arownd', 'aroud']], ['their', 'That is ___ house.', '저것은 ___ 집이에요.', ['thare', 'thier']], ['many', 'I have ___ toys.', '장난감이 ___ 있어요.', ['meny', 'mani']], ['any', 'Do you have ___ gum?', '껌 ___ 있어요?', ['eny', 'ani']], ['laugh', 'The joke made me ___.', '그 농담에 ___.', ['laf', 'lauf']], ['move', 'Please ___ over.', '옆으로 ___.', ['moov', 'muve']], ['once', '___ I saw a bear.', '___ 곰을 본 적이 있어요.', ['wunce', 'onse']]];
TRICKY.push(...[["does","Mom ___ the dishes.","엄마가 설거지를 ___.",["duz","dose"]],
  ["were","We ___ at home.","우리는 집에 ___.",["wer","wurr"]],
  ["only","I have ___ one.","하나___ 있어요.",["onlee","olny"]],
  ["every","We read ___ day.","___ 책을 읽어요.",["evry","everry"]],
  ["buy","We will ___ fruit.","과일을 ___ 거예요.",["bie","bui"]],
  ["eight","Four plus four is ___.","4 더하기 4는 ___예요.",["ait","eigt"]],
  ["light","Turn on the ___.","___을 켜요.",["lite","ligt"]],
  ["right","Raise your ___ hand.","___ 손을 들어요.",["rite","rigt"]],
  ["write","I can ___ my name.","내 이름을 ___ 수 있어요.",["writ","wryte"]],
  ["know","I ___ the answer.","답을 ___.",["kno","knowe"]],
  ["new","I have a ___ hat.","___ 모자가 있어요.",["newe","noo"]],
  ["eye","I wink with one ___.","한쪽 ___으로 윙크해요.",["ie","eiy"]]]);
G1R({
  id: 'tricky1', icon: '🪄', title: B('Tricky Words', '까다로운 낱말'), sub: B('Words you cannot sound out', '소리와 철자가 다른 낱말'), u: 'Sight words',
  play() {
    const lv = lvl('tricky1'), t = pick(TRICKY), [w, sent, ko, ds] = t;
    if (lv === 1) {
      quiz(this, { ask: B('Spell it.', '듣고 맞는 철자를 골라요.'), askExtra: { t: w, lang: 'en-US' },
        opts: wordOpts(w, ds), cls: 'words', after: B(w, w) });
      return;
    }
    const filled = sent.replace('___', `<span class="qbox">?</span>`);
    quiz(this, { ask: B('Which correctly spelled word fits the sentence?', '문장에 맞고 철자가 바른 낱말은?'), askSay: B(sent.replace('___', 'blank'), ko.replace('___', '')), show: `<div class="bigword sent">${filled}</div>`, opts: wordOpts(w, ds), cls: 'words', after: B(sent.replace('___', w), ko.replace('___', w)), vocab: sent.replace('___', w) });
  }
});

// ---------- 9. Spell it (tiles) ----------
const SPELL1 = [[['sh', 'i', 'p'], '🚢', B('ship', '배')], [['ch', 'i', 'p'], '🍟', B('chip', '감자칩')], [['f', 'r', 'o', 'g'], '🐸', B('frog', '개구리')], [['f', 'l', 'a', 'g'], '🚩', B('flag', '깃발')], [['s', 't', 'ar'], '⭐', B('star', '별')], [['d', 'r', 'u', 'm'], '🥁', B('drum', '북')], [['c', 'r', 'a', 'b'], '🦀', B('crab', '게')], [['s', 'w', 'i', 'm'], '🏊', B('swim', '수영')], [['d', 'u', 'ck'], '🦆', B('duck', '오리')], [['t', 'r', 'ai', 'n'], '🚂', B('train', '기차')], [['c', 'a', 'k', 'e'], '🎂', B('cake', '케이크')], [['b', 'i', 'k', 'e'], '🚲', B('bike', '자전거')], [['r', 'ai', 'n'], '🌧️', B('rain', '비')], [['b', 'oa', 't'], '⛵', B('boat', '보트')], [['t', 'r', 'ee'], '🌳', B('tree', '나무')]];
const SPELL2 = [[['rab', 'bit'], '🐰', B('rabbit', '토끼')], [['sun', 'set'], '🌅', B('sunset', '노을')], [['pen', 'cil'], '✏️', B('pencil', '연필')], [['but', 'ter'], '🧈', B('butter', '버터')], [['kit', 'ten'], '🐱', B('kitten', '새끼 고양이')], [['pic', 'nic'], '🧺', B('picnic', '소풍')], [['bas', 'ket'], '🧺', B('basket', '바구니')], [['mag', 'net'], '🧲', B('magnet', '자석')], [['pump', 'kin'], '🎃', B('pumpkin', '호박')], [['win', 'dow'], '🪟', B('window', '창문')]];
const moreSpellings = rows => rows.map(([chunks, icon, ko]) => {
  const parts = chunks.split(' '), word = parts.join('');
  return [parts, icon, B(word, ko)];
});
SPELL1.push(...moreSpellings([["bl o ck","🧱","블록"],
  ["cl o ck","🕒","시계"],
  ["s p oo n","🥄","숟가락"],
  ["s n ai l","🐌","달팽이"],
  ["th u mb","👍","엄지"],
  ["ch i ck","🐥","병아리"],
  ["sh ee p","🐑","양"],
  ["sh e ll","🐚","조개"],
  ["b r u sh","🖌️","붓"],
  ["t r u ck","🚚","트럭"],
  ["s k u nk","🦨","스컹크"],
  ["sh o p","🏪","가게"],
  ["f l a t","⬜","평평한"],
  ["p l u m","🟣","자두"],
  ["g r a p e","🍇","포도"],
  ["b r ea d","🍞","빵"],
  ["s t o n e","🪨","돌"],
  ["ch ee s e","🧀","치즈"],
  ["f l ow er","🌼","꽃"],
  ["th r ee","3️⃣","셋"],
  ["c r ow n","👑","왕관"],
  ["s n ow","❄️","눈"],
  ["s l i d e","🛝","미끄럼틀"],
  ["p l a n t","🪴","식물"],
  ["d r e ss","👗","원피스"],
  ["s k a t e","⛸️","스케이트"],
  ["s p i n","🌀","돌기"],
  ["f l y","🪰","파리"],
  ["sh ar k","🦈","상어"],
  ["wh a l e","🐋","고래"],
  ["wh ee l","🛞","바퀴"],
  ["b r i ck","🧱","벽돌"]]));
SPELL2.push(...moreSpellings([["ap ple","🍎","사과"],
  ["ba na na","🍌","바나나"],
  ["but ter fly","🦋","나비"],
  ["el e phant","🐘","코끼리"],
  ["um brel la","☂️","우산"],
  ["di no saur","🦖","공룡"],
  ["lem on","🍋","레몬"],
  ["car rot","🥕","당근"],
  ["cook ie","🍪","과자"],
  ["piz za","🍕","피자"],
  ["cher ries","🍒","체리"],
  ["pea nut","🥜","땅콩"],
  ["mel on","🍈","멜론"],
  ["tur tle","🐢","거북이"],
  ["pen guin","🐧","펭귄"],
  ["dol phin","🐬","돌고래"],
  ["ze bra","🦓","얼룩말"],
  ["spi der","🕷️","거미"],
  ["la dy bug","🐞","무당벌레"],
  ["kan ga roo","🦘","캥거루"],
  ["oc to pus","🐙","문어"],
  ["rock et","🚀","로켓"],
  ["air plane","✈️","비행기"],
  ["trac tor","🚜","트랙터"],
  ["bal loon","🎈","풍선"],
  ["but ton","🔘","단추"],
  ["scis sors","✂️","가위"],
  ["tro phy","🏆","트로피"],
  ["to ma to","🍅","토마토"],
  ["po ta to","🥔","감자"],
  ["pine ap ple","🍍","파인애플"],
  ["broc co li","🥦","브로콜리"],
  ["bi cy cle","🚲","자전거"],
  ["rain bow","🌈","무지개"],
  ["cup cake","🧁","컵케이크"],
  ["pic ture","🖼️","그림"]]));
G1W({
  id: 'spell1', icon: '🔡', title: B('Spell It', '철자 쓰기'), sub: B('Build the word from sound chunks', '소리 조각으로 낱말 만들기'), u: 'Spelling',
  play() {
    const t = pick(lvl('spell1') === 1 ? SPELL1 : SPELL2), pool = ['th', 'ay', 'er', 'i', 'a', 'o', 'oo', 'sh', 'ing', 'ou'].filter(x => !t[0].includes(x));
    tileRound(this, { ask: B('Spell the word. Tap the sound chunks in order!', '소리 조각을 차례로 눌러 낱말의 철자를 만들어요!'), show: `<span class="emo">${t[1]}</span>`, target: t[0], extra: shuffle(pool).slice(0, 2), speakTiles: false, hearWord: t[0].join(''), after: B(`${t[0].join('')}!`, `${t[0].join('')} — ${t[2].ko}!`), vocab: t[0].join('') });
  }
});

// Invented scenes support a literal detail or a reason grounded in the text.
const READ_EVENTS_1 = [["The room was dark.","방이 어두웠어요.","turned on a lamp","등을 켰어요."],
  ["The floor was wet.","바닥이 젖었어요.","dried it with a towel","수건으로 닦았어요."],
  ["The paper kept blowing away.","종이가 자꾸 날아갔어요.","put a stone on it","위에 돌을 올렸어요."],
  ["The plant drooped.","식물이 축 처졌어요.","gave it water","물을 줬어요."],
  ["The gate would not shut.","문이 닫히지 않았어요.","moved the rock in the way","앞을 막은 돌을 치웠어요."],
  ["A shoe was loose.","신발 끈이 풀렸어요.","tied the laces","끈을 묶었어요."],
  ["The box was too heavy.","상자가 너무 무거웠어요.","asked a friend to help","친구에게 도와달라고 했어요."],
  ["The mug had a crack.","컵에 금이 갔어요.","poured the water into another cup","물을 다른 컵에 옮겼어요."],
  ["The shelf was too high.","선반이 너무 높았어요.","asked a grown-up to reach it","어른에게 꺼내 달라고 했어요."],
  ["The marker had dried out.","색펜이 말랐어요.","used a new marker","새 색펜을 썼어요."],
  ["Rain fell on the path.","길에 비가 내렸어요.","opened an umbrella","우산을 폈어요."],
  ["The air was cold.","공기가 추웠어요.","put on a coat","외투를 입었어요."],
  ["The ball rolled under a bench.","공이 의자 밑으로 굴러갔어요.","reached under the bench","의자 밑으로 손을 뻗었어요."],
  ["The lid was stuck.","뚜껑이 꽉 끼었어요.","asked for help to open it","뚜껑을 열어 달라고 했어요."],
  ["The kite string snapped.","연줄이 끊어졌어요.","tied on a new string","새 줄을 묶었어요."],
  ["The book kept falling shut.","책이 자꾸 덮였어요.","held the pages open","책장을 펴서 잡았어요."],
  ["The bag had a hole.","가방에 구멍이 났어요.","moved the things into a basket","물건을 바구니로 옮겼어요."],
  ["The paper was too big for the box.","종이가 상자에 들어가기에는 너무 컸어요.","folded the paper in half","종이를 반으로 접었어요."],
  ["The pencil point broke.","연필심이 부러졌어요.","sharpened the pencil","연필을 깎았어요."],
  ["The room was noisy.","방이 시끄러웠어요.","moved to a quiet spot","조용한 곳으로 옮겼어요."],
  ["The puzzle pieces got mixed up.","퍼즐 조각들이 섞였어요.","sorted them by color","색깔별로 조각을 나눴어요."],
  ["The sign was hard to read.","표지판 글을 읽기 어려웠어요.","made the letters bigger","글자를 더 크게 썼어요."],
  ["The toy car would not roll.","장난감 차가 구르지 않았어요.","cleared the dirt from its wheel","바퀴의 흙을 털었어요."],
  ["The wind blew the hat away.","바람이 모자를 날렸어요.","picked up the hat","모자를 주웠어요."],
  ["The snack was in a closed jar.","간식이 닫힌 통에 있었어요.","unscrewed the top","뚜껑을 돌려 열었어요."],
  ["The seed tray was dry.","씨앗을 심은 판이 말랐어요.","misted the soil","흙에 물을 뿌렸어요."],
  ["The blocks tipped over.","블록이 쓰러졌어요.","built on a flat board","평평한 판에 다시 쌓았어요."],
  ["The small pieces were hard to find.","작은 조각을 찾기 어려웠어요.","put them in a bright tray","밝은색 쟁반에 담았어요."],
  ["The tape would not stick.","테이프가 붙지 않았어요.","wiped the dusty surface","먼지 묻은 곳을 닦았어요."],
  ["The page ripped.","종이가 찢어졌어요.","taped the tear","찢어진 곳에 테이프를 붙였어요."],
  ["The cup kept tipping.","컵이 자꾸 넘어졌어요.","set it on a flat table","평평한 탁자에 컵을 놓았어요."],
  ["The basket was full.","바구니가 꽉 찼어요.","found another basket","다른 바구니를 찾았어요."],
  ["The painting was still wet.","그림의 물감이 아직 젖어 있었어요.","left it to dry","말리려고 그대로 뒀어요."],
  ["The toy was out of reach.","장난감에 손이 닿지 않았어요.","called a grown-up","어른을 불렀어요."],
  ["The line on the page was crooked.","종이 위 선이 삐뚤었어요.","used a ruler","자를 썼어요."],
  ["The books fell sideways.","책이 옆으로 쓰러졌어요.","put a bookend at the side","옆에 책 받침대를 놓았어요."]].map(([en,ko,action,actionKo]) => [B(en,ko),B(action,actionKo)]);
// 12-26 (서연 130b): "Ana set it on a flat table because the cup kept tipping" - "it" came before the thing it means. When the
// action is said FIRST (joinit "___ because"), these actions name the thing and the reason says "it" / "they".
const READ_EVENT_FRONT_1 = {'dried it with a towel':['dried the floor with a towel','it was wet'],'put a stone on it':['put a stone on the paper','it kept blowing away'],
  'gave it water':['gave the plant water','it drooped'],'asked a grown-up to reach it':['asked a grown-up to reach the high shelf','it was too high'],
  'asked for help to open it':['asked for help to open the lid','it was stuck'],'sorted them by color':['sorted the puzzle pieces by color','they got mixed up'],
  'cleared the dirt from its wheel':["cleared the dirt from the toy car's wheel",'it would not roll'],'put them in a bright tray':['put the small pieces in a bright tray','they were hard to find'],
  'set it on a flat table':['set the cup on a flat table','it kept tipping'],'left it to dry':['left the painting to dry','it was still wet']};
// 12-21 (지안, 서연 128): a picture for each half of an event [what happened, what the child did]. The passage shows only the half that is NOT asked, so the picture never is the answer. The action half leaves out the object named in the cause (no jar in the picture when the answer is "Snack in closed jar"), except the pencil and the basket.
const READ_EVENT_PICS_1 = [['🌑','💡'],['💦','🧽✨'],['📄💨','🪨'],['🥀','💧'],['🚪❌','👐🪨'],['👟❗','🎀'],['📦😣','🧒🤝🧒'],['☕💥','🥛'],['📚⬆️','🙋🧑'],['🖍️❌','🆕'],['🌧️','☂️'],['🥶','🧥'],['⚽🪑','🤚'],['🫙😣','🙋'],['🪁❌','🧵'],['📕','🤲'],['👜🕳️','🧺'],['📄📦','👐'],['✏️❌','✏️✨'],['🔊😣','🤫'],['🧩🧩','🔴🔵🟢'],['🪧😕','🔠'],['🚗❌','🧽'],['🎩💨','🤲'],['🍪🫙','🔄'],['🌱😣','💦'],['🧱💥','🟫'],['🧩😕','🍽️✨'],['🩹❌','🧽'],['📄💥','🩹'],['🥤↘️','👇'],['🧺😣','🧺🧺'],['🖼️💦','⏳'],['🧸⬆️','📣🧑'],['〰️😕','📏'],['📚↘️','✋']];
const READ_FACE_1 = { Ana: '👧', Ben: '👦', Mia: '👩‍🦰', Leo: '🧑‍🦱', 'Red Team': '🟥', 'Blue Team': '🟦' };
const readEventPics = (events, who, level) => `<div class="ev-pics" aria-hidden="true">${events.map((e, i) => `<span class="ev-card"><span class="ev-who">${READ_FACE_1[who[i][0]]}<small>${who[i][0]}</small></span><span class="ev-pic">${READ_EVENT_PICS_1[READ_EVENTS_1.indexOf(e)][level === 2 ? 1 : 0]}</span></span>`).join('')}</div>`;
// 12-20: two children (or two teams) act in one passage and the question names one, so finding a choice printed in the passage is not enough - the child must read who did it.
const readEventWords = (a, b) => { const w = t => new Set((t.en.toLowerCase().match(/[a-z]+/g) || []).map(x => ({ called: 'asked', help: 'asked', opening: 'asked', dried: 'dry', wet: 'dry', misted: 'water', tape: 'taped' }[x] || x)).filter(x => !['a', 'the', 'it', 'to', 'in', 'on', 'of', 'was', 'too', 'used', 'by', 'at', 'its', 'and', 'would', 'not', 'kept', 'up', 'from', 'for', 'had'].includes(x))), A = w(a); return [...w(b)].some(x => A.has(x)); };
const readEventClash = (x, y) => readEventWords(B(x[0].en + ' ' + x[1].en), B(y[0].en + ' ' + y[1].en));
function readEvent1(game, level, isReport) {
  const first = pick(READ_EVENTS_1), count = t => t.en.split(' ').length, size = x => count(x[0]) + count(x[1]);
  const near = READ_EVENTS_1.filter(x => x !== first && !readEventClash(first, x));
  // Grade 1 passages stay within 25 words (docs/age-fit-standard.md).
  const fits = near.filter(x => size(first) + size(x) + (isReport ? 6 : 4) <= 25), second = pick(fits.length ? fits : [near.sort((a, b) => size(a) - size(b))[0]]);
  const who = isReport ? shuffle([['Red Team', '빨강 팀'], ['Blue Team', '파랑 팀']]) : shuffle([['Ana', '아나'], ['Ben', '벤'], ['Mia', '미아'], ['Leo', '레오']]).slice(0, 2);
  const events = [first, second], at = rnd(2), [cause, action] = events[at], other = events[1 - at], [n, k] = who[at];
  const line = i => B(events[i][0].en.slice(0, -1) + ', so ' + who[i][0] + ' ' + events[i][1].en + '.', events[i][0].ko.replace(/어요\.$/, '고, ') + who[i][1] + (isReport ? '은 ' : /[가-힣]$/.test(who[i][1]) && (who[i][1].charCodeAt(who[i][1].length - 1) - 0xAC00) % 28 ? '은 ' : '는 ') + events[i][1].ko);
  const field = level === 2 ? 0 : 1, answer = level === 2 ? cause : action;
  const distance = text => Math.abs(text.en.length - answer.en.length) + Math.abs(text.ko.length - answer.ko.length);
  const third = shuffle(READ_EVENTS_1.filter(x => !events.includes(x) && !events.some(e => readEventClash(e, x)))).sort((a, b) => distance(a[field]) - distance(b[field])).slice(0, 4);
  const alternatives = [other, pick(third)];
  const material = B(line(0).en + ' ' + line(1).en, line(0).ko + ' ' + line(1).ko);
  const josa = (k.charCodeAt(k.length - 1) - 0xAC00) % 28 ? '이' : '가', topic = josa === '이' ? '은' : '는';
  const ask = level === 2
    ? B('Why did ' + n + ' do that?', k + josa + ' 왜 그렇게 했나요?')
    : B('What did ' + n + ' do?', k + topic + ' 무엇을 했나요?');
  // Short option captions keep the full action in the story and its read-aloud.
  const briefActions = new Map([["turned on a lamp","lit a lamp","등을 켰어요"],["dried it with a towel","used a towel","수건으로 닦았어요"],["put a stone on it","added a stone","돌을 올렸어요"],["gave it water","gave it water","물을 줬어요"],["moved the rock in the way","moved the blocking rock","막은 돌을 치웠어요"],["tied the laces","tied the laces","끈을 묶었어요"],["asked a friend to help","asked a friend","친구에게 부탁했어요"],["poured the water into another cup","used another cup","다른 컵으로 옮겼어요"],["asked a grown-up to reach it","asked a grown-up","어른에게 부탁했어요"],["used a new marker","used a new marker","새 색펜을 썼어요"],["opened an umbrella","opened an umbrella","우산을 폈어요"],["put on a coat","put on a coat","외투를 입었어요"],["reached under the bench","reached under the bench","의자 밑으로 뻗었어요"],["asked for help to open it","asked for opening help","열어달라고 부탁했어요"],["tied on a new string","tied a new string","새 줄을 묶었어요"],["held the pages open","held the pages open","책장을 잡았어요"],["moved the things into a basket","used a basket","바구니로 옮겼어요"],["folded the paper in half","folded it in half","종이를 반으로 접었어요"],["sharpened the pencil","sharpened the pencil","연필을 깎았어요"],["moved to a quiet spot","moved somewhere quiet","조용한 곳으로 옮겼어요"],["sorted them by color","sorted them by color","색깔별로 나눴어요"],["made the letters bigger","made the letters bigger","글자를 크게 썼어요"],["cleared the dirt from its wheel","cleaned the dirty wheel","바퀴의 흙을 털었어요"],["picked up the hat","picked up the hat","모자를 주웠어요"],["unscrewed the top","unscrewed the top","뚜껑을 돌려 열었어요"],["misted the soil","misted the soil","흙에 물을 뿌렸어요"],["built on a flat board","used a flat board","평평한 판에 쌓았어요"],["put them in a bright tray","used a bright tray","밝은 쟁반에 담았어요"],["wiped the dusty surface","wiped off the dust","먼지를 닦았어요"],["taped the tear","taped the tear","찢어진 곳을 붙였어요"],["set it on a flat table","used a flat table","평평한 탁자에 놓았어요"],["found another basket","found another basket","다른 바구니를 찾았어요"],["left it to dry","left it to dry","그대로 말렸어요"],["called a grown-up","called a grown-up","어른을 불렀어요"],["used a ruler","used a ruler","자를 썼어요"],["put a bookend at the side","added a bookend","책 버팀대를 놓았어요"]].map(([key,en,ko])=>[key,B(en,ko)]));
  const briefCauses = new Map([["The room was dark.","Dark room","어두운 방"],["The floor was wet.","Wet floor","젖은 바닥"],["The paper kept blowing away.","Paper blew away","날아가는 종이"],["The plant drooped.","Drooping plant","축 처진 식물"],["The gate would not shut.","Gate stuck open","닫히지 않는 문"],["A shoe was loose.","Loose shoe","풀린 신발"],["The box was too heavy.","Heavy box","무거운 상자"],["The mug had a crack.","Cracked mug","금 간 컵"],["The shelf was too high.","Shelf too high","너무 높은 선반"],["The marker had dried out.","Dried-out marker","마른 색펜"],["Rain fell on the path.","Rainy path","비 내리는 길"],["The air was cold.","Cold air","추운 공기"],["The ball rolled under a bench.","Ball under bench","의자 밑 공"],["The lid was stuck.","Stuck lid","끼인 뚜껑"],["The kite string snapped.","Snapped kite string","끊어진 연줄"],["The book kept falling shut.","Book kept closing","자꾸 덮이는 책"],["The bag had a hole.","Hole in bag","구멍 난 가방"],["The paper was too big for the box.","Paper too big","너무 큰 종이"],["The pencil point broke.","Broken pencil point","부러진 연필심"],["The room was noisy.","Noisy room","시끄러운 방"],["The puzzle pieces got mixed up.","Mixed puzzle pieces","섞인 퍼즐 조각"],["The sign was hard to read.","Hard-to-read sign","읽기 어려운 표지판"],["The toy car would not roll.","Car would not roll","구르지 않는 차"],["The wind blew the hat away.","Hat blew away","날아간 모자"],["The snack was in a closed jar.","Snack in closed jar","닫힌 통의 간식"],["The seed tray was dry.","Dry seed tray","마른 씨앗 판"],["The blocks tipped over.","Blocks fell over","쓰러진 블록"],["The small pieces were hard to find.","Hard-to-find pieces","찾기 어려운 조각"],["The tape would not stick.","Tape would not stick","붙지 않는 테이프"],["The page ripped.","Torn page","찢어진 종이"],["The cup kept tipping.","Cup kept tipping","자꾸 넘어지는 컵"],["The basket was full.","Full basket","가득 찬 바구니"],["The painting was still wet.","Wet painting","젖은 그림"],["The toy was out of reach.","Toy out of reach","닿지 않는 장난감"],["The line on the page was crooked.","Crooked line","삐뚤어진 선"],["The books fell sideways.","Books fell sideways","옆으로 쓰러진 책"]].map(([key,en,ko])=>[key,B(en,ko)]));
  const options = level === 2 ? [cause, ...alternatives.map(x=>x[0])].map(x=>briefCauses.get(x.en)||x) : [action, ...alternatives.map(x=>x[1])].map(x=>briefActions.get(x.en)||x);
  quiz(game, { ask, cue: READ_FACE_1[n] + '❓', show: readEventPics(events, who, level) + '<div class="storytext">' + L(material) + '</div>',
    opts: options.map((text,i)=>({html:'<span class="word">' + L(text) + '</span>',ok:i===0})),cls:'words sents', after: line(at) });
}

// ---------- 10. Story questions ----------
// One picture that sets the scene of each story, never the thing a question asks for.
const READ_SCENES_1 = ['🪁', '🌳', '👧☀️', '👦👧', '🦷', '🌳💧', '🛣️', '🎂', '🌲', '🏫', '🦊', '👧🐱'];
const READ_STORIES = [
  { t: B("Mia’s kite string breaks, and her kite flies away. Dad says, “We can make a new kite.” Mia smiles.", "미아의 연줄이 끊어져 연이 날아가요. 아빠가 “새 연을 만들자”라고 말해요. 미아가 웃어요."), q: [
    { lv: 1, ask: B('Who is the story about?', '이 이야기의 주인공은 누구일까요?'), right: B('Mia', '미아'), wrong: [B('Dad', '아빠'), B('The wind', '바람')] },
    { lv: 2, ask: B('What is the problem?', '문제는 무엇일까요?'), right: B('The kite string breaks.', '연줄이 끊어져요.'), wrong: [B('Dad breaks the kite.', '아빠가 연을 부러뜨려요.'), B('Mia loses her hat.', '미아가 모자를 잃어버려요.')] },
    { lv: 2, ask: B('Who says, "We can make a new kite"?', '"새 연을 만들자"라고 말한 사람은?'), right: B('Dad', '아빠'), wrong: [B('Mia', '미아'), B('The kite', '연')] }] },
  { t: B("Ben’s dog Tag chases a squirrel at the park. “Stop, Tag,” says Ben. Tag stops, and Ben hugs him.", "벤의 강아지 태그가 공원에서 다람쥐를 쫓아요. 벤이 “멈춰, 태그”라고 말해요. 태그가 멈추자 벤이 안아 줘요."), q: [
    { lv: 1, ask: B('Who is Tag?', '태그는 누구일까요?'), right: B("Ben's dog", '벤의 강아지'), wrong: [B("Ben's brother", '벤의 동생'), B('A squirrel', '다람쥐')] },
    { lv: 1, ask: B('What does Tag do when he sees the squirrel?', '태그는 다람쥐를 보고 무엇을 할까요?'), right: B('He runs.', '달려가요.'), wrong: [B('He sleeps.', '잠을 자요.'), B('He eats.', '먹어요.')] },
    { lv: 2, ask: B('Who says, "Stop, Tag!"?', '"멈춰, 태그!"라고 말한 사람은?'), right: B('Ben', '벤'), wrong: [B('Tag', '태그'), B('The squirrel', '다람쥐')] }] },
  { t: B("Lily plants a seed, waters it daily, and puts it in sunlight. A green plant pops up, and Lily claps.", "릴리가 씨앗을 심고 매일 물을 주며 햇볕에 둬요. 초록 싹이 올라오자 릴리가 손뼉을 쳐요."), q: [
    { lv: 1, ask: B('What does Lily give the seed every day?', '릴리는 매일 씨앗에게 무엇을 줄까요?'), right: B('Water', '물'), wrong: [B('Candy', '사탕'), B('A hat', '모자')] },
    { lv: 2, ask: B('What happens at the end?', '마지막에 무슨 일이 생길까요?'), right: B('A green plant pops up.', '초록 싹이 올라와요.'), wrong: [B('The pot breaks.', '화분이 깨져요.'), B('Lily plants a seed.', '릴리가 씨앗을 심어요.')] },
    { lv: 2, ask: B('What does Lily do first?', '릴리가 맨 처음 한 일은?'), right: B('She plants a seed.', '씨앗을 심어요.'), wrong: [B('She claps.', '손뼉을 쳐요.'), B('She waters it daily.', '매일 물을 줘요.')] }] },
  { t: B("Rain keeps Sam inside his house. He builds a blanket fort. His sister joins him, and they read books.", "비가 와서 샘은 밖에서 못 놀아요. 담요 집을 만들어요. 동생이 들어와 함께 책을 읽어요."), q: [
    { lv: 1, ask: B('Where does the story happen?', '이야기는 어디에서 일어날까요?'), right: B('At home', '집 안'), wrong: [B('At the beach', '바닷가'), B('At school', '학교')] },
    { lv: 2, ask: B('What is the problem?', '문제는 무엇일까요?'), right: B('Sam cannot play outside.', '샘이 밖에서 놀 수 없어요.'), wrong: [B('Sam is hungry.', '샘이 배가 고파요.'), B('Sam lost his book.', '샘이 책을 잃어버렸어요.')] },
    { lv: 2, ask: B('How does Sam fix the problem?', '샘은 문제를 어떻게 해결할까요?'), right: B('He builds a fort.', '담요 집을 만들어요.'), wrong: [B('His sister builds a house.', '동생이 집을 지어요.'), B('He calls a friend.', '친구에게 전화해요.')] }] },
  { t: B("Zoe’s loose tooth stays in when she wiggles it. She bites a crunchy apple, and it falls out. Zoe smiles.", "조이가 흔들리는 이를 흔들어도 안 빠져요. 아삭한 사과를 먹자 이가 빠져요. 조이가 웃어요."), q: [
    { lv: 1, ask: B('What makes the tooth come out?', '무엇 때문에 이가 빠질까요?'), right: B('Eating an apple', '사과를 먹는 것'), wrong: [B('Wiggling it', '이를 흔드는 것'), B('Taking a nap', '낮잠을 자는 것')] },
    { lv: 2, ask: B('How does Zoe feel at the end?', '조이는 마지막에 기분이 어때요?'), right: B('Happy', '기뻐요'), wrong: [B('Sad', '슬퍼요'), B('Angry', '화나요')] }] },
  { t: B("A little duck searches by a pond and tree for its mom. Its quacking brings Mom swimming over.", "아기 오리가 연못가와 나무 옆에서 엄마를 찾아요. 아기의 꽥꽥 소리를 듣고 엄마가 헤엄쳐 와요."), q: [
    { lv: 1, ask: B('Who is the main character?', '주인공은 누구일까요?'), right: B('A little duck', '아기 오리'), wrong: [B('A big dog', '큰 개'), B('Mom duck', '엄마 오리')] },
    { lv: 2, ask: B('How does the mom duck find the little duck?', '엄마 오리는 어떻게 아기 오리를 찾을까요?'), right: B('She hears it quack.', '꽥꽥 소리를 들어요.'), wrong: [B('She sees a map.', '지도를 봐요.'), B('A cat tells her.', '고양이가 알려 줘요.')] }] },
  { t: B("Max wants to ride a bike. He falls twice but keeps trying. Finally, he rides down the whole street.", "맥스는 자전거를 타고 싶어요. 두 번 넘어져도 계속 도전해요. 마침내 길을 끝까지 타요."), q: [
    { lv: 1, ask: B('What does Max want to do?', '맥스는 무엇을 하고 싶어 할까요?'), right: B('Learn to bike', '자전거 배우기'), wrong: [B('Walk down the street', '길을 따라 걷기'), B('Bake a cake', '케이크 굽기')] },
    { lv: 2, ask: B('What kind of person is Max?', '맥스는 어떤 사람일까요?'), right: B('Someone who never quits', '포기하지 않는 사람'), wrong: [B('Someone who gives up', '금방 그만두는 사람'), B('Someone who is sleepy', '졸린 사람')] }] },
  { t: B("Ava and Leo mix flour and eggs for a cake. They pour it in a pan. Mom puts it in the oven.", "에이바와 레오가 케이크를 만들려고 밀가루와 달걀을 섞어요. 팬에 부어요. 엄마가 오븐에 넣어요."), q: [
    { lv: 1, ask: B('What do they do FIRST?', '맨 처음 무엇을 할까요?'), right: B('Mix the flour and eggs', '밀가루와 달걀 섞기'), wrong: [B('Put it in the oven', '오븐에 넣기'), B('Pour it in a pan', '팬에 붓기')] },
    { lv: 2, ask: B('What happens LAST?', '맨 마지막에 무슨 일이 생길까요?'), right: B('Mom puts it in the oven.', '엄마가 오븐에 넣어요.'), wrong: [B('They mix the eggs.', '달걀을 섞어요.'), B('They pour it in a pan.', '팬에 부어요.')] }] },
  { t: B("A hungry bear finds a hive and gets stung. “Ouch,” says the bear. He runs to the river and eats fish instead.", "배고픈 곰이 벌집을 찾다가 쏘여요. 곰이 “아야”라고 말해요. 강으로 달려가 대신 물고기를 먹어요."), q: [
    { lv: 1, ask: B('What does the bear eat at the end?', '곰은 마지막에 무엇을 먹을까요?'), right: B('Fish', '물고기'), wrong: [B('Honey', '꿀'), B('A hive', '벌집')] },
    { lv: 2, ask: B('Who says, "Ouch!"?', '"아야!"라고 말한 것은?'), right: B('The bear', '곰'), wrong: [B('The bees', '벌'), B('The fish', '물고기')] }] },
  { t: B("Noah is new at school and sits alone at lunch. Rose says, “Sit with us.” Noah smiles at his new friends.", "학교에 처음 온 노아가 점심시간에 혼자 앉아요. 로즈가 “우리랑 앉자”라고 말해요. 노아가 새 친구들을 보며 웃어요."), q: [
    { lv: 1, ask: B('Who is new at school?', '학교에 처음 온 사람은?'), right: B('Noah', '노아'), wrong: [B('Rose', '로즈'), B('The teacher', '선생님')] },
    { lv: 2, ask: B('How does Rose help Noah?', '로즈는 노아를 어떻게 도와줄까요?'), right: B('She asks him to sit with them.', '같이 앉자고 해요.'), wrong: [B('She gives him a toy.', '장난감을 줘요.'), B('She tells the teacher.', '선생님께 말해요.')] }] },
  { t: B("At night, a fox wants the bright moon. He jumps but cannot reach it. He laughs and goes home.", "밤에 여우가 환한 달을 갖고 싶어 해요. 뛰어도 닿지 않아요. 웃으며 집에 가요."), q: [
    { lv: 1, ask: B('What does the fox want?', '여우는 무엇을 갖고 싶어 할까요?'), right: B('The moon', '달'), wrong: [B('A fish', '물고기'), B('A home', '집')] },
    { lv: 2, ask: B('When does the story happen?', '이 이야기는 언제 일어날까요?'), right: B('When it is dark', '어두울 때'), wrong: [B('At lunch', '점심'), B('In the morning', '아침')] }] },
  { t: B("Lily’s cat is stuck in a tree. Dad climbs a tall ladder to get it. Lily hugs her cat.", "릴리의 고양이가 나무에 갇혔어요. 아빠가 높은 사다리를 올라가 데려와요. 릴리가 고양이를 안아 줘요."), q: [
    { lv: 1, ask: B('What is the problem?', '문제는 무엇일까요?'), right: B('The cat is stuck in a tree.', '고양이가 나무에 갇혔어요.'), wrong: [B('The cat is hungry.', '고양이가 배고파요.'), B('Dad is stuck in a tree.', '아빠가 나무에 갇혔어요.')] },
    { lv: 2, ask: B('What tool does Dad use?', '아빠는 어떤 도구를 쓸까요?'), right: B('A ladder', '사다리'), wrong: [B('A rope', '밧줄'), B('A tree', '나무')] }] }
];
G1R({
  id: 'storyq', icon: '📚', title: B('Story Questions', '이야기 질문'), sub: B('Characters, problems, solutions', '인물, 문제, 해결'), u: 'Stories',
  play() {
    const lv = lvl('storyq');
    if (rnd(5)) return readEvent1(this, lv, false);
    const s = pick(READ_STORIES), qs = s.q.filter(q => q.lv <= lv), q = pick(qs.length ? qs : s.q);
    quiz(this, { ask: q.ask, show: `<div class="ev-pics" aria-hidden="true"><span class="ev-card"><span class="ev-pic">${READ_SCENES_1[READ_STORIES.indexOf(s)]}</span></span></div><div class="storytext">${L(s.t)}</div>`, opts: [q.right, ...q.wrong].map((a, i) => ({ html: `<span class="word">${L(a)}</span>`, ok: i === 0 })), cls: 'words sents', after: B('Look back at the story to check.', '이야기를 다시 보고 확인해 봐요.') });
  }
});

// ---------- 11. Fact detective ----------
const FACTS = [
  { t: B("Bees are insects with six legs and four wings. Honey bees live in hives and make honey from flower nectar.", "벌은 다리 6개와 날개 4개가 있는 곤충이에요. 꿀벌은 벌집에 살며 꽃의 꿀로 벌꿀을 만들어요."), q: [{ ask: B('What is this text mostly about?', '이 글은 주로 무엇에 대한 글일까요?'), r: B('Bees', '벌'), w: [B('Flowers', '꽃'), B('Honey', '벌꿀')] }, { ask: B('How many legs does a bee have?', '벌은 다리가 몇 개일까요?'), r: B('Six', '6개'), w: [B('Four', '4개'), B('Eight', '8개')] }, { ask: B('Where do honey bees live?', '꿀벌은 어디에 살까요?'), r: B('In a hive', '벌집'), w: [B('In a nest', '둥지'), B('In a cave', '동굴')] }] },
  { t: B("Peaches grow on trees. Georgia is called the Peach State. Sweet, juicy peaches ripen in summer.", "복숭아는 나무에서 자라요. 조지아는 복숭아 주라고 불려요. 달고 즙이 많은 복숭아는 여름에 익어요."), q: [{ ask: B('What is this text mostly about?', '이 글은 주로 무엇에 대한 글일까요?'), r: B('Peaches', '복숭아'), w: [B('Apples', '사과'), B('Trees', '나무')] }, { ask: B('When are peaches ripe?', '복숭아는 언제 익을까요?'), r: B('When it is hot', '더울 때'), w: [B('In winter', '겨울'), B('In spring', '봄')] }, { ask: B('Which state is called the Peach State?', '"복숭아 주(Peach State)"라고 불리는 곳은?'), r: B('Georgia', '조지아'), w: [B('Texas', '텍사스'), B('Maine', '메인')] }] },
  { t: B("Tiny water drops join in clouds. Heavy drops fall as rain. Rain helps plants grow.", "작은 물방울들이 구름에서 모여요. 무거워지면 비로 떨어져요. 비는 식물이 자라도록 도와줘요."), q: [{ ask: B('Where does rain come from?', '비는 어디에서 올까요?'), r: B('Clouds', '구름'), w: [B('The sun', '해'), B('Plants', '식물')] }, { ask: B('Why is rain helpful?', '비는 왜 도움이 될까요?'), r: B('It helps plants grow.', '식물이 자라도록 도와줘요.'), w: [B('It helps clouds grow.', '구름이 자라도록 도와줘요.'), B('It makes wind.', '바람을 만들어요.')] }] },
  { t: B("Sea turtles swim with flippers. Mothers lay eggs on sand. Babies hatch and go to sea.", "바다거북은 지느러미발로 헤엄쳐요. 엄마는 모래에 알을 낳아요. 아기들은 알에서 나와 바다로 가요."), q: [{ ask: B('Where does a mother turtle lay eggs?', '엄마 거북은 어디에 알을 낳을까요?'), r: B('On a beach', '바닷가'), w: [B('In a tree', '나무 위'), B('In the sea', '바닷속')] }, { ask: B('What helps a sea turtle swim?', '바다거북이 헤엄치는 데 도움이 되는 것은?'), r: B('Its flippers', '지느러미발'), w: [B('Its wings', '날개'), B('Its eggs', '알')] }] },
  { t: B("The sun is a star that gives light and heat. Its light helps plants grow. Never look directly at it.", "해는 빛과 열을 주는 별이에요. 햇빛은 식물이 자라도록 도와줘요. 해를 똑바로 쳐다보면 안 돼요."), q: [{ ask: B('What does the sun give us?', '해는 우리에게 무엇을 줄까요?'), r: B('Light and heat', '빛과 열'), w: [B('Rain and snow', '비와 눈'), B('Wind and sand', '바람과 모래')] }, { ask: B('What is this text mostly about?', '이 글은 주로 무엇에 대한 글일까요?'), r: B('The sun', '해'), w: [B('The moon', '달'), B('Plants', '식물')] }] },
  { t: B("Dogs need daily food, water, and walks. They can learn tricks. Many like playing fetch.", "개는 매일 먹이, 물, 산책이 필요해요. 재주를 배울 수 있어요. 많은 개가 공 물어 오기를 좋아해요."), q: [{ ask: B('What do dogs need each day?', '개는 매일 무엇이 필요할까요?'), r: B('Food, water, and a walk', '먹이, 물, 산책'), w: [B('A bath and a haircut', '목욕과 이발'), B('Tricks and playing fetch', '재주와 공놀이')] }, { ask: B('What can a dog learn?', '개가 배울 수 있는 것은?'), r: B('Tricks', '재주'), w: [B('Food', '먹이'), B('Water', '물')] }] },
  { t: B("Four seasons: spring, summer, fall, winter. Spring is warm and rainy; summer hot. Fall is cool with falling leaves; winter cold.", "계절은 봄, 여름, 가을, 겨울이에요. 봄은 따뜻하고 비가 오며 여름은 더워요. 가을은 시원하고 낙엽이 떨어지며 겨울은 추워요."), q: [{ ask: B('How many seasons are there?', '계절은 몇 가지일까요?'), r: B('Four', '4가지'), w: [B('Two', '2가지'), B('Six', '6가지')] }, { ask: B('Which season has falling leaves?', '낙엽이 떨어지는 계절은?'), r: B('Fall', '가을'), w: [B('Summer', '여름'), B('Spring', '봄')] }] },
  { t: B("Maps show places. A compass rose shows north, south, east, and west. A map key explains the pictures.", "지도는 장소를 보여 줘요. 방위표는 동서남북을 보여 줘요. 지도 범례는 그림의 뜻을 알려 줘요."), q: [{ ask: B('What does a compass rose show?', '나침반의 방위표(compass rose)는 무엇을 보여 줄까요?'), r: B('Directions', '방향'), w: [B('Colors', '색깔'), B('Names', '이름')] }, { ask: B('What does a map key tell you?', '지도 범례는 무엇을 알려 줄까요?'), r: B('What the pictures mean', '그림이 무슨 뜻인지'), w: [B('How old the map is', '지도가 얼마나 오래됐는지'), B('North, south, east, and west', '동서남북')] }] },
  { t: B("Plants need water, air, light, and soil nutrients. Roots take in water; stems hold plants up. Leaves make food from sunlight.", "식물은 물, 공기, 빛, 흙의 양분이 필요해요. 뿌리는 물을 빨아들이고 줄기는 식물을 받쳐요. 잎은 햇빛으로 양분을 만들어요."), q: [{ ask: B('What do roots do?', '뿌리는 무엇을 할까요?'), r: B('Take in water', '물을 빨아들여요'), w: [B('Make flowers', '꽃을 만들어요'), B('Hold plants up', '식물을 받쳐요')] }, { ask: B('What holds the plant up?', '식물을 받쳐 주는 것은?'), r: B('The stem', '줄기'), w: [B('The roots', '뿌리'), B('The leaves', '잎')] }] },
  { t: B("Georgia is in the United States. Many peaches grow in Georgia; its capital is Atlanta. Its state bird is the brown thrasher.", "조지아는 미국의 한 주예요. 조지아에서는 복숭아가 많이 자라며 주도는 애틀랜타예요. 주를 상징하는 새는 브라운 트래셔예요."), q: [{ ask: B('What is the capital of Georgia?', '조지아의 주도는 어디일까요?'), r: B('Atlanta', '애틀랜타'), w: [B('Savannah', '서배너'), B('Macon', '메이컨')] }, { ask: B('What is the state bird?', '조지아의 주 상징 새는?'), r: B('The brown thrasher', '브라운 트래셔'), w: [B('The eagle', '독수리'), B('The robin', '개똥지빠귀')] }] }
];
const TEXTFEAT = [[B('Which part tells the name of a book or story?', '책이나 이야기의 이름을 알려 주는 부분은?'), B('Title', '제목'), [B('Page number', '쪽 번호'), B('Picture', '그림')]], [B('Which part shows what something looks like?', '어떤 것이 어떻게 생겼는지 보여 주는 부분은?'), B('Picture', '그림'), [B('Title', '제목'), B('Page number', '쪽 번호')]], [B('Which part tells what a picture shows?', '그림이 무엇을 보여 주는지 설명하는 글은?'), B('Caption', '그림 설명'), [B('Title', '제목'), B('Page number', '쪽 번호')]], [B('Which part helps you find a chapter?', '어떤 장을 찾도록 도와주는 부분은?'), B('Table of contents', '차례'), [B('Caption', '그림 설명'), B('Picture', '그림')]], [B('Which part tells what a section is about?', '한 부분이 무엇에 대한 내용인지 알려 주는 것은?'), B('Heading', '소제목'), [B('Page number', '쪽 번호'), B('Picture', '그림')]], [B('Which part tells you where you are in a book?', '책에서 내가 어디쯤 있는지 알려 주는 것은?'), B('Page number', '쪽 번호'), [B('Title', '제목'), B('Heading', '소제목')]]];
G1R({
  id: 'factdet', icon: '🕵️', title: B('Fact Detective', '사실 탐정'), sub: B('Main topic, details, text parts', '주제, 세부 내용, 글의 부분'), u: 'Informational text',
  play() {
    if (rnd(5)) return readEvent1(this, lvl(this.id), true);
    if(lvl('factdet')===2){
      const q=pick([
       [B('A cup has a crack. Water drips onto the table. Ben gets a cloth.','컵에 금이 있어요. 탁자에 물이 떨어져요. 벤이 천을 가져와요.'),B('Why is a cloth useful here?','천이 도움이 되는 까닭은?'),[B('Water is on the table.','탁자에 물이 있어요.'),B('Ben is at the table.','벤이 탁자에 있어요.'),B('The cup is small.','컵이 작아요.')]],
       [B('The hall is dark. Mia takes a flashlight. Her shoes are blue.','복도가 어두워요. 미아가 손전등을 들어요. 신발은 파래요.'),B('Which clue explains the flashlight?','손전등이 필요한 까닭을 알려 주는 단서는?'),[B('The hall is dark.','복도가 어두워요.'),B('Her shoes are blue.','신발이 파래요.'),B('Mia is in the hall.','미아가 복도에 있어요.')]],
       [B('A book is on a high shelf. Ben cannot reach it. He asks a grown-up for help.','책이 높은 선반에 있어요. 벤의 손이 닿지 않아요. 어른에게 도움을 청해요.'),B('Which clue explains asking for help?','도움을 청한 까닭을 알려 주는 단서는?'),[B('He cannot reach the book.','책에 손이 닿지 않아요.'),B('He likes the book.','책을 좋아해요.'),B('The book is open.','책이 펼쳐져 있어요.')]],
       [B('A box is heavy. Sam cannot lift it alone. He asks a friend to help.','상자가 무거워요. 샘이 혼자 들 수 없어요. 친구에게 도움을 청해요.'),B('Which clue explains asking a friend?','친구에게 부탁한 까닭을 알려 주는 단서는?'),[B('He cannot lift it alone.','혼자 들 수 없어요.'),B('His friend has a hat.','친구에게 모자가 있어요.'),B('The box is brown.','상자가 갈색이에요.')]],
       [B('The floor is wet. Ana walks around the puddle. Her bag is green.','바닥이 젖었어요. 아나가 물웅덩이를 돌아가요. 가방은 초록이에요.'),B('Which clue explains the new path?','돌아가는 까닭을 알려 주는 단서는?'),[B('The floor is wet.','바닥이 젖었어요.'),B('Her bag is green.','가방이 초록이에요.'),B('Ana has a bag.','아나에게 가방이 있어요.')]],
       [B('The wind blows papers off a table. Leo puts a stone on the stack. His cup is red.','바람에 탁자 위 종이가 날아가요. 레오가 종이 위에 돌을 올려요. 컵은 빨개요.'),B('Which clue explains using the stone?','돌을 올린 까닭을 알려 주는 단서는?'),[B('Papers blow off the table.','종이가 탁자에서 날아가요.'),B('His cup is red.','컵이 빨개요.'),B('The stone is gray.','돌이 회색이에요.')]],
       [B('Mia cannot hear the story over the radio. She turns the radio down. Her book has pictures.','라디오 소리에 이야기가 안 들려요. 미아가 라디오 소리를 줄여요. 책에 그림이 있어요.'),B('Which clue explains turning it down?','소리를 줄인 까닭을 알려 주는 단서는?'),[B('She cannot hear the story.','이야기가 안 들려요.'),B('Her book has pictures.','책에 그림이 있어요.'),B('The radio has buttons.','라디오에 단추가 있어요.')]],
       [B('A shoelace is loose. Ben stops to tie it. His socks are white.','신발 끈이 풀렸어요. 벤이 멈춰서 묶어요. 양말은 하얘요.'),B('Which clue explains stopping?','멈춘 까닭을 알려 주는 단서는?'),[B('A shoelace is loose.','신발 끈이 풀렸어요.'),B('His socks are white.','양말이 하얘요.'),B('Ben has two shoes.','신발이 두 짝이에요.')]],
       [B('Ana wants to remember a page. She puts a bookmark there. The cover is yellow.','아나가 읽던 쪽을 기억하려고 해요. 책갈피를 끼워요. 표지는 노란색이에요.'),B('Which clue explains the bookmark?','책갈피를 쓴 까닭을 알려 주는 단서는?'),[B('She wants to remember a page.','읽던 쪽을 기억하려고 해요.'),B('The cover is yellow.','표지가 노란색이에요.'),B('The book is on a desk.','책이 책상 위에 있어요.')]],
       [B('Mia puts on boots. Rain splashes the path. She holds her bag.','미아가 장화를 신어요. 길에 빗물이 튀어요. 가방을 들어요.'),B('Why are boots useful here?','장화가 도움이 되는 까닭은?'),[B('The path is wet.','길이 젖었어요.'),B('She has a bag.','가방이 있어요.'),B('She is outside.','밖에 있어요.')]],
       [B('Ben packs a coat. Snow covers the park. His bag is red.','벤이 외투를 챙겨요. 공원에 눈이 쌓였어요. 가방은 빨개요.'),B('Which clue explains the coat?','외투를 챙긴 까닭을 알려 주는 단서는?'),[B('Snow covers the park.','공원에 눈이 쌓였어요.'),B('His bag is red.','가방이 빨개요.'),B('Ben packs his bag.','벤이 가방을 챙겨요.')]],
       [B('A seedling leans toward a window. The room is dim. Its pot is round.','새싹이 창문 쪽으로 기울어요. 방은 어두워요. 화분은 둥글어요.'),B('Which clue explains the lean?','기울어진 까닭을 알려 주는 단서는?'),[B('The room is dim.','방이 어두워요.'),B('The pot is round.','화분이 둥글어요.'),B('The plant is young.','식물이 어려요.')]]
      ]);quiz(this,{ask:q[1],show:`<div class="storytext">${L(q[0])}</div>`,opts:q[2].map((x,i)=>({html:`<span class="word">${L(x)}</span>`,ok:i===0})),cls:'words'});return;
    }
    if (lvl('factdet')===1 && rnd(4) === 0) { const f = pick(TEXTFEAT); quiz(this, { ask: f[0], opts: [f[1], ...f[2]].map((a, i) => ({ html: `<span class="word">${L(a)}</span>`, ok: i === 0 })), cls: 'words sents', after: B('Text parts help you find and understand facts.', '글의 여러 부분이 정보를 찾고 이해하는 데 도움이 돼요.') }); return; }
    const x = pick(FACTS), q = pick(x.q);
    quiz(this, { ask: q.ask, show: `<div class="storytext">${L(x.t)}</div>`, opts: [q.r, ...q.w, ...(lvl('factdet')===2?[B('The text does not say.','글에 나오지 않아요.')]:[])].map((a, i) => ({ html: `<span class="word">${L(a)}</span>`, ok: i === 0 })), cls: 'words sents', after: B('Find the answer in the text.', '글에서 답을 찾아봐요.') });
  }
});

// ---------- 12. Fix the sentence ----------
const FIXES = [
  [1, 'The dog can run.', 'the dog can run.', 'The dog can run'], [1, 'I like peaches.', 'i like peaches.', 'I like peaches'], [1, 'Can we play?', 'Can we play.', 'can we play?'], [1, 'Look at that!', 'look at that!', 'Look at that'],
  [1, 'Mia and I ran.', 'Mia and i ran.', 'mia and I ran.'], [1, 'Where is my hat?', 'Where is my hat.', 'Where is my hat!'], [1, 'I love my cat!', 'I love my cat?', 'I love my cat'],
  [1, 'I see two dogs.', 'I see two dog.', 'I see two dogges.'], [1, 'She has three boxes.', 'She has three boxs.', 'She has three box.'], [1, 'We ate six peaches.', 'We ate six peachs.', 'We ate six peach.'], [1, 'I have two wishes.', 'I have two wishs.', 'I have two wish.'],
  [1, 'Ben is jumping.', 'Ben is jump.', 'Ben is jumpping.'], [1, 'She walked home.', 'She walk home.', 'She walkd home.'], [1, 'The dog barks.', 'The dog bark.', 'The dog barkes.'], [1, 'We are playing.', 'We are play.', 'We are plaing.'], [1, 'He helped me.', 'He help me.', 'He helpd me.'],
  [1, 'The big dog ran.', 'The dog big ran.', 'Big the dog ran.'], [1, 'My red hat fell.', 'My hat red fell.', 'Red my hat fell.'],
  [2, 'We live in Georgia.', 'We live in georgia.', 'we live in Georgia.'], [2, 'My name is Ben.', 'My name is ben.', 'my name is Ben.'], [2, 'Sam lives in Atlanta.', 'sam lives in atlanta.', 'Sam lives in atlanta.'], [2, 'We visited Lake Lanier.', 'We visited lake lanier.', 'We visited Lake lanier.'],
  [2, 'On Monday, we play.', 'On monday, we play.', 'on Monday, we play.'], [2, 'Today is Friday.', 'Today is friday.', 'today is Friday.'], [2, 'Use red, blue, green.', 'Use red blue green.', 'Use, red blue, green.'], [2, 'It is May 5, 2025.', 'It is May 5 2025.', 'It is, May 5 2025.'],
  [2, 'Lily ran home.', 'lily ran home.', 'Lily ran home'], [2, 'Did you see stars?', 'Did you see stars.', 'did you see stars?'], [2, 'The cats are sleeping.', 'The cats are sleep.', 'The cat are sleeping.'], [2, 'She jumped the log.', 'She jump the log.', 'She jumpd the log.']
];
G1W({
  id: 'fixsent', icon: '🖍️', title: B('Fix the Sentence', '문장 고치기'), sub: B('Capitals, end marks, plurals, verbs', '대문자, 문장부호, 복수, 동사'), u: 'Grammar',
  play() {
    const lv = lvl('fixsent');
    const [name, pet] = [pick(['Mia','Ben','Ana','Leo','Sam','Jo','Lily','Max']), pick(['cat','dog','duck','frog','bird','fish','rabbit','turtle'])];
    const [plain, end] = lv === 1 ? [pick(['I see a ', 'I draw a ', 'Look at the ', 'I like the ']) + pet, '.'] : ['Did ' + name + ' see ' + (pet === 'fish' ? pet : pet + 's'), '?'];
    const f = rnd(4) === 0 ? pick(FIXES.filter(row => row[0] === lv))
      : [lv, plain + end, plain[0].toLowerCase() + plain.slice(1) + end, plain + (end === '?' ? '.' : '')];
    quiz(this, { ask: B('Which sentence is written correctly?', '바르게 쓴 문장은 어느 것일까요?'), cue: '✏️✅', opts: wordOpts(f[1], [f[2], f[3]]), cls: 'words sents', after: B(f[1], f[1]), vocab: f[1] });
  }
});

// ---------- 13. Word detective ----------
const WORDM = [
  [1, B('Which word means the SAME as "big"?', '"big"과 뜻이 같은 낱말은?'), 'large', ['tiny', 'slow']], [1, B('Which word means the SAME as "happy"?', '"happy"와 뜻이 같은 낱말은?'), 'glad', ['sad', 'angry']], [1, B('Which word is the OPPOSITE of "hot"?', '"hot"의 반대말은?'), 'cold', ['warm', 'wet']], [1, B('Which word is the OPPOSITE of "up"?', '"up"의 반대말은?'), 'down', ['over', 'high']],
  [1, B('Which word means to walk slowly for fun?', '재미로 천천히 걷는다는 뜻의 낱말은?'), 'stroll', ['sprint', 'jump']], [1, B('Which word means to run very fast?', '아주 빨리 달린다는 뜻의 낱말은?'), 'sprint', ['stroll', 'crawl']], [1, B('Which word means to talk very loudly?', '아주 크게 말한다는 뜻의 낱말은?'), 'shout', ['whisper', 'hum']], [1, B('Which word means very small?', '아주 작다는 뜻의 낱말은?'), 'tiny', ['huge', 'tall']],
  [1, B('Which word means very big?', '아주 크다는 뜻의 낱말은?'), 'huge', ['tiny', 'thin']], [1, B('Which word means to look quickly?', '재빨리 본다는 뜻의 낱말은?'), 'glance', ['stare', 'study']], [1, B('Which word means to eat in tiny bites?', '조금씩 베어 먹는다는 뜻의 낱말은?'), 'nibble', ['gobble', 'pour']], [1, B('Which word is the OPPOSITE of "open"?', '"open"의 반대말은?'), 'closed', ['wide', 'broken']],
  [2, B('What does "unhappy" mean?', '"unhappy"는 무슨 뜻일까요?'), 'not happy', ['very happy', 'happy again']], [2, B('What does "unlock" mean?', '"unlock"은 무슨 뜻일까요?'), 'open the lock', ['close the lock', 'lock again']], [2, B('What does "redo" mean?', '"redo"는 무슨 뜻일까요?'), 'do again', ['do not do', 'do first']], [2, B('What does "retell" mean?', '"retell"은 무슨 뜻일까요?'), 'tell again', ['not tell', 'tell first']],
  [2, B('What does "helpful" mean?', '"helpful"은 무슨 뜻일까요?'), 'full of help', ['without help', 'help again']], [2, B('What does "careless" mean?', '"careless"는 무슨 뜻일까요?'), 'without care', ['full of care', 'care again']], [2, B('What does "unkind" mean?', '"unkind"는 무슨 뜻일까요?'), 'not kind', ['very kind', 'kind again']],
  [2, B('What is the base word in "jumping"?', '"jumping"의 기본 낱말은?'), 'jump', ['jumpi', 'ing']], [2, B('What is the base word in "played"?', '"played"의 기본 낱말은?'), 'play', ['playe', 'ed']], [2, B('What is the base word in "walks"?', '"walks"의 기본 낱말은?'), 'walk', ['walks', 'wal']], [2, B('What is the base word in "unhappy"?', '"unhappy"의 기본 낱말은?'), 'happy', ['unhap', 'un']], [2, B('What is the base word in "helpful"?', '"helpful"의 기본 낱말은?'), 'help', ['helpf', 'ful']],
  [2, B('The puppy was tiny. It fit in my hand. What does "tiny" mean?', '강아지는 tiny했어요. 내 손에 쏙 들어갔어요. "tiny"는 무슨 뜻일까요?'), 'very small', ['very loud', 'very fast']], [2, B('It was freezing outside. I wore my warm coat. What does "freezing" mean?', '밖은 freezing했어요. 나는 따뜻한 코트를 입었어요. "freezing"은 무슨 뜻일까요?'), 'very cold', ['very wet', 'very bright']], [2, B('The soup was delicious. I ate it all! What does "delicious" mean?', '수프가 delicious했어요. 다 먹었어요! "delicious"는 무슨 뜻일까요?'), 'tastes very good', ['looks funny', 'feels cold']]
];
G1R({
  id: 'wordmeaning', icon: '🔎', title: B('Word Detective', '낱말 탐정'), sub: B('Meanings, opposites, word parts', '뜻, 반대말, 낱말의 부분'), u: 'Word meaning',
  play() {
    const lv = lvl('wordmeaning');
    if (rnd(4)) return quiz(this, kOppositeItem(lv, false));
    const w = pick(WORDM.filter(x => x[0] === lv));
    // Context items: the clue sentences are shown (and read) as material, the last sentence is the question.
    const cut = t => { const m = t.match(/^(.*[.!?])\s+([^.!?]*\?)$/); return m ? [m[1], m[2]] : ['', t]; }, ctx = B(cut(w[1].en)[0], cut(w[1].ko)[0]);
    quiz(this, { ask: B(cut(w[1].en)[1], cut(w[1].ko)[1]), show: ctx.en ? `<div class="storytext">${L(ctx)}</div>` : '', opts: wordOpts(w[2], w[3]), cls: 'words sents', after: B(`${w[2]}`, `${w[2]}`), vocab: w[2] });
  }
});

// Keep both clauses in the material; choices compare order AND joining word.
// 12-20: the answer was always "② because ①" (level 2) and "so" (level 1). The two sentences now come in either order and either joining word can be right.
function joinCause1(cause, effect) {
  const c = cause.slice(0, -1), e = effect.slice(0, -1), because = [e + ' because ' + c + '.', c + ' because ' + e + '.', e + ', or ' + c + '.'], so = [c + ', so ' + e + '.', e + ', so ' + c + '.', c + ' because ' + e + '.'];
  return [shuffle([cause, effect]).join(' '), rnd(2) ? because : so];
}
function joinRelation1(game, material, ask, answers) {
  const clauses = material.match(/[^.!?]+[.!?]/g).map(s => s.trim());
  const normal = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
  const markers = ['①', '②'];
  const labels = answers.map(text => {
    const bits = text.split(/\s+(because|but|so|or)\s+/);
    const first = clauses.findIndex(s => normal(s) === normal(bits[0]));
    const last = clauses.findIndex(s => normal(s) === normal(bits[2]));
    return markers[first] + ' ' + bits[1] + ' ' + markers[last];
  });
  quiz(game, {ask, askExtra:{t:material,lang:'en-US'},
    show:'<div class="storytext" lang="en">' + clauses.map((s,i)=>markers[i]+' '+s).join('<br>') + '</div>',
    opts:labels.map((label,i)=>({html:'<span class="word" lang="en" data-join86="'+i+'">'+label+'</span>',ok:i===0})),cls:'words',
    onRender(){
      const reader=$('#spo');
      if(reader)reader.onclick=()=>$$('.opt [data-join86]').forEach((e,i)=>say(answers[Number(e.dataset.join86)],'en-US',i>0));
      const storyReader=$('.storytext .rd');if(storyReader)storyReader.onclick=()=>say(material,'en-US');
    }
  });
}

// ---------- 14. Join it ----------
const JOINS = [
  ['I like apples ___ I like grapes.', '나는 사과를 좋아해요 ___ 포도도 좋아해요.', 'and', ['but', 'because']], ['Mia ran ___ jumped.', '미아는 달렸어요 ___ 뛰었어요.', 'and', ['but', 'so']], ['The cat is small ___ it is loud.', '고양이는 작아요 ___ 시끄러워요.', 'but', ['so', 'because']], ['I want to play ___ it is raining.', '놀고 싶어요 ___ 비가 와요.', 'but', ['so', 'or']],
  ['It is cold, ___ I wear a coat.', '추워요, ___ 코트를 입어요.', 'so', ['or', 'because']], ['I am hungry, ___ I eat a snack.', '배가 고파요, ___ 간식을 먹어요.', 'so', ['or', 'because']], ['I smile ___ I am happy.', '나는 웃어요 ___ 행복해서요.', 'because', ['so', 'or']], ['We stay inside ___ it is raining.', '우리는 안에 있어요 ___ 비가 오기 때문이에요.', 'because', ['so', 'or']],
  ['Ben is tired, ___ he keeps playing.', '벤은 피곤해요, ___ 계속 놀아요.', 'but', ['so', 'or']], ['I have a dog ___ a cat.', '나는 개 ___ 고양이가 있어요.', 'and', ['but', 'so']], ['The sun came out, ___ we went to the park.', '해가 났어요, ___ 우리는 공원에 갔어요.', 'so', ['or', 'because']], ['I put on my boots ___ the grass was wet.', '장화를 신었어요 ___ 풀이 젖었기 때문이에요.', 'because', ['so', 'or']],
  ['Lily likes pizza, ___ she does not like onions.', '릴리는 피자를 좋아해요, ___ 양파는 싫어해요.', 'but', ['so', 'because']], ['We can swim ___ we can run.', '우리는 수영할 수 있고 ___ 달릴 수도 있어요.', 'and', ['but', 'because']], ['He is sad ___ he lost his toy.', '그는 슬퍼요 ___ 장난감을 잃어버렸기 때문이에요.', 'because', ['so', 'or']], ['The bag is heavy, ___ I ask Dad to help.', '가방이 무거워요, ___ 아빠에게 도와 달라고 해요.', 'so', ['or', 'because']],
  // 12-21: more pairs, so level 2 (all four joining words) does not repeat in a round
  ['Mom cooks ___ Dad sets the table.', '엄마가 요리해요 ___ 아빠는 상을 차려요.', 'and', ['because', 'or']], ['We sang ___ danced.', '우리는 노래했어요 ___ 춤췄어요.', 'and', ['because', 'but']], ['I wash my hands ___ face.', '나는 손 ___ 얼굴을 씻어요.', 'and', ['so', 'because']],
  ['I looked for my sock, ___ I could not find it.', '양말을 찾았어요, ___ 못 찾았어요.', 'but', ['so', 'because']], ['The box is big, ___ it is light.', '상자는 커요, ___ 가벼워요.', 'but', ['because', 'so']], ['Sam is small, ___ he is strong.', '샘은 작아요, ___ 힘이 세요.', 'but', ['so', 'because']], ['I ran fast, ___ I missed the bus.', '빨리 달렸어요, ___ 버스를 놓쳤어요.', 'but', ['so', 'because']],
  ['I was thirsty, ___ I drank water.', '목이 말랐어요, ___ 물을 마셨어요.', 'so', ['or', 'because']], ['It got dark, ___ we went home.', '어두워졌어요, ___ 집에 갔어요.', 'so', ['or', 'because']], ['The floor was muddy, ___ Dad mopped it.', '바닥에 진흙이 묻었어요, ___ 아빠가 닦았어요.', 'so', ['or', 'because']],
  ['Grandma reads ___ I listen.', '할머니는 읽어요 ___ 나는 들어요.', 'and', ['but', 'or']], ['Leo opened the box ___ looked inside.', '리오는 상자를 열었어요 ___ 안을 봤어요.', 'and', ['because', 'but']], ['We need a red block ___ a blue block.', '우리는 빨간 블록 ___ 파란 블록이 필요해요.', 'and', ['because', 'so']], ['The bird has two wings ___ a beak.', '새는 날개 두 개 ___ 부리가 있어요.', 'and', ['because', 'so']],
  ['The soup looks good, ___ it is too hot.', '수프가 맛있어 보여요, ___ 너무 뜨거워요.', 'but', ['so', 'because']], ['Ana knocked, ___ no one came.', '아나가 문을 두드렸어요, ___ 아무도 안 나왔어요.', 'but', ['so', 'because']], ['I planted a seed, ___ it did not grow.', '씨앗을 심었어요, ___ 자라지 않았어요.', 'but', ['so', 'because']], ['The puppy is tiny, ___ it eats a lot.', '강아지는 아주 작아요, ___ 많이 먹어요.', 'but', ['so', 'because']],
  ['I can hop, ___ I cannot skip yet.', '나는 깡충 뛸 수 있어요, ___ 번갈아 뛰기는 아직 못해요.', 'but', ['so', 'because']], ['Max fell down, ___ he got back up.', '맥스는 넘어졌어요, ___ 다시 일어났어요.', 'but', ['because', 'or']],
  ['Mia wore gloves ___ her hands were cold.', '미아는 장갑을 꼈어요 ___ 손이 시렸기 때문이에요.', 'because', ['so', 'or']], ['We clapped ___ the song was good.', '우리는 손뼉을 쳤어요 ___ 노래가 좋았기 때문이에요.', 'because', ['so', 'or']], ['I went to bed ___ I was sleepy.', '나는 자러 갔어요 ___ 졸렸기 때문이에요.', 'because', ['so', 'or']], ['Ben laughed ___ the joke was funny.', '벤은 웃었어요 ___ 농담이 재미있었기 때문이에요.', 'because', ['so', 'or']]
];
// 12-21 (지안, 서연 130): choosing the ORDER (① because ②) asks for signs, order and meaning at once, a step above grade 1. It moved to the
// Challenge Zone (joinorder1). Here level 1 fills in so / because, level 2 mixes and / but / so / because.
G1W({
  id: 'joinit', icon: '🔗', title: B('Join It', '문장 잇기'), sub: B('and, but, so, because', 'and, but, so, because'), u: 'Joining ideas',
  play() {
    const level = lvl(this.id);
    if (level === 1 ? rnd(6) : !rnd(4)) {   // level 2 keeps a few so / because pairs as review
      const [cause, action] = pick(READ_EVENTS_1);
      const back = rnd(2) === 0, front = READ_EVENT_FRONT_1[action.en], reason = back && front ? front[1] : cause.en[0].toLowerCase() + cause.en.slice(1,-1);
      const result = 'Ana ' + (back && front ? front[0] : action.en);
        quiz(this, { ask: B('Which word fits the blank?', '빈칸에 맞는 낱말은?'),
          show: '<div class="storytext">' + (back ? result + ' ___ ' + reason : cause.en.slice(0,-1) + ', ___ ' + result) + '.</div>',
          askExtra: {t: back ? result + '. Blank. ' + reason + '.' : cause.en + ' Blank. ' + result + '.',lang:'en-US'},
          opts:back ? wordOpts('because',['so','or']) : wordOpts('so',['or','because']),cls:'words', after: back ? B(result + ' because ' + reason + '.', result + ' because ' + reason + '.') : B(cause.en.slice(0,-1) + ', so ' + result + '.', cause.en.slice(0,-1) + ', so ' + result + '.') });
      return;
    }
    const j = pick(level === 2 ? JOINS : JOINS.filter(x => x[2] === 'so' || x[2] === 'because')), filled = j[0].replace('___', '<span class="qbox">?</span>');
    quiz(this, { ask: B('Which word joins the ideas?', '두 생각을 이어 주는 낱말은?'), askSay: B(j[0].replace('___', 'blank'), j[1].replace('___', '')), show: `<div class="bigword sent">${filled}</div>`, opts: wordOpts(j[2], j[3]), cls: 'words', after: B(j[0].replace('___', j[2]), j[1].replace('___', j[2])), vocab: j[0].replace('___', j[2]) });
  }
});

registerGame({
  id: 'joinorder1', grade: '1', subject: 'gifted', icon: '🔀', title: B('Join in Order', '순서 맞게 잇기'), sub: B('Put ① and ② together', '①과 ②를 순서에 맞게 이어요'),
  area: B('Writing · Joining ideas (challenge)', '쓰기 · 문장 잇기 (도전)'),
  play() {
    // Level 1: short everyday pairs. Level 2: longer events with a named child, plus sentences that show a reason or a surprise.
    if (lvl('joinorder1') === 2 && rnd(4)) {
      const [cause, action] = pick(READ_EVENTS_1), [material, answers] = joinCause1(cause.en, 'Ana ' + action.en + '.');
      return joinRelation1(this, material, B('Which joining order explains Ana’s action?', '아나 행동의 까닭에 맞게 이은 것은?'), answers);
    }
    const all = [
       ...[
        ['I was cold.','I put on a coat.'],['The bag was heavy.','I asked for help.'],['The cup was empty.','I filled it.'],['The bell rang.','We went inside.'],['My hands were dirty.','I washed them.'],['The room was dark.','I turned on a lamp.'],['The plant needed water.','I watered it.'],['The box was full.','I got another box.'],['The floor was wet.','I walked around it.']
       ].map(([cause,effect])=>{const [m,a]=joinCause1(cause,effect);return [m,B('Which joining order makes sense?','뜻이 맞게 이은 것은?'),a];}),
       ['It rained. We stayed in.',B('Which sentence gives the reason?','이유를 알려 주는 문장은?'),['We stayed in because it rained.','It rained because we stayed in.','We stayed in, but it rained.']],
       ['Ben was tired. He kept playing.',B('Which sentence shows a surprise?','예상과 다른 일을 보여 주는 문장은?'),['Ben was tired, but he kept playing.','Ben was tired, so he kept playing.','Ben was tired because he kept playing.']],
       ['I wanted a snack. I ate an apple.',B('Which sentence gives the reason for eating?','먹은 이유를 알려 주는 문장은?'),['I ate an apple because I wanted a snack.','I wanted a snack because I ate an apple.','I wanted a snack, but I ate an apple.']]
    ], q = pick(lvl('joinorder1') === 2 ? all.slice(-3) : all.slice(0, -3));
    joinRelation1(this, q[0], q[1], q[2]);
  }
});

// ---------- 15. Writing starter (tiles) ----------
const WSTART = [
  [1, ['My', 'cat', 'sleeps.'], '🐱', B('My cat sleeps.', '내 고양이가 자요.')],
  [1, ['We', 'draw', 'pictures.'], '🖍️', B('We draw pictures.', '우리는 그림을 그려요.')],
  [2, ['I', 'like', 'to', 'draw', 'with', 'crayons.'], '🎨', B('I like to draw with crayons.', '나는 크레용으로 그림 그리기를 좋아해요.')],
  [2, ['Last,', 'I', 'put', 'my', 'toys', 'away.'], '🧸', B('Last, I put my toys away.', '마지막으로 장난감을 치웠어요.')],
  [1, ['I', 'like', 'peaches.'], '🍑', B('I like peaches.', '나는 복숭아를 좋아해요.')], [1, ['Dogs', 'can', 'run.'], '🐕', B('Dogs can run.', '개는 달릴 수 있어요.')], [1, ['The', 'sun', 'is', 'hot.'], '☀️', B('The sun is hot.', '해는 뜨거워요.')], [1, ['Bees', 'make', 'honey.'], '🐝', B('Bees make honey.', '벌은 꿀을 만들어요.')], [1, ['I', 'see', 'a', 'bird.'], '🐦', B('I see a bird.', '새가 보여요.')], [1, ['We', 'play', 'at', 'school.'], '🏫', B('We play at school.', '우리는 학교에서 놀아요.')],
  [2, ['I', 'like', 'peaches', 'because', 'they', 'are', 'sweet.'], '🍑', B('I like peaches because they are sweet.', '복숭아는 달아서 좋아해요.')], [2, ['Plants', 'need', 'water', 'and', 'light.'], '🌱', B('Plants need water and light.', '식물은 물과 빛이 필요해요.')], [2, ['First,', 'I', 'ate', 'breakfast.'], '🥣', B('First, I ate breakfast.', '먼저 아침을 먹었어요.')], [2, ['Next,', 'I', 'went', 'to', 'school.'], '🚌', B('Next, I went to school.', '다음에 학교에 갔어요.')], [2, ['I', 'think', 'dogs', 'are', 'fun', 'because', 'they', 'play.'], '🐶', B('I think dogs are fun because they play.', '개는 같이 놀아서 재미있다고 생각해요.')], [2, ['Georgia', 'is', 'called', 'the', 'Peach', 'State.'], '🍑', B('Georgia is called the Peach State.', '조지아는 복숭아 주라고 불려요.')]
];
G1W({
  id: 'writestarter', icon: '✍️', title: B('Writing Starter', '글쓰기 시작'), sub: B('Build opinion, fact and story sentences', '생각, 사실, 이야기 문장 만들기'), u: 'Sentences',
  play() {
    const lv = lvl('writestarter');
    const [noun, icon, ko] = pick([
      ['dog','🐶','강아지'], ['cat','🐱','고양이'], ['duck','🦆','오리'], ['frog','🐸','개구리'],
      ['bird','🐦','새'], ['fish','🐟','물고기'], ['kite','🪁','연'], ['boat','⛵','배'],
      ['train','🚆','기차'], ['truck','🚚','트럭'], ['tree','🌳','나무'], ['flower','🌼','꽃'],
      ['ball','⚽','공'], ['book','📕','책'], ['shell','🐚','조개'], ['star','⭐','별'],
      ['bear','🐻','곰'], ['fox','🦊','여우'], ['rabbit','🐰','토끼'], ['turtle','🐢','거북이']
    ]);
    const [en, meaning] = pick(lv === 1 ? [
      ['I see a ' + noun + '.', ko + ' 그림이 보여요.'],
      ['I like the ' + noun + '.', ko + ' 그림이 좋아요.'],
      ['Look at the ' + noun + '.', ko + ' 그림을 봐요.']
    ] : [
      ['I can draw a ' + noun + '.', ko + ' 그림을 그릴 수 있어요.'],
      ['Can you find the ' + noun + '?', ko + ' 그림을 찾을 수 있나요?'],
      ['We can look at the ' + noun + '.', '우리 같이 ' + ko + ' 그림을 봐요.']
    ]);
    const w = rnd(5) ? [lv, en.split(' '), icon, B(en, meaning)] : pick(WSTART.filter(x => x[0] === lv));
    const extraPool = ['and', 'the', 'is', 'we', 'big', 'then', 'very'].filter(x => !w[1].includes(x));
    tileRound(this, { ask: B('Put the words in order to build a sentence!', '낱말을 차례로 놓아 문장을 만들어요!'), show: `<span class="emo">${w[2]}</span>`, target: w[1], extra: others(extraPool, '', 1), speakTiles: false, hearWord: w[3].en, after: w[3], vocab: L(B(w[3].en, w[3].en)) });
    // Keep the completed sentence above the fixed Next button on a short screen.
    const feedback = $('#fact');
    if (feedback) { feedback.style.fontSize = 'clamp(12px,2.2dvh,16px)'; feedback.style.lineHeight = '1.15'; }
    const panel = view();
    const picture = panel.querySelector('.show .emo');
    if (picture) picture.style.fontSize = 'clamp(30px,5.5dvh,38px)';
    const material = panel.querySelector('.show');
    if (material) { material.style.flex = '0 0 auto'; material.style.margin = '2px 0'; }
    const slots = panel.querySelector('.slots');
    if (slots) { slots.style.gap = '4px'; slots.style.margin = '2px 0'; }
    panel.querySelectorAll('.slot').forEach(el => { el.style.fontSize = '18px'; el.style.height = '28px'; el.style.minHeight = '28px'; el.style.minWidth = '28px'; el.style.padding = '0 3px'; el.style.borderBottomWidth = '3px'; });
    const tiles = panel.querySelector('.tiles');
    if (tiles) { tiles.classList.add('ws-tiles'); tiles.style.display = 'grid'; tiles.style.gridTemplateColumns = 'repeat(3,minmax(0,1fr))'; tiles.style.gap = '6px'; tiles.style.marginTop = '6px'; }
    panel.querySelectorAll('.tile').forEach(el => { el.style.fontSize = '18px'; el.style.minHeight = '44px'; el.style.padding = '4px'; el.style.width = '100%'; el.style.setProperty('min-width','0','important'); });
    if (feedback) feedback.style.marginBottom = '76px';
  }
});
