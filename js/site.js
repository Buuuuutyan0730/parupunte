/* サイト全体の動き */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const yen = n => Number(n).toLocaleString('ja-JP');
const PAGE = document.body.dataset.page;
const P = SITE.price;
const CHIP = SITE.chipName;

/* ---------- 金額・呼び方・人数を、data.js の内容にする ---------- */
const VALUES = {
  ...P,
  entrySoft: P.entry + P.softDrink,
  entryAlcohol: P.entry + P.alcohol,
  ...Object.fromEntries(SITE.rates.flatMap((r, i) => [[`rate${i + 1}min`, r.min], [`rate${i + 1}max`, r.max]])),
};
const fill = s => String(s).replaceAll('{チップ}', CHIP).replaceAll('{入場料とドリンク}', yen(Math.min(VALUES.entrySoft, VALUES.entryAlcohol)));
function fillValues() {
  $$('[data-price]').forEach(e => { const v = VALUES[e.dataset.price]; if (v != null) e.textContent = yen(v); });
  $$('[data-word]').forEach(e => { e.textContent = CHIP; });
  $$('[data-hours]').forEach(e => { const h = SITE.hours[e.dataset.hours]; if (h) e.textContent = h.join('–'); });
}

/* ---------- 日付 ---------- */
const WEEK = '日月火水木金土';
const toKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const jp = k => { const d = toDate(k); return `${d.getMonth() + 1}月${d.getDate()}日（${WEEK[d.getDay()]}）`; };
const plus = (k, n) => { const d = toDate(k); d.setDate(d.getDate() + n); return toKey(d); };
const isWeekend = k => [0, 6].includes(toDate(k).getDay());
/* 今日（どこから見ても、日本の日付にする） */
const TODAY = (() => { const n = new Date(Date.now() + 9 * 3600e3); return toKey(new Date(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate())); })();
const TODAY_DATE = toDate(TODAY);

/* ---------- 予定 ---------- */
const T = SITE.tournaments;
const kindOf = e => (T[e] ? 't' : e === 'ring' ? 'r' : 'e');
const ORDER = { t: 0, r: 1, e: 2 };
/* その日の予定。お休みなら null、まだ決まっていなければ空の配列 */
function eventsOn(k) {
  const day = toDate(k).getDay(), U = SITE.undecided;
  const toEvent = x => ({ event: x.event, kind: kindOf(x.event), start: x.start, end: x.end, photo: x.photo });
  const sp = SITE.special.filter(x => x.date === k);
  if (sp.some(x => x.only)) return sp.map(toEvent);
  if (U && k >= U.from && k <= U.to) return [];
  if (day === SITE.hours.closed || SITE.holidays.includes(k)) return sp.length ? sp.map(toEvent) : null;
  const list = [...SITE.weekly.filter(x => x.days.includes(day)), ...sp].map(toEvent);
  return list.sort((a, b) => ORDER[a.kind] - ORDER[b.kind] || a.start.localeCompare(b.start));
}
/* お休みの日の呼び方（毎週の定休日か、それ以外のお休みか） */
const restName = k => (toDate(k).getDay() === SITE.hours.closed ? '定休日' : 'お休み');
/* 次に営業している日（1年先まで探す） */
const openDay = k => { for (let i = 0; i < 366 && !eventsOn(k); i++) k = plus(k, 1); return k; };
const days = Array.from({ length: 14 }, (_, i) => plus(TODAY, i));
const isOver = x => x.until && x.until < TODAY;

/* ---------- 会員（見本。このブラウザを閉じると消える） ---------- */
const S = Object.assign({ user: null, day: TODAY, filter: 'all', plans: {}, come: SITE.now.come, after: null, show: 1 }, (() => {
  try { return JSON.parse(sessionStorage.getItem('state')) || {}; } catch (e) { return {}; }
})());
if (S.day < TODAY) S.day = TODAY;
const save = () => { try { sessionStorage.setItem('state', JSON.stringify(S)); } catch (e) { /* 保存できない環境 */ } };
const go = page => { leave(); closeDialog(); location.href = page.includes('.html') ? page : page + '.html'; };

/* ---------- 開いて出る窓 ---------- */
const dg = $('#dg');
let buttons = [], V = {}, draw = null;
function closeDialog() { if (dg.open) dg.close(); }
/* 題名、中身、下のボタン [文字, 見た目(''／f 濃い／x 赤), 押したとき] */
function openDialog(title, body, foot) {
  buttons = foot;
  dg.innerHTML = `<h2 id="dgt" tabindex="-1">${title}</h2><div class="bd">${body}</div><div class="ft">${foot.map(([label, look, act], i) =>
    typeof act === 'string' && act.startsWith('http')
      ? `<a class="bt ${look}" href="${act}" target="_blank" rel="noopener">${label}</a>`
      : `<button type="button" class="bt ${look}" data-i="${i}">${label}</button>`).join('')}</div>`;
  if (!dg.open) dg.showModal();
  $('.bd', dg).scrollTop = 0;
  $('#dgt').focus({ preventScroll: true });
}
const row = (a, b, s = '') => `<div class="rw"><span>${a}${s ? `<small>${s}</small>` : ''}</span><span>${b}</span></div>`;
const CLOSE = ['閉じる', ''];
const pills = (name, list, now, look = '') => `<div class="pg ${look}">${list.map(([v, label]) => `<button type="button" class="pill" data-p="${name}" data-v="${v}" aria-pressed="${v == now}">${label}</button>`).join('')}</div>`;
const stepper = (name, v, unit, min, max) => `<div class="stp"><button type="button" data-st="${name}" data-by="-1" aria-label="減らす" ${v <= min ? 'disabled' : ''}>−</button><b>${v}<span style="font:700 14px ParuMurecho, Murecho;margin-left:4px">${unit}</span></b><button type="button" data-st="${name}" data-by="1" aria-label="増やす" ${v >= max ? 'disabled' : ''}>＋</button></div>`;

dg.addEventListener('click', e => {
  if (e.target === dg) return closeDialog();
  const foot = e.target.closest('.ft [data-i]');
  if (foot) {
    const act = buttons[foot.dataset.i][2];
    if (!act) closeDialog(); else if (typeof act === 'function') act(); else go(act);
    return;
  }
  const link = e.target.closest('[data-g]');
  if (link) return go(link.dataset.g);
  // 選ぶボタンと、増やす・減らすボタン
  const p = e.target.closest('[data-p]'), s = e.target.closest('[data-st]');
  if ((!p && !s) || !draw) return;
  const same = p ? `[data-p="${p.dataset.p}"][data-v="${p.dataset.v}"]` : `[data-st="${s.dataset.st}"][data-by="${s.dataset.by}"]`;
  const y = $('.bd', dg).scrollTop;
  if (p) V[p.dataset.p] = p.dataset.v; else V[s.dataset.st] = +V[s.dataset.st] + +s.dataset.by;
  draw();
  $('.bd', dg).scrollTop = y;
  $(same, dg)?.focus({ preventScroll: true });
});

/* ---------- カレンダー（予定と貸卓で使う） ---------- */
let month = 0;
const monthOf = k => { const d = toDate(k); return Math.max(0, Math.min(1, (d.getFullYear() - TODAY_DATE.getFullYear()) * 12 + d.getMonth() - TODAY_DATE.getMonth())); };
const MARK = { t: '#1C4F8C', e: '#E3A62B' };
function openCalendar(title, now, onPick, onCancel) {
  draw = null;
  const first = new Date(TODAY_DATE.getFullYear(), TODAY_DATE.getMonth() + month, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  let cells = [...WEEK].map((w, i) => `<span class="${i === 6 ? 'sat' : i ? '' : 'sun'}">${w}</span>`).join('') + '<span></span>'.repeat(first.getDay());
  for (let i = 1; i <= last; i++) {
    const k = toKey(new Date(first.getFullYear(), first.getMonth(), i)), list = eventsOn(k), off = k < TODAY || !list;
    const marks = off ? (list ? '' : '<small style="font:400 10px ParuMurecho, Murecho">休</small>')
      : [...new Set(list.map(x => x.kind))].filter(x => x !== 'r').map(x => `<u style="background:${MARK[x]}"></u>`).join('');
    cells += `<button type="button" data-d="${k}" ${off ? 'disabled' : ''} aria-pressed="${k === now}" aria-label="${jp(k)}${list ? '' : ' ' + restName(k)}">${i}<i>${marks}</i></button>`;
  }
  openDialog(title, `<div class="cm"><button type="button" class="ar" data-cm="-1" aria-label="前の月" ${month ? '' : 'disabled'}>‹</button><span>${first.getFullYear()}年${first.getMonth() + 1}月</span><button type="button" class="ar" data-cm="1" aria-label="次の月" ${month ? 'disabled' : ''}>›</button></div><div class="cal" style="min-height:374px;align-content:start">${cells}</div><div class="lg"><span><u style="background:${MARK.t}"></u>トーナメント</span><span><u style="background:${MARK.e}"></u>お得な日</span><span>休　お休み</span></div>`,
    [[onCancel ? '戻る' : '閉じる', '', onCancel]]);
  $('.bd', dg).onclick = e => {
    const m = e.target.closest('[data-cm]'), d = e.target.closest('[data-d]');
    if (m) { month += +m.dataset.cm; openCalendar(title, now, onPick, onCancel); } else if (d) onPick(d.dataset.d);
  };
}

/* ---------- 会員だけの操作。ログイン後に続きを開く ---------- */
function needMember(name, arg, why) {
  if (S.user) return true;
  S.after = [name, arg]; draw = null;
  openDialog('会員限定の機能です', `<p>${why}</p><p>ニックネームと<wbr>4桁の<wbr>暗証番号だけで<wbr>登録できます。</p><div style="display:grid;gap:12px"><button type="button" class="bt f" data-g="register">会員登録する</button><button type="button" class="bt" data-g="login">ログインする</button></div>`, [CLOSE]);
  return false;
}
const TICKETS = [['アルコール券', '7枚', 'お酒1杯と引き換え', ''], ['トーナメント無料券', '1枚', '参加費が1回無料', '12月31日まで']];

/* ---------- data-m="名前" の付いたボタンを押したときの動き ---------- */
const ACTIONS = {
  menu() { const m = $('#mn'); m.showModal(); m.scrollTop = 0; if (document.activeElement) document.activeElement.blur(); },
  checkin() {
    if (!S.user) return openDialog('受付', `<p>会員の<wbr>方は、<wbr>受付番号を<wbr>スタッフに<wbr>見せるだけで<wbr>受付が<wbr>完了します。</p><p>はじめての<wbr>方は、<wbr>お店で<wbr>スタッフに<wbr>お声がけください。</p><div style="display:grid;gap:12px"><button type="button" class="bt f" data-g="login">ログインして番号を表示</button><button type="button" class="bt" data-g="register">会員登録する</button></div>`, [CLOSE]);
    openDialog('受付番号', `<p>この<wbr>画面を<wbr>スタッフに<wbr>見せてください。</p><div class="num">会員番号<b>${S.user.num}</b>${esc(S.user.nick)} さん</div><p>受付が<wbr>完了すると、<wbr>マイページで<wbr>現在の<wbr>お会計を<wbr>確認できます。</p>`, [CLOSE]);
  },
  visit(k) {
    const day = k || openDay(TODAY);
    if (!needMember('visit', day, '来店予定を登録すると、お店での準備がスムーズになります。')) return;
    if (S.plans[day]) return ACTIONS.plan(day);
    const weekend = isWeekend(day);
    V = { h: eventsOn(day)?.[0]?.start === '15:00' ? '15:00' : '18:00', c: 1, s: S.show };
    const times = (weekend ? ['15:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '未定'] : ['18:00', '19:00', '20:00', '21:00', '22:00', '23:00', '未定']).map(x => [x, x]);
    const form = () => openDialog('来店予定の登録', `<p class="when">${jp(day)}</p><span class="lb2">到着予定</span>${pills('h', times, V.h)}<span class="lb2">人数</span>${stepper('c', V.c, '人', 1, 9)}<span class="lb2">来店予定のニックネーム</span>${pills('s', [[1, '公開する'], [0, '公開しない']], V.s, 't2')}`,
      [['キャンセル', ''], ['次へ', 'f', confirm]]);
    const confirm = () => {
      draw = null;
      openDialog('この内容で登録しますか？', row('日付', jp(day)) + row('到着予定', V.h) + row('人数', V.c + '人') + row('ニックネーム', +V.s ? esc(S.user.nick) + '（公開）' : '非公開') + '<p style="margin-top:14px">お席の<wbr>予約ではありません。<wbr>混雑時は<wbr>お待ちいただく<wbr>場合が<wbr>あります。</p>',
        [['戻る', '', () => { draw = form; form(); }], ['登録する', 'f', () => {
          S.plans[day] = { ...V }; if (day === TODAY) S.come += +V.c; paint();
          openDialog('来店予定を登録しました', `<p class="when">${jp(day)}　${V.h}</p><p>ご来店を<wbr>お待ちしております。<wbr>予定の<wbr>取り消しは、<wbr>マイページから<wbr>行えます。</p>`, [CLOSE]);
        }]]);
    };
    draw = form; form();
  },
  plan(day) {
    const p = S.plans[day]; draw = null;
    openDialog('登録済みの来店予定', row('日付', jp(day)) + row('到着予定', p.h) + row('人数', p.c + '人'), [CLOSE, ['取り消す', 'x', () =>
      openDialog('来店予定を取り消しますか？', `<p class="when">${jp(day)}</p>`, [['戻る', '', () => ACTIONS.plan(day)], ['取り消す', 'x', () => {
        if (day === TODAY) S.come -= +p.c; delete S.plans[day]; paint();
        openDialog('取り消しました', `<p>${jp(day)}の来店予定を取り消しました。</p>`, [CLOSE]);
      }]])]]);
  },
  come() {
    const list = [['ゆう', '18:00'], ['ミナ', '18:00'], ['けん', '19:00']], me = S.plans[TODAY];
    openDialog('今日の来店予定', `<p class="when">${S.come}人</p>` + (me && +me.s ? row(esc(S.user.nick) + '（自分）', me.h) : '') + list.map(x => row(x[0], x[1])).join('') + row('ニックネーム非公開の方', 2 + (me && !+me.s ? +me.c : 0) + '人'), [CLOSE, ['来店予定を登録', 'f', () => ACTIONS.visit()]]);
  },
  staff() { openDialog('今日のスタッフ', [['ディーラー', 2], ['初心者講習', 1], ['ドリンク・受付', 1]].map(x => row(x[0], x[1] + '人')).join('') + '<p style="margin-top:14px">お名前と<wbr>写真は<wbr>準備中です。</p>', [CLOSE]); },
  line() { openDialog('公式LINE', '<p>友だち追加の<wbr>リンクは<wbr>準備中です。</p><p>お急ぎの<wbr>方は、<wbr>Instagramの<wbr>メッセージで<wbr>お問い合わせ<wbr>ください。</p>', [CLOSE, ['Instagramを開く', 'f', SITE.instagram]]); },
  cal() { month = monthOf(S.day); openCalendar('カレンダーから選ぶ', S.day, k => { setDay(k); closeDialog(); }); },
  ring(k) {
    openDialog('リングゲーム', `<p class="when">${k ? `${jp(k)}　${(isWeekend(k) ? SITE.hours.weekend : SITE.hours.weekday).join('–')}` : ''}</p><p>入退場は<wbr>自由です。<wbr>帰りたい<wbr>ときに<wbr>帰れます。</p>${SITE.rates.map(r => row(r.name, yen(r.min) + '円から')).join('')}${row('入場料とドリンク', fill('{入場料とドリンク}円から'))}`,
      [CLOSE, k ? ['来店予定を登録', 'f', () => ACTIONS.visit(k)] : ['詳しく見る', 'f', 'ring']]);
  },
  nomi(k) { openDialog('アルコール飲み放題', `<p class="when">${k ? jp(k) : '毎週土曜日'}</p>${row('90分', yen(P.alcoholPlan) + '円')}${row('入場料', yen(P.entry) + '円')}<p style="margin-top:14px">20歳未満の<wbr>方と、<wbr>車を<wbr>運転される<wbr>方には、<wbr>お酒を<wbr>お出しできません。</p>`, [CLOSE, ['メニューを見る', 'f', 'price.html#drinks']]); },
  tournament(id, k) {
    const t = T[id], e = k && (eventsOn(k) || []).find(x => x.event === id);
    const time = e ? (/\d/.test(e.start) ? `${e.start}${e.end ? '–' + e.end : ''}` : '') : t.time;
    openDialog(t.name, `<p class="when">${k ? jp(k) : t.when}</p><p>${t.about}</p>${time ? row('受付', time) : ''}${t.rows.map(x => row(x[0], fill(x[1]))).join('')}${t.fee ? '' : '<p>参加費は、<wbr>お店に<wbr>お問い合わせください。</p>'}<p style="margin-top:14px">参加の<wbr>受付は<wbr>店頭で<wbr>行います。</p>`,
      [CLOSE, k ? ['来店予定を登録', 'f', () => ACTIONS.visit(k)] : ['予定を見る', 'f', () => {
        const d = Array.from({ length: 60 }, (_, i) => plus(TODAY, i)).find(d => (eventsOn(d) || []).some(x => x.event === id));
        if (d) S.day = d; go('schedule');
      }]]);
  },
  news(i) { const n = SITE.news[i]; draw = null; openDialog(n.title, `${n.image ? `<img class="nimg" src="${n.image}" alt="">` : ''}<p class="when">${jp(n.date)}</p><p>${n.body}</p>`, [CLOSE]); },
  morenews() { $$('.nws .nw[hidden]').forEach(e => { e.hidden = false; }); $$('.nws .more').forEach(e => e.remove()); },
  rental() {
    V = { d: openDay(plus(TODAY, 1)), h: 18, n: 2, q: 1, g: 1 };
    const form = () => {
      V.h = +V.h;
      const open = parseInt((isWeekend(V.d) ? SITE.hours.weekend : SITE.hours.weekday)[0], 10), hours = [];
      for (let i = open; i <= 22; i++) hours.push([i, i + ':00']);
      if (V.h < open) V.h = open;
      V.n = Math.min(V.n, 24 - V.h);
      const total = V.q * V.n * (P.table + (+V.g ? P.dealer : 0));
      openDialog('貸卓の予約内容', `<span class="lb2" style="margin-top:4px">日付</span><button type="button" class="bt" id="rd" style="width:100%">${jp(V.d)}　変更</button><span class="lb2">開始時間</span>${pills('h', hours, V.h)}<div class="st2"><div><span class="lb2">利用時間</span>${stepper('n', V.n, '時間', 2, 24 - V.h)}</div><div><span class="lb2">卓の数</span>${stepper('q', V.q, '卓', 1, 3)}</div></div><span class="lb2">ディーラー</span>${pills('g', [[1, '付ける'], [0, '付けない']], V.g, 't2')}<div class="tot"><span>合計</span><span><b>${yen(total)}</b> 円</span></div>`,
        [['キャンセル', ''], ['次へ', 'f', () => message(total)]]);
      const again = () => { draw = form; form(); };
      $('#rd').onclick = () => { month = monthOf(V.d); openCalendar('日付を選ぶ', V.d, k => { V.d = k; again(); }, again); };
    };
    const message = total => {
      draw = null;
      const text = `貸卓の予約をお願いします。\n日付：${jp(V.d)}\n時間：${V.h}:00–${V.h + V.n}:00（${V.n}時間）\n卓の数：${V.q}卓\nディーラー：${+V.g ? '付ける' : '付けない'}\n合計：${yen(total)}円`;
      openDialog('予約用の文章', `<p>Instagramの<wbr>メッセージで、<wbr>この<wbr>文章を<wbr>お送りください。</p><div class="msg">${text}</div><button type="button" class="bt w100" id="cp">文章をコピーする</button>`, [['戻る', '', () => { draw = form; form(); }], ['Instagramを開く', 'f', SITE.instagram]]);
      $('#cp').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(text); b.textContent = 'コピーしました'; } catch { b.textContent = '長押しでコピーしてください'; } };
    };
    draw = form; form();
  },
  /* 会員登録とログイン（見本） */
  reg() {
    const val = k => $(`[data-k=${k}]`).value.trim(), err = $('.er');
    const bad = (msg, k) => { const i = $(`[data-k=${k}]`); i.parentNode.append(err); err.textContent = msg; i.focus(); };
    err.textContent = '';
    if (!val('nick')) return bad('ニックネームを入力してください。', 'nick');
    if (!/^\d{4}$/.test(val('pin'))) return bad('暗証番号は4桁の数字で入力してください。', 'pin');
    if (val('pin') !== val('pin2')) return bad('暗証番号が一致しません。', 'pin2');
    const show = +$('.yn [aria-pressed=true]').dataset.v, nick = val('nick'); draw = null;
    openDialog('この内容で登録しますか？', row('ニックネーム', esc(nick)) + row('暗証番号', '4桁') + row('来店予定のニックネーム', show ? '公開する' : '公開しない'), [['戻る', ''], ['登録する', 'f', () => {
      S.user = { nick, num: '0429', fresh: 1 }; S.show = show; $$('main input').forEach(i => { i.value = ''; }); paint();
      openDialog('登録が完了しました', `<div class="num">会員番号<b>0429</b>${esc(nick)} さん</div><p>この<wbr>番号は、<wbr>お店での<wbr>受付に<wbr>使います。<wbr>画面の<wbr>保存を<wbr>おすすめします。</p>`, [[S.after ? '続ける' : 'マイページを見る', 'f', () => { if (!runAfter()) go('mypage'); }]]);
    }]]);
  },
  dologin() {
    const val = k => $(`[data-k=${k}]`).value, err = $('.er'), ok = k => /^\d{4}$/.test(val(k));
    err.textContent = '';
    if (!ok('num') || !ok('lpin')) { const i = $(`[data-k=${ok('num') ? 'lpin' : 'num'}]`); i.parentNode.append(err); err.textContent = '4桁の数字で入力してください。'; i.focus(); return; }
    S.user = { nick: 'いぶ', num: '0428' }; go('mypage');
  },
  bill() {
    const list = [['入場料', P.entry], ['ソフトドリンク飲み放題', P.softDrink], ['アルコール飲み放題 90分', P.alcoholPlan, '土曜日限定'], ['フリーロール', 0, '参加費無料']];
    openDialog('現在のお会計', list.map(x => row(x[0], yen(x[1]) + '円', x[2])).join('') + `<div class="tot"><span>合計</span><span><b>${yen(list.reduce((a, x) => a + x[1], 0))}</b> 円</span></div><p style="margin-top:14px">お帰りの<wbr>際に、<wbr>スタッフへ<wbr>お支払いください。<wbr>この<wbr>画面からの<wbr>お支払いは<wbr>できません。</p>`, [CLOSE]);
  },
  hist() { openDialog(`${CHIP}の履歴`, [['引き出し', '−3,000', '12月26日 15:15　リングゲーム'], ['預け入れ', '+2,400', '12月14日 23:40　リングゲーム'], ['引き出し', '−3,000', '12月14日 19:02　リングゲーム'], ['プライズ', '+6,000', '12月11日 22:10　ラ・ジーン 2位'], ['購入', '+3,000', '12月7日 18:30　3,000円']].map(x => row(...x)).join(''), [CLOSE]); },
  ticket(i) { const t = TICKETS[i]; openDialog(t[0], row('残り', t[1]) + row('内容', t[2]) + (t[3] ? row('有効期限', t[3]) : '') + '<p style="margin-top:14px">ご利用の<wbr>際は、<wbr>この<wbr>画面を<wbr>スタッフに<wbr>ご提示ください。</p>', [CLOSE, ['受付番号を表示', 'f', () => ACTIONS.checkin()]]); },
  pin() { openDialog('暗証番号の変更', '<p>暗証番号の<wbr>変更は<wbr>店頭で<wbr>承ります。<wbr>ご来店の<wbr>際に<wbr>スタッフへ<wbr>お声がけください。</p>', [CLOSE]); },
  out() { openDialog('ログアウトしますか？', `<p>${CHIP}と<wbr>券は、<wbr>ログアウトしても<wbr>残ります。</p>`, [['キャンセル', ''], ['ログアウト', 'f', () => { S.user = null; S.plans = {}; S.come = SITE.now.come; paint(); closeDialog(); scrollTo(0, 0); }]]); },
  quit() {
    const empty = S.user.fresh;
    openDialog('退会', empty ? '<p>退会すると、<wbr>会員番号と<wbr>記録が<wbr>削除されます。<wbr>元には<wbr>戻せません。</p>' : `<p>${CHIP}または<wbr>券が<wbr>残っている<wbr>間は<wbr>退会できません。<wbr>使い<wbr>切ってから<wbr>お手続きください。</p>`,
      empty ? [['キャンセル', ''], ['退会する', 'x', () => { S.user = null; S.plans = {}; go('index'); }]] : [CLOSE]);
  },
};
/* ログインの前に押していた操作の続きを開く */
function runAfter() { const a = S.after; S.after = null; save(); if (!a || !S.user) return false; ACTIONS[a[0]](a[1]); return true; }

/* ---------- お知らせ ---------- */
function paintNews() {
  $$('.nws').forEach(box => {
    box.innerHTML = SITE.news.map((n, i) => `<button type="button" class="nw ${n.image ? 'i' : ''}" data-m="news" data-arg="${i}" ${i > 2 ? 'hidden' : ''}>${n.image ? `<img src="${n.image}" alt="" loading="lazy">` : ''}<span><small>${jp(n.date)}</small><b>${n.title}</b></span></button>`).join('')
      + (SITE.news.length > 3 ? '<button type="button" class="bt w100 more" data-m="morenews">お知らせをもっと見る</button>' : '');
  });
}

/* ---------- トップの「今日の予定」 ---------- */
const nameOf = e => T[e]?.name || (e === 'ring' ? 'リングゲーム' : 'アルコール飲み放題');
function paintToday() {
  const all = eventsOn(TODAY);
  // 時間の決まっているものを先に、早い順に並べる。5つ以上ある日はリングゲームを省く
  const list = (all || []).filter((e, i, a) => e.kind !== 'r' || a.length < 5).sort((a, b) => /^\d/.test(b.start) - /^\d/.test(a.start) || a.start.localeCompare(b.start));
  $$('[data-n=today]').forEach(e => { e.textContent = jp(TODAY); });
  const last = (all || []).filter(e => e.kind === 't' && e.end).map(e => e.end).sort().pop();
  $$('[data-n=uke]').forEach(e => { e.innerHTML = last ? `※トーナメントの<wbr>受付は<wbr>${last}までです` : ''; });
  const picture = e => e.photo ? e.photo : e.event === 'ring' ? 'img/game-rental-s.webp' : e.event === 'nomi' ? 'img/illust/nomi-250.svg' : `img/illust/${T[e.event].todayImage}.svg`;
  const text = e => e.event === 'freeroll' ? `参加費無料で<wbr>遊べる<wbr>トーナメント。<wbr>受付は<wbr>${e.end}まで<br>※入場料・ドリンク代は<wbr>別途かかります`
    : e.kind === 't' ? T[e.event].about + (e.end ? `<br>受付は<wbr>${e.end}まで` : '')
      : e.kind === 'r' ? '入退場は<wbr>自由です。<wbr>帰りたい<wbr>ときに<wbr>帰れます。' : `土曜日限定。<wbr>90分${yen(P.alcoholPlan)}円`;
  $$('.tdy').forEach(o => {
    if (!list.length) {
      o.outerHTML = `<p class="tdn">${all ? '今日の<wbr>予定は、<wbr>決まり<wbr>次第掲載します。' : `今日は<wbr>${restName(TODAY)}です。<wbr>次の<wbr>営業日は<wbr>${jp(openDay(TODAY))}です。`}</p>`;
      return;
    }
    o.innerHTML = list.map(e => `<li><a class="b zi" href="#" role="button" ${actionOf(e.event)} data-day="${TODAY}"><span class="im"><img src="${picture(e)}" alt=""></span><span class="tm${/\d/.test(e.start) ? '' : ' j'}">${e.start}</span><b>${nameOf(e.event)}</b><span class="ds">${text(e)}</span></a></li>`).join('');
  });
}
const actionOf = e => (T[e] ? `data-m="tournament" data-arg="${e}"` : `data-m="${e}"`);

/* ---------- トップの一番上のお知らせ ---------- */
function paintNotice() {
  const n = SITE.topNotice;
  $$('[data-notice]').forEach(a => {
    a.hidden = !n || isOver(n);
    if (a.hidden) return;
    a.dataset.arg = n.event;
    $$('[data-notice-label]', a).forEach(e => { if (e.textContent !== n.label) e.textContent = n.label; });
    $$('[data-notice-title]', a).forEach(e => { e.textContent = n.title; });
  });
}

/* ---------- トーナメントの一覧 ---------- */
function paintTournaments() {
  $$('[data-tournaments]').forEach(box => {
    const model = box.firstElementChild;
    if (!model) return;
    box.replaceChildren(...Object.entries(T).filter(([, t]) => !isOver(t)).map(([id, t]) => {
      const c = model.cloneNode(true);
      $('.game-when', c).textContent = t.when;
      $('.game-name', c).textContent = t.name;
      $('.game-text', c).innerHTML = t.text;
      $('img.only-sp', c).src = `img/illust/${t.image}-112.svg`;
      $('img.only-pc', c).src = `img/illust/${t.image}-180.svg`;
      $$('[data-m=tournament]', c).forEach(a => { a.dataset.arg = id; if (a.hasAttribute('aria-label')) a.setAttribute('aria-label', a.getAttribute('aria-label').replace(/^.*?(?=を|の|$)/, t.name)); });
      return c;
    }));
  });
}

/* ---------- 予定のページの「毎週の予定」の表 ---------- */
function paintWeekly() {
  $$('[data-weekly]').forEach(box => {
    const model = box.firstElementChild;
    if (!model) return;
    box.replaceChildren(...SITE.weeklyTable.map(([day, name, note]) => {
      const c = model.cloneNode(true);
      $('dt', c).textContent = day;
      $('dd b', c).innerHTML = name;
      $('dd span', c).innerHTML = note;
      return c;
    }));
  });
}

/* ---------- マイページ（見本） ---------- */
const NONE = '<p style="font-size:15px">まだありません。</p>';
function myPage() {
  const title = '<h1><b>MY PAGE</b><span>マイページ</span></h1>';
  if (!S.user) return `${title}<p style="margin:0 0 20px;font-size:16px;line-height:2">ログインすると、<wbr>預けている<wbr>${CHIP}や券、<wbr>お会計を<wbr>確認できます。</p><div style="display:grid;gap:12px;max-width:340px"><a class="bt f" href="login.html">ログインする</a><a class="bt" href="register.html">会員登録する</a></div>`;
  const empty = S.user.fresh, plans = Object.keys(S.plans).sort();
  const line = (m, a, b, arg = '') => `<button type="button" class="rw ln" data-m="${m}" data-arg="${arg}"><b>${a}</b><span>${b}</span></button>`;
  return `${title}<p style="margin:-8px 0 26px;font-size:20px;font-weight:900">${esc(S.user.nick)} さん<span style="margin-left:14px;font-size:14px;font-weight:400">会員番号 ${S.user.num}</span></p><div class="g2">
 <section><div class="coin"><span style="display:block;font-size:15px">預けている${CHIP}</span><b>${empty ? '0' : '9,400'}</b> ${CHIP}<button type="button" class="bt w100" data-m="checkin">受付番号を表示</button></div>${empty ? '' : line('bill', '現在のお会計', '2,200円') + line('hist', `使用中の${CHIP}`, '3,000' + CHIP)}</section>
 <section><h2>持っている券</h2>${empty ? NONE : TICKETS.map((t, i) => `<button type="button" class="rw ln" data-m="ticket" data-arg="${i}"><span><b>${t[0]}</b><small>${t[2]}</small></span><span>${t[1]}</span></button>`).join('')}</section>
 <section><h2>来店予定</h2>${plans.length ? plans.map(d => line('plan', jp(d), S.plans[d].h, d)).join('') : NONE}<button type="button" class="bt w100" data-m="visit">来店予定を登録</button></section>
 <section><h2>参加履歴</h2>${empty ? NONE : row('ラ・ジーン', '2位', '12月11日（金）') + row('フリーロール', '5位', '11月14日（土）')}</section>
 <section><h2>設定</h2><div class="rw"><span>来店予定の<wbr>ニックネーム</span><span class="yn" style="margin:0;width:216px;flex:none"><button type="button" class="pill" data-sh="1" aria-pressed="${!!S.show}">公開する</button><button type="button" class="pill" data-sh="0" aria-pressed="${!S.show}">公開しない</button></span></div>${line('pin', '暗証番号の変更', '›')}${line('out', 'ログアウト', '›')}<button type="button" class="rw ln" data-m="quit" style="color:#A82A32"><b>退会</b><span>›</span></button></section></div>`;
}

/* ---------- 予定のページ ---------- */
function dayList() {
  const k = S.day, all = eventsOn(k);
  if (!all) return `<h3>${restName(k)}</h3><p>${jp(k)}はお休みです。</p>`;
  if (!all.length) return `<h3>${jp(k)}</h3><p>この<wbr>日の<wbr>予定は、<wbr>決まり<wbr>次第掲載します。</p>`;
  const list = all.filter(e => S.filter === 'all' || e.kind === S.filter || (S.filter === 'e' && !/\d/.test(e.start)));
  if (!list.length) return `<h3>${jp(k)}</h3><p>該当する<wbr>予定は<wbr>ありません。</p>`;
  return list.map(e => {
    const t = T[e.event], ring = e.kind === 'r', timed = /\d/.test(e.start);
    const about = t ? t.about : ring ? '入退場は<wbr>自由です。<wbr>帰りたい<wbr>ときに<wbr>帰れます。' : '土曜日限定。90分間、お酒が飲み放題です。';
    const price = t ? t.fee : ring ? yen(SITE.rates[0].min) + '円から' : yen(P.alcoholPlan) + '円';
    return `<h3>${nameOf(e.event)}</h3><p>${about}</p><button type="button" class="slot" ${actionOf(e.event)} data-day="${k}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5B34B8" stroke-width="3" aria-hidden="true"><circle cx="12" cy="12" r="8"></circle></svg><span class="t">${timed ? e.start : `<span style="font-family:ParuMurecho, Murecho">${e.start}</span>`}${e.end ? ` <small>– ${e.end}</small>` : ''}</span><span class="p">${price}</span><span class="n">${t ? (e.end ? '受付時間' : '') : ring ? '途中参加できます' : '20歳以上の方'}</span><span class="s">詳しく見る</span></button>`;
  }).join('');
}
const dayBar = () => days.map(k => {
  const d = toDate(k), w = d.getDay();
  return `<button type="button" class="day ${w === 6 ? 'sat' : w ? '' : 'sun'}" data-k="${k}" aria-pressed="${k === S.day}"><small>${k === days[0] || d.getDate() === 1 ? `${d.getFullYear()} / ${d.getMonth() + 1}` : '&nbsp;'}</small><b>${d.getDate()}</b>${WEEK[w]}</button>`;
}).join('');
function setDay(k) { if (!days.includes(k)) days.splice(0, days.length, ...Array.from({ length: 14 }, (_, i) => plus(k, i))); S.day = k; paintSchedule(); }
function paintSchedule() {
  const bar = $('.days');
  if (!bar) return;
  const x = bar.scrollLeft;
  bar.innerHTML = dayBar();
  bar.scrollLeft = x;
  const now = $('[aria-pressed=true]', bar);
  if (now && bar.offsetWidth) { const l = now.offsetLeft - bar.offsetLeft; if (l < bar.scrollLeft || l + now.offsetWidth > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = l; }
  $('.slots').innerHTML = dayList();
  $$('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === S.filter));
  const i = days.indexOf(S.day);
  $$('[data-s]').forEach(b => { b.disabled = +b.dataset.s < 0 ? i <= 0 : i >= days.length - 1; });
  save();
}
function paint() {
  $$('.mp').forEach(e => { e.innerHTML = myPage(); });
  $$('[data-n=come]').forEach(e => { e.textContent = S.come; });
  $$('[data-now]').forEach(e => { e.textContent = SITE.now[e.dataset.now]; });
  save();
}

/* ---------- 戻るボタン ---------- */
/* 画面を動かしている間は隠す。日付の帯が付いてきているときは、その下に出す */
let moveTimer, y0 = null;
function placeBack() {
  const b = $('.bk');
  if (!b) return;
  const strip = $('.strip'), head = b.parentNode, z = head.offsetHeight ? head.getBoundingClientRect().height / head.offsetHeight : 1;
  let y = 14;
  if (strip) {
    const q = strip.getBoundingClientRect(), t = head.getBoundingClientRect().bottom;
    if (q.top < t + 60 && q.bottom > t && q.left < b.getBoundingClientRect().right) y += (q.bottom - t) / (z || 1);
  }
  b.style.top = `calc(100% + ${Math.round(y)}px)`;
}
addEventListener('scroll', () => {
  if (y0 == null) y0 = scrollY;
  if (Math.abs(scrollY - y0) > 120) document.documentElement.classList.add('mv');
  clearTimeout(moveTimer);
  moveTimer = setTimeout(() => { y0 = null; placeBack(); document.documentElement.classList.remove('mv'); }, 500);
}, { passive: true });
/* このサイトの中で通ったページの順番。サイトの中から来たときだけ、前のページへ戻る */
const store = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 保存できない環境 */ } } };
let trail = [];
function readTrail(cameBack) {
  trail = store.get('trail') || [];
  if ((cameBack || store.get('back')) && trail.includes(PAGE)) trail = trail.slice(0, trail.lastIndexOf(PAGE) + 1);
  else if (store.get('inside')) { if (trail.at(-1) !== PAGE) trail.push(PAGE); } else trail = [PAGE];
  store.set('trail', trail);
  store.set('inside', false);
  store.set('back', false);
}
const leave = () => { save(); store.set('inside', true); };
function goBack(link) {
  if (trail.length > 1) { store.set('back', true); history.back(); } else { leave(); location.href = link.href; }
}

/* ---------- 動画は、見えているものだけを動かす ---------- */
function playVideos() {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  $$('video').forEach(v => {
    if (v.offsetParent && !still) { if (!v.src) v.src = v.dataset.src; v.play?.().catch(() => {}); } else v.pause();
  });
}
addEventListener('resize', playVideos);

/* ---------- 押したときの受け取り ---------- */
document.addEventListener('click', e => {
  const c = e.target, act = c.closest('[data-m]');
  if (act) {
    e.preventDefault(); draw = null;
    if ($('#mn').open && act.dataset.m !== 'menu') $('#mn').close();
    const { m, arg, day } = act.dataset;
    if (m === 'tournament') ACTIONS.tournament(arg, day); else ACTIONS[m]?.(arg || day);
    return;
  }
  if (c.closest('[data-close]')) { e.preventDefault(); $('#mn').close(); return; }
  const back = c.closest('[data-back]');
  if (back) { e.preventDefault(); goBack(back); return; }
  const link = c.closest('a[href]');
  if (link) { if (link.target !== '_blank') leave(); if ($('#mn').open) $('#mn').close(); return; }
  const q = c.closest('.fq');
  if (q) { const open = q.getAttribute('aria-expanded') !== 'true'; q.setAttribute('aria-expanded', open); document.getElementById(q.getAttribute('aria-controls')).hidden = !open; return; }
  const yn = c.closest('.yn [data-v]');
  if (yn) { $$('.pill', yn.parentNode).forEach(p => p.setAttribute('aria-pressed', p === yn)); return; }
  const show = c.closest('[data-sh]');
  if (show) { S.show = +show.dataset.sh; paint(); return; }
  const day = c.closest('.day');
  if (day) { S.day = day.dataset.k; paintSchedule(); return; }
  const step = c.closest('[data-s]');
  if (step) { S.day = days[days.indexOf(S.day) + +step.dataset.s]; paintSchedule(); return; }
  const f = c.closest('[data-f]');
  if (f) { S.filter = f.dataset.f; paintSchedule(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('.fld input')) { e.preventDefault(); $('[data-m=reg],[data-m=dologin]')?.click(); }
  if (e.key === ' ' && e.target.matches('a[role=button]')) { e.preventDefault(); e.target.click(); }
});

/* ---------- 最初の演出。タップ・スクロール・キーで飛ばせる ---------- */
{
  const intro = $('.intro');
  if (intro) {
    let on = true;
    const skip = () => {
      if (!on) return;
      on = false;
      const a = intro.animate?.([{ opacity: getComputedStyle(intro).opacity }, { opacity: 0 }], { duration: 220, fill: 'forwards' });
      if (a) a.onfinish = () => intro.remove(); else intro.remove();
    };
    ['click', 'touchmove', 'wheel'].forEach(t => intro.addEventListener(t, skip, { passive: true }));
    addEventListener('keydown', skip, { once: true });
    setTimeout(() => intro.remove(), 3000);
  }
}

/* ---------- 最初に1回 ---------- */
fillValues();
paintNotice();
paintNews();
paintToday();
paintTournaments();
paintWeekly();
if (S.day !== TODAY && !days.includes(S.day)) setDay(S.day);
paintSchedule();
paint();
playVideos();
placeBack();
readTrail(performance.getEntriesByType('navigation')[0]?.type === 'back_forward');
if (PAGE === 'mypage') runAfter();
/* 戻るボタンで戻ってきたときも、窓を閉じて最新にする */
addEventListener('pageshow', e => { if (e.persisted) { readTrail(true); closeDialog(); if ($('#mn').open) $('#mn').close(); try { Object.assign(S, JSON.parse(sessionStorage.getItem('state'))); } catch (x) { /* そのまま */ } paint(); playVideos(); } });

/* ---------- 速く見せるための準備 ---------- */
/* 動画と流れる絵は、画面に見えている間だけ動かす */
if ('IntersectionObserver' in window) {
  const eye = new IntersectionObserver(list => list.forEach(({ target: t, isIntersecting: on }) => {
    if (t.tagName !== 'VIDEO') t.style.animationPlayState = on ? '' : 'paused';
    else if (on) playVideos(); else t.pause();
  }), { rootMargin: '100px 0px' });
  $$('video, .mq').forEach(e => eye.observe(e));
}
/* 表示が終わったら、下のほうの写真と、次に開きそうなページを先に読んでおく */
addEventListener('load', () => setTimeout(() => {
  if (navigator.connection?.saveData) return;
  $$('img[loading=lazy]').forEach(i => { i.loading = 'eager'; });
  if (!location.protocol.startsWith('http')) return;
  const pages = new Set($$('a[href$=".html"]').map(a => a.href).filter(h => h.startsWith(location.origin) && h !== location.href));
  pages.forEach(h => fetch(h, { priority: 'low' }).catch(() => { /* 読めなくても問題ない */ }));
}, 600));
