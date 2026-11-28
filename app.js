/* 수달 비서실 · 우리 집 대시보드
   - 체크 상태와 메모는 localStorage(이 기기)에만 저장됩니다.
   - 자료 기준일: 2026-11-28 */

const BASE_DATE = '2026-11-28';
const LS = { tasks: 'sudar.tasks.v1', memo: 'sudar.memo.v1', motion: 'sudar.motion.v1', install: 'sudar.installDismissed.v1' };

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
      { id: 'bd1', t: '12/14 견학 알림장 댓글 회신' },
      { id: 'bd2', t: '12/2 어린이집 신청 투표 참여' }
    ]
  },
  {
    id: 'care', emoji: '🐥', name: '가정/육아', role: '아이 · 살림 · 어린이집',
    x: 73, y: 70,
    tasks: [
      { id: 'ca1', t: '11/30 10:00 어린이집 미션 제출 (사진 + 한 줄 설명)' },
      { id: 'ca2', t: '11/29 생일 축하 준비 🎂' },
      { id: 'ca3', t: '견학 준비물 · 물과 간식 도시락통' },
      { id: 'ca4', t: '견학 준비물 · 긴팔 + 빨간 반팔' },
      { id: 'ca5', t: '견학 준비물 · 미끄럼 방지 양말' }
    ]
  },
  {
    id: 'cal', emoji: '📅', name: '일정스케줄', role: '가족 캘린더 · 12월 달력',
    x: 80, y: 50,
    tasks: [
      { id: 'cl1', t: '12/1 12:00 병원 예약 시간 확인' },
      { id: 'cl2', t: '12/13 12:00 드레스 맞춤 시간 체크' },
      { id: 'cl3', t: '가족 캘린더와 이 화면 일정 맞춰 보기' }
    ]
  },
  {
    id: 'money', emoji: '🛒', name: '가계부/쇼핑', role: '장보기 · 리뷰 · 고정지출',
    x: 52, y: 60,
    tasks: [
      { id: 'mn1', t: '리뷰 2건 쓰기 (12/16 · 12/24 마감)' },
      { id: 'mn2', t: '이번 주 장보기 목록 정리' },
      { id: 'mn3', t: '12월 고정 지출 정리' }
    ]
  },
  {
    id: 'lounge', emoji: '☕', name: '라운지', role: '쉬어 가는 자리 · 우리끼리',
    x: 55, y: 84,
    tasks: [
      { id: 'ln1', t: '이번 주 가족 영화 한 편 보기' },
      { id: 'ln2', t: '아이와 30분 산책' }
    ]
  }
];

const MEETING = [
  { id: 'm1', t: '12/6 행사 · 몇 시에 출발할지 정하기' },
  { id: 'm2', t: '12/14 견학 · 등원 시간과 준비물 담당 나누기' },
  { id: 'm3', t: '12월 생일 두 번 · 선물과 식사 어떻게 할지' },
  { id: 'm4', t: '연말 일정 · 친척 방문 순서 정하기' }
];

const SCHEDULE = [
  { d: '2026-11-29', t: '가족 생일 🎂', s: '하루 종일', tag: '가정' },
  { d: '2026-11-30', t: '어린이집 미션 제출 마감', s: '10:00 까지', tag: '육아' },
  { d: '2026-12-01', t: '병원 예약', s: '12:00', tag: '일정' },
  { d: '2026-12-02', t: '어린이집 신청 투표 마감', s: '하루 종일', tag: '육아' },
  { d: '2026-12-06', t: '가족 행사', s: '시간 미정', tag: '가정' },
  { d: '2026-12-12', t: '엄마 생일', s: '하루 종일', tag: '가정' },
  { d: '2026-12-13', t: '드레스 맞춤', s: '12:00', tag: '일정' },
  { d: '2026-12-14', t: '스포츠센터 견학', s: '09:30 ~ 15:00', tag: '육아' }
];

const QUICK_MEMOS = ['우유 · 계란 · 아이 간식', '12/6 출발 시간 확인', '견학 도시락통 챙기기', '리뷰 쓰기'];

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

/* ── 탭 ───────────────────────────────── */
const TABS = ['map', 'meeting', 'work', 'status', 'memo'];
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
