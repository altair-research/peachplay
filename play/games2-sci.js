'use strict';
// Grade 2 science (Georgia Science GSE, 2016): S2E1 star size and brightness; S2E2 Sun/Moon, shadows and day/night; S2E3 environmental changes; S2P1 matter and its changes;
// S2P2 push, pull and motion; S2L1 life cycles, pollination and seed travel.
const AREA2S = (u) => B(`Grade 2 Science · ${u}`, `2학년 과학 · ${U_KO[u] || u}`);
const G2S = (g) => registerGame(Object.assign({ grade: '2', subject: 'sci' }, g, { area: AREA2S(g.u) }));
// one right answer and some wrong ones, all text; wrongs that equal the right answer are dropped
const wOpts = (right, wrongs) => [right, ...wrongs.filter(w => w.en !== right.en)].map((w, i) => ({ html: `<span class="word">${L(w)}</span>`, ok: i === 0 }));

// ---------- 1. Moon phases ----------
const moonSvg = (ph) => {                       // ph: 0 new, 1 crescent, 2 first quarter, 3 gibbous, 4 full (lit side on the right)
  const lit = ph === 0 ? '' : ph === 4 ? '<circle cx="50" cy="50" r="40" fill="#fff6c2"/>'
    : `<path d="M50 10 A40 40 0 0 1 50 90 ${ph === 2 ? 'L50 10' : `A${ph === 1 ? 24 : 24} 40 0 0 ${ph === 1 ? 0 : 1} 50 10`} Z" fill="#fff6c2"/>`;
  return `<svg viewBox="0 0 100 100" class="moonsvg"><rect width="100" height="100" rx="10" fill="#1b2a49"/><circle cx="50" cy="50" r="40" fill="#34415f"/>${lit}<circle cx="50" cy="50" r="40" fill="none" stroke="#8aa0c8" stroke-width="1.5"/></svg>`;
};
const MOON_NAME = [B('new moon', '신월(보이지 않는 달)'), B('crescent moon', '초승달 모양'), B('half moon', '반달'), B('gibbous moon', '볼록한 달'), B('full moon', '보름달')];
G2S({
  id: 'moon2', icon: '🌙', title: B('Moon Shapes', '달의 모양'), sub: B('Moon phases and where moonlight comes from', '달의 모양과 달빛'), u: 'Sun, Moon and Stars',
  play() {
    const lv = lvl('moon2'), kind = pick(lv === 1 ? ['name', 'name', 'light'] : ['name', 'name', 'light', 'cycle']);
    if (rnd(3) === 0) {
      const ph = pick([0,1,2,3,4]);
      quiz(this, { ask: B(`Which picture shows a ${MOON_NAME[ph].en}?`, `${MOON_NAME[ph].ko}에 알맞은 그림은 무엇일까요?`), opts: [ph,...others([0,1,2,3,4],ph,2)].map(p => ({ html: moonSvg(p), ok: p === ph })), cls: 'shapes', after: B('We see different amounts of the sunlit part of the Moon.', '햇빛을 받는 달의 부분이 보이는 정도가 달라요.') }); return;
    }
    if (kind === 'name') {
      const ph = pick([0, 1, 2, 3, 4]);
      quiz(this, { ask: B('What shape of the Moon do you see?', '이 달은 어떤 모양일까요?'), show: moonSvg(ph), opts: wOpts(MOON_NAME[ph], others(MOON_NAME, MOON_NAME[ph], 2)), cls: 'words', after: B('The Sun always lights half of the Moon. From Earth we see more or less of that lit half.', '해는 늘 달의 반쪽을 비춰요. 지구에서는 그 밝은 쪽이 더 보이거나 덜 보여요.') });
    } else if (kind === 'light') {
      const q = pick([[B('Where does moonlight come from?', '달빛은 어디에서 올까요?'), B('The Moon reflects light from the Sun.', '달이 햇빛을 반사해요.'), [B('The Moon makes its own light.', '달이 스스로 빛을 내요.'), B('The Moon is a star.', '달은 별이에요.')]],
        [B('Why does the Moon’s shape change during a month?', '한 달 동안 달 모양은 왜 달라 보일까요?'), B('We see part of its sunlit side.', '햇빛 받은 면을 다르게 봐요.'), [B('The Moon gets bigger and smaller.', '달이 커졌다 작아졌다 해요.'), B('Earth’s shadow covers the Moon.', '지구 그림자가 달을 가려요.')]]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words sents', after: q[1] });
    } else {
      const order = [0, 1, 2, 3, 4], i = pick([0, 1, 2, 3]), ask = B(`The lit part grows each night. What comes after the ${MOON_NAME[order[i]].en}?`, `밤마다 달의 밝은 부분이 커져요. ${MOON_NAME[order[i]].ko} 다음 모양은?`);
      const right = order[i + 1], wr = others([0, 1, 2, 3, 4], right, 4).filter(x => x !== order[i]).slice(0, 2);
      quiz(this, { ask, opts: [right, ...wr].map((p, k) => ({ html: moonSvg(p), label: MOON_NAME[p], ok: k === 0 })), after: B('The Moon changes shape in a pattern that repeats about every month.', '달 모양은 한 달쯤마다 되풀이되는 규칙으로 바뀌어요.') });
    }
  }
});

// ---------- 2. Sun, shadows and stars ----------
const skyShadowSvg = (h) => {                      // h: sun height 1 low .. 3 high; shadow length is long when the sun is low
  const sx = [36, 60, 80][h - 1], sy = [58, 28, 12][h - 1], len = [58, 26, 8][h - 1];
  return `<svg viewBox="0 0 160 110" class="skysvg"><rect width="160" height="110" fill="#d7efff"/><rect y="86" width="160" height="24" fill="#8bc34a"/><circle cx="${sx}" cy="${sy}" r="9" fill="#ffd166"/><rect x="${sx + 30}" y="46" width="6" height="40" fill="#6b4e2a"/><circle cx="${sx + 33}" cy="40" r="14" fill="#4caf50"/><polygon points="${sx + 33},86 ${sx + 33 + len + 6},86 ${sx + 33 + len},92 ${sx + 33 - 3},92" fill="#3d5a2a" opacity=".55"/></svg>`;
};
G2S({
  id: 'sky2', icon: '☀️', title: B('Sun and Stars', '해와 별'), sub: B('Shadows, sunrise, sunset and stars', '그림자, 해 뜨고 해 지는 모습, 별'), u: 'Sun, Moon and Stars',
  play() {
    const lv = lvl('sky2'), kind = pick(lv === 1 ? ['sunstar', 'rise', 'shadow', 'night'] : ['sunstar', 'rise', 'shadow', 'shadow', 'night', 'const']);
    if (rnd(3) === 0) {
      const q = pick([
        [B('Which star is closest to Earth?', '지구에서 가장 가까운 별은 무엇일까요?'), B('The Sun', '해'), [B('The Moon', '달'), B('Mars', '화성')]],
        [B('The Sun is high now. Is a tree shadow shorter or longer than at sunset?', '해가 높이 떠 있어요. 낮게 떠 있을 때보다 나무 그림자가 짧을까요, 길까요?'), B('Shorter', '짧아요'), [B('Longer', '길어요')]]
      ]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words sents', after: q[1] }); return;
    }
    if (kind === 'sunstar') {
      quiz(this, { ask: B('What is the Sun?', '해는 무엇일까요?'), opts: wOpts(B('A star', '별'), [B('A planet', '행성'), B('A moon', '위성(달)')]), cls: 'words', after: B('The Sun is a star. It looks big and bright because it is the closest star to Earth.', '해는 별이에요. 지구에서 가장 가까운 별이라서 크고 밝게 보여요.') });
    } else if (kind === 'rise') {
      const q = pick([[B('In which direction does the Sun rise in the morning?', '아침에 해는 어느 쪽에서 뜰까요?'), B('East', '동쪽'), [B('West', '서쪽'), B('South', '남쪽')]],
        [B('In which direction does the Sun set in the evening?', '저녁에 해는 어느 쪽으로 질까요?'), B('West', '서쪽'), [B('East', '동쪽'), B('North', '북쪽')]]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words', after: B('The Sun seems to rise in the east and set in the west because Earth spins.', '지구가 돌기 때문에 해는 동쪽에서 뜨고 서쪽으로 지는 것처럼 보여요.') });
    } else if (kind === 'shadow') {
      const h = pick([1, 2, 3]), longest = pick([true, false]);
      if (lv === 1 || longest) {
        quiz(this, { ask: B('The Sun is low in the sky. How is the shadow?', '해가 낮게 떠 있어요. 그림자는 어떨까요?'), show: skyShadowSvg(1), opts: wOpts(B('Long', '길어요'), [B('Short', '짧아요')]), cls: 'words', after: B('When the Sun is low (morning and evening), shadows are long.', '해가 낮을 때(아침, 저녁)는 그림자가 길어요.') });
      } else {
        const ho = shuffle([1, 2, 3]);
        quiz(this, { ask: B('Which picture shows the SHORTEST shadow? (Midday, when the Sun is highest)', '어느 그림의 그림자가 가장 짧을까요? (해가 가장 높이 뜬 한낮)'), opts: ho.map(x => ({ html: skyShadowSvg(x), label: B(`Sun height ${x}`, `해 높이 ${x}`), ok: x === 3 })), after: B('The higher the Sun, the shorter the shadow.', '해가 높을수록 그림자는 짧아요.') });
      }
    } else if (kind === 'night') {
      const q = pick([[B('When can we see most stars in the sky?', '별은 언제 가장 잘 보일까요?'), B('At night, when the sky is dark', '하늘이 어두운 밤'), [B('At noon', '한낮'), B('In the morning sunshine', '아침 햇살 속')]],
        [B('Stars are in the sky during the day too. Why can we not see them?', '낮에도 별은 하늘에 있어요. 왜 안 보일까요?'), B('Sunlight is too bright.', '햇빛이 너무 밝아서요.'), [B('The stars go away.', '별이 사라져서요.'), B('High clouds hide them.', '구름이 늘 가려서요.')]]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words sents', after: q[1] });
    } else {
      const q = pick([[B('What is a constellation?', '별자리란 무엇일까요?'), B('A named star picture', '이름 붙인 별 무늬'), [B('A very big planet', '아주 큰 행성'), B('A kind of moon', '달의 한 종류')]],
        [B('Which one is a pattern of stars?', '별의 무늬는 어느 것일까요?'), B('The Big Dipper', '북두칠성(큰 국자 모양)'), [B('The Sun', '해'), B('A cloud', '구름')]]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words sents', after: q[1] });
    }
  }
});

// ---------- 3. Fast and slow changes to land ----------
const EARTH_CH = [
  { e: '🌋', n: B('a volcano erupts', '화산이 터져요'), fast: true }, { e: '🏚️', n: B('an earthquake shakes the ground', '지진이 땅을 흔들어요'), fast: true },
  { e: '🌊', n: B('a flood covers the land', '홍수가 땅을 덮어요'), fast: true }, { e: '⛰️', n: B('a landslide slides down a hill', '산사태가 비탈을 쓸어내려요'), fast: true },
  { e: '🏞️', n: B('a river carves a canyon over many years', '강이 오랜 세월 협곡을 깎아요'), fast: false }, { e: '🪨', n: B('wind and rain wear down a rock over many years', '여러 해 동안 바람과 비가 바위를 닳게 해요'), fast: false },
  { e: '🧊', n: B('a glacier reshapes land over hundreds of years', '수백 년 동안 빙하가 땅 위를 밀고 가요'), fast: false }, { e: '🏖️', n: B('ocean waves reshape a beach over many years', '여러 해 동안 바닷물결이 해변을 깎아요'), fast: false }
];
EARTH_CH.push(
  { e: "🌋", n: B("Lava covers a field in one afternoon", "오후 한나절 사이 용암이 들판을 덮어요"), fast: true },
  { e: "🌧️", n: B("A cloudburst cuts a ditch in a hillside", "한차례 폭우에 언덕이 파여요"), fast: true },
  { e: "🪨", n: B("A rockfall blocks a trail in seconds", "바위가 떨어져 순식간에 길을 막아요"), fast: true },
  { e: "🌊", n: B("Storm waves wash away a dune overnight", "하룻밤 사이 폭풍 파도가 모래 언덕을 깎아요"), fast: true },
  { e: "🌱", n: B("Tree roots widen a crack over many years", "여러 해에 걸쳐 나무뿌리가 바위 틈을 벌려요"), fast: false },
  { e: "🏝️", n: B("A river leaves layers of sand over decades", "수십 년 동안 강이 모래를 층층이 쌓아요"), fast: false },
  { e: "🏜️", n: B("Wind wears down a desert rock over centuries", "수백 년 동안 바람이 사막의 바위를 닳게 해요"), fast: false },
  { e: "🧊", n: B("Freezing water widens a crack over many winters", "여러 겨울 동안 물이 얼면서 바위 틈이 벌어져요"), fast: false },
  { e: "🌊", n: B("Waves round pebbles over many years", "여러 해 동안 파도가 자갈을 둥글게 만들어요"), fast: false },
  { e: "🏔️", n: B("A slope collapses after heavy rain", "폭우 뒤 비탈이 한꺼번에 무너져요"), fast: true },
  { e: "🌋", n: B("Ash covers a hillside during an eruption", "화산이 터질 때 재가 언덕을 덮어요"), fast: true },
  { e: "🏞️", n: B("A stream wears a channel deeper over decades", "수십 년 동안 시냇물이 물길을 더 깊이 파요"), fast: false },
  { e: "🏖️", n: B("A storm cuts a gap through a sandbar", "폭풍이 모래 둑을 한꺼번에 끊어 놓아요"), fast: true },
  { e: "🪨", n: B("Rain slowly dissolves limestone over centuries", "수백 년 동안 빗물이 석회암을 녹여요"), fast: false }
);
G2S({
  id: 'earthchange2', icon: '🌋', title: B('Changing Land', '변하는 땅'), sub: B('Fast changes and slow changes', '빠른 변화와 느린 변화'), u: 'Earth Changes',
  play() {
    const lv = lvl('earthchange2'), kind = pick(lv === 1 ? ['speed'] : ['speed', 'speed', 'agent']);
    if (kind === 'speed') {
      const c = pick(EARTH_CH);
      quiz(this, { ask: B(`${c.n.en[0].toUpperCase() + c.n.en.slice(1)}. Is this change fast or slow?`, `${c.n.ko}. 이 변화는 빠를까요, 느릴까요?`), show: `<span class="emo">${c.e}</span>`, opts: [{ html: `<span class="word">${S.lang === 'ko' ? '빠르게' : 'Fast'}</span>`, ok: c.fast }, { html: `<span class="word">${S.lang === 'ko' ? '아주 천천히' : 'Slow'}</span>`, ok: !c.fast }], cls: 'words', after: c.fast ? B('Volcanoes, earthquakes, floods and landslides change land fast.', '화산, 지진, 홍수, 산사태는 땅을 빠르게 바꿔요.') : B('Wind, water and ice change land slowly, over many years.', '바람, 물, 얼음은 오랜 세월에 걸쳐 땅을 천천히 바꿔요.') });
    } else {
      const q = pick([[B('What can slowly wear down rocks over a long time?', '오랜 시간에 걸쳐 바위를 천천히 닳게 하는 것은?'), B('Wind and water', '바람과 물'), [B('Sunlight without wind or water', '바람과 물 없이 비추는 햇빛'), B('Still air without rain', '비 없이 고요한 공기')]],
        [B('Which one can change the land FAST?', '땅을 빠르게 바꿀 수 있는 것은?'), B('A big flood in one day', '하루 동안의 큰 홍수'), [B('A small stream over many years', '오랜 세월 흐르는 작은 시냇물'), B('A little wind each day', '매일 부는 약한 바람')]]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words sents', after: q[1] });
    }
  }
});

// ---------- 4. Solids, liquids and gases ----------
const MATTER = [
  { e: '🪨', n: B('a rock', '돌'), s: 0 }, { e: '🧊', n: B('an ice cube', '얼음'), s: 0 }, { e: '📕', n: B('a book', '책'), s: 0 }, { e:'🪵',n:B('a wooden block','나무 블록'),s:0 }, { e: '🧱', n: B('a brick', '벽돌'), s: 0 },
  { e: '🥛', n: B('milk', '우유'), s: 1 }, { e: '💧', n: B('water', '물'), s: 1 }, { e: '🧃', n: B('juice', '주스'), s: 1 }, { e: '🍯', n: B('honey', '꿀'), s: 1 },
  { e: '🎈', n: B('the helium in a balloon', '풍선 속 헬륨'), s: 2 }, { e: '♨️', n: B('steam (water vapor)', '수증기'), s: 2 }, { e: '💨', n: B('the air you blow out', '내가 내쉬는 공기'), s: 2 }
];
MATTER.push(
  { e: "🥄", n: B("a steel spoon", "쇠 숟가락"), s: 0 },
  { e: "🪙", n: B("a coin", "동전"), s: 0 },
  { e: "🧩", n: B("a puzzle piece", "퍼즐 조각"), s: 0 },
  { e: "🧽", n: B("a dry sponge", "마른 스펀지"), s: 0 },
  { e: "🍽️", n: B("a ceramic plate", "도자기 접시"), s: 0 },
  { e: "🧴", n: B("liquid soap", "물비누"), s: 1 },
  { e: "🍶", n: B("vinegar", "식초"), s: 1 },
  { e: "🫗", n: B("cooking oil", "식용유"), s: 1 },
  { e: "🥤", n: B("the carbon dioxide inside a soda bubble", "탄산음료 거품 속 이산화탄소"), s: 2 },
  { e: "🛞", n: B("the air inside a tire", "타이어 안의 공기"), s: 2 },
  { e: "🤿", n: B("the air inside a diving tank", "잠수용 통 속의 공기"), s: 2 },
  { e: "🏀", n: B("the air inside a basketball", "농구공 안의 공기"), s: 2 },
  { e: "🫖", n: B("warm tea", "따뜻한 차"), s: 1 },
  { e: "🖍️", n: B("a crayon", "크레용"), s: 0 },
  { e: "🧷", n: B("a safety pin", "옷핀"), s: 0 },
  { e: "🥣", n: B("clear broth", "맑은 국물"), s: 1 }
);
const STATE = [B('solid', '고체'), B('liquid', '액체'), B('gas', '기체')];
G2S({
  id: 'matter2', icon: '🧊', title: B('Solid, Liquid or Gas?', '고체, 액체, 기체'), sub: B('Sort matter by how it behaves', '물질의 성질에 따라 나누어요'), u: 'Matter',
  play() {
    const lv = lvl('matter2'), kind = pick(lv === 1 ? ['sort'] : ['sort', 'sort', 'prop']);
    if (kind === 'sort') {
      const m = pick(MATTER);
      quiz(this, { ask: B(`Is ${m.n.en} a solid, a liquid or a gas?`, `${m.n.ko}: 고체, 액체, 기체 중 무엇일까요?`), show: `<span class="emo">${m.e}</span>`, opts: STATE.map((s, i) => ({ html: `<span class="word">${L(s)}</span>`, ok: i === m.s })), cls: 'words', after: B('Solids keep their shape. Liquids flow and take the shape of the container. Gases spread out to fill the container.', '고체는 모양이 그대로예요. 액체는 흘러서 그릇 모양이 돼요. 기체는 퍼져서 그릇을 가득 채워요.') });
    } else {
      const q = pick([[B('Which kind of matter keeps its own shape?', '모양을 그대로 유지하는 물질은 무엇일까요?'), STATE[0], [STATE[1], STATE[2]]],
        [B('Which kind of matter pours and settles at the bottom of its container, taking its shape?', '부으면 흘러서 그릇 아래쪽에 고이고 그릇 모양이 되는 물질은?'), STATE[1], [STATE[0], STATE[2]]],
        [B('Which kind of matter spreads out to fill its whole container?', '퍼져서 그릇 전체를 가득 채우는 물질은?'), STATE[2], [STATE[0], STATE[1]]]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words', after: B(`${q[1].en[0].toUpperCase() + q[1].en.slice(1)} fits that description.`, `${q[1].ko}가 알맞아요.`) });
    }
  }
});

// ---------- 5. Heating, cooling and properties ----------
const MPROP = [
  { q:B('Warm solid butter becomes runny. What change happened?','단단한 버터를 데우니 흘러요. 어떤 변화일까요?'),r:[B('Melting','녹기')],w:[B('Freezing','얼기'),B('Staying solid','고체로 있기')] },
  { q:B('Melted butter cools and becomes firm again. What changed?','녹은 버터가 식어서 다시 단단해져요. 어떤 변화일까요?'),r:[B('Liquid to solid','액체에서 고체로')],w:[B('Solid to liquid','고체에서 액체로'),B('Liquid to gas','액체에서 기체로')] },
  { q:B('A sheet bends around a book without breaking. Which property is shown?','종이가 찢어지지 않고 책을 감싸며 휘어요. 어떤 성질일까요?'),r:[B('Flexible','잘 휘어요')],w:[B('Rigid','뻣뻣해요'),B('Magnetic','자석에 붙어요')] },
  { q:B('Drops soak into a paper towel. Which property is shown?','물방울이 종이 수건에 스며들어요. 어떤 성질일까요?'),r:[B('Absorbent','물을 빨아들여요')],w:[B('Waterproof','물이 안 스며요'),B('Magnetic','자석에 붙어요')] },
  { q: B('Which one is flexible (it bends easily)?', '쉽게 휘어지는 것은?'), r: [B('a rubber band', '고무줄')], w: [B('a rock', '돌'), B('a glass cup', '유리컵'), B('a brick', '벽돌')] },
  { q: B('Which one is waterproof, so it is good for a raincoat?', '물이 스며들지 않아 비옷에 알맞은 것은?'), r: [B('plastic', '비닐(플라스틱)')], w: [B('paper', '종이'), B('a sponge', '스펀지'), B('a cotton ball', '솜')] },
  { q: B('Which one will a magnet pick up?', '자석에 붙는 것은?'), r: [B('an iron nail', '쇠못')], w: [B('a wooden spoon', '나무 숟가락'), B('a plastic cup', '플라스틱 컵'), B('a paper clip made of plastic', '플라스틱 클립')] },
  { q: B('Which one is transparent (you can see through it)?', '속이 훤히 보이는 것은?'), r: [B('a clear window', '투명한 유리창')], w: [B('a wooden door', '나무 문'), B('a brick wall', '벽돌 벽'), B('a metal pot', '금속 냄비')] },
  { q: B('Which one is soft?', '부드러운 것은?'), r: [B('a pillow', '베개')], w: [B('a rock', '돌'), B('a metal spoon', '금속 숟가락'), B('a brick', '벽돌')] },
  { q: B('Which one will float on water?', '물에 뜨는 것은?'), r: [B('a wooden block', '나무 블록')], w: [B('a solid rock', '단단한 돌'), B('a metal coin', '금속 동전'), B('a metal key', '금속 열쇠')] }
];
G2S({
  id: 'matterchange2', icon: '🔥', title: B('Heat, Cool and Change', '열과 변화'), sub: B('Melting, freezing, cooking and material properties', '녹기, 얼기, 요리, 물질의 성질'), u: 'Matter',
  play() {
    const lv = lvl('matterchange2'), kind = pick(lv === 1 ? ['melt', 'prop', 'melt'] : ['melt', 'prop', 'rev', 'rev', 'evap']);
    if (kind === 'melt') {
      const q = pick([[B('What makes an ice cube melt into water?', '얼음이 녹아 물이 되게 하는 것은?'), B('Heating it (making it warmer)', '따뜻하게 하기(열을 주기)'), [B('Cooling it more', '더 차갑게 하기'), B('Putting it in the dark', '어두운 곳에 두기')], B('Heat melts a solid into a liquid.', '열을 주면 고체가 녹아 액체가 돼요.')],
        [B('What makes water freeze into ice?', '물이 얼어 얼음이 되게 하는 것은?'), B('Cooling it (taking heat away)', '차갑게 하기(열을 빼앗기)'), [B('Heating it', '뜨겁게 하기'), B('Stirring it a little', '조금 젓기')], B('Cooling turns a liquid into a solid.', '차갑게 하면 액체가 고체로 변해요.')],
        [B('What makes solid butter in a pan turn runny?', '프라이팬의 딱딱한 버터가 묽게 흐르게 되는 것은?'), B('Warming it on the stove', '불 위에서 데우기'), [B('Putting it in the freezer', '냉동실에 넣기'), B('Leaving it in the dark', '어두운 곳에 두기')], B('Heat melts solid butter into a liquid.', '열을 주면 고체 버터가 녹아 액체가 돼요.')],
        [B('What makes juice turn into an ice pop?', '주스가 얼음과자가 되게 하는 것은?'), B('Cooling it in the freezer', '냉동실에서 차갑게 하기'), [B('Warming it on the stove', '불 위에서 데우기'), B('Pouring it into a cup', '컵에 따르기')], B('Cooling turns liquid juice into a solid.', '차갑게 하면 액체 주스가 고체가 돼요.')]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words sents', after: q[3] });
    } else if (kind === 'evap') {
      const q = pick([[B('A puddle slowly disappears on a sunny day. What happened to the water?', '맑은 날 웅덩이가 서서히 사라져요. 물은 어떻게 됐을까요?'), B('It evaporated into the air as vapor.', '공기 중 수증기가 됐어요.'), [B('It turned into a rock.', '돌이 됐어요.'), B('It was destroyed.', '땅속으로 스며들었어요.')]],
        [B('Water drops form on the outside of a cold glass. Where did they come from?', '찬 컵 바깥에 물방울이 맺혀요. 어디에서 왔을까요?'), B('Water vapor in air cooled into drops.', '공기의 수증기가 식어 물방울이 됐어요.'), [B('The water leaked through the glass.', '물이 유리를 통과해 샜어요.'), B('The glass made the water.', '컵이 물을 만들었어요.')]]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words sents', after: q[1] });
    } else if (kind === 'rev') {
      const it = pick([[B('melting an ice cube', '얼음 녹이기'), true], [B('freezing water to make ice', '물을 얼려 얼음 만들기'), true], [B('baking a cake', '케이크 굽기'), false], [B('burning a piece of wood', '나무 태우기'), false], [B('frying an egg', '달걀 프라이 하기'), false], [B('melting butter', '버터 녹이기'), true]]);
      quiz(this, { ask: B(`Can you change it back to how it was? ${it[0].en}`, `원래대로 되돌릴 수 있을까요? ${it[0].ko}`), opts: [{ html: `<span class="word">${S.lang === 'ko' ? '네, 되돌릴 수 있어요' : 'Yes, it can change back'}</span>`, ok: it[1] }, { html: `<span class="word">${S.lang === 'ko' ? '아니요, 되돌릴 수 없어요' : 'No, it cannot change back'}</span>`, ok: !it[1] }], cls: 'words sents', after: it[1] ? B('Melting and freezing can be undone by heating or cooling.', '녹기와 얼기는 열을 주거나 빼앗으면 되돌릴 수 있어요.') : B('Cooking and burning make new materials. They cannot be undone.', '굽거나 태우면 새로운 물질이 생겨서 원래대로 되돌릴 수 없어요.') });
    } else {
      const p = pick(MPROP), r = p.r[0];
      quiz(this, { ask: p.q, opts: wOpts(r, shuffle(p.w).slice(0, 2)), cls: 'words', after: B(`${r.en[0].toUpperCase() + r.en.slice(1)} is the one.`, `정답: ${r.ko}`) });
    }
  }
});

// ---------- 6. Push, pull and motion ----------
G2S({
  id: 'force2', icon: '🛷', title: B('Push, Pull and Motion', '밀기, 당기기, 움직임'), sub: B('Forces change how things move', '힘이 움직임을 바꿔요'), u: 'Forces and Motion',
  play() {
    const lv = lvl('force2'), kind = pick(lv === 1 ? ['pp', 'pp', 'harder'] : ['pp', 'harder', 'fric', 'fric', 'dir']);
    if (kind === 'pp') {
      const a = pick([['🚪', B('opening a door by its handle toward you', '손잡이를 잡고 문을 내 쪽으로 열기'), true], ['⚽', B('kicking a soccer ball', '축구공 차기'), false], ['🛒', B('moving a shopping cart forward', '장바구니 수레를 앞으로 밀기'), false], ['🪢', B('tug-of-war with a rope', '줄다리기'), true], ['🧲', B('a magnet moving a paper clip toward it', '자석이 클립을 끌어당기기'), true], ['🛴', B('starting a scooter with your foot on the ground', '발로 땅을 밀어 킥보드 출발하기'), false]]);
      quiz(this, { ask: B(`Is it a push or a pull? ${a[1].en}`, `밀기일까요, 당기기일까요? ${a[1].ko}`), show: `<span class="emo">${a[0]}</span>`, opts: [{ html: `<span class="word">${S.lang === 'ko' ? '미는 힘' : 'Push'}</span>`, ok: !a[2] }, { html: `<span class="word">${S.lang === 'ko' ? '당기는 힘' : 'Pull'}</span>`, ok: a[2] }], cls: 'words', after: B('A push moves something away from you. A pull moves something toward you.', '미는 힘은 물체를 나에게서 멀어지게 하고, 당기는 힘은 나에게 가까워지게 해요.') });
    } else if (kind === 'harder') {
      const q = pick([[B('You push a toy car harder. What happens?', '장난감 자동차를 더 세게 밀면 어떻게 될까요?'), B('It goes faster and farther.', '더 빠르고 더 멀리 가요.'), [B('It goes slower.', '더 느리게 가요.'), B('It does not move.', '움직이지 않아요.')]],
        [B('Which push makes a ball go the farthest?', '공이 가장 멀리 가려면 어떻게 밀어야 할까요?'), B('A strong push', '센 힘으로 밀기'), [B('A gentle push', '살살 밀기'), B('No push', '밀지 않기')]]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words sents', after: B('A bigger force changes motion more.', '힘이 클수록 움직임이 더 많이 바뀌어요.') });
    } else if (kind === 'fric') {
      const q = pick([[B('A toy car rolls across the floor. On which surface does it slow down fastest?', '장난감 자동차가 바닥을 굴러가요. 어느 바닥에서 가장 빨리 느려질까요?'), B('A thick, rough carpet', '두껍고 거친 카펫'), [B('Smooth ice', '매끄러운 얼음'), B('A smooth wood floor', '매끄러운 나무 바닥')]],
        [B('Which surface lets a sled slide the farthest?', '어느 바닥에서 썰매가 가장 멀리 미끄러질까요?'), B('Smooth, slippery ice', '매끄럽고 미끄러운 얼음'), [B('Rough sand', '거친 모래'), B('Thick grass', '풀이 빽빽한 풀밭')]]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words', after: B('Rough surfaces rub more (friction), so things slow down faster.', '거친 바닥은 마찰(서로 문지르는 힘)이 커서 물체가 더 빨리 느려져요.') });
    } else {
      const q = pick([[B('Which one changes the DIRECTION of a moving ball?', '굴러가는 공의 방향을 바꾸는 것은?'), B('Hitting it from the side', '옆에서 치기'), [B('Pushing it straight ahead', '앞으로 똑바로 밀기'), B('Rolling beside it', '공 옆에서 함께 굴러가기')]],
        [B('A force can change an object\'s ...', '힘은 물체의 무엇을 바꿀 수 있을까요?'), B('speed and direction', '빠르기와 방향'), [B('name and color', '이름과 색깔'), B('age and name', '나이와 이름')]]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words', after: q[1] });
    }
  }
});

// ---------- 7. Life cycles ----------
const CYCLES = [
  { n: B('butterfly', '나비'), e: '🦋', st: [['🥚', B('egg', '알')], ['🐛', B('caterpillar', '애벌레')], ['🫘', B('chrysalis', '번데기')], ['🦋', B('butterfly', '나비')]] },
  { n: B('frog', '개구리'), e: '🐸', st: [['🥚', B('egg', '알')], ['🐟', B('tadpole', '올챙이')], ['🦎', B('froglet', '다리가 난 올챙이')], ['🐸', B('adult frog', '다 자란 개구리')]] },
  { n: B('bean plant', '콩'), e: '🌱', st: [['🫘', B('seed', '씨앗')], ['🌱', B('seedling', '새싹')], ['🌿', B('grown plant', '다 자란 식물')], ['🌸', B('flower', '새 씨앗을 만드는 꽃')]] },
  { n: B('chicken', '닭'), e: '🐔', st: [['🥚', B('egg', '알')], ['🐣', B('chick', '병아리')], ['🐥', B('young chicken', '어린 닭')], ['🐔', B('adult chicken', '다 자란 닭')]] }
];
G2S({
  id: 'lifecycle2', icon: '🦋', title: B('Life Cycles', '한살이'), sub: B('How living things grow and change', '생물이 자라고 변하는 과정'), u: 'Life Cycles',
  play() {
    const lv = lvl('lifecycle2'), c = pick(lv === 1 ? CYCLES.slice(0, 3) : CYCLES), kind = pick(lv === 1 ? ['next', 'next', 'first'] : ['next', 'prev', 'first', 'last', 'compare']);
    if (kind === 'compare') {
      const q = pick([[B('Which animal changes its body shape a lot as it grows (a metamorphosis)?', '자라면서 몸 모양이 크게 바뀌는 동물은?'), B('A butterfly', '나비'), [B('A dog', '개'), B('A cat', '고양이')]],
        [B('Which animal starts life as an egg in water and breathes with gills at first?', '물속 알에서 시작해 처음에는 아가미로 숨 쉬는 동물은?'), B('A frog', '개구리'), [B('A chicken', '닭'), B('A puppy', '강아지')]]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words', after: q[1] });
      return;
    }
    const i = kind === 'next' ? rnd(3) : kind === 'prev' ? 1 + rnd(3) : kind === 'first' ? 0 : 3;
    const askMap = { next: [B(`${c.n.en} life cycle: what comes RIGHT AFTER the ${c.st[i][1].en.replace(/ \(.*\)/,'')}?`, `${c.n.ko}의 한살이: ${c.st[i][1].ko.replace('다리가 난 올챙이','다리가 난 단계')} 바로 다음은?`), c.st[i + 1]], prev: [B(`${c.n.en} life cycle: what comes RIGHT BEFORE the ${c.st[i][1].en.replace(/ \(.*\)/,'')}?`, `${c.n.ko}의 한살이: ${c.st[i][1].ko.replace('다리가 난 올챙이','다리가 난 단계')} 바로 앞은?`), c.st[i - 1]], first: [B(`What is the FIRST stage of a ${c.n.en}'s life?`, `${c.n.ko}의 한살이에서 맨 처음은?`), c.st[0]], last: [B(`What is the LAST stage of a ${c.n.en}'s life cycle?`, `${c.n.ko}의 한살이에서 마지막은?`), c.st[3]] };
    const [ask, right] = askMap[kind], wr = others(c.st, right, 3).slice(0, 2);
    quiz(this, { ask, show: '', opts: [right, ...wr].map((s, k) => ({ html: `<span class="word">${L(s===c.st[3] && c.n.en!=='bean plant'?B('adult','다 자란 단계'):s[1])}</span>`, ok: k === 0 })), cls: 'words', after: B(`The stages go: ${c.st.map(s => ({caterpillar:'caterpillar (larva)',chrysalis:'chrysalis (pupa)',froglet:'froglet (tadpole with legs)',seedling:'seedling (sprout)',flower:'flower that makes new seeds'}[s[1].en] || s[1].en)).join(' → ')}.`, `순서: ${c.st.map(s => s[1].ko).join(' → ')}.`) });
  }
});

// ---------- 8. Pollination and seed travel ----------
const SEEDS = [
  { e: '🌼', n: B('a dandelion seed', '민들레 씨'), how: B('wind', '바람'), why: B('Its light fluff catches the wind.', '가볍고 솜털이 있어서 바람을 타요.') },
  { e: '🍁', n: B('a maple seed with a wing', '날개 달린 단풍나무 씨'), how: B('wind', '바람'), why: B('Its wing spins it through the wind.', '날개로 빙글빙글 돌며 날아가요.') },
  { e: '🥥', n: B('a coconut', '코코넛'), how: B('water', '물'), why: B('It floats to a new beach.', '바다에 떠서 다른 해변에 닿아요.') },
  { e: '🌳', n: B('an acorn', '도토리'), how: B('animals', '동물'), why: B('Squirrels bury it, and it may sprout.', '다람쥐가 묻은 도토리가 싹터요.') },
  { e: '🐕', n: B('a burr with tiny hooks', '작은 갈고리가 달린 도깨비바늘 씨'), how: B('animals', '동물'), why: B('Its hooks stick to fur and clothes.', '갈고리로 털과 옷에 붙어 가요.') },
  { e: '🍓', n: B('a berry that birds eat', '새가 먹는 열매'), how: B('animals', '동물'), why: B('Birds eat it and drop seeds elsewhere.', '새가 먹고 씨를 멀리 떨궈요.') }
];
SEEDS.push(
  { e: "🌲", n: B("a winged pine seed", "날개 달린 소나무 씨"), how: B("wind", "바람"), why: B("Its wing slows its fall.", "날개 덕분에 천천히 떨어져요.") },
  { e: "🌾", n: B("a fluffy cattail seed", "솜털 달린 부들 씨"), how: B("wind", "바람"), why: B("Its fluff catches moving air.", "솜털이 공기의 흐름을 타요.") },
  { e: "🪷", n: B("a floating lotus seed", "떠다니는 연꽃 씨"), how: B("water", "물"), why: B("It floats across a pond.", "연못 위에 떠서 건너가요.") },
  { e: "🌰", n: B("a chestnut carried by a squirrel", "다람쥐가 옮기는 밤"), how: B("animals", "동물"), why: B("A squirrel carries it away and buries it.", "다람쥐가 멀리 옮겨 묻어요.") },
  { e: "🫐", n: B("a blueberry eaten by a bird", "새가 먹는 블루베리"), how: B("animals", "동물"), why: B("Birds carry seeds away from the bush.", "새가 덤불에서 멀리 씨를 떨궈요.") },
  { e: "🌿", n: B("a hooked burdock fruit", "갈고리가 달린 우엉 열매"), how: B("animals", "동물"), why: B("It catches on passing animals’ fur.", "지나가는 동물의 털에 걸려요.") },
  { e: "🌱", n: B("a willow seed with silky hairs", "가는 털이 달린 버드나무 씨"), how: B("wind", "바람"), why: B("Silky hairs keep it floating in air.", "가는 털 덕분에 공중에 떠요.") }
);
const HOWS = [B('wind', '바람'), B('water', '물'), B('animals', '동물')];
const SEED_CLUES65=[B('Light fluffy hairs catch moving air.','가벼운 솜털이 움직이는 공기를 받아요.'),B('A wing spins through moving air.','날개가 움직이는 공기를 타며 돌아요.'),B('A thick husk keeps it floating across a river.','두꺼운 껍질 덕분에 강 위에 떠 있어요.'),B('A squirrel buries it away from its tree.','다람쥐가 나무에서 떨어진 곳에 묻어요.'),B('Tiny hooks catch on a dog’s fur.','작은 갈고리가 개의 털에 걸려요.'),B('A bird eats the fruit and carries its seeds away.','새가 열매를 먹고 씨를 멀리 옮겨요.')];
G2S({
  id: 'pollen2', icon: '🐝', title: B('Bees and Seeds', '벌과 씨앗'), sub: B('Pollination and how seeds travel', '꽃가루받이와 씨앗이 퍼지는 방법'), u: 'Plants',
  play() {
    const lv = lvl('pollen2'), kind = pick(lv === 1 ? ['seed', 'clue', 'bee'] : ['seed', 'seed', 'bee', 'why']);
    if(kind==='clue'){const i=rnd(SEEDS.length);quiz(this,{ask:B('What carries this seed?','무엇이 이 씨앗을 옮길까요?'),show:`<div class="storytext">${L(SEED_CLUES65[i] ?? SEEDS[i].why)}</div>`,opts:wOpts(SEEDS[i].how,HOWS.filter(x=>x.en!==SEEDS[i].how.en)),cls:'words'});return;}
    if (kind === 'seed') {
      const s = pick(SEEDS);
      quiz(this, { ask: B(`How does ${s.n.en} mostly travel to a new place?`, `${s.n.ko}: 주로 무엇의 도움으로 새로운 곳에 갈까요?`), show: `<span class="emo">${s.e}</span>`, opts: HOWS.map(h => ({ html: `<span class="word">${L(h)}</span>`, ok: h.en === s.how.en })), cls: 'words', after: s.why });
    } else if (kind === 'bee') {
      const q = pick([[B('What do bees do for flowers when they visit them?', '벌이 꽃을 찾아가면 꽃에게 어떤 도움을 줄까요?'), B('They carry pollen from flower to flower.', '꽃가루를 다른 꽃으로 옮겨요.'), [B('They plant the seeds in soil.', '씨앗을 흙에 심어요.'), B('They give the flower water.', '꽃에 물을 줘요.')]],
        [B('Why do flowers need pollen to move from flower to flower?', '꽃가루가 꽃에서 꽃으로 옮겨져야 하는 까닭은?'), B('So they can make fruit and seeds', '열매와 씨앗을 만들려고'), [B('So roots can absorb more water', '뿌리가 물을 더 빨아들이게 하려고'), B('So leaves can catch more sunlight', '잎이 햇빛을 더 받게 하려고')]]]);
      quiz(this, { ask: q[0], opts: wOpts(q[1], q[2]), cls: 'words sents', after: q[1] });
    } else {
      const s = pick(SEEDS);
      quiz(this, { ask: B(`How does this seed travel? ${s.n.en}`, `${s.n.ko}: 어떻게 퍼질까요?`), show: `<span class="emo">${s.e}</span>`, opts: wOpts(s.why, shuffle(SEEDS.filter(x => x.how.en !== s.how.en)).slice(0, 2).map(x => x.why)), cls: 'words sents', after: s.why });
    }
  }
});

// Request 58: evidence modes; original modes remain on alternate rounds.
(() => {
'use strict';
const turns = {};
const card = s => `<div class="gap58-card storytext">${L(s)}</div>`;
const table = (caption, heads, rows) => `<table class="gap58-table"><caption>${L(caption)}</caption><thead><tr>${heads.map(h=>`<th scope="col">${L(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${typeof v==='object'?L(v):v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const item = (mode, ask, show, right, wrong, after=right) => ({mode58:mode,ask,askSay:B(ask.en+' '+show.replace(/<[^>]*>/g,' '),ask.ko+' '+show.replace(/<[^>]*>/g,' ')),show,opts:wOpts(right,wrong),cls:'words sents gap58-options',after});
const modes = {
 sky2(lv,i) {
  if(i%2===0) {
   const summer=B('June 21 · summer','6월 21일 · 여름'), winter=B('December 21 · winter','12월 21일 · 겨울');
   const caption=B('Practice daylight table · hours','가상 낮 길이 표 · 시간');
   const missing=lv===2&&i%4===0, target=i%4===0?summer:winter;
   const day=13+(Math.floor(i/4)%12)/4;
   const rows=[[summer,day,missing?'?':24-day],[winter,24-day,day]];
   const show=table(caption,[B('Date','날짜'),B('Day','낮'),B('Night','밤')],rows);
   if(missing)return item('daynight',B('Complete the table: June night = ? hours.','표를 완성해요. 6월의 밤은 몇 시간일까요?'),show,B(`${24-day} hours`,`${24-day}시간`),[B(`${day} hours`,`${day}시간`),B('24 hours','24시간')],B('Day + night = 24 hours. These are invented practice measurements.','낮과 밤을 합하면 24시간이에요. 만든 연습 측정값이에요.'));
   if(lv===2)return item('daynight',B('Which conclusion matches both rows?','두 줄의 자료에 맞는 결론은?'),show,B('Summer has more daylight here','이곳은 여름의 낮이 더 길어요'),[B('Winter has more daylight here','이곳은 겨울의 낮이 더 길어요'),B('Both seasons have equal daylight','두 계절의 낮 길이가 같아요')]);
   return item('daynight',i%4===0?B('Which date has the longer day?','낮이 더 긴 날은?'):B('Which date has the longer night?','밤이 더 긴 날은?'),show,target,[i%4===0?winter:summer]);
  }
  const show=card(B('Stars differ in true size and light output. Some are smaller and dimmer than the Sun; others are larger and brighter.','별은 실제 크기와 내는 빛이 달라요. 해보다 작고 어두운 별도, 크고 밝은 별도 있어요.'));
  return lv===1?item('star-evidence',B('Why does the Sun look so large and bright?','해가 아주 크고 밝게 보이는 까닭은?'),show,B('It is much closer to Earth','지구에 훨씬 가까워요'),[B('It is the biggest star','가장 큰 별이라서'),B('It is made of fire','불로 만들어져서')]):item('star-evidence',B('Which evidence puts the Sun between smaller and larger stars?','해가 작은 별과 큰 별 사이임을 뒷받침하는 근거는?'),show,B('Stars come both smaller and larger','작은 별도 큰 별도 있어요'),[B('All stars are smaller and dimmer','별은 모두 작고 어두워요'),B('All stars are larger and brighter','별은 모두 크고 밝아요')],B('The Sun is between smaller, dimmer stars and larger, brighter stars. Looking brightest does not prove it is biggest.','해보다 작고 어두운 별도, 크고 밝은 별도 있어요. 가장 밝게 보인다고 실제로 가장 큰 별은 아니에요.'));
 },
 matterchange2(lv,i) {
  const n=(lv===1?3:4)+Math.floor(i/2)%5;
  const shape=(kind)=>{const points=kind===2?Array.from({length:n},(_,j)=>[j%5,j<5?0:2]):kind===0?Array.from({length:n},(_,j)=>[j%5,Math.floor(j/5)+1]):Array.from({length:n},(_,j)=>[j%3,Math.floor(j/3)]);return `<svg viewBox="0 0 180 72" aria-label="${L(B(`${n} blocks, ${kind===2?'loose pieces':kind===0?'a row':'a tower'}`,`${n}개 블록, ${kind===2?'낱개 조각':kind===0?'가로줄':'탑'}`))}" role="img">${points.map(([x,y])=>`<rect x="${10+x*24}" y="${4+y*20}" width="22" height="18" rx="2" fill="#4385b5" stroke="#163d5b"/>`).join('')}</svg>`;};
  const start=i%2,end=1-start;
  const it=item('rebuild',B(`Use the same ${n} blocks. Take apart, rebuild, then explain.`,`같은 블록 ${n}개를 분해하고 다시 만든 뒤 설명해요.`),`<div class="gap58-build"><div id="gap58-shape">${shape(start)}</div><button id="gap58-step" type="button">${L(B('Take apart','분해하기'))}</button><div id="gap58-count" aria-live="polite">${L(B(`${n} blocks in the structure`, `구조물에 블록 ${n}개`))}</div></div>`,B('Same pieces, different arrangement','같은 조각을 다르게 배치했어요'),[B('New pieces had to appear','새 조각이 생겨야 해요'),B('The pieces disappeared','조각이 사라졌어요')]);
  it.onRender=()=>{let step=0;const options=$$('.opt'),button=$('#gap58-step');options.forEach(b=>b.disabled=true);button.onclick=()=>{step++;if(step===1){$('#gap58-shape').innerHTML=shape(2);$('#gap58-count').textContent=L(B(`${n} loose blocks; none added or lost`, `낱개 블록 ${n}개, 더하거나 뺀 것 없음`));button.textContent=L(B('Rebuild differently','다르게 조립하기'));}else{$('#gap58-shape').innerHTML=shape(end);$('#gap58-count').textContent=L(B(`${n} blocks in the new structure`, `새 구조물에 블록 ${n}개`));button.disabled=true;options.forEach(b=>b.disabled=false);}};};
  return it;
 },
 earthchange2(lv,i) {
  const rows=[
   [B('Practice park: rain fell. Water ran down bare soil; soil collected below.','가상 공원: 비가 내리고 맨흙 위로 물이 흘러 아래에 흙이 쌓였어요.'),B('Flowing rainwater moved soil','빗물이 흙을 옮겼어요'),B('What changed after the rain?','비가 온 뒤 무엇이 변했나요?')],
   [B('Practice park: workers removed trees. Before: shade and nests. After: less shade and fewer nesting places.','가상 공원: 사람이 나무를 베었어요. 전에는 그늘과 새 둥지가 있었고 뒤에는 둘 다 줄었어요.'),B('Removing trees reduced shade and nesting places','나무를 베어 그늘과 둥지가 줄었어요'),B('What changed after trees were removed?','나무를 벤 뒤 무엇이 변했나요?')],
   [B('Practice stream: beavers built a dam. Before: flowing water. After: water pooled behind the dam.','가상 시냇물: 비버가 댐을 만들었어요. 전에는 물이 흘렀고 뒤에는 댐 뒤에 물이 고였어요.'),B('The dam held back water','댐이 물의 흐름을 막았어요'),B('Where did water collect after the dam?','댐 뒤 어디에 물이 고였나요?')],
   [B('Practice stream: people removed a dam. Before: a pool. After: water flowed downstream.','가상 시냇물: 사람이 댐을 치웠어요. 전에는 물이 고였고 뒤에는 아래로 흘렀어요.'),B('Removing the dam let water flow','댐을 치워 물이 흘렀어요'),B('How did the flow change after removal?','댐을 치우자 흐름이 어떻게 바뀌었나요?')]
  ],r=rows[i%rows.length];
  return lv===1?item('community-question',B('Which question helps investigate this local change?','이 지역 변화를 조사하는 데 도움이 되는 질문은?'),card(r[0]),r[2],[[B('Who walks in the park?','누가 공원을 산책하나요?'),B('Do people like rain?','사람들은 비를 좋아하나요?')],[B('Who likes shade and nests?','누가 그늘과 둥지를 좋아하나요?'),B('How many workers like trees?','나무를 좋아하는 사람은 몇 명인가요?')],[B('Do beavers like flowing water?','비버는 흐르는 물을 좋아하나요?'),B('Who named the stream?','누가 시냇물의 이름을 지었나요?')],[B('Do people like the pool?','사람들은 고인 물을 좋아하나요?'),B('Who named the stream?','누가 시냇물의 이름을 지었나요?')]][i%rows.length]):item('community-evidence',B('Which cause and effect fits the observations?','관찰에 맞는 원인과 결과는?'),card(r[0]),r[1],[[B('Wind carried the soil downhill','바람이 흙을 아래로 옮겼어요'),B('Soil made rain fall','흙 때문에 비가 내렸어요')],[B('Extra rain reduced shade and nests','비 때문에 그늘과 둥지가 줄었어요'),B('Less shade removed the trees','그늘이 줄어 나무가 없어졌어요')],[B('Rain alone made water pool','비만으로 물이 고였어요'),B('Water built a dam','물이 댐을 만들었어요')],[B('A new dam stopped the flow','새 댐이 흐름을 막았어요'),B('Water removed a dam','물이 댐을 치웠어요')]][i%rows.length]);
 },
 force2(lv,i) {
  const a=2+i%24,b=a+2,seconds=2;
  const direction=lv===2&&i%2===1;
  const show=direction?table(B('Practice cart · same push, 3 trials','가상 수레 · 같은 밀기, 3회 실험'),[B('Guide','가이드'),B('Turned left','왼쪽 회전')],[[B('Without','없음'),'0 / 3'],[B('With','있음'),'3 / 3']]):table(B(`Practice cart · same push, ${seconds} seconds each`,`가상 수레 · 같은 밀기, 각 ${seconds}초`),[B('Trial','실험'),B('No ramp (cm)','경사로 없음(cm)'),B('Ramp (cm)','경사로 있음(cm)')],[[1,a,b],[2,a+1,b+1]]);
  return item('design-data',direction?B('Goal: turn left. Did the guide work in these trials?','목표는 왼쪽 회전이에요. 가이드가 효과가 있었나요?'):lv===1?B('Which setup went farther in both trials?','두 실험 모두에서 더 멀리 간 장치는?'):B('Goal: move faster. Which evidence supports using the ramp?','목표는 더 빠르게 이동하기예요. 경사로 사용을 뒷받침하는 근거는?'),show,direction?B('Yes: left turns increased from 0 to 3','네, 왼쪽 회전이 0회→3회로 늘었어요'):lv===1?B('With the ramp, both times','경사로가 있을 때, 두 번 다'):B('Farther in the same time, both trials','같은 시간에 더 멀리 갔어요'),direction?[B('No: left turns fell from 3 to 0','아니요, 왼쪽 회전이 3회→0회로 줄었어요'),B('Yes: the cart went faster','네, 수레가 더 빨라졌어요')]:lv===1?[B('Without the ramp, both times','경사로가 없을 때, 두 번 다'),B('They went the same distance','둘 다 같은 거리를 갔어요')]:[B('Farther without the ramp, both trials','경사로 없이 두 번 다 더 멀리 갔어요'),B('The same distance in both trials','두 실험에서 같은 거리를 갔어요')],B('These are invented practice measurements, not a promise about every device.','만든 연습 측정값이에요. 모든 장치에서 같은 결과를 보장하지 않아요.'));
 }
};
for(const id of Object.keys(modes)) {const g=GAMES.find(x=>x.id===id),old=g.play;g.play=function(){const t=turns[id]||0;turns[id]=t+1;if(t%2)return old.call(this);quiz(this,modes[id](lvl(id),Math.floor(t/2)));};}
})();
