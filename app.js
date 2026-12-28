'use strict';
{
const $ = id => document.getElementById(id), view = $('view');
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('hansi.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('hansi.' + k, JSON.stringify(v)); } catch {} }
};
let poems, poets, themes, syn, trivia, P, A;
let query = store.get('q', '');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const img = (id, alt = '') => `<img src="img/${id}.jpg" alt="${alt}">`;
const name = p => `${p.title}<span class="hj">${p.hanja}</span>`;
const card = p => `<a class="item" href="#poem-${p.id}">${img(p.id)}<h3>${name(p)}</h3><p>${A[p.poet].name} · ${p.lines[0][2]}</p></a>`;
const cards = list => `<div class="grid">${list.map(card).join('')}</div>`;
const CHANNEL = 'https://www.youtube.com/@ClassicPoetryTravel';
const subscribe = (cls = '') => `<a class="btn ${cls}" href="${CHANNEL}?sub_confirmation=1" target="_blank" rel="noopener">유튜브 구독하기</a>`;
const chip = w => `<button class="chip" data-q="${w}">${w}</button>`;

/* ── 오늘 ── */
function todays() {
  const d = new Date(), m = d.getMonth() + 1;
  const s = m < 3 || m > 11 ? '겨울' : m < 6 ? '봄' : m < 9 ? '여름' : '가을';
  const pool = poems.filter(p => p.season.includes(s));
  const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
  return [pool[day % pool.length], s];
}
function home() {
  const [p, s] = todays(), others = poems.filter(x => x !== p && x.season.includes(s));
  const more = [...others, ...p.related.map(i => P[i])].filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
  return `<p class="thanks"><b>조회수 100만 회 기념</b> <span>구독자 여러분께 드리는 선물입니다</span></p>
  <div class="hero">${img(p.id, `${p.title}의 정경`)}
    <a class="scroll-sheet" href="#poem-${p.id}" aria-label="${p.title} 읽기">${p.lines.slice(0, 4).map(l => `<span class="han">${l[0]}</span>`).join('')}</a></div>
  <div class="wrap today"><div><p class="sub" style="margin-bottom:4px">오늘의 한시, ${s}</p><h1>${name(p)}</h1>
    <p style="margin-top:8px">${A[p.poet].name} · ${p.mean}</p>
    <p class="tr">${p.lines[p.lines.length - 2][2]}<br>${p.lines[p.lines.length - 1][2]}</p></div>
    <div class="row"><a class="btn" href="#poem-${p.id}">시 읽기</a><a class="btn line" href="#basics">한시가 처음이라면</a></div></div>
  <div class="wrap" style="padding-top:0"><h2>이 앱이 처음이세요?</h2><p>한자를 몰라도 읽을 수 있습니다. 메뉴와 단추 쓰는 법을 짧게 알려 드립니다.</p><a class="btn line" href="#about">앱 소개와 사용법</a></div>
  <div class="band"><div class="wrap"><h2>지금 어떤 마음이세요?</h2><div class="row">${['외로움', '그리움', '이별', '희망', '행복', '시름', '고요', '자부심'].map(chip).join('')}</div></div></div>
  <div class="wrap"><h2>한시 퀴즈</h2><p>한 번에 다섯 문제입니다. 틀려도 괜찮습니다. 풀이를 읽다 보면 시가 가까워집니다.</p><a class="btn" href="#quiz">퀴즈 풀기</a></div>
  <div class="wrap" style="padding-top:0"><h2>함께 읽을 시</h2>${cards(more)}</div>
  <div class="wrap noapp" style="padding-top:0"><h2>휴대폰에 설치해 두세요</h2><p>홈 화면에 두면 주소를 찾지 않고 바로 열 수 있습니다. 아이폰과 갤럭시의 방법을 차례로 알려 드립니다.</p><a class="btn" href="#install">설치 방법 보기</a></div>
  <div class="band"><div class="wrap"><h2>영상으로도 만나 보세요</h2><p>이 앱의 시는 유튜브 채널 「이철성의 한시여행」에서 이야기와 함께 들을 수 있습니다. 구독은 무료입니다.</p><div class="row">${subscribe()}<a class="btn line" href="${CHANNEL}" target="_blank" rel="noopener">채널 둘러보기</a></div></div></div>`;
}

/* ── 첫걸음 ── */
const shape = (n, k) => `<div class="shape" aria-hidden="true">${Array.from({length: n}, (_, r) => `<div>${Array.from({length: k}, (_, c) => `<i class="${c === k - 3 ? 'g' : ''}${r % 2 && c === k - 1 ? ' e' : ''}"></i>`).join('')}</div>`).join('')}</div>`;
const cut = (h, end) => { const k = h.length - 3; return `<span class="han">${h.slice(0, k)}<span class="g">${h.slice(k, end ? -1 : undefined)}</span>${end ? `<span class="e">${h.slice(-1)}</span>` : ''}</span>`; };
function basics() {
  const j = P.jeongyasa, g = P.gyeongan, c = P.chunmang;
  return `<div class="wrap"><h1>한시 첫걸음</h1><p style="margin-top:10px">다섯 가지만 알면 한시가 훨씬 가까워집니다. 앱에 있는 시를 보기로 삼았습니다.</p>
  <section class="step"><h2>네 줄이면 절구, 여덟 줄이면 율시</h2><p>한시의 한 줄을 구(句)라고 합니다. 네 구로 된 시가 절구, 여덟 구로 된 시가 율시입니다. 한 구가 다섯 글자면 오언, 일곱 글자면 칠언입니다. 줄 수와 글자 수가 자유로운 옛 형식은 고시라고 합니다.</p>
    <div class="shapes">${[[4, 5, '오언절구, 20자'], [4, 7, '칠언절구, 28자'], [8, 5, '오언율시, 40자'], [8, 7, '칠언율시, 56자']].map(([n, k, t]) => `<figure>${shape(n, k)}<figcaption>${t}</figcaption></figure>`).join('')}</div></section>
  <section class="step"><h2>끝의 세 글자 앞에서 쉬어 읽습니다</h2><p>오언은 두 글자와 세 글자로, 칠언은 네 글자와 세 글자로 끊어 읽습니다. 뜻도 대개 거기서 나뉩니다.</p>
    <p class="ex">${cut(j.lines[0][0])}<br>${cut(g.lines[0][0])}</p><p class="sub">상전 / 명월광, 동작진서 / 월사구</p></section>
  <section class="step"><h2>짝수 구 끝에서 소리가 어울립니다</h2><p>짝수 구의 마지막 글자는 비슷한 소리로 맞춥니다. 이것을 운(韻)이라고 합니다. 첫 구 끝에도 운을 다는 시가 많습니다. 「정야사」는 광, 상, 향이 서로 울립니다.</p>
    <p class="ex">${j.lines.map((l, i) => cut(l[0], i !== 2)).join('<br>')}</p><p class="sub">시 화면에서 「운자」를 누르면 붉게 표시됩니다.</p></section>
  <section class="step"><h2>두 구가 짝을 이룹니다</h2><p>율시의 가운데 네 구는 나란한 두 구가 서로 짝을 이룹니다. 이것을 대구(對句)라고 합니다. 「춘망」의 셋째, 넷째 구를 보면 자리마다 말이 맞서 있습니다.</p>
    <div class="pair">${[[0, 2, '시절을 느끼니'], [2, 3, '꽃'], [3, 5, '눈물을 뿌리고']].map(([a, b, t]) => `<span><b class="han">${c.lines[2][0].slice(a, b)}</b>${t}</span>`).join('')}${[[0, 2, '이별을 한탄하니'], [2, 3, '새'], [3, 5, '마음을 놀라게']].map(([a, b, t]) => `<span><b class="han">${c.lines[3][0].slice(a, b)}</b>${t}</span>`).join('')}</div></section>
  <section class="step"><h2>셋째 구에서 방향이 바뀝니다</h2><p>절구는 흔히 기승전결로 읽습니다. 시작하고, 이어받고, 돌리고, 맺습니다. 「정야사」에서는 땅의 달빛을 보던 눈이 셋째 구에서 하늘로 올라갑니다.</p>
    <dl class="ch">${['기', '승', '전', '결'].map((k, i) => `<dt class="han">${k}</dt><dd><b>${j.lines[i][2]}</b><span class="sub">${j.lines[i][1]}</span></dd>`).join('')}</dl>
    <div class="row"><a class="btn" href="#poem-jeongyasa">「정야사」 읽기</a><a class="btn line" href="#poets">시인 만나기</a></div></section></div>`;
}

/* ── 시인 ── */
const pcard = a => `<a class="item" href="#poet-${a.id}">${img(a.img)}<h3>${a.name}<span class="hj">${a.hanja}</span></h3><p>${a.era} · ${a.life}</p><p>${a.one}</p></a>`;
function poetList() {
  return `<div class="wrap"><h1>시인</h1>${['중국', '한국'].map(l => `<section style="margin-top:28px"><h2>${l}의 시인</h2><div class="grid">${poets.filter(a => a.land === l).map(pcard).join('')}</div></section>`).join('')}</div>`;
}
function poet(id) {
  const a = A[id]; if (!a) return;
  return `<div class="ptop">${img(a.img)}</div><div class="wrap two"><div><h1>${a.name}<span class="hj">${a.hanja}</span></h1><p class="sub" style="margin-top:6px">${a.era} · ${a.life} · ${a.nick}</p><p class="tr" style="margin-bottom:14px">${a.one}</p><p>${a.bio}</p></div>
  <div><h2>생애와 시</h2><ol class="life">${a.periods.map(([t, h, d, ps]) => `<li class="${ps.length ? 'has' : ''}"><time>${t}</time><h3>${h}</h3><p>${d}</p>${ps.length ? `<div class="row">${ps.map(i => `<a class="chip" href="#poem-${i}">${P[i].title}</a>`).join('')}</div>` : ''}</li>`).join('')}</ol></div></div>
  <div class="band"><div class="wrap"><h2>${a.name}의 시</h2>${cards(poems.filter(p => p.poet === id))}</div></div>`;
}

/* ── 주제 ── */
const themeList = () => `<div class="wrap"><h1>주제로 읽기</h1><div class="grid" style="margin-top:24px">${themes.map(t => `<a class="item" href="#theme-${t.id}">${img(t.img)}<h3>${t.name}</h3><p>${t.poems.slice(0, 5).map(i => P[i].title).join(', ')}${t.poems.length > 5 ? ` 외 ${t.poems.length - 5}편` : ''}</p></a>`).join('')}</div></div>`;
function theme(id) {
  const t = themes.find(x => x.id === id); if (!t) return;
  return `<div class="wrap"><h1>${t.name}</h1><p style="margin:10px 0 26px">${t.text}</p>${cards(t.poems.map(i => P[i]))}</div>
  <div class="band"><div class="wrap"><h2>다른 주제</h2><div class="row">${themes.filter(x => x !== t).map(x => `<a class="chip" href="#theme-${x.id}">${x.name}</a>`).join('')}</div></div></div>`;
}

/* ── 시 ── */
function poem(id) {
  const p = P[id]; if (!p) return; const a = A[p.poet], fav = store.get('fav', []).includes(id);
  store.set('recent', [id, ...store.get('recent', []).filter(x => x !== id)].slice(0, 12));
  const [v, t, vt] = p.video;
  return `<div class="ptop">${img(id, `${p.title}의 정경`)}</div><div class="wrap two"><div>
    <h1>${name(p)}</h1><p style="margin:8px 0 0">${p.mean}${p.sub ? ` <span class="sub">(${p.sub})</span>` : ''}</p>
    <p class="sub" style="margin:0"><a href="#poet-${a.id}">${a.name}</a> · ${a.era} · ${p.form}<br>${p.when}</p>
    <div class="row tools" role="group" aria-label="보기 설정"><button class="chip" data-t="norr" aria-pressed="true">독음</button><button class="chip" data-t="nott" aria-pressed="true">해석</button><button class="chip" data-t="rh" aria-pressed="false">운자</button><button class="chip" id="fav" aria-pressed="${fav}">${fav ? '담아 둔 시' : '서재에 담기'}</button></div>
    <p class="sub small" id="hint">독음이나 해석을 끄고 줄을 누르면 그 줄만 열립니다. 외울 때 써 보세요.</p>
    <a class="btn line toen" href="en.html#poem-${p.id}"><b>병음 · 영어로 보기</b><span>${a.land === '한국' ? '영어판에서 「Pinyin」을 누르면 병음이 나옵니다' : '이 시의 중국어 발음과 영어 번역'}</span></a>
    <div class="poem" id="poem">${p.lines.map(([h, r, m], i) => `<button class="ln"><span class="cs">${[...h].map((c, k) => `<span class="c${k === h.length - 1 && p.rhyme.includes(c) ? ' r' : ''}"><span class="han">${c}</span><small>${r[k]}</small></span>`).join('')}</span><span class="tr">${m}</span>${p.draft?.includes(i) ? '<span class="draft">새로 보충한 해석</span>' : ''}</button>`).join('')}</div></div>
  <div><h2>읽기</h2>${p.note.map(x => `<p>${x}</p>`).join('')}<h2 style="margin-top:26px">배경</h2><p>${p.back}</p>
    <a class="btn" href="https://www.youtube.com/watch?v=${v}${t ? `&t=${t}s` : ''}" target="_blank" rel="noopener">영상으로 보기</a><p class="sub small" style="margin-top:8px">${vt}</p>
    <h2 style="margin-top:26px">한자 풀이</h2><dl class="ch">${p.chars.map(([c, n, d]) => `<dt class="han">${c}</dt><dd><b>${n}</b>${d}</dd>`).join('')}</dl></div></div>
  <div class="band"><div class="wrap"><h2>이어지는 키워드</h2><div class="row" style="margin-bottom:30px">${p.tags.map(chip).join('')}</div><h2>관련된 시</h2>${cards(p.related.map(i => P[i]))}</div></div>
  <div class="wrap small sub"><p>원문: ${p.src}</p>${p.variant ? `<p>${p.variant}</p>` : ''}<p style="margin:0">해석: 이철성의 한시여행, ${p.trsrc}</p></div>`;
}

/* ── 찾기 ── */
const strip = w => w.length > 2 ? w.replace(/(에서|으로|은|는|이|가|을|를|의|에|과|와|도|로|한|할)$/, '') : w;
function tagsFor(w) {
  const near = x => x === w || (w.length > 1 && x.startsWith(w)) || (x.length > 1 && w.startsWith(x)), out = new Set();
  for (const p of poems) for (const t of p.tags) if (near(t)) out.add(t);
  for (const k in syn) if (syn[k].some(near)) out.add(k);
  return out;
}
function search(q) {
  const flat = s => s.replace(/\s/g, ''), raw = q.trim().split(/[\s,.?!]+/).filter(Boolean), words = [...new Set(raw.flatMap(w => [w, strip(w)]))];
  const whole = flat(q), hit = new Map(), add = (p, n, why) => { const h = hit.get(p) || {n: 0, why: new Set()}; h.n += n; if (why) h.why.add(why); hit.set(p, h); };
  const direct = poets.filter(a => words.some(w => w === a.name || a.hanja === w || (w.length > 1 && (a.nick.includes(w) || a.era === w || a.era.startsWith(w) || a.land === w))));
  const tagged = words.some(w => tagsFor(w).size); // 마음 말로 찾을 때는 해석에 우연히 든 글자보다 꼬리표를 앞세운다
  for (const p of poems) {
    const a = A[p.poet];
    if (direct.includes(a)) add(p, 4, a.name);
    for (const w of words) {
      for (const t of tagsFor(w)) if (p.tags.includes(t)) add(p, 8, t);
      if (p.title.includes(w) && w.length > 1 || p.hanja.includes(w)) add(p, 9, '제목');
      if (w.length > 1 && p.form.includes(w)) add(p, 4, p.form);
    }
    if (whole.length > 1 || /[\u3400-\u9fff]/.test(whole)) p.lines.forEach(l => { if (l[0].includes(whole) || l[1].includes(whole)) add(p, 7, `「${l[2]}」`); else if (flat(l[2]).includes(whole)) add(p, tagged ? 2 : 7, `「${l[2]}」`); });
  }
  const list = [...hit].sort((x, y) => y[1].n - x[1].n);
  const rel = [...new Set([...direct, ...list.map(([p]) => A[p.poet])])];
  return {list, rel};
}
function results() {
  if (!query.trim()) return '<p class="sub">시인, 시 제목, 한자, 독음, 마음을 나타내는 말로 찾을 수 있습니다.</p>';
  const {list, rel} = search(query);
  if (!list.length) return `<p><b>「${esc(query)}」</b>에 맞는 시를 아직 찾지 못했습니다. 지금은 시 ${poems.length}편이 들어 있습니다. 위의 키워드를 눌러 보세요.</p>`;
  return `<h2>시 ${list.length}편</h2><ul class="list">${list.map(([p, h]) => `<li><a href="#poem-${p.id}"><h3>${name(p)}</h3><p>${A[p.poet].name} · ${p.lines[0][2]}</p><p>찾은 이유: ${[...h.why].slice(0, 3).join(', ')}</p></a></li>`).join('')}</ul>
  <h2 style="margin-top:30px">관련 시인</h2><div class="row">${rel.map(a => `<a class="chip" href="#poet-${a.id}">${a.name}</a>`).join('')}</div>`;
}
const find = () => `<div class="wrap"><h1 style="margin-bottom:18px">찾기</h1><form class="search" id="sf" role="search"><input id="q" type="search" autocomplete="off" aria-label="찾을 말" placeholder="외로움, 이백, 명월" value="${esc(query)}"><button class="btn">찾기</button></form>
  <div class="row" style="margin-bottom:28px">${['달', '고향', '술', '봄', '겨울', '유배', '가족', '산'].map(chip).join('')}</div><div id="res" aria-live="polite">${results()}</div></div>`;
function setQuery(q) { query = q; store.set('q', q); const r = $('res'); if (r) r.innerHTML = results(); }

/* ── 서재 ── */
function mine() {
  const pick = k => store.get(k, []).map(i => P[i]).filter(Boolean), f = pick('fav'), r = pick('recent');
  return `<div class="wrap"><h1>내 서재</h1><section style="margin-top:26px"><h2>담아 둔 시</h2>${f.length ? cards(f) : '<p>아직 담아 둔 시가 없습니다. 시 화면에서 「서재에 담기」를 누르면 여기에 모입니다.</p><a class="btn" href="#themes">시 고르러 가기</a>'}</section>
  ${r.length ? `<section style="margin-top:40px"><h2>최근에 읽은 시</h2><ul class="list">${r.map(p => `<li><a href="#poem-${p.id}"><h3>${name(p)}</h3><p>${A[p.poet].name}</p></a></li>`).join('')}</ul></section>` : ''}<p class="sub small" style="margin-top:28px">서재는 지금 쓰는 기기에만 저장됩니다.</p></div>`;
}

/* ── 퀴즈: 이야기 문제는 data/quiz.json, 나머지는 시 자료에서 그때그때 낸다. 푼 기록은 이 기기에만 남는다 ── */
let game = null;
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(Math.random() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rime = s => (s.charCodeAt(0) - 0xac00) % 588; // 첫소리를 뺀 나머지. 래/내처럼 두음만 다른 소리도 같은 소리로 본다
const onceChars = p => p.chars.filter(([c]) => p.lines.reduce((n, l) => n + l[0].split(c).length - 1, 0) === 1); // 본문에 한 번만 나오는 글자라야 빈칸 문제가 된다
const make = {
  story(t) { return {kind: '이야기', key: 's' + trivia.indexOf(t), p: P[t.poem], ask: t.q, right: t.a[0], opts: shuffle(t.a), why: t.why}; },
  poet(p) {
    const n = p.lines.length, i = n > 4 ? n - 2 : 0, a = A[p.poet];
    return {kind: '시인 맞히기', key: 'p' + p.id, p, ask: '누가 지은 시일까요?', show: `<p class="tr">${p.lines[i][2]}<br>${p.lines[i + 1][2]}</p>`, right: a.name,
      opts: shuffle([a.name, ...shuffle(poets.filter(x => x !== a && x.land === a.land && x.id !== 'hanakbu')).slice(0, 3).map(x => x.name)]), why: `${a.name}의 「${p.title}」입니다. ${a.one}.`};
  },
  next(p) {
    const can = p.lines.slice(1).map((l, i) => i).filter(i => p.lines[i][0].length > 3 && p.lines[i + 1][0].length > 3), i = shuffle(can)[0], l = p.lines[i], ans = p.lines[i + 1];
    const others = shuffle(poems.filter(x => x !== p && x.poet !== p.poet)).slice(0, 2).map(x => shuffle(x.lines.filter(y => y[0].length > 3))[0][2]);
    return {kind: '다음 구 잇기', key: 'n' + p.id, p, ask: '바로 다음에 이어지는 구는 무엇일까요?', show: `<p class="han qh">${l[0]}</p><p class="sub">${l[1]}</p><p class="tr">${l[2]}</p>`, right: ans[2], opts: shuffle([ans[2], ...others]),
      why: `${A[p.poet].name}의 「${p.title}」입니다. 이어지는 원문은 ${ans[0]}(${ans[1]})입니다.`};
  },
  blank(p) {
    const [c, hun] = shuffle(onceChars(p))[0], l = p.lines.find(x => x[0].includes(c)), k = l[0].indexOf(c), eum = l[1][k];
    const used = new Set([rime(eum), rime(hun.slice(-1))]), wrong = [];
    for (const [d, h] of shuffle(poems.flatMap(x => x.chars))) { if (wrong.length === 3) break; const s = rime(h.slice(-1)); if (!used.has(s) && !l[0].includes(d)) { used.add(s); wrong.push(d); } }
    const cells = [...l[0]].map((x, i) => `<span class="c${i === k ? ' hole' : ''}"><span class="han">${i === k ? '?' : x}</span><small>${l[1][i]}</small></span>`).join('');
    return {kind: '빈칸 채우기', key: 'b' + p.id, p, ask: '빈칸에 들어갈 한자는 무엇일까요?', show: `<div class="cs">${cells}</div><p class="tr">${l[2]}</p>`, right: c, opts: shuffle([c, ...wrong]), han: true, why: `${c}는 「${hun}」입니다. ${A[p.poet].name}의 「${p.title}」에 나옵니다.`};
  }
};
function newGame() {
  const seen = store.get('quizSeen', []), taken = new Set(), fresh = (list, key) => { const free = list.filter(x => !seen.includes(key(x)) && !taken.has(x.poem || x.id)); const x = shuffle(free.length ? free : list.filter(y => !taken.has(y.poem || y.id)))[0]; taken.add(x.poem || x.id); return x; };
  const whole = poems.filter(p => !p.sub && p.poet !== 'hanakbu');
  const qs = [make.story(fresh(trivia, t => 's' + trivia.indexOf(t))), make.next(fresh(poems.filter(p => p.id !== 'jukjuk' && p.id !== 'garyeon'), p => 'n' + p.id)), make.blank(fresh(poems.filter(p => onceChars(p).length), p => 'b' + p.id)), make.poet(fresh(whole, p => 'p' + p.id)), make.story(fresh(trivia, t => 's' + trivia.indexOf(t)))];
  store.set('quizSeen', [...qs.map(q => q.key), ...seen].slice(0, 60));
  game = {qs, i: 0, got: []};
}
const tidy = h => h.replace(/」(?=[가-힣])/g, '」\u2060');
function quizBody() {
  const rec = store.get('quizRec', {n: 0, ok: 0});
  if (!game) return `<h1>한시 퀴즈</h1><p style="margin-top:10px">이야기, 다음 구 잇기, 빈칸 채우기, 시인 맞히기가 섞여 다섯 문제가 나옵니다. 시간제한은 없습니다.</p>
    <button class="btn big" data-z="new">퀴즈 시작</button>${rec.n ? `<p class="sub" style="margin-top:22px">지금까지 ${rec.n}문제 가운데 ${rec.ok}문제를 맞혔습니다. 이 기록은 지금 쓰는 기기에만 남습니다.</p>` : ''}`;
  const {qs, i, got} = game;
  if (i === qs.length) {
    const ok = qs.filter((q, k) => got[k] === q.right).length;
    return `<h1 id="qt" tabindex="-1">다섯 문제 가운데 ${ok}문제를 맞혔습니다</h1><p style="margin-top:10px">${ok === 5 ? '모두 맞혔습니다. 시와 이미 친한 분이시군요.' : ok > 2 ? '잘하셨습니다. 아래 시들을 다시 읽어 보세요.' : '이제 다섯 편을 새로 만나셨습니다. 천천히 읽어 보세요.'}</p>
      <div class="row" style="margin:20px 0 30px"><button class="btn big" data-z="new">다섯 문제 더 풀기</button></div>
      <h2>이번에 만난 시</h2><ul class="list">${qs.map((q, k) => `<li><a href="#poem-${q.p.id}"><h3>${name(q.p)}</h3><p>${A[q.p.poet].name} · ${got[k] === q.right ? '맞힘' : '다시 보기'}</p></a></li>`).join('')}</ul>`;
  }
  const q = qs[i], my = got[i];
  return `<p class="sub" style="margin:0 0 6px">${i + 1} / ${qs.length} · ${q.kind}</p><h1 class="qq" id="qt" tabindex="-1">${q.ask}</h1>${q.show ? `<div class="qshow">${q.show}</div>` : ''}
    <div class="opts${q.han ? ' hans' : ''}">${q.opts.map((o, k) => `<button class="opt${my == null ? '' : o === q.right ? ' ok' : o === my ? ' no' : ''}" data-z="${k}"${my == null ? '' : ' disabled'}><span${q.han ? ' class="han"' : ''}>${o}</span>${my == null ? '' : o === q.right ? '<b>정답</b>' : o === my ? '<b>고른 답</b>' : ''}</button>`).join('')}</div>
    ${my == null ? '' : `<div class="why" id="why" tabindex="-1"><h2>${my === q.right ? '맞았습니다' : '아쉽습니다'}</h2><p>${q.why}</p><div class="row"><button class="btn" data-z="go">${i + 1 < qs.length ? '다음 문제' : '결과 보기'}</button><a class="btn line" href="#poem-${q.p.id}">「${q.p.title}」 읽기</a></div></div>`}`;
}
const quiz = () => `<div class="wrap" id="qz">${quizBody()}</div>`;
function play(z) {
  if (z === 'new') newGame();
  else if (z === 'go') game.i++;
  else {
    const q = game.qs[game.i], rec = store.get('quizRec', {n: 0, ok: 0}); if (game.got[game.i] != null) return;
    game.got[game.i] = q.opts[z]; store.set('quizRec', {n: rec.n + 1, ok: rec.ok + (q.opts[z] === q.right)});
  }
  $('qz').innerHTML = tidy(quizBody());
  const w = $('why');
  if (w) { w.focus({preventScroll: true}); w.scrollIntoView({block: 'nearest'}); }
  else { scrollTo(0, 0); $('qt')?.focus({preventScroll: true}); }
}

/* ── 휴대폰에 설치 ── */
const ico = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="2" fill="currentColor" stroke="none"/>`;
const ICO = {share: ico('<path d="M12 15V3M8 6.500l4-3.500 4 3.500M8 10H5v11h14V10h-3"/>'), more: ico(dot(5, 12) + dot(12, 12) + dot(19, 12)), dots: ico(dot(12, 5) + dot(12, 12) + dot(12, 19)), menu: ico('<path d="M4 6h16M4 12h16M4 18h16"/>')};
let ask = null; // 안드로이드 크롬이 바로 설치를 허락할 때만 생긴다
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if ($('inst')) $('inst').hidden = false; });
addEventListener('appinstalled', () => { ask = null; if ($('inst')) $('inst').hidden = true; });
const steps = l => `<ol class="how">${l.map(x => `<li><div>${x}</div></li>`).join('')}</ol>`;
function install() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const apple = `<section class="step"><h2>아이폰·아이패드</h2><p>「사파리」에서 설치합니다.</p>${steps([
    `<b>공유 단추 ${ICO.share} 를 누릅니다.</b>화면 아래쪽에 있습니다. 보이지 않으면 주소 옆의 점 세 개 ${ICO.more} 를 누른 뒤 「공유」를 고릅니다.`,
    '<b>「홈 화면에 추가」를 누릅니다.</b>목록을 위로 밀어 올리면 아래쪽에 나옵니다.',
    '<b>오른쪽 위 「추가」를 누릅니다.</b>「웹 앱으로 열기」가 보이면 켜 둔 채로 누릅니다.'])}</section>`;
  const android = `<section class="step"><h2>갤럭시 등 안드로이드폰</h2><button class="btn" id="inst"${ask ? '' : ' hidden'}>지금 바로 설치하기</button>
    <h3>「크롬」으로 보고 있다면</h3>${steps([
    `<b>오른쪽 위 점 세 개 ${ICO.dots} 를 누릅니다.</b>`,
    '<b>「홈 화면에 추가」를 누릅니다.</b>「앱 설치」라고 나오기도 합니다.',
    '<b>「설치」를 누릅니다.</b>'])}
    <h3>「삼성 인터넷」으로 보고 있다면</h3>${steps([
    `<b>아래쪽 줄 세 개 ${ICO.menu} 를 누릅니다.</b>`,
    '<b>「현재 페이지 추가」를 누릅니다.</b>',
    '<b>「홈 화면」을 고르고 「추가」를 누릅니다.</b>'])}
    <p>홈 화면에 아이콘이 없으면 전체 앱 목록에서 「한시여행」을 찾아보세요. 길게 눌러 홈 화면으로 옮길 수 있습니다.</p></section>`;
  return `<div class="wrap"><h1>휴대폰에 설치하기</h1><p style="margin-top:10px">한 번만 해 두면 홈 화면의 「한시여행」 그림을 눌러 바로 열 수 있습니다. 무료이고 가입도 필요 없습니다.</p>
  ${ios ? apple + android : android + apple}
  <section class="step"><h2>메뉴가 보이지 않는다면</h2><p>카카오톡이나 유튜브 안에서 열린 화면일 수 있습니다. 화면의 메뉴나 공유 단추에서 「다른 브라우저로 열기」 또는 「Safari로 열기」를 고른 뒤 다시 해 보세요.</p><p>그래도 안 되면 앱 주소를 복사해 사파리나 크롬의 주소창에 붙여 넣으세요.</p><button class="btn line" id="copy">앱 주소 복사</button><p class="sub" id="copied" role="status" style="margin-top:10px"></p></section>
  <section class="step"><h2>알아 두세요</h2><p>시를 읽을 때는 인터넷 연결이 필요합니다. 지금 서재에 담아 둔 시는 설치한 앱으로 옮겨지지 않을 수 있습니다.</p></section></div>`;
}

/* ── 앱 소개와 사용법 ── */
const MENU = [['home', '오늘', '계절에 맞는 시를 날마다 한 편씩 골라 보여 줍니다.'], ['basics', '첫걸음', '한시를 읽는 법을 다섯 가지로 쉽게 설명합니다.'], ['poets', '시인', '시인의 생애를 따라가며 그때 지은 시를 읽습니다.'], ['themes', '주제', '달, 고향, 이별, 술처럼 주제별로 모아 읽습니다.'], ['find', '찾기', '시 제목이나 시인은 물론 「외로움」 같은 마음으로도 찾습니다.'], ['quiz', '퀴즈', '한 번에 다섯 문제를 풀며 시와 친해집니다.'], ['mine', '서재', '담아 둔 시와 최근에 읽은 시가 모입니다.']];
const about = () => `<div class="wrap"><h1>앱 소개와 사용법</h1>
  <section class="step"><h2>어떤 앱인가요</h2><p>옛 시를 한자 원문, 독음, 우리말 해석과 함께 읽는 앱입니다. 중국과 한국의 시인 ${poets.length}명이 남긴 시 ${poems.length}편을 담았습니다. 한자를 몰라도 읽을 수 있습니다.</p>
    <p>유튜브 채널 「이철성의 한시여행」의 구독자 여러분께 드리는 선물로 만들었습니다. 무료이고 가입도 필요 없습니다.</p></section>
  <section class="step"><h2>위쪽 메뉴</h2><p>누르면 그 화면으로 갑니다.</p><ul class="list">${MENU.map(([h, n, t]) => `<li><a href="#${h}"><h3>${n}</h3><p>${t}</p></a></li>`).join('')}</ul></section>
  <section class="step"><h2>시 읽는 화면</h2>${steps([
    '<b>「독음」과 「해석」을 켜고 끕니다.</b>끈 뒤에 줄을 누르면 그 줄만 열립니다. 외울 때 좋습니다.',
    '<b>「운자」를 누르면 소리를 맞춘 글자가 붉게 보입니다.</b>',
    '<b>「서재에 담기」를 누르면 그 시가 서재에 모입니다.</b>',
    '<b>「영상으로 보기」를 누르면 유튜브에서 그 시 이야기가 열립니다.</b>',
    '<b>맨 아래에서 비슷한 시로 이어집니다.</b>키워드를 누르면 같은 마음의 시를 찾아 줍니다.'])}<a class="btn" href="#poem-jeongyasa">「정야사」로 해 보기</a></section>
  <section class="step"><h2>중국어 발음과 영어 번역</h2><p>영어판에는 한자마다 중국어 발음(병음)이 성조 표시와 함께 적혀 있습니다. 시 화면의 「병음 · 영어로 보기」나 맨 위의 「English」를 누르면 보던 시가 영어판으로 이어집니다. 돌아올 때는 맨 위의 「한국어」를 누르세요. 한국 시는 영어판에서 「Pinyin」을 누르면 중국어 발음으로 바뀝니다.</p><a class="btn line" href="en.html#poem-jeongyasa">영어판에서 「정야사」 보기</a></section>
  <section class="step"><h2>글자 크기</h2><p>맨 위 오른쪽의 작은 「가」를 누르면 글자가 작아지고, 큰 「가」를 누르면 커집니다. 한 번 정해 두면 다음에도 그대로입니다.</p></section>
  <section class="step noapp"><h2>휴대폰에 두고 쓰기</h2><p>홈 화면에 설치하면 주소를 찾지 않고 바로 열 수 있습니다.</p><a class="btn" href="#install">설치 방법 보기</a></section>
  <section class="step"><h2>알아 두세요</h2><p>해석은 채널의 영상을 바탕으로 했습니다. 영상에 없는 구절은 새로 해석하고 「새로 보충한 해석」이라고 표시했습니다.</p><p>담아 둔 시와 퀴즈 기록은 지금 쓰는 기기에만 남습니다. 시를 읽을 때는 인터넷 연결이 필요합니다.</p>
    <p style="margin:0"><a href="#rights">저작권 안내</a></p></section></div>`;

/* ── 저작권 안내 ── */
const rights = () => `<div class="wrap"><h1>저작권 안내</h1>
  <section class="step"><p><b>© 2026 이철성. All rights reserved.</b></p><p>이 앱의 해석과 해설, 퀴즈, 화면 구성, 프로그램 소스의 저작권은 이철성에게 있습니다. 허락 없이 복제해 배포하거나, 고쳐서 배포하거나, 상업적으로 쓸 수 없습니다. 앱에 실린 그림도 따로 떼어 쓰지 말아 주세요.</p></section>
  <section class="step"><h2>자유롭게 하셔도 됩니다</h2><p>앱을 쓰고, 앱 주소를 가족과 벗에게 나누는 것은 자유입니다.</p></section>
  <section class="step"><h2>옛 시와 글꼴</h2><p>한시 원문은 오래전 시인들이 남긴 작품으로, 누구나 읽고 쓸 수 있습니다. 원문을 대조한 책은 시마다 화면 아래에 적어 두었습니다. 글꼴(Noto Sans KR, Noto Serif KR)의 권리는 각 저작자에게 있습니다.</p></section>
  <section class="step"><h2>글이나 그림을 쓰고 싶으시면</h2><p>유튜브 채널 「이철성의 한시여행」에 댓글로 먼저 물어봐 주세요.</p><a class="btn line" href="${CHANNEL}" target="_blank" rel="noopener">채널로 가기</a></section></div>`;

/* ── 화면 전환 ── */
const pages = {home, basics, poets: poetList, themes: themeList, find, quiz, mine, install, about, rights}, sub = {poem, poet, theme}, tab = {poem: '', poet: 'poets', theme: 'themes'};
let first = true;
function route() {
  const h = location.hash.slice(1) || 'home'; if (h === 'quiz' && game?.i === 5) game = null;
  const [k, ...rest] = h.split('-');
  const html = rest.length && sub[k] ? sub[k](rest.join('-')) : pages[h]?.();
  view.innerHTML = tidy(html || home()) + `<footer><p><b>이철성의 한시여행</b><br>시인 ${poets.length}명, 시 ${poems.length}편</p>${h === 'home' ? '' : subscribe('on')}<p class="copy">© 2026 이철성. All rights reserved.<br>허락 없이 복제하거나 고쳐서 배포할 수 없습니다. <br><a href="#about">앱 소개와 사용법</a> <a href="#rights">저작권 안내</a></p></footer>`;
  const cur = rest.length ? tab[k] : html ? h : 'home';
  document.querySelectorAll('#nav a').forEach(a => a.hash === '#' + cur ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.querySelectorAll('#langs a').forEach(a => { a.hash = html ? h : 'home'; }); // 보던 시를 그 언어로 이어 본다
  if (!first) { scrollTo(0, 0); view.focus({preventScroll: true}); } first = false;
  visit(html ? h : 'home', k, rest.join('-'));
}

/* ── 방문 수 세기: 공개 주소에서만, 어느 화면이 열렸는지만 센다(쿠키 없음, 찾은 말은 보내지 않음) ── */
const names = {home: '첫 화면', basics: '첫걸음', poets: '시인 목록', themes: '주제 목록', find: '찾기', quiz: '퀴즈', mine: '서재', install: '설치 방법', about: '앱 소개', rights: '저작권 안내'};
let counter = null, last = '';
function visit(h, k, id) {
  if (location.hostname !== 'wanderer3166.github.io' || h === last) return;
  last = h;
  const title = names[h] || {poem: () => '시: ' + P[id].title, poet: () => '시인: ' + A[id].name, theme: () => '주제: ' + themes.find(t => t.id === id).name}[k]();
  const send = () => { try { goatcounter.count({path: '/' + h, title}); } catch { /* 세지 못해도 앱은 그대로 쓴다 */ } };
  if (!counter) {
    window.goatcounter = {no_onload: true};
    counter = new Promise((ok, no) => {
      const s = document.createElement('script');
      s.async = true; s.dataset.goatcounter = 'https://hansi-app.goatcounter.com/count'; s.src = 'https://gc.zgo.at/count.js'; s.onload = ok; s.onerror = no;
      document.head.append(s);
    });
  }
  counter.then(send, () => {});
}
view.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.z) play(b.dataset.z);
  else if (b.dataset.q) { setQuery(b.dataset.q); if ($('q')) $('q').value = query; else location.hash = 'find'; }
  else if (b.dataset.t) {
    const on = b.getAttribute('aria-pressed') !== 'true', box = $('poem'); b.setAttribute('aria-pressed', on);
    box.classList.toggle(b.dataset.t, b.dataset.t === 'rh' ? on : !on); box.querySelectorAll('.open').forEach(x => x.classList.remove('open'));
  }
  else if (b.classList.contains('ln')) b.classList.toggle('open');
  else if (b.id === 'inst' && ask) { ask.prompt(); ask = null; b.hidden = true; }
  else if (b.id === 'copy') {
    const url = location.origin + location.pathname, say = t => { if ($('copied')) $('copied').textContent = t; };
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => say('앱 주소를 복사했습니다.'), () => say('이 주소를 길게 눌러 복사하세요: ' + url));
  }
  else if (b.id === 'fav') {
    const id = location.hash.slice(6), f = store.get('fav', []), has = f.includes(id);
    store.set('fav', has ? f.filter(x => x !== id) : [id, ...f]); b.setAttribute('aria-pressed', !has); b.textContent = has ? '서재에 담기' : '담아 둔 시';
  }
});
view.addEventListener('submit', e => { e.preventDefault(); setQuery($('q').value); $('q').blur(); });
view.addEventListener('input', e => { if (e.target.id === 'q') setQuery(e.target.value); });
let size = store.get('size', 1);
const setSize = n => { size = Math.max(0, Math.min(3, n)); document.documentElement.dataset.size = size; store.set('size', size); $('sizeDown').disabled = size === 0; $('sizeUp').disabled = size === 3; };
$('sizeDown').onclick = () => setSize(size - 1); $('sizeUp').onclick = () => setSize(size + 1); setSize(size);

Promise.all(['poems', 'poets', 'themes', 'synonyms', 'quiz'].map(n => fetch(`data/${n}.json`).then(r => { if (!r.ok) throw Error(n); return r.json(); })))
  .then(d => { [poems, poets, themes, syn, trivia] = d; P = Object.fromEntries(poems.map(p => [p.id, p])); A = Object.fromEntries(poets.map(a => [a.id, a])); addEventListener('hashchange', route); route(); })
  .catch(() => { view.innerHTML = '<p class="pad">시 자료를 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 열어 주세요.</p>'; });
}
