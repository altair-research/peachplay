'use strict';
// Starting-point finder and check-ups:
//  (1) read a progress report (PDF or pasted text) with rule-based parsing,
//  (2) a full "quick check" (16 questions) and per-subject check-ups (8-10 questions),
//  (3) re-check any time: results are stored per date on this device and compared with the last time.
// All of this produces "Peachy's picks". Everything runs in the browser; nothing is uploaded.

const DIAG_IDS_1 = ['count120', 'tensones', 'compare100', 'maketen20', 'missingnum', 'growpat', 'clock1', 'coins1',
  'blends', 'longvowels', 'tricky1', 'fixsent', 'weather1', 'plants1', 'figures1', 'mapdir'];
const DIAG_IDS_2 = ['count1000', 'place1000', 'compare1000', 'facts20', 'add2dig', 'oddeven', 'growpat2', 'clock2g',
  'vowels2', 'tricky2', 'grammar2a', 'fables', 'lifecycle2', 'matter2', 'heroes2', 'gamap2'];
const DIAG_IDS_K = ['count', 'order', 'tens', 'teens', 'compare', 'addsub', 'shapes2d', 'pattern',
  'letters', 'sounds', 'rhyme', 'flags', 'address', 'compass', 'living', 'motion'];
const DIAG_IDS_3 = ['place3', 'round3', 'addsub3', 'array3', 'divide3', 'unitfraction3', 'equivalent3', 'area3', 'elapsed3',
  'decode3', 'context3', 'evidence3', 'sentence3', 'rocktest3', 'temperature3', 'federal3'];                       // filled when the grade-3 games exist (16 game ids, see docs/grade3-build-plan.md)
const DIAG_IDS_4 = ['place4', 'round4', 'multcompare4', 'multiply4', 'divide4', 'equivalent4', 'decimal4', 'angle4',
  'roots4', 'context4', 'evidence4', 'structure4', 'weatherinstrument4', 'organismrole4', 'checks4', 'budget4'];                       // filled when grade 4 games exist (docs/grade4-build-plan.md)
const DIAG_IDS_5 = ['place5', 'multiply5', 'divide5', 'fractiondivision5', 'fractionadd5', 'decimalcompare5', 'coordinate5', 'volume5',
  'roots5', 'context5', 'character5', 'source5', 'cellparts5', 'circuit5', 'traits5', 'physical5'];   // social studies held for now                       // filled when grade 5 games exist (docs/grade5-build-plan.md)
const DIAG_IDS = () => (kidGrade() === 'P' ? [] : kidGrade() === '5' && DIAG_IDS_5.length ? DIAG_IDS_5 : kidGrade() === '4' && DIAG_IDS_4.length ? DIAG_IDS_4 : kidGrade() === '3' && DIAG_IDS_3.length ? DIAG_IDS_3 : kidGrade() === '2' ? DIAG_IDS_2 : kidGrade() === '1' ? DIAG_IDS_1 : DIAG_IDS_K);
const CHECK_SKIP = ['mfractions', 'mcoding', 'mcubes', 'mpatterns', 'mbaseten', 'mclock', 'mbalance', 'mletters', 'partitiondraw', 'partitiondraw2', 'shapebuild', 'ten', 'draw', 'memory', 'dots', 'lines', 'maze', 'simon', 'robot', 'blocks', 'blockpuzzle', 'gonogo', 'sortcards', 'missing', 'spotdiff', 'imagine', 'scene', 'storyspark', 'uses'];                       // games that cannot be scored as one question
const gameById = (id) => GAMES.find(g => g.id === id);

// ---- check history ----
S.checks = S.checks || [];
function latestResults() {                                          // per game: result of the most recent check
  const r = {};
  S.checks.forEach(c => { const per = {}; c.items.forEach(it => { per[it.id] = (per[it.id] !== false) && it.ok; }); Object.assign(r, per); });
  if (!S.checks.length && S.profile && S.profile.diag) S.profile.diag.missed.forEach(id => { r[id] = false; });   // older saves
  return r;
}

// ---- picks ----
function currentPicks(max = 3) {
  if (kidGrade() === 'P') return [...new Set([S.last,...(S.fav || []),'countP','shapeP','listenP'])].filter(id=>visibleGames().some(g=>g.id===id)).slice(0,max).map(id=>({id,why:['__play__']}));
  const P = S.profile || {}, res = latestResults();
  const need = {}, why = {};
  const add = (id, v, r) => { need[id] = (need[id] || 0) + v; (why[id] = why[id] || []).push(r); };
  if (P.report && Array.isArray(P.report.picks) && P.report.picks.length) {
    const top = (P.report.picks.find(p => isObj(p) && Number.isFinite(p.score)) || {}).score || 1;
    P.report.picks.filter(p => isObj(p) && Number.isFinite(p.score) && Array.isArray(p.reasons)).forEach(p => add(p.id, (p.score / top) * 3, p.reasons[0]));
  }
  if (window.SchoolResults) window.SchoolResults.picks().forEach(p => add(p.id, p.score, p.why));   // i-Ready placements and missed test questions (school-results.js)
  Object.keys(res).forEach(id => { if (res[id] === false) add(id, 3, '__quick__'); });
  const base = Object.keys(need)
    .filter(id => { const saved = S.stats[id] || freshStat(); return gameById(id) && visibleGames().includes(gameById(id)) && saved.right - saved.wrong < 8; })
    .sort((a, b) => need[b] - need[a])
    .map(id => ({ id, need: need[id], why: why[id] }));
  return window.Learner.recommendations(base, max);
}

// ---- check-ups ----
function buildCheck(scope) {
  if (kidGrade() === 'P') return [];
  if (scope === 'all') return DIAG_IDS().filter(gameById).map(id => ({ id, lv: 1 }));
  const capable = GAMES.filter(g => { const gr = gradeOf(g); return !heldGame(g) && (gr === 'both' || gr === kidGrade()) && g.subject === scope && !CHECK_SKIP.includes(g.id); });   // check-ups use the current grade only, even when earlier-grade games are shown for practice
  const items = shuffle(capable).map(g => ({ id: g.id, lv: 1 }));
  const extra = shuffle(capable).map(g => ({ id: g.id, lv: 2 }));        // second, harder question for small subjects
  while (items.length < 8 && extra.length) items.push(extra.shift());
  return items.slice(0, 10);
}
DIAG.decorate = (game) => {
  const n = DIAG.i + 1, tot = DIAG.items.length;
  view().insertAdjacentHTML('afterbegin', `<div class="progress"><div style="width:${Math.round(100 * DIAG.i / tot)}%"></div><span>${n}/${tot}</span></div>`);
  $('.prompt').insertAdjacentHTML('afterend', `<button class="skip" id="skip">🤷 ${T().dontKnow}</button>`);
  $('#skip').onclick = () => DIAG.answer(game, false, null, true);
};
DIAG.answer = (game, ok, btn, unknown = false) => {
  if (DIAG.busy) return; DIAG.busy = true;
  window.LearnLog.answer(game.id, unknown ? 2 : ok ? 1 : 0);
  DIAG.res.push({ id: game.id, lv: DIAG.lv, ok }); if (DIAG.adapt) DIAG.adapt.update(ok);
  if (btn) btn.classList.add('picked');
  const run = DIAG.run; setTimeout(() => { if (!DIAG.active || run !== DIAG.run) return; DIAG.busy = false; DIAG.i++; diagStep(); }, 450);
};
function startDiag(scope) {
  if (kidGrade() === 'P') { quitDiag(); S.introSeen=true; return home(); }
  SESSION.review = null; NEXT_TOK++;
  DIAG.adapt = null; S.introSeen = true; DIAG.run = (DIAG.run || 0) + 1; DIAG.scope = typeof scope === 'string' ? scope : 'all';
  DIAG.items = buildCheck(DIAG.scope); DIAG.active = true; DIAG.i = 0; DIAG.res = []; DIAG.busy = false; diagStep();
}
function diagStep() {
  if (DIAG.i >= DIAG.items.length) { leavePlay(); return finishDiag(); }
  playEnglish();
  if (DIAG.adapt) DIAG.items[DIAG.i] = DIAG.adapt.next();                     // adaptive practice chooses each question from the last answer
  const it = DIAG.items[DIAG.i]; DIAG.lv = it.lv; gameById(it.id).play();
}
function finishDiag() {
  window.LearnLog.finish();
  if (DIAG.confirm) { DIAG.active = false; return window.Learner.finishConfirm(); }
  DIAG.active = false; if (DIAG.adapt) return adaptFinish();
  const gr = kidGrade(), prev = [...S.checks].reverse().find(c => c.scope === DIAG.scope && (c.grade || 'K') === gr);   // only compare check-ups of the same grade
  const check = { at: today() + 'T' + new Date().toTimeString().slice(0, 5), scope: DIAG.scope, grade: gr, items: DIAG.res, ok: DIAG.res.filter(x => x.ok).length, total: DIAG.res.length };
  S.checks.push(check); if (S.checks.length > 40) S.checks.shift();
  S.profile = S.profile || {}; save(); checkResult(check, prev);
}
function quitDiag() { window.LearnLog.leave(); SESSION.review = null; NEXT_TOK++; DIAG.confirm = null; DIAG.confirmBinary = false; DIAG.adapt = null; DIAG.active = false; DIAG.busy = false; DIAG.run = (DIAG.run || 0) + 1; }
const scopeName = (scope) => (scope === 'all' ? T().scopeAll : /^adapt-/.test(scope) ? `🧭 ${T().subjects[scope.slice(6)]}` : T().subjects[scope]);

function checkResult(check, prev) {
  const per = (c) => { const r = {}; c.items.forEach(it => { r[it.id] = (r[it.id] !== false) && it.ok; }); return r; };
  const now = per(check), before = prev ? per(prev) : {};
  const improved = Object.keys(now).filter(id => now[id] && before[id] === false);
  const stillMissed = Object.keys(now).filter(id => !now[id]);
  const gameLine = (id) => `${gameById(id).icon} ${L(gameById(id).title)}`;
  view().innerHTML = `<h1>📋 ${T().checkDone}</h1>
    <p class="tag">${scopeName(check.scope)}</p>
    <div class="scorebox"><span class="bigscore">${check.ok}/${check.total}</span><span class="peachrow">${'🍑'.repeat(check.ok)}</span></div>
    ${prev ? `<p class="cmp">${T().lastTime(prev.ok, prev.total)} → ${check.ok >= prev.ok ? '⬆️' : '➡️'} ${check.ok}/${check.total}${check.ok > prev.ok ? ` — ${T().better}` : ''}</p>` : ''}
    ${improved.length ? `<p class="good">✅ ${T().improved}: ${improved.map(gameLine).join(' · ')}</p>` : ''}
    ${stillMissed.length ? `<p class="note2">💪 ${T().practiceThese}: ${stillMissed.map(gameLine).join(' · ')}</p>` : `<p class="good">🌟 ${T().allRight}</p>`}
    <button class="next" id="seePicks">${T().seePicks}</button><div><button class="link" id="b">${T().letsPlay}</button></div>`;
  $('#seePicks').onclick = () => picksScreen(true);
  $('#b').onclick = home;
  say(T().checkDone);
}

// ---- report import ----
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
async function pdfToLines(file) {
  if (!window.pdfjsLib) await loadScript('vendor/pdfjs/pdf.min.js');
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js';
  const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  let lines = [];
  for (let i = 1; i <= doc.numPages; i++) lines = lines.concat(itemsToLines((await (await doc.getPage(i)).getTextContent()).items));
  return lines;
}

function importScreen() {
  if (kidGrade() === 'P') { quitDiag(); S.introSeen=true; return home(); }
  S.introSeen = true; save();
  view().innerHTML = `<h1>📄 ${T().importTitle}</h1>
    <p class="note2">${T().importHelp}</p>
    <div class="form"><label class="pill filepick">📄 ${L(B('Choose a file', '파일 고르기'))}<input type="file" id="file" accept=".pdf,.txt,application/pdf,text/plain"></label> <span class="filename" id="fileName"></span></div>
    <p class="note2">${T().orPaste}</p>
    <textarea id="paste" rows="6" placeholder="${T().pastePh}"></textarea>
    <div><button class="next" id="go">${T().readIt}</button></div>
    <div id="result"></div>
    ${window.SchoolResults ? `<p class="note2">${L(B('Have an i-Ready report or a returned unit test instead?', 'i-Ready 결과나 돌려받은 단원 평가지가 있나요?'))}</p>
    <div><button class="pill" id="srIr">📊 i-Ready</button> <button class="pill" id="srCk">✏️ ${L(B('Missed test questions', '틀린 문항 체크'))}</button></div>` : ''}
    <button class="link" id="b">${T().back}</button>`;
  $('#b').onclick = intro;
  if (window.SchoolResults) { $('#srIr').onclick = () => window.SchoolResults.irScreen(); $('#srCk').onclick = () => window.SchoolResults.checkScreen(); }
  // 12-07 (plan A ③, "report card -> Today's 10 minutes in 3 taps"): choosing a file reads it at once (no extra "Read it" tap),
  // and the result's main button starts Today's 10 minutes, re-planned from the new picks. Pasted text still uses "Read it".
  $('#file').onchange = () => { const f = $('#file').files[0]; $('#fileName').textContent = f ? f.name : ''; if (f) read(); };
  const read = async () => {
    const out = $('#result'); out.textContent = '…';
    try {
      const f = $('#file').files[0];
      const lines = f ? (/pdf$/i.test(f.name) || f.type === 'application/pdf' ? await pdfToLines(f) : (await f.text()).split(/\r?\n/)) : $('#paste').value.split(/\r?\n/);
      const parsed = parseReportLines(lines), sc = scoreReport(parsed);
      if (!parsed.items.length) { out.innerHTML = `<p class="warn">${T().noItems}</p>`; return; }
      const graded = parsed.items.filter(i => GRADE_POINTS[i.grade] >= 2);
      S.profile = S.profile || {};
      S.profile.report = { at: new Date().toISOString().slice(0, 10), count: parsed.items.length, weak: graded.length, picks: sc.picks.slice(0, 8), unmapped: sc.unmapped };
      window.Learner.saveStrong(parsed);
      save();
      out.innerHTML = `<p>✅ ${T().found(parsed.items.length, graded.length)}</p>
        ${sc.unmapped.length ? `<p class="note2">${T().unmapped}: ${sc.unmapped.join(' · ')}</p>` : ''}
        ${window.Today ? `<button class="next" id="todayGo">⏱️ ${L(B("Start Today's 10 minutes", '오늘 10분 시작'))}</button>` : ''}
        <button class="${window.Today ? 'pill' : 'next'}" id="seePicks">${T().seePicks}</button>
        ${window.SchoolResults ? `<div><button class="pill" id="srCard">🗂️ ${L(B('Result card for grown-ups', '보호자용 결과 풀이 카드'))}</button></div>` : ''}`;
      $('#seePicks').onclick = () => picksScreen(false);
      ($('#todayGo') || $('#seePicks')).scrollIntoView({ block: 'center' });
      if (window.Today) $('#todayGo').onclick = () => { S.introSeen = true; if (S.today && !(S.today.step > 0)) S.today.d = ''; save(); window.Today.start(); };
      if (window.SchoolResults) $('#srCard').onclick = () => window.SchoolResults.cardScreen();
    } catch (e) { out.innerHTML = `<p class="warn">${T().readFail}</p>`; }
  };
  $('#go').onclick = read;
}

// ---- screens ----
function picksScreen(fromQuiz) {
  const picks = currentPicks(3);
  window.Learner.offer(picks);
  view().innerHTML = `<h1>⭐ ${T().picksTitle}</h1>
    <p class="tag">${fromQuiz ? T().quizDone : T().reportDone}</p>
    <div class="menu">${picks.map(p => { const g = gameById(p.id); return `<button class="big ${g.subject} pick" data-id="${g.id}"><span class="gi">${g.icon}</span>${L(g.title)}<small>${whyText(p)}</small></button>`; }).join('') || `<p>${T().noPicks}</p>`}</div>
    <button class="next" id="home">${T().letsPlay}</button>`;
  $$('.pick').forEach(b => b.onclick = () => launch(gameById(b.dataset.id)));
  $('#home').onclick = home;
}
function whyText(p) {
  if (kidGrade() === 'P') return L(B('Explore together','함께 둘러봐요'));
  const quick = p.why.includes('__quick__'), rep = p.why.find(x => x && !x.startsWith('__'));
  const school = window.SchoolResults ? [...new Set(p.why.filter(x => /^__(ir|ck):/.test(x)).map(x => window.SchoolResults.whyLabel(x)))].slice(0, 2) : [];
  return [...school,p.why.includes('__review__') ? L(B('Try again', '다시 해 보기')) : '', p.why.includes('__up__') ? L(B('One step up', '한 단계 위')) : '', p.why.includes('__warm__') ? L(B('Warm-up', '몸풀기')) : '', p.why.includes('__style__') ? L(B('A familiar game', '익숙한 게임')) : '', rep ? `${T().fromReport}: ${rep}` : '', quick ? T().fromQuick : ''].filter(Boolean).join(' · ');
}

function intro() {
  if (kidGrade() === 'P') { quitDiag(); S.introSeen=true; return home(); }
  quitDiag();
  // 12-27 (태오 지시): K and grade 1 open on one big ▶ with Peachy — a child who cannot read taps it and a game opens.
  // Quick check and the report card stay, folded under a small "For grown-ups" at the bottom.
  if (FIRST_SILENT[kidGrade()]) {
    view().innerHTML = `<div class="first-door"><div class="hero first-hero">${PEACH_SVG('happy')}</div>
      <h1 class="sr-only">${T().app}</h1>
      <button class="first-play" id="ip" aria-label="${L(B('Play', '놀기'))}"><span aria-hidden="true">▶</span></button>
      <details class="first-grown"><summary>👪 ${T().grownups}</summary><div class="menu intro first-grown-menu">
        <button class="big ss" id="iq"><span class="gi">🍑</span>${T().quickCheck}<small>${T().quickCheckSub}</small></button>
        <button class="big math" id="ir"><span class="gi">📄</span>${T().importCard}<small>${T().importCardSub}</small></button></div>
        <p class="note">${T().privacy}</p></details></div>`;
    $('#iq').onclick = () => startDiag('all'); $('#ir').onclick = importScreen; $('#ip').onclick = () => { S.introSeen = true; save(); home(); surprise(); };
    return;
  }
  view().innerHTML = `<h1>🍑 ${T().app}</h1>
    <div class="tag">${T().introLead}</div>
    <div class="menu intro">
      <button class="big ss" id="iq"><span class="gi">🍑</span>${T().quickCheck}<small>${T().quickCheckSub}</small></button>
      <button class="big math" id="ir"><span class="gi">📄</span>${T().importCard}<small>${T().importCardSub}</small></button>
      <button class="big sci" id="ip"><span class="gi">▶</span>${T().justPlay}<small>${T().justPlaySub}</small></button>
    </div>
    <p class="note">${T().privacy}</p>`;
  $('#iq').onclick = () => startDiag('all'); $('#ir').onclick = importScreen; $('#ip').onclick = () => { S.introSeen = true; save(); home(); };
}
