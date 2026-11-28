/* 수달 비서실 · 우리 집 대시보드
   - 체크 상태와 메모는 localStorage(이 기기)에만 저장됩니다.
   - 자료 기준일: 2026-11-28 */

const BASE_DATE = '2026-11-28';
const LS = { tasks: 'sudar.tasks.v1', memo: 'sudar.memo.v1', motion: 'sudar.motion.v1', install: 'sudar.installDismissed.v1',
  budget: 'sudar.budget.entries.v1', budgets: 'sudar.budget.monthly.v1' };

/* ── 데이터 ───────────────────────────── */
const PARTS = [
  {
    id: 'hq', emoji: '🎯', name: '지휘실', role: '우리 집 총괄 · 결정이 필요한 일',
    x: 61, y: 29,
    tasks: [
      { id: 'hq1', t: '이번 주 가족 일정 한 번에 확인하기' },
      { id: 'hq2', t: '12/6 행사 참석 인원 정하기' }
    ]
  },
  {
    id: 'board', emoji: '🏛️', name: '대회의실', role: '함께 정하는 자리 · 두 분 회의',
    x: 21, y: 56,
    tasks: [
      { id: 'bd1', t: '12/14 초록이 스포츠센터 견학 알림장 댓글 회신' },
      { id: 'bd2', t: '12/2 초록이 어린이집 투표 참여' }
    ]
  },
  {
    id: 'care', emoji: '🐥', name: '가정/육아', role: '초록이 · 살림 · 어린이집',
    x: 73, y: 70,
    tasks: [
      { id: 'ca1', t: '11/30 10:00 초록이 어린이집 미션 제출 (사진 + 한 줄 설명)' },
      { id: 'ca2', t: '11/29 초록이 생일 축하 준비 🎂' },
      { id: 'ca3', t: '초록이 견학 준비물 · 물과 간식 도시락통' },
      { id: 'ca4', t: '초록이 견학 준비물 · 긴팔 + 빨간 반팔' },
      { id: 'ca5', t: '초록이 견학 준비물 · 미끄럼 방지 양말' }
    ]
  },
  {
    id: 'cal', emoji: '📅', name: '일정스케줄', role: '가족 캘린더 · 12월 달력',
    x: 80, y: 50,
    tasks: [
      { id: 'cl1', t: '12/1 12:00 초록이 병원 예약 확인' },
      { id: 'cl2', t: '12/13 12:00 초록이 드레스 맞춤 시간 체크' },
      { id: 'cl3', t: '가족 캘린더와 이 화면 일정 맞춰 보기' }
    ]
  },
  {
    id: 'money', emoji: '🛒', name: '가계부/쇼핑', role: '장보기 · 초록이 리뷰 · 고정지출',
    x: 52, y: 60,
    tasks: [
      { id: 'mn1', t: '초록이 리뷰 2건 쓰기 (12/16 · 12/24 마감)' },
      { id: 'mn2', t: '이번 주 장보기 목록 정리' },
      { id: 'mn3', t: '12월 고정 지출 정리' }
    ]
  },
  {
    id: 'lounge', emoji: '☕', name: '라운지', role: '쉬어 가는 자리 · 우리끼리',
    x: 55, y: 84,
    tasks: [
      { id: 'ln1', t: '이번 주 가족 영화 한 편 보기' },
      { id: 'ln2', t: '초록이와 30분 산책' }
    ]
  }
];

const MEETING = [
  { id: 'm1', t: '12/6 행사 · 몇 시에 출발할지 정하기' },
  { id: 'm2', t: '12/14 초록이 스포츠센터 견학 · 등원 시간과 준비물 담당 나누기' },
  { id: 'm3', t: '12월 생일 두 번 · 선물과 식사 어떻게 할지' },
  { id: 'm4', t: '연말 일정 · 친척 방문 순서 정하기' }
];

const SCHEDULE = [
  { d: '2026-11-29', t: '초록이 생일 🎂', s: '하루 종일', tag: '가정' },
  { d: '2026-11-30', t: '초록이 어린이집 미션 제출 마감', s: '10:00 까지', tag: '육아' },
  { d: '2026-12-01', t: '초록이 병원 예약', s: '12:00', tag: '일정' },
  { d: '2026-12-02', t: '초록이 어린이집 투표 마감', s: '하루 종일', tag: '육아' },
  { d: '2026-12-06', t: '가족 행사', s: '시간 미정', tag: '가정' },
  { d: '2026-12-12', t: '엄마 생일', s: '하루 종일', tag: '가정' },
  { d: '2026-12-13', t: '초록이 드레스 맞춤', s: '12:00', tag: '일정' },
  { d: '2026-12-14', t: '초록이 스포츠센터 견학', s: '09:30 ~ 15:00', tag: '육아' }
];

const QUICK_MEMOS = ['우유 · 계란 · 초록이 간식', '12/6 출발 시간 확인', '초록이 견학 도시락통 챙기기', '초록이 리뷰 쓰기'];

/* ── 저장소 ───────────────────────────── */
const store = {
  read(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  },
  write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
};

let checked = store.read(LS.tasks, {});
const ALL_TASKS = PARTS.flatMap(p => p.tasks.map(t => ({ ...t, part: p.id })))
  .concat(MEETING.map(t => ({ ...t, part: 'meeting' })));

/* ── 날짜 도우미 ──────────────────────── */
const KST_OFFSET = 9 * 60 * 60 * 1000;
function todayKST() {
  const now = new Date(Date.now() + KST_OFFSET);
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}
function dayDiff(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - todayKST()) / 86400000);
}
function ddayLabel(diff) {
  if (diff === 0) return '오늘';
  if (diff === 1) return '내일';
  if (diff === -1) return '어제';
  if (diff > 1) return 'D-' + diff;
  return '지남';
}
function fmtDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  const dow = ['일', '월', '화', '수', '목', '금', '토'][new Date(iso + 'T00:00:00Z').getUTCDay()];
  return `${m}/${d} (${dow})`;
}
function todayLabel() {
  const now = new Date(Date.now() + KST_OFFSET);
  const dow = ['일', '월', '화', '수', '목', '금', '토'][now.getUTCDay()];
  return `${now.getUTCFullYear()}.${String(now.getUTCMonth() + 1).padStart(2, '0')}.${String(now.getUTCDate()).padStart(2, '0')} (${dow})`;
}

/* ── 유틸 ─────────────────────────────── */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const partById = id => PARTS.find(p => p.id === id);

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 1800);
}

/* ── 체크리스트 렌더 ──────────────────── */
function taskEl(task, onChange) {
  const done = !!checked[task.id];
  const el = document.createElement('div');
  el.className = 'task' + (done ? ' done' : '');
  el.setAttribute('role', 'checkbox');
  el.setAttribute('aria-checked', String(done));
  el.tabIndex = 0;
  el.innerHTML = `<span class="box">✓</span><span class="txt"></span>`;
  el.querySelector('.txt').textContent = task.t;
  const toggle = () => {
    checked[task.id] = !checked[task.id];
    if (!checked[task.id]) delete checked[task.id];
    const now = !!checked[task.id];
    el.classList.toggle('done', now);
    el.setAttribute('aria-checked', String(now));
    store.write(LS.tasks, checked);
    renderAll();
    if (onChange) onChange();
  };
  el.addEventListener('click', toggle);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  return el;
}

function countDone(list) {
  return list.filter(t => checked[t.id]).length;
}

/* ── 오피스 맵 ────────────────────────── */
function renderBadges() {
  const wrap = $('#badges');
  wrap.innerHTML = '';
  PARTS.forEach(p => {
    const remain = p.tasks.length - countDone(p.tasks);
    const b = document.createElement('button');
    b.className = 'badge' + (remain === 0 ? '' : ' is-live');
    b.style.left = p.x + '%';
    b.style.top = p.y + '%';
    b.setAttribute('aria-label', `${p.name} 상세 보기`);
    b.innerHTML = `<span class="b-emoji">${p.emoji}</span><span>${p.name}</span>` +
      (remain > 0 ? `<span class="b-count">${remain}</span>` : '');
    b.addEventListener('click', () => openSheet(p.id));
    wrap.appendChild(b);
  });
}

function renderBrief() {
  $('#todayDate').textContent = todayLabel();
  const list = $('#briefList');
  list.innerHTML = '';
  const upcoming = SCHEDULE
    .map(s => ({ ...s, diff: dayDiff(s.d) }))
    .filter(s => s.diff >= 0)
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 3);
  if (!upcoming.length) {
    list.innerHTML = '<li><span class="what">예정된 일정이 없어요</span></li>';
    return;
  }
  upcoming.forEach(s => {
    const li = document.createElement('li');
    const when = document.createElement('span');
    when.className = 'when';
    when.textContent = fmtDate(s.d);
    const what = document.createElement('span');
    what.className = 'what';
    what.textContent = s.t;
    const dd = document.createElement('span');
    dd.className = 'dday' + (s.diff <= 2 ? ' soon' : '');
    dd.textContent = ddayLabel(s.diff);
    li.append(when, what, dd);
    list.appendChild(li);
  });
}

/* ── 회의실 ───────────────────────────── */
function renderMeeting() {
  const box = $('#meetList');
  box.innerHTML = '';
  MEETING.forEach(t => box.appendChild(taskEl(t)));
  const done = countDone(MEETING);
  $('#meetCount').textContent = `${done}/${MEETING.length} 정함`;
}

/* ── 작업실 ───────────────────────────── */
function renderWork() {
  const host = $('#workGroups');
  host.innerHTML = '';
  PARTS.forEach(p => {
    const g = document.createElement('div');
    g.className = 'group';
    const done = countDone(p.tasks);
    g.innerHTML = `
      <div class="group-head">
        <span class="g-emoji">${p.emoji}</span>
        <h3>${p.name}</h3>
        <span class="g-count">${done}/${p.tasks.length}</span>
      </div>`;
    const card = document.createElement('div');
    card.className = 'card';
    const list = document.createElement('div');
    list.className = 'task-list';
    p.tasks.forEach(t => list.appendChild(taskEl(t)));
    card.appendChild(list);
    g.appendChild(card);
    host.appendChild(g);
  });
  const total = ALL_TASKS.length;
  const done = countDone(ALL_TASKS);
  const pct = total ? Math.round(done / total * 100) : 0;
  $('#workBar').style.width = pct + '%';
  $('#workPct').textContent = pct + '%';
  $('#workRemain').textContent = (total - done) + '건';
}

/* ── 비서현황 ─────────────────────────── */
function renderStatus() {
  const total = ALL_TASKS.length;
  const done = countDone(ALL_TASKS);
  const pct = total ? Math.round(done / total * 100) : 0;
  const C = 2 * Math.PI * 52;
  const ring = $('#ringFg');
  ring.style.strokeDasharray = C.toFixed(1);
  ring.style.strokeDashoffset = (C * (1 - pct / 100)).toFixed(1);
  $('#ringPct').textContent = pct + '%';
  const remain = total - done;
  $('#statusLine').textContent = remain === 0
    ? '오늘 챙길 일을 모두 마쳤어요. 수고하셨습니다!'
    : `남은 일 ${remain}건 · 오늘도 하나씩 정리해 볼게요.`;

  const host = $('#partStatus');
  host.innerHTML = '';
  PARTS.forEach(p => {
    const d = countDone(p.tasks);
    const pp = p.tasks.length ? Math.round(d / p.tasks.length * 100) : 0;
    const row = document.createElement('div');
    row.className = 'part-row';
    row.innerHTML = `<span class="p-emoji">${p.emoji}</span>
      <span class="p-name">${p.name}</span>
      <span class="p-pct">${pp}%</span>
      <span class="p-bar"><span style="width:${pp}%"></span></span>`;
    host.appendChild(row);
  });

  const sl = $('#scheduleList');
  sl.innerHTML = '';
  SCHEDULE.map(s => ({ ...s, diff: dayDiff(s.d) })).forEach(s => {
    const li = document.createElement('li');
    if (s.diff < 0) li.className = 'past';
    const [m, d] = s.d.split('-').slice(1);
    li.innerHTML = `<span class="s-date">${Number(m)}/${Number(d)}<span>${['일','월','화','수','목','금','토'][new Date(s.d + 'T00:00:00Z').getUTCDay()]}</span></span>
      <span class="s-body"><span class="s-title">${s.t}</span><br><span class="s-time">${s.s}</span></span>
      <span class="s-dday">${ddayLabel(s.diff)}</span>`;
    sl.appendChild(li);
  });
}

/* ── 파트 시트 ────────────────────────── */
function openSheet(partId) {
  const p = partById(partId);
  if (!p) return;
  $('#sheetEmoji').textContent = p.emoji;
  $('#sheetTitle').textContent = p.name;
  $('#sheetRole').textContent = p.role;
  const done = countDone(p.tasks);
  $('#sheetStatus').textContent = done === p.tasks.length
    ? `이 파트는 할 일을 모두 마쳤어요 (${done}/${p.tasks.length}).`
    : `할 일 ${p.tasks.length}건 중 ${done}건 완료 · ${p.tasks.length - done}건 남았어요.`;

  const list = $('#sheetTasks');
  list.innerHTML = '';
  p.tasks.forEach(t => list.appendChild(taskEl(t)));

  const cta = $('#sheetCta');
  cta.innerHTML = '';
  if (p.id === 'money') {
    const b = document.createElement('button');
    b.className = 'primary-btn wide';
    b.textContent = '💰 가계부 바로 열기';
    b.addEventListener('click', () => { closeSheet(); activateTab('budget'); });
    cta.appendChild(b);
  }

  const related = SCHEDULE.filter(s => {
    if (p.id === 'care' || p.id === 'board') return s.tag === '육아';
    if (p.id === 'cal') return s.tag === '일정' || s.tag === '가정';
    return false;
  }).slice(0, 4);
  const box = $('#sheetSchedule');
  if (related.length) {
    box.innerHTML = '<h4>관련 일정</h4><ul>' + related.map(s =>
      `<li><span class="sp-day">${fmtDate(s.d)}</span><span>${s.t}</span><span class="s-time">${s.s}</span></li>`
    ).join('') + '</ul>';
  } else {
    box.innerHTML = '';
  }

  $('#sheetBackdrop').hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeSheet() {
  $('#sheetBackdrop').hidden = true;
  document.body.style.overflow = '';
}

/* ── 메모 ─────────────────────────────── */
function nowStamp() {
  const now = new Date(Date.now() + KST_OFFSET);
  return `${String(now.getUTCMonth() + 1)}/${String(now.getUTCDate())} ${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')}`;
}
function renderMemo() {
  const box = $('#memoBox');
  const saved = store.read(LS.memo, null);
  if (saved && typeof saved.text === 'string') {
    box.value = saved.text;
    $('#memoSaved').textContent = saved.at ? `마지막 저장 ${saved.at}` : '저장됨';
  } else {
    box.value = '';
    $('#memoSaved').textContent = '아직 저장된 메모가 없어요';
  }
  const qm = $('#quickMemos');
  qm.innerHTML = '';
  QUICK_MEMOS.forEach(txt => {
    const b = document.createElement('button');
    b.textContent = '+ ' + txt;
    b.addEventListener('click', () => {
      const cur = box.value.trim();
      box.value = cur ? cur + '\n' + txt : txt;
      saveMemo();
      toast('메모에 추가했어요');
    });
    qm.appendChild(b);
  });
}
function saveMemo() {
  const box = $('#memoBox');
  const at = nowStamp();
  const ok = store.write(LS.memo, { text: box.value, at });
  $('#memoSaved').textContent = ok ? `마지막 저장 ${at}` : '저장 공간을 쓸 수 없어요';
}

/* ── 가계부 ───────────────────────────── */
const CATS = {
  expense: [
    { id: 'food', emoji: '🍚', label: '식비' },
    { id: 'child', emoji: '🐥', label: '육아/교육' },
    { id: 'living', emoji: '🛒', label: '생활/마트' },
    { id: 'transport', emoji: '🚗', label: '교통' },
    { id: 'medical', emoji: '🏥', label: '의료' },
    { id: 'fixed', emoji: '🏠', label: '고정비' },
    { id: 'etc', emoji: '🎁', label: '기타' }
  ],
  income: [
    { id: 'salary', emoji: '💼', label: '급여' },
    { id: 'side', emoji: '✨', label: '부수입' }
  ]
};
function catOf(kind, id) {
  const set = kind === 'income' ? CATS.income : CATS.expense;
  return set.find(c => c.id === id) || set[0];
}

const pad2 = n => String(n).padStart(2, '0');
const won = n => Number(n || 0).toLocaleString('ko-KR') + '원';
const mkey = (y, m) => `${y}-${pad2(m)}`;
const kstNow = () => new Date(Date.now() + KST_OFFSET);
const thisMonth = () => { const n = kstNow(); return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1 }; };
const todayISO = () => { const n = kstNow(); return `${n.getUTCFullYear()}-${pad2(n.getUTCMonth() + 1)}-${pad2(n.getUTCDate())}`; };

let budgetEntries = (() => {
  const v = store.read(LS.budget, []);
  if (!Array.isArray(v)) return [];
  return v.filter(e => e && typeof e.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && Number.isFinite(Number(e.amount)))
    .map(e => ({ id: String(e.id || ('e' + Math.random())), date: e.date, kind: e.kind === 'income' ? 'income' : 'expense',
      cat: String(e.cat || 'etc'), amount: Math.max(0, Math.round(Number(e.amount))), memo: String(e.memo || ''), at: Number(e.at) || 0 }));
})();
let monthBudgets = (() => {
  const v = store.read(LS.budgets, {});
  return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
})();

let viewMonth = thisMonth();
let addKind = 'expense';
let addCat = 'food';

function persistBudget() {
  return store.write(LS.budget, budgetEntries);
}
function monthEntries(key) {
  return budgetEntries.filter(e => e.date.slice(0, 7) === key);
}
function sumBy(list, kind) {
  return list.filter(e => (kind === 'income' ? e.kind === 'income' : e.kind !== 'income'))
    .reduce((s, e) => s + e.amount, 0);
}

function renderBudget() {
  const key = mkey(viewMonth.y, viewMonth.m);
  const list = monthEntries(key);
  const income = sumBy(list, 'income');
  const expense = sumBy(list, 'expense');

  $('#monthLabel').textContent = `${viewMonth.y}년 ${viewMonth.m}월`;
  $('#monthSub').textContent = list.length ? `${list.length}건 기록` : '기록 없음';
  $('#sumIncome').textContent = won(income);
  $('#sumExpense').textContent = won(expense);
  const bal = income - expense;
  $('#sumBalance').textContent = (bal < 0 ? '-' : '') + won(Math.abs(bal));
  $('#sumBalance').parentElement.classList.toggle('negative', bal < 0);

  // 예산
  const budget = Math.round(Number(monthBudgets[key])) || 0;
  const bar = $('#budgetBar');
  const barWrap = bar.parentElement;
  const pctEl = $('#budgetPct');
  const note = $('#budgetNote');
  if (budget > 0) {
    const pct = Math.round(expense / budget * 100);
    $('#budgetValue').textContent = won(budget);
    pctEl.textContent = pct + '%';
    bar.style.width = Math.min(100, Math.max(0, pct)) + '%';
    barWrap.classList.toggle('over', pct > 100);
    const remain = budget - expense;
    if (remain >= 0) {
      const cur = thisMonth();
      const isCurrent = cur.y === viewMonth.y && cur.m === viewMonth.m;
      const daysInMonth = new Date(Date.UTC(viewMonth.y, viewMonth.m, 0)).getUTCDate();
      const daysLeft = isCurrent ? Math.max(1, daysInMonth - kstNow().getUTCDate() + 1) : 0;
      note.textContent = isCurrent
        ? `${won(remain)} 남았어요 · 남은 ${daysLeft}일 하루 ${won(Math.round(remain / daysLeft))}씩`
        : `${won(remain)} 남았어요`;
      note.classList.remove('warn');
    } else {
      note.textContent = `예산보다 ${won(-remain)} 더 썼어요`;
      note.classList.add('warn');
    }
  } else {
    $('#budgetValue').textContent = '설정하기';
    pctEl.textContent = '';
    bar.style.width = '0%';
    barWrap.classList.remove('over');
    note.textContent = '예산을 눌러 이번 달 목표를 정해 보세요.';
    note.classList.remove('warn');
  }

  renderCatSummary(list);
  renderEntryList(list);
}

function renderCatSummary(list) {
  const host = $('#catSummary');
  const exp = list.filter(e => e.kind !== 'income');
  const total = exp.reduce((s, e) => s + e.amount, 0);
  $('#catTotal').textContent = total ? won(total) : '—';
  host.innerHTML = '';
  if (!total) {
    host.innerHTML = '<p class="cat-empty">이 달 지출이 아직 없어요.<br>위에서 첫 내역을 추가해 보세요.</p>';
    return;
  }
  const sums = {};
  exp.forEach(e => { sums[e.cat] = (sums[e.cat] || 0) + e.amount; });
  Object.entries(sums)
    .map(([id, amt]) => ({ c: catOf('expense', id), amt }))
    .sort((a, b) => b.amt - a.amt)
    .forEach(r => {
      const pct = Math.round(r.amt / total * 100);
      const row = document.createElement('div');
      row.className = 'cat-row';
      row.innerHTML = `<span class="cr-name"></span>
        <span class="cr-amt">${won(r.amt)}<span>${pct}%</span></span>
        <span class="cr-bar"><span style="width:${pct}%"></span></span>`;
      row.querySelector('.cr-name').textContent = `${r.c.emoji} ${r.c.label}`;
      host.appendChild(row);
    });
}

function renderEntryList(list) {
  const host = $('#entryList');
  host.innerHTML = '';
  $('#entryCount').textContent = list.length ? `${list.length}건` : '—';
  if (!list.length) {
    host.innerHTML = '<div class="entry-empty"><b>아직 기록이 없어요</b><span>위의 ‘빠른 내역 추가’에서<br>오늘 쓴 돈을 한 줄로 남겨 보세요.</span></div>';
    return;
  }
  const sorted = list.slice().sort((a, b) =>
    a.date === b.date ? (b.at || 0) - (a.at || 0) : (a.date < b.date ? 1 : -1));
  const dayExp = {};
  list.forEach(e => { if (e.kind !== 'income') dayExp[e.date] = (dayExp[e.date] || 0) + e.amount; });

  let lastDate = null;
  sorted.forEach(e => {
    if (e.date !== lastDate) {
      lastDate = e.date;
      const h = document.createElement('div');
      h.className = 'entry-day';
      const b = document.createElement('b');
      b.textContent = fmtDate(e.date);
      h.appendChild(b);
      if (dayExp[e.date]) {
        const s = document.createElement('span');
        s.className = 'ed-sum';
        s.textContent = '지출 ' + won(dayExp[e.date]);
        h.appendChild(s);
      }
      host.appendChild(h);
    }
    const c = catOf(e.kind, e.cat);
    const row = document.createElement('div');
    row.className = 'entry ' + (e.kind === 'income' ? 'income' : 'expense');
    row.dataset.id = e.id;
    row.innerHTML = `<span class="e-emoji">${c.emoji}</span>
      <span class="e-body"><span class="e-cat"></span>${e.memo ? '<span class="e-memo"></span>' : ''}</span>
      <span class="e-amt"></span>
      <button class="e-del" aria-label="내역 삭제">✕</button>`;
    row.querySelector('.e-cat').textContent = c.label;
    if (e.memo) row.querySelector('.e-memo').textContent = e.memo;
    row.querySelector('.e-amt').textContent = (e.kind === 'income' ? '+' : '-') + won(e.amount);
    row.querySelector('.e-del').addEventListener('click', () => deleteEntry(e.id));
    host.appendChild(row);
  });
}

function deleteEntry(id) {
  const idx = budgetEntries.findIndex(e => e.id === id);
  if (idx < 0) return;
  const removed = budgetEntries.splice(idx, 1)[0];
  if (!persistBudget()) {
    budgetEntries.splice(idx, 0, removed);
    toast('삭제하지 못했어요. 저장 공간을 확인해 주세요.');
    return;
  }
  renderBudget();
  toastAction('내역을 삭제했어요', '되돌리기', () => {
    budgetEntries.splice(Math.min(idx, budgetEntries.length), 0, removed);
    persistBudget();
    renderBudget();
  });
}

function toastAction(msg, actionLabel, onAction) {
  const el = $('#toast');
  el.innerHTML = '';
  el.appendChild(document.createTextNode(msg));
  const btn = document.createElement('button');
  btn.className = 'toast-btn';
  btn.textContent = actionLabel;
  btn.addEventListener('click', () => {
    el.classList.remove('show');
    clearTimeout(toast._t);
    onAction();
  });
  el.appendChild(btn);
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 4500);
}

function renderAddCats() {
  const host = $('#addCats');
  host.innerHTML = '';
  CATS[addKind].forEach(c => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cat-chip' + (c.id === addCat ? ' is-active' : '');
    b.dataset.cat = c.id;
    b.textContent = `${c.emoji} ${c.label}`;
    b.setAttribute('aria-pressed', String(c.id === addCat));
    b.addEventListener('click', () => { addCat = c.id; renderAddCats(); });
    host.appendChild(b);
  });
}

function setKind(kind) {
  addKind = kind === 'income' ? 'income' : 'expense';
  addCat = CATS[addKind][0].id;
  $$('#kindSeg .seg-btn').forEach(b => {
    const on = b.dataset.kind === addKind;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  renderAddCats();
}

function syncAddHint() {
  const v = $('#addDate').value;
  const hint = $('#addHint');
  if (!v) { hint.textContent = '날짜를 골라 주세요'; return; }
  hint.textContent = v === todayISO() ? '오늘' : fmtDate(v);
}

function shiftMonth(delta) {
  let y = viewMonth.y, m = viewMonth.m + delta;
  if (m < 1) { m = 12; y -= 1; }
  if (m > 12) { m = 1; y += 1; }
  viewMonth = { y, m };
  toggleBudgetEditor(false);
  renderBudget();
}

function addEntry() {
  const amountEl = $('#addAmount');
  const amount = Math.round(Number(String(amountEl.value).replace(/[^\d]/g, '')));
  const date = $('#addDate').value || todayISO();
  if (!amount || amount <= 0) { toast('금액을 입력해 주세요'); amountEl.focus(); return; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { toast('날짜를 다시 골라 주세요'); return; }
  const entry = {
    id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    date, kind: addKind, cat: addCat, amount,
    memo: $('#addMemo').value.trim().slice(0, 40),
    at: Date.now()
  };
  budgetEntries.push(entry);
  if (!persistBudget()) {
    budgetEntries.pop();
    toast('저장하지 못했어요. 저장 공간을 확인해 주세요.');
    return;
  }
  amountEl.value = '';
  $('#addMemo').value = '';
  const [y, m] = date.slice(0, 7).split('-').map(Number);
  viewMonth = { y, m };
  renderBudget();
  toast(`${won(amount)} ${addKind === 'income' ? '수입' : '지출'}을 기록했어요`);
}

function toggleBudgetEditor(show) {
  const ed = $('#budgetEditor');
  const open = show === undefined ? ed.hidden : show;
  ed.hidden = !open;
  $('#budgetEdit').setAttribute('aria-expanded', String(open));
  if (open) {
    const cur = Math.round(Number(monthBudgets[mkey(viewMonth.y, viewMonth.m)])) || 0;
    $('#budgetInput').value = cur ? String(cur) : '';
    setTimeout(() => { try { $('#budgetInput').focus(); } catch (e) {} }, 80);
  }
}

function saveBudget() {
  const key = mkey(viewMonth.y, viewMonth.m);
  const v = Math.round(Number(String($('#budgetInput').value).replace(/[^\d]/g, '')));
  if (!v || v <= 0) {
    delete monthBudgets[key];
    store.write(LS.budgets, monthBudgets);
    toggleBudgetEditor(false);
    renderBudget();
    toast('예산을 비웠어요');
    return;
  }
  monthBudgets[key] = v;
  if (!store.write(LS.budgets, monthBudgets)) { toast('저장 공간을 쓸 수 없어요'); return; }
  toggleBudgetEditor(false);
  renderBudget();
  toast(`${viewMonth.m}월 예산을 ${won(v)}으로 정했어요`);
}

function csvCell(v) {
  const s = String(v == null ? '' : v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function exportCsv() {
  const key = mkey(viewMonth.y, viewMonth.m);
  const rows = monthEntries(key).slice().sort((a, b) =>
    a.date === b.date ? (a.at || 0) - (b.at || 0) : (a.date < b.date ? -1 : 1));
  if (!rows.length) { toast('내보낼 내역이 없어요'); return; }
  const head = ['날짜', '구분', '카테고리', '금액', '메모'];
  const lines = [head.map(csvCell).join(',')].concat(rows.map(e => {
    const c = catOf(e.kind, e.cat);
    return [e.date, e.kind === 'income' ? '수입' : '지출', c.label, String(e.amount), e.memo || ''].map(csvCell).join(',');
  }));
  const blob = new Blob(['\uFEFF' + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `가계부_${key}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast('CSV 파일을 내려받았어요');
}

function setupBudget() {
  $('#monthPrev').addEventListener('click', () => shiftMonth(-1));
  $('#monthNext').addEventListener('click', () => shiftMonth(1));
  $$('#kindSeg .seg-btn').forEach(b => b.addEventListener('click', () => setKind(b.dataset.kind)));
  const dateEl = $('#addDate');
  dateEl.value = todayISO();
  dateEl.addEventListener('change', syncAddHint);
  $('#addSubmit').addEventListener('click', addEntry);
  $('#addAmount').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addEntry(); } });
  $('#addMemo').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addEntry(); } });
  $('#budgetEdit').addEventListener('click', () => toggleBudgetEditor());
  $('#budgetCancel').addEventListener('click', () => toggleBudgetEditor(false));
  $('#budgetSave').addEventListener('click', saveBudget);
  $('#budgetInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); saveBudget(); } });
  $('#csvBtn').addEventListener('click', exportCsv);
  setKind('expense');
  syncAddHint();
}

/* ── 탭 ───────────────────────────────── */
const TABS = ['map', 'meeting', 'work', 'status', 'budget', 'memo'];
function activateTab(name, push = true) {
  if (!TABS.includes(name)) name = 'map';
  $$('.tab').forEach(t => t.classList.toggle('is-active', t.dataset.tab === name));
  $$('.panel').forEach(p => p.classList.toggle('is-active', p.id === 'panel-' + name));
  if (push && location.hash.slice(1) !== name) history.replaceState(null, '', '#' + name);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ── 설치 안내 ────────────────────────── */
let deferredPrompt = null;
function setupInstall() {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const dismissed = store.read(LS.install, false);
  const bar = $('#installBar');
  if (isStandalone || dismissed) return;

  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const hint = $('#installHint');
  const btn = $('#installBtn');

  if (isIOS) {
    hint.textContent = '사파리 하단 공유 버튼 → 홈 화면에 추가';
    btn.style.display = 'none';
  } else {
    hint.textContent = '크롬 메뉴 ⋮ → 앱 설치 (또는 홈 화면에 추가)';
    btn.style.display = 'none';
  }
  setTimeout(() => { bar.hidden = false; }, 1600);

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    if (isIOS || store.read(LS.install, false)) return;
    btn.style.display = '';
    hint.textContent = '한 번 누르면 앱처럼 설치돼요';
  });
  btn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch (e) {}
    deferredPrompt = null;
    bar.hidden = true;
  });
  $('#installClose').addEventListener('click', () => {
    bar.hidden = true;
    store.write(LS.install, true);
  });
}

/* ── 렌더 총괄 ────────────────────────── */
function renderAll() {
  renderBadges();
  renderBrief();
  renderMeeting();
  renderWork();
  renderStatus();
  renderBudget();
  const sheetOpen = !$('#sheetBackdrop').hidden;
  if (sheetOpen) {
    const id = PARTS.find(p => p.name === $('#sheetTitle').textContent)?.id;
    if (id) {
      const p = partById(id);
      const done = countDone(p.tasks);
      $('#sheetStatus').textContent = done === p.tasks.length
        ? `이 파트는 할 일을 모두 마쳤어요 (${done}/${p.tasks.length}).`
        : `할 일 ${p.tasks.length}건 중 ${done}건 완료 · ${p.tasks.length - done}건 남았어요.`;
    }
  }
}

/* ── 초기화 ───────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  $$('.tab').forEach(t => t.addEventListener('click', () => activateTab(t.dataset.tab)));
  $$('[data-goto]').forEach(b => b.addEventListener('click', () => activateTab(b.dataset.goto)));

  // 움직임 토글
  const motionPill = $('#motionPill');
  const motionOn = store.read(LS.motion, true) !== false;
  const mapWrap = $('#mapWrap');
  const applyMotion = on => {
    mapWrap.classList.toggle('motion', on);
    motionPill.setAttribute('aria-pressed', String(on));
    motionPill.innerHTML = on ? '✨ 움직임 ON' : '✨ 움직임 OFF';
  };
  applyMotion(motionOn);
  motionPill.addEventListener('click', () => {
    const on = motionPill.getAttribute('aria-pressed') !== 'true';
    store.write(LS.motion, on);
    applyMotion(on);
  });

  // 시트
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#sheetBackdrop').addEventListener('click', e => { if (e.target.id === 'sheetBackdrop') closeSheet(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

  // 메모
  let memoTimer;
  $('#memoBox').addEventListener('input', () => {
    clearTimeout(memoTimer);
    memoTimer = setTimeout(saveMemo, 500);
  });
  $('#memoClear').addEventListener('click', () => {
    const box = $('#memoBox');
    if (!box.value) return;
    if (confirm('메모를 모두 지울까요? 되돌릴 수 없어요.')) {
      box.value = '';
      saveMemo();
      toast('메모를 비웠어요');
    }
  });
  $('#memoCopy').addEventListener('click', async () => {
    const text = $('#memoBox').value;
    if (!text) return toast('복사할 메모가 없어요');
    try {
      await navigator.clipboard.writeText(text);
      toast('메모를 복사했어요');
    } catch (e) {
      $('#memoBox').select();
      toast('길게 눌러 복사해 주세요');
    }
  });

  renderMemo();
  setupBudget();
  renderAll();
  activateTab(location.hash.slice(1) || 'map', false);
  setupInstall();
  window.addEventListener('hashchange', () => activateTab(location.hash.slice(1) || 'map', false));

  // 서비스 워커
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
});
