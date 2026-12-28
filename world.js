'use strict';
/* 외국어판 화면. 원문·그림·영상은 한국어판 자료(data/)를 함께 쓰고, 옮긴 글과 화면 문구만 data/{언어}/에서 읽는다.
   언어를 더할 때: data/{언어}/ 다섯 파일(poems, poets, themes, ui, quiz)과 {언어}.html을 만든다. */
{
const LANG = document.documentElement.lang, $ = id => document.getElementById(id), view = $('view');
const store = { // 담아 둔 시와 글자 크기는 한국어판과 함께 쓴다
  get(k, d) { try { return JSON.parse(localStorage.getItem('hansi.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('hansi.' + k, JSON.stringify(v)); } catch {} }
};
const CHANNEL = 'https://www.youtube.com/@ClassicPoetryTravel';
const NOSUBS = ['79FV8BYXvcg', 'A_uvGOPUFmY', '08f-v4wvAPM', 'JPTwatKg3no', 'JRwUyDbbeTs', 'Pmf-IaRb4RU', 'QuRhmVIn8C4', 'TtgASmCMoQE', 'WJnbWEn2854', 'lQ8O_Fb-pso', 'uDl8HgZ08e0']; // 사람이 만든 외국어 자막이 아직 없는 영상
let T, poems, poets, themes, trivia, P, A, query = '';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const fill = (s, ...v) => s.replace(/\{(\d)\}/g, (_, i) => v[i]);
const img = (id, alt = '') => `<img src="img/${id}.jpg" alt="${esc(alt)}">`;

/* 한글 독음을 한 글자씩 로마자로(국어의 로마자 표기법, 글자 사이 소리 변화는 적지 않는다) */
const RR = [['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'],
  ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'],
  ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't']];
const roman = c => { const n = c.charCodeAt(0) - 0xac00; return RR[0][Math.floor(n / 588)] + RR[1][Math.floor(n / 28) % 21] + RR[2][n % 28]; };

const name = p => `${p.title}<span class="hj">${p.hanja}</span>`;
const card = p => `<a class="item" href="#poem-${p.id}">${img(p.id)}<h3>${name(p)}</h3><p>${A[p.poet].name} · ${p.lines[0].tr}</p></a>`;
const cards = list => `<div class="grid">${list.map(card).join('')}</div>`;
const chip = w => `<button class="chip" data-q="${w}">${w}</button>`;
const out = (url, text, cls = '') => `<a class="btn ${cls}" href="${url}" target="_blank" rel="noopener">${text}</a>`;

function home() {
  const d = new Date(), m = d.getMonth() + 1, s = m < 3 || m > 11 ? '겨울' : m < 6 ? '봄' : m < 9 ? '여름' : '가을';
  const pool = poems.filter(p => p.season.includes(s)), p = pool[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % pool.length];
  const more = [...new Set([...p.related.map(i => P[i]), ...poems])].filter(x => x !== p).slice(0, 6);
  return `<div class="hero">${img(p.id, fill(T.sceneOf, p.title))}<a class="scroll-sheet" href="#poem-${p.id}" aria-label="${esc(p.title)}">${p.lines.slice(0, 4).map(l => `<span class="han" lang="zh-Hant">${l.han}</span>`).join('')}</a></div>
  <div class="wrap today"><div><p class="sub" style="margin-bottom:4px">${T.today} · ${T.seasons[s]}</p><h1>${name(p)}</h1><p style="margin-top:8px">${A[p.poet].name} · ${p.sound}</p>
    <p class="tr">${p.lines.slice(-2).map(l => l.tr).join('<br>')}</p></div><div class="row"><a class="btn" href="#poem-${p.id}">${T.read}</a><a class="btn line" href="#basics">${T.newHere}</a></div></div>
  <div class="band"><div class="wrap"><h2>${T.what}</h2><p>${T.whatText}</p><a class="btn line" href="#about">${T.aboutBtn}</a></div></div>
  <div class="wrap"><h2>${T.moodQ}</h2><div class="row">${T.moods.map(chip).join('')}</div></div>
  <div class="wrap" style="padding-top:0"><h2>${T.quizH}</h2><p>${T.quizHome}</p><a class="btn" href="#quiz">${T.quizGo}</a></div>
  <div class="wrap" style="padding-top:0"><h2>${T.more}</h2>${cards(more)}</div>
  <div class="wrap noapp" style="padding-top:0"><h2>${T.instH}</h2><p>${T.instHome}</p><a class="btn" href="#install">${T.instGo}</a></div>
  <div class="band"><div class="wrap"><h2>${T.videoH}</h2><p>${T.videoText}</p><div class="row">${out(CHANNEL, T.channel)}</div></div></div>`;
}

/* ── 읽는 법 ── */
const cut = (h, end) => { const k = h.length - 3; return `<span class="han" lang="zh-Hant">${h.slice(0, k)}<span class="g">${h.slice(k, end ? -1 : undefined)}</span>${end ? `<span class="e">${h.slice(-1)}</span>` : ''}</span>`; };
const shape = (n, k) => `<div class="shape" aria-hidden="true">${Array.from({length: n}, (_, r) => `<div>${Array.from({length: k}, (_, c) => `<i class="${c === k - 3 ? 'g' : ''}${r % 2 && c === k - 1 ? ' e' : ''}"></i>`).join('')}</div>`).join('')}</div>`;
const examples = {
  tones: () => `<div class="tones">${T.tones.map(([s, t]) => `<span><b>${s}</b>${t}</span>`).join('')}</div>`,
  shapes: () => `<div class="shapes">${[[4, 5], [4, 7], [8, 5], [8, 7]].map(([n, k], i) => `<figure>${shape(n, k)}<figcaption>${T.shapes[i]}</figcaption></figure>`).join('')}</div>`,
  cut: () => ['jeongyasa', 'songwoni'].map(i => { const l = P[i].lines[0], k = l.han.length - 3; return `<p class="ex">${cut(l.han)}</p><p class="sub">${l.py.slice(0, k).join(' ')} / ${l.py.slice(k).join(' ')}</p>`; }).join(''),
  rhyme: () => `<p class="ex">${P.jeongyasa.lines.map((l, i) => cut(l.han, i !== 2)).join('<br>')}</p>`,
  pair: () => `<div class="pair">${[2, 3].map((n, r) => [[0, 2], [2, 3], [3, 5]].map(([a, b], i) => `<span><b class="han" lang="zh-Hant">${P.chunmang.lines[n].han.slice(a, b)}</b>${T.pair[r][i]}</span>`).join('')).join('')}</div>`,
  turn: () => `<dl class="ch turn">${P.jeongyasa.lines.map((l, i) => `<dt>${T.turn[i]}</dt><dd><b>${l.tr}</b><span class="sub">${l.py.join(' ')}</span></dd>`).join('')}</dl>`
};
const basics = () => `<div class="wrap"><h1>${T.basicsH}</h1><p style="margin-top:10px">${T.basicsP}</p>${T.basics.map(s => `<section class="step"><h2>${s.h}</h2>${s.p.map(x => `<p>${x}</p>`).join('')}${examples[s.ex]()}</section>`).join('')}<a class="btn" href="#poem-jeongyasa">${T.basicsGo}</a></div>`;

/* ── 시인과 주제 ── */
const poetList = () => `<div class="wrap"><h1>${T.poetsH}</h1>${Object.entries(T.lands).map(([l, h]) => `<section style="margin-top:28px"><h2>${h}</h2><div class="grid">${poets.filter(a => a.land === l).map(a => `<a class="item" href="#poet-${a.id}">${img(a.img)}<h3>${a.name}<span class="hj">${a.hanja}</span></h3><p>${a.era} · ${a.life}</p><p>${a.one}</p></a>`).join('')}</div></section>`).join('')}</div>`;
function poet(id) {
  const a = A[id]; if (!a) return;
  return `<div class="ptop">${img(a.img)}</div><div class="wrap two"><div><h1>${a.name}<span class="hj">${a.hanja}</span></h1><p class="sub" style="margin-top:6px">${a.era} · ${a.life}<br>${a.nick}</p><p class="tr" style="margin-bottom:14px">${a.one}</p><p>${a.bio}</p></div>
  <div><h2>${T.lifeH}</h2><ol class="life">${a.periods.map(([t, h, d, ps]) => `<li class="${ps.length ? 'has' : ''}"><time>${t}</time><h3>${h}</h3><p>${d}</p>${ps.length ? `<div class="row">${ps.map(i => `<a class="chip" href="#poem-${i}">${P[i].title}</a>`).join('')}</div>` : ''}</li>`).join('')}</ol></div></div>
  <div class="band"><div class="wrap"><h2>${fill(T.poemsBy, a.name)}</h2>${cards(poems.filter(p => p.poet === id))}</div></div>`;
}
const themeList = () => `<div class="wrap"><h1>${T.themesH}</h1><div class="grid" style="margin-top:24px">${themes.map(t => `<a class="item" href="#theme-${t.id}">${img(t.img)}<h3>${t.name}</h3><p>${t.poems.map(i => P[i].title).join(', ')}</p></a>`).join('')}</div></div>`;
function theme(id) {
  const t = themes.find(x => x.id === id); if (!t) return;
  return `<div class="wrap"><h1>${t.name}</h1><p style="margin:10px 0 26px">${t.text}</p>${cards(t.poems.map(i => P[i]))}</div><div class="band"><div class="wrap"><h2>${T.otherThemes}</h2><div class="row">${themes.filter(x => x !== t).map(x => `<a class="chip" href="#theme-${x.id}">${x.name}</a>`).join('')}</div></div></div>`;
}

/* ── 시: 중국 시는 병음, 한국 시는 한국 한자음이 먼저이고 병음으로 바꿀 수 있다 ── */
const cell = (p, l, k) => `<span class="c${k === l.han.length - 1 && p.rhyme.includes(l.han[k]) ? ' r' : ''}"><span class="han" lang="zh-Hant">${l.han[k]}</span><small class="py" lang="zh-Latn">${l.py[k]}</small>${p.korean ? `<small class="ko" lang="ko-Latn">${l.ko[k]}</small>` : ''}</span>`;
function poem(id) {
  const p = P[id]; if (!p) return; const a = A[p.poet], fav = store.get('fav', []).includes(id), [v, t] = p.video;
  store.set('recent', [id, ...store.get('recent', []).filter(x => x !== id)].slice(0, 12));
  const tog = (k, w, on) => `<button class="chip" data-t="${k}" aria-pressed="${on}">${w}</button>`;
  return `<div class="ptop">${img(id, fill(T.sceneOf, p.title))}</div><div class="wrap two"><div><h1>${name(p)}</h1><p style="margin:8px 0 0"><i>${p.sound}</i></p>
    <p class="sub" style="margin:0"><a href="#poet-${a.id}">${a.name}</a> · ${a.era}<br>${p.form}<br>${p.when}</p>
    <div class="row tools" role="group" aria-label="${T.view}">${tog('norr', T.sound, true)}${tog('nott', T.meaning, true)}${tog('rh', T.rhyme, false)}<button class="chip" id="fav" aria-pressed="${fav}">${fav ? T.saved : T.save}</button></div>
    ${p.korean ? `<div class="row tools readas" role="group" aria-label="${T.readAs}"><span class="sub">${T.readAs}</span><button class="chip" data-r="ko" aria-pressed="true">${T.korean}</button><button class="chip" data-r="py" aria-pressed="false">${T.pinyin}</button></div><p class="sub small">${T.hintKo}</p>` : ''}
    <p class="sub small" id="rhint" hidden>${T.hintRh}</p>
    <div class="poem world ${p.korean ? 'asko' : 'aspy'}" id="poem">${p.lines.map(l => { const n = l.han.length, k = n - 3, part = (x, y) => `<span class="half">${Array.from({length: y - x}, (_, i) => cell(p, l, x + i)).join('')}</span>`; return `<button class="ln"><span class="cs${n > 5 ? ' long' : ''}">${n > 5 ? part(0, k) + part(k, n) : part(0, n)}</span><span class="tr">${l.tr}</span></button>`; }).join('')}</div><p class="sub small" style="margin-top:14px">${T.hint}</p></div>
  <div><h2>${T.reading}</h2>${p.note.map(x => `<p>${x}</p>`).join('')}<h2 style="margin-top:26px">${T.background}</h2><p>${p.back}</p>
    ${out(`https://www.youtube.com/watch?v=${v}${t ? `&t=${t}s` : ''}`, T.watch)}<p class="sub small" style="margin-top:8px">${p.vt}<br>${NOSUBS.includes(v) ? T.subsNo : T.subsYes}</p>
    <h2 style="margin-top:26px">${T.key}</h2><dl class="ch">${p.chars.map(([c, n, d]) => `<dt class="han" lang="zh-Hant">${c}</dt><dd><b>${n}</b>${d}</dd>`).join('')}</dl></div></div>
  <div class="band"><div class="wrap"><h2>${T.keywords}</h2><div class="row" style="margin-bottom:30px">${p.tags.map(chip).join('')}</div><h2>${T.related}</h2>${cards(p.related.map(i => P[i]))}</div></div>
  <div class="wrap small sub"><p>${T.text}: ${p.src}</p>${p.variant ? `<p>${p.variant}</p>` : ''}<p style="margin:0">${T.trans}</p></div>`;
}

/* ── 찾기 ── */
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, '');
const within = (text, w) => (' ' + plain(text).replace(/[^a-z0-9]+/g, ' ')).includes(' ' + w);
function search(q) {
  const raw = q.trim(), han = /[\u3400-\u9fff]/.test(raw), w = plain(raw).replace(/[^a-z0-9]+/g, ' ').trim(), hits = [];
  if (!han && !w) return [];
  const tags = new Set(Object.keys(T.syn).filter(k => T.syn[k].includes(w)));
  for (const p of poems) {
    const a = A[p.poet], why = new Map(), add = (k, n) => why.set(k, Math.max(n, why.get(k) || 0));
    if (han) { if (p.hanja.includes(raw)) add(T.whyTitle, 9); if (a.hanja.includes(raw)) add(a.name, 6); p.lines.forEach(l => { if (l.han.includes(raw)) add(`“${l.tr}”`, 5); }); }
    else {
      if (within(p.title + ' ' + p.sound, w)) add(T.whyTitle, 9);
      if (within(a.name + ' ' + a.alt + ' ' + a.nick, w)) add(a.name, 8);
      if (within(a.era, w) || within(a.land === '한국' ? 'korea korean' : 'china chinese', w)) add(a.era, 4);
      p.tags.forEach(t => { if (plain(t) === w || tags.has(t) || (w.length > 2 && within(t, w))) add(t, 7); });
      if (w.length > 2) p.lines.forEach(l => { if (within(l.tr, w) || within(l.py.join(' '), w) || (p.korean && within(l.ko.join(' '), w))) add(`“${l.tr}”`, 3); });
    }
    if (why.size) hits.push([p, [...why.keys()], [...why.values()].reduce((x, y) => x + y)]);
  }
  return hits.sort((x, y) => y[2] - x[2]);
}
function results() {
  if (!query.trim()) return `<p class="sub">${T.findHelp}</p>`;
  const r = search(query); if (!r.length) return `<p>${fill(T.findNone, esc(query))}</p>`;
  return `<h2>${r.length === 1 ? T.findN[0] : fill(T.findN[1], r.length)}</h2><ul class="list">${r.map(([p, why]) => `<li><a href="#poem-${p.id}"><h3>${name(p)}</h3><p>${A[p.poet].name} · ${p.lines[0].tr}</p><p>${T.why}: ${why.slice(0, 3).join(', ')}</p></a></li>`).join('')}</ul>`;
}
const find = () => `<div class="wrap"><h1 style="margin-bottom:18px">${T.findH}</h1><form class="search" id="sf" role="search"><input id="q" type="search" autocomplete="off" aria-label="${T.findLabel}" placeholder="${T.findPh}" value="${esc(query)}"><button class="btn">${T.findBtn}</button></form><div class="row" style="margin-bottom:28px">${T.picks.map(chip).join('')}</div><div id="res" aria-live="polite">${results()}</div></div>`;
const setQuery = q => { query = q; if ($('res')) $('res').innerHTML = results(); };

function mine() {
  const pick = k => store.get(k, []).map(i => P[i]).filter(Boolean), f = pick('fav'), r = pick('recent');
  return `<div class="wrap"><h1>${T.mineH}</h1><section style="margin-top:26px">${f.length ? cards(f) : `<p>${T.mineNone}</p><a class="btn" href="#themes">${T.mineGo}</a>`}</section>${r.length ? `<section style="margin-top:40px"><h2>${T.recent}</h2><ul class="list">${r.map(p => `<li><a href="#poem-${p.id}"><h3>${name(p)}</h3><p>${A[p.poet].name}</p></a></li>`).join('')}</ul></section>` : ''}<p class="sub small" style="margin-top:28px">${T.mineNote}</p></div>`;
}
/* ── 퀴즈: 한국어판과 같은 짜임. 한자 고르기 대신 한자의 뜻을 묻는다. 푼 기록은 두 언어가 따로 남는다 ── */
let game = null;
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(Math.random() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const onceChars = p => p.chars.filter(([c, n]) => !n.startsWith('(') && p.lines.reduce((k, l) => k + l.han.split(c).length - 1, 0) === 1);
const words = n => plain(n).split(/[^a-z]+/).filter(w => w && !['to', 'a', 'the', 'of', 'in', 'on', 'and', 'be', 'very'].includes(w));
const kin = n => { const w = words(n); return new Set([...w, ...T.same.filter(g => g.some(x => w.includes(x))).flat()]); }; // 뜻이 비슷한 말은 보기에 함께 내지 않는다
const say = (p, l) => (p.korean ? l.ko : l.py).join(' ');
const make = {
  story(i) { const t = trivia[i]; return {kind: 'story', key: 's' + i, p: P[t.poem], ask: t.q, right: t.a[0], opts: shuffle(t.a), why: t.why}; },
  poet(p) {
    const n = p.lines.length, i = n > 4 ? n - 2 : 0, a = A[p.poet];
    return {kind: 'poet', key: 'p' + p.id, p, ask: T.qPoet, show: `<p class="tr">${p.lines[i].tr}<br>${p.lines[i + 1].tr}</p>`, right: a.name, opts: shuffle([a.name, ...shuffle(poets.filter(x => x !== a && x.land === a.land && x.id !== 'hanakbu')).slice(0, 3).map(x => x.name)]), why: `${fill(T.qWhyPoet, a.name, p.title)} ${a.one}.`};
  },
  next(p) {
    const long = l => l.han.length > 3, can = p.lines.slice(1).map((_, i) => i).filter(i => long(p.lines[i]) && long(p.lines[i + 1])), i = shuffle(can)[0], l = p.lines[i], ans = p.lines[i + 1];
    const others = shuffle(poems.filter(x => x.poet !== p.poet)).slice(0, 2).map(x => shuffle(x.lines.filter(long))[0].tr);
    return {kind: 'next', key: 'n' + p.id, p, ask: T.qNext, show: `<p class="han qh" lang="zh-Hant">${l.han}</p><p class="sub">${say(p, l)}</p><p class="tr">${l.tr}</p>`, right: ans.tr, opts: shuffle([ans.tr, ...others]), why: fill(T.qWhyNext, A[p.poet].name, p.title, ans.han, say(p, ans))};
  },
  mean(p) {
    const [c, n, d] = shuffle(onceChars(p))[0], l = p.lines.find(x => x.han.includes(c)), k = l.han.indexOf(c), used = kin(n), wrong = [];
    for (const [, m] of shuffle(poems.flatMap(onceChars))) { if (wrong.length === 3) break; const w = kin(m); if (![...w].some(x => used.has(x))) { w.forEach(x => used.add(x)); wrong.push(m); } }
    const cells = [...l.han].map((x, i) => `<span class="c${i === k ? ' r' : ''}"><span class="han" lang="zh-Hant">${x}</span><small>${(p.korean ? l.ko : l.py)[i]}</small></span>`).join('');
    return {kind: 'mean', key: 'b' + p.id, p, ask: T.qMean, show: `<div class="poem world rh"><div class="cs">${cells}</div></div><p class="tr">${l.tr}</p>`, right: n, opts: shuffle([n, ...wrong]), why: fill(T.qWhyMean, A[p.poet].name, p.title, c, (p.korean ? l.ko : l.py)[k], d)};
  }
};
function newGame() {
  const seen = store.get('quizSeen.' + LANG, []), taken = new Set();
  const fresh = (list, key, id) => { const open = list.filter(x => !taken.has(id(x))), free = open.filter(x => !seen.includes(key + (x.id ?? x))), x = shuffle(free.length ? free : open)[0]; taken.add(id(x)); return x; };
  const tale = () => make.story(fresh(trivia.map((_, i) => i), 's', i => trivia[i].poem)), pick = (k, key, list) => make[k](fresh(list, key, p => p.id));
  const qs = [tale(), pick('next', 'n', poems.filter(p => p.id !== 'jukjuk' && p.id !== 'garyeon')), pick('mean', 'b', poems.filter(p => onceChars(p).length)), pick('poet', 'p', poems.filter(p => p.poet !== 'hanakbu')), tale()];
  store.set('quizSeen.' + LANG, [...qs.map(q => q.key), ...seen].slice(0, 60)); game = {qs, i: 0, got: []};
}
function quizBody() {
  const rec = store.get('quizRec.' + LANG, {n: 0, ok: 0});
  if (!game) return `<h1>${T.quizH}</h1><p style="margin-top:10px">${T.qIntro}</p><button class="btn big" data-z="new">${T.qStart}</button>${rec.n ? `<p class="sub" style="margin-top:22px">${fill(T.qRec, rec.n, rec.ok)}</p>` : ''}`;
  const {qs, i, got} = game;
  if (i === qs.length) {
    const ok = qs.filter((q, k) => got[k] === q.right).length;
    return `<h1 id="qt" tabindex="-1">${fill(T.qDone, ok)}</h1><p style="margin-top:10px">${T.qMsg[ok === 5 ? 2 : ok > 2 ? 1 : 0]}</p><div class="row" style="margin:20px 0 30px"><button class="btn big" data-z="new">${T.qMore}</button></div>
      <h2>${T.qMet}</h2><ul class="list">${qs.map((q, k) => `<li><a href="#poem-${q.p.id}"><h3>${name(q.p)}</h3><p>${A[q.p.poet].name} · ${got[k] === q.right ? T.qGot : T.qAgain}</p></a></li>`).join('')}</ul>`;
  }
  const q = qs[i], my = got[i];
  return `<p class="sub" style="margin:0 0 6px">${i + 1} / ${qs.length} · ${T.qKind[q.kind]}</p><h1 class="qq" id="qt" tabindex="-1">${q.ask}</h1>${q.show ? `<div class="qshow">${q.show}</div>` : ''}
    <div class="opts">${q.opts.map((o, k) => `<button class="opt${my == null ? '' : o === q.right ? ' ok' : o === my ? ' no' : ''}" data-z="${k}"${my == null ? '' : ' disabled'}><span>${o}</span>${my == null ? '' : o === q.right ? `<b>${T.qOk}</b>` : o === my ? `<b>${T.qMine}</b>` : ''}</button>`).join('')}</div>
    ${my == null ? '' : `<div class="why" id="why" tabindex="-1"><h2>${my === q.right ? T.qYes : T.qNo}</h2><p>${q.why}</p><div class="row"><button class="btn" data-z="go">${i + 1 < qs.length ? T.qNextBtn : T.qEnd}</button><a class="btn line" href="#poem-${q.p.id}">${fill(T.qRead, q.p.title)}</a></div></div>`}`;
}
const quiz = () => `<div class="wrap" id="qz">${quizBody()}</div>`;
function play(z) {
  if (z === 'new') newGame(); else if (z === 'go') game.i++;
  else {
    const q = game.qs[game.i], rec = store.get('quizRec.' + LANG, {n: 0, ok: 0}); if (game.got[game.i] != null) return;
    game.got[game.i] = q.opts[z]; store.set('quizRec.' + LANG, {n: rec.n + 1, ok: rec.ok + (q.opts[z] === q.right)});
  }
  $('qz').innerHTML = quizBody(); const w = $('why');
  if (w) { w.focus({preventScroll: true}); w.scrollIntoView({block: 'nearest'}); } else { scrollTo(0, 0); $('qt')?.focus({preventScroll: true}); }
}

/* ── 설치 안내, 앱 소개 ── */
const ico = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, dot = (x, y) => `<circle cx="${x}" cy="${y}" r="2" fill="currentColor" stroke="none"/>`;
const ICO = {share: ico('<path d="M12 15V3M8 6.500l4-3.500 4 3.500M8 10H5v11h14V10h-3"/>'), more: ico(dot(5, 12) + dot(12, 12) + dot(19, 12)), dots: ico(dot(12, 5) + dot(12, 12) + dot(12, 19)), menu: ico('<path d="M4 6h16M4 12h16M4 18h16"/>')};
let ask = null; // 안드로이드 크롬이 바로 설치를 허락할 때만 생긴다
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if ($('inst')) $('inst').hidden = false; });
addEventListener('appinstalled', () => { ask = null; if ($('inst')) $('inst').hidden = true; });
const steps = l => `<ol class="how">${l.map(x => `<li><div>${x.replace(/\{(\w+)\}/g, (_, k) => ICO[k])}</div></li>`).join('')}</ol>`;
function install() {
  const I = T.install, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const apple = `<section class="step"><h2>${I.apple[0]}</h2><p>${I.apple[1]}</p>${steps(I.apple[2])}</section>`;
  const android = `<section class="step"><h2>${I.android}</h2><button class="btn" id="inst"${ask ? '' : ' hidden'}>${I.now}</button>${[I.chrome, I.samsung].map(([h, l]) => `<h3>${h}</h3>${steps(l)}`).join('')}<p>${I.after}</p></section>`;
  return `<div class="wrap"><h1>${I.h}</h1><p style="margin-top:10px">${I.p}</p>${ios ? apple + android : android + apple}
  <section class="step"><h2>${I.lost[0]}</h2><p>${I.lost[1]}</p><p>${I.lost[2]}</p><button class="btn line" id="copy">${I.copy}</button><p class="sub" id="copied" role="status" style="margin-top:10px"></p></section>
  <section class="step"><h2>${I.know[0]}</h2><p>${I.know[1]}</p></section></div>`;
}
function about() {
  const sec = ([h, t]) => `<section class="step"><h2>${h}</h2><p>${fill(t, poets.length, poems.length)}</p></section>`, [what, ...rest] = T.aboutS;
  return `<div class="wrap"><h1>${T.aboutH}</h1>${sec(what)}
  <section class="step"><h2>${T.menuH}</h2><p>${T.menuP}</p><ul class="list">${T.menuL.map(([h, n, t]) => `<li><a href="#${h}"><h3>${n}</h3><p>${t}</p></a></li>`).join('')}</ul></section>
  <section class="step"><h2>${T.useH}</h2>${steps(T.use)}<a class="btn" href="#poem-jeongyasa">${T.useGo}</a></section>
  <section class="step noapp"><h2>${T.instH}</h2><p>${T.instHome}</p><a class="btn" href="#install">${T.instGo}</a></section>${rest.map(sec).join('')}</div>`;
}

/* ── 화면 전환 ── */
const pages = {home, basics, poets: poetList, themes: themeList, find, quiz, mine, install, about}, sub = {poem, poet, theme}, tab = {poem: '', poet: 'poets', theme: 'themes'};
let first = true, last = '';
function route() {
  if (location.hash === '#quiz' && game?.i === 5) game = null;
  const h = location.hash.slice(1) || 'home', [k, ...rest] = h.split('-'), html = rest.length && sub[k] ? sub[k](rest.join('-')) : pages[h]?.();
  view.innerHTML = (html || home()) + `<footer><p><b>${T.brand}</b><br>${fill(T.count, poets.length, poems.length)}</p>${out(CHANNEL + '?sub_confirmation=1', T.subscribe, 'on')}<p class="copy">${T.foot}<br>${T.footNote}<br><a href="#about">${T.about}</a></p></footer>`;
  const cur = rest.length ? tab[k] : html ? h : 'home';
  document.querySelectorAll('#nav a').forEach(a => a.hash === '#' + cur ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.querySelectorAll('#langs a').forEach(a => { a.hash = html ? h : 'home'; }); // 보던 시를 그 언어로 이어 본다
  if (!first) { scrollTo(0, 0); view.focus({preventScroll: true}); } first = false;
  visit(html ? h : 'home');
}
/* 방문 수: 공개 주소에서만, 어느 화면인지만 센다 */
let counter = null;
function visit(h) {
  if (location.hostname !== 'wanderer3166.github.io' || h === last) return; last = h;
  const send = () => { try { goatcounter.count({path: `/${LANG}/${h}`, title: `[${LANG}] ${h}`}); } catch {} };
  if (!counter) { window.goatcounter = {no_onload: true}; counter = new Promise((ok, no) => { const s = document.createElement('script'); s.async = true; s.dataset.goatcounter = 'https://hansi-app.goatcounter.com/count'; s.src = 'https://gc.zgo.at/count.js'; s.onload = ok; s.onerror = no; document.head.append(s); }); }
  counter.then(send, () => {});
}
view.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const box = $('poem');
  if (b.dataset.z) play(b.dataset.z);
  else if (b.dataset.q) { setQuery(b.dataset.q); if ($('q')) $('q').value = query; else location.hash = 'find'; }
  else if (b.dataset.t) {
    const on = b.getAttribute('aria-pressed') !== 'true', rh = b.dataset.t === 'rh'; b.setAttribute('aria-pressed', on);
    box.classList.toggle(b.dataset.t, rh ? on : !on); if (rh) $('rhint').hidden = !on; box.querySelectorAll('.open').forEach(x => x.classList.remove('open'));
  }
  else if (b.dataset.r) { view.querySelectorAll('[data-r]').forEach(x => x.setAttribute('aria-pressed', x === b)); box.classList.toggle('asko', b.dataset.r === 'ko'); box.classList.toggle('aspy', b.dataset.r === 'py'); }
  else if (b.classList.contains('ln')) b.classList.toggle('open');
  else if (b.id === 'inst' && ask) { ask.prompt(); ask = null; b.hidden = true; }
  else if (b.id === 'copy') {
    const url = location.origin + location.pathname, note = t => { if ($('copied')) $('copied').textContent = t; };
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => note(T.install.copied), () => note(T.install.manual + url));
  }
  else if (b.id === 'fav') { const id = location.hash.slice(6), f = store.get('fav', []), has = f.includes(id); store.set('fav', has ? f.filter(x => x !== id) : [id, ...f]); b.setAttribute('aria-pressed', !has); b.textContent = has ? T.save : T.saved; }
});
view.addEventListener('submit', e => { e.preventDefault(); setQuery($('q').value); $('q').blur(); });
view.addEventListener('input', e => { if (e.target.id === 'q') setQuery(e.target.value); });
let size = store.get('size', 1);
const setSize = n => { size = Math.max(0, Math.min(3, n)); document.documentElement.dataset.size = size; store.set('size', size); $('sizeDown').disabled = size === 0; $('sizeUp').disabled = size === 3; if ($('nav').children.length) requestAnimationFrame(fit); };
$('sizeDown').onclick = () => setSize(size - 1); $('sizeUp').onclick = () => setSize(size + 1); setSize(size);

/* 휴대폰의 「글자 크게」 설정: 글자가 몇 배로 커졌는지 재서 --z에 두고, 메뉴가 한 줄에 안 들어가면 두 줄로 나눈다 */
function fit() {
  const s = document.createElement('span'); s.textContent = '0'.repeat(20); s.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:100px monospace'; document.body.append(s);
  const c = document.createElement('canvas').getContext('2d'); c.font = '100px monospace';
  const z = window.testZoom || s.getBoundingClientRect().width / c.measureText(s.textContent).width; s.remove();
  document.documentElement.style.setProperty('--z', Math.min(2.5, Math.max(1, z)).toFixed(3));
  const nav = $('nav'); nav.classList.remove('rows');
  const tight = [...nav.children].some(a => { const r = document.createRange(); r.selectNodeContents(a); return r.getBoundingClientRect().width + 8 > a.clientWidth; });
  nav.classList.toggle('rows', tight);
}
fit(); addEventListener('resize', fit); document.fonts?.ready.then(fit);

const load = u => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json(); });
Promise.all([load('data/poems.json'), load('data/poets.json'), load('data/themes.json'), ...['poems', 'poets', 'themes', 'ui', 'quiz'].map(n => load(`data/${LANG}/${n}.json`)), load('data/quiz.json')]).then(([bp, ba, bt, ep, ea, et, ui, eq, bq]) => {
  T = ui;
  poets = ba.filter(a => ea[a.id]).map(a => ({...a, ...ea[a.id], life: ea[a.id].life || a.life.replace('세기', 'th century'), periods: ea[a.id].periods.map((x, i) => [...x, a.periods[i][3].filter(q => ep[q])])}));
  A = Object.fromEntries(poets.map(a => [a.id, a]));
  poems = bp.filter(p => ep[p.id]).map(p => { const e = ep[p.id]; return {...p, variant: '', ...e, korean: A[p.poet].land === '한국', video: p.video, vt: e.video, chars: e.chars.map((x, i) => [p.chars[i][0], ...x]), lines: e.lines.map(([py, tr], i) => ({han: p.lines[i][0], ko: [...p.lines[i][1]].map(roman), py: py.split(' '), tr}))}; });
  P = Object.fromEntries(poems.map(p => [p.id, p]));
  themes = bt.filter(t => et[t.id]).map(t => ({...t, name: et[t.id][0], text: et[t.id][1], poems: t.poems.filter(i => P[i])}));
  trivia = eq.map((q, i) => ({...q, poem: bq[i].poem}));
  addEventListener('hashchange', route); route();
}).catch(e => { console.error(e); view.innerHTML = `<p class="pad">${view.dataset.fail}</p>`; });
}
