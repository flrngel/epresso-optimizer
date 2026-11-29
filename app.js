import { recommend } from './engine.js?v=c7cb70e';
import {
  state,
  saved,
  persist,
  reload,
  STORAGE_KEY,
  t,
  esc,
  uid,
  draft,
  contextKey,
  label,
  has,
} from './store.js';
import {
  machines,
  grinders,
  category,
  item,
  equipmentRow,
  basketChoice,
  setupView,
  pickerBody,
  choices,
  selectGear,
  customForm,
  saveCustom,
} from './equipment.js?v=bar-1';
import { tastes, icon, tasteArt } from './visuals.js';
import { shareURL, readShare, makeCard } from './share.js?v=bar-1';
const $ = (selector) => document.querySelector(selector);
const dialog = $('#sheet');
let tab = 'lab',
  sheetKind = '',
  pickerKey = '',
  journalFilter = 'all',
  noticeTimer,
  cardURL = '',
  shareSequence = 0,
  shared = null;
const tabs = () => ({
  lab: t('Calculator', '계산기'),
  journal: t('Journal', '기록'),
  gear: t('Setup', '장비'),
});
const findShot = (id) => state.shots.find((s) => s.id === id);
let lastTasteTap = -Infinity;
const desktop = matchMedia('(min-width: 880px)');
let keepDetailsOpen = desktop.matches;
let sheetBack = null;
let sheetTrigger = null;
let justFinishedId;
const tasteName = (taste) => tastes[taste][state.language][0];
const localTip = (shot) => (state.language === 'ko' && shot.tip?.ko ? shot.tip.ko : shot.tip);
const metricNames = () => ({
  dose: t('Dose in', '원두량'),
  yield: t('Yield out', '추출량'),
  time: t('Shot time', '추출 시간'),
  grind: t('Grind setting', '분쇄 눈금'),
});
const units = { dose: 'g', yield: 'g', time: 's', grind: '' };
const metricIcons = { dose: 'scale', yield: 'droplet', time: 'timer', grind: 'grinder' };
const shotNumber = (n) => '#' + String(n).padStart(2, '0');
const beanTitle = (s) => s.beanName || t('Espresso', '에스프레소');
function fmtDate(value, short = false) {
  return new Intl.DateTimeFormat(state.language, {
    month: 'short',
    day: 'numeric',
    ...(short ? {} : { hour: 'numeric', minute: '2-digit' }),
  }).format(new Date(value));
}
function stats(s) {
  return Object.entries(metricNames())
    .filter(([k]) => has(s[k]))
    .map(([k, v]) => `<span>${v} <b>${esc(s[k])}${units[k] ? ' ' + units[k] : ''}</b></span>`)
    .join('');
}
function ratio(d) {
  if (!(+d.dose > 0 && +d.yield > 0)) return '—';
  return '1 : ' + Number((d.yield / d.dose).toFixed(2));
}
function brand() {
  return `<img src="./assets/icon.svg" width="32" height="32" alt=""><span>Shotshift<span class="wordmark-dot">.</span></span>`;
}
function header() {
  const names = tabs();
  return `<div class="header-inner"><button class="brand" data-tab="lab" aria-label="${t('Shotshift calculator', 'Shotshift 계산기')}">${brand()}</button>
 <nav aria-label="${t('Navigation', '메뉴')}">${['lab', 'journal', 'gear'].map((k) => `<button data-tab="${k}" class="nav-item nav-${k}" ${tab === k ? 'aria-current="page"' : ''}>${icon({ lab: 'scale', journal: 'journal', gear: 'gear' }[k], 17)}<span>${names[k]}</span></button>`).join('')}
 <button type="button" class="icon-button preferences" data-act="menu" aria-label="${t('Preferences', '환경 설정')}">${icon('lab', 19)}</button></nav></div>`;
}

function optionsMenu() {
  sheet(
    t('Settings', '설정'),
    `<div class="settings-list">
  <button class="choice" data-act="language">${t('Language', '언어')}<b>${t('한국어', 'English')}</b></button>
  <button class="choice" data-act="method">${t('How suggestions work', '추천 근거')}${icon('right', 16)}</button></div>`,
    'menu',
  );
}
function nextRecipe(s) {
  const d = { fromId: s.id, prepared: true, measurementDraft: true };
  for (const k of ['dose', 'grind']) if (has(s[k])) d[k] = s[k];
  if (s.tip.kind === 'grind') {
    if (has(s.tip.value)) d.grind = s.tip.value;
    else delete d.grind;
  }
  const target = s.tip.field === 'yield' ? s.tip.value : s.tip.kind === 'yield' ? null : s.yield;
  if (has(target)) d.targetYield = target;
  return d;
}
function activeDraft() {
  const d = draft();
  if (d.measurementDraft) return d;
  const previous = findShot(d.pendingId) || findShot(d.fromId);
  if (!previous && !d.prepared) return d;
  // Older drafts and imported recipes prefilled the suggested cup weight.
  // Preserve a measured edit, but ask for confirmation of an inherited target.
  const migrated = previous
    ? { ...nextRecipe(previous), pendingId: d.pendingId }
    : { ...d, targetYield: d.yield, measurementDraft: true };
  if (!previous) delete migrated.yield;
  Object.assign(migrated, d.edited || {});
  if (d.edited) migrated.edited = d.edited;
  state.drafts[contextKey()] = migrated;
  persist();
  return migrated;
}

function changeProfile(edit) {
  const before = activeDraft(),
    oldKey = contextKey(),
    oldGrinder = state.grinderId;
  const fields = before.edited || (!before.fromId ? before : {});
  edit();
  const newKey = contextKey();
  if (oldKey !== newKey && !state.drafts[newKey]) {
    const carried = {};
    for (const key of Object.keys(metricNames())) {
      if (has(fields[key]) && (key !== 'grind' || !oldGrinder || state.grinderId === oldGrinder))
        carried[key] = fields[key];
    }
    state.drafts[newKey] = { ...carried, edited: { ...carried } };
    persist();
  }
}
function tasteButton(key, enabled) {
  return `<button name="taste" value="${key}" type="submit" class="taste-key" ${enabled ? '' : 'disabled'}>${tasteArt(key)}<span>${tasteName(key)}</span></button>`;
}
function tasteHint(d) {
  if (validOutput(d))
    return t('Choose a taste to get your next adjustment.', '맛을 고르면 다음 샷 목표가 나와요.');
  return has(d.yield)
    ? t('Use a yield between 0.1 and 1,000 g.', '추출량은 0.1~1,000 g 사이로 입력하세요.')
    : t('Enter the weight in your cup to continue.', '잔에 받은 추출량을 먼저 입력하세요.');
}
function tasteChoices(d) {
  const enabled = validOutput(d);
  return `<section class="taste-stage" aria-labelledby="taste-label"><h2 id="taste-label">${t('How did it taste?', '어떤 맛이었나요?')}</h2><p id="entry-help" aria-live="polite">${tasteHint(d)}</p>
 <div class="taste-keys">${['sour', 'balanced', 'bitter'].map((k) => tasteButton(k, enabled)).join('')}</div>
 <details class="more-tastes"><summary>${t('More tastes', '다른 맛 선택')}${icon('down', 15)}</summary><div class="taste-keys">${['weak', 'strong', 'mixed'].map((k) => tasteButton(k, enabled)).join('')}</div></details></section>`;
}
function shotDetails() {
  const m = item('machine');
  return `<aside class="workbench"><details class="shot-details surface" ${keepDetailsOpen ? 'open' : ''}><summary>
 <span class="bench-title">${icon('gear', 18)}${t('Beans & equipment', '원두와 장비')}</span>${icon('down', 16)}</summary>
 <div class="detail-body">${['bean', 'machine', 'grinder'].map((k) => equipmentRow(k)).join('')}${m && !['auto', 'capsule'].includes(m.brew) ? basketChoice() : ''}</div></details>
 ${state.shots.length ? `<button class="bench-history" data-tab="journal">${icon('journal', 17)}${t('Shot journal', '샷 기록')}<b>${state.shots.length}</b>${icon('right', 16)}</button>` : ''}</aside>`;
}

function numberText(v) {
  return Number.isFinite(Number(v)) ? String(Number(v)) : String(v);
}
function previousShot(s, d) {
  const tip = localTip(s),
    balanced = s.taste === 'balanced',
    field = s.tip.field;
  const numeric = field && has(s[field]) && has(s.tip.value);
  const unit = units[field] || t('setting', '눈금');
  const target = numeric
    ? `<div class="result-change"><span>${esc(numberText(s[field]))}<small>${unit}</small></span><i aria-hidden="true">→</i><strong>${esc(numberText(s.tip.value))}<small>${unit}</small></strong></div>`
    : '';
  return `<section class="result-ticket ${balanced ? 'finished' : ''}" id="result-ticket" tabindex="-1" aria-labelledby="result-title">
 <div class="ticket-cap"><b>${icon(balanced ? 'check' : 'target', 17)} ${balanced ? t('Recipe saved', '레시피 저장됨') : t('Next adjustment', '다음 샷 목표')}</b><span>${shotNumber(s.number)} · ${esc(tasteName(s.taste))}</span></div>
 <h2 id="result-title">${numeric ? esc(metricNames()[field]) : esc(tip.title)}</h2>${target}<p>${esc(tip.detail)}</p>
 ${balanced && stats(s) ? `<div class="stat-line">${stats(s)}</div>` : ''}
 <div class="ticket-actions"><button data-share="${s.id}">${icon('share', 16)} ${t('Share shot', '샷 공유')}</button>${d.pendingId === s.id ? `<button data-undo="${s.id}">${t('Undo entry', '기록 취소')}</button>` : ''}</div></section>`;
}
function meterField(d, key) {
  const required = key === 'yield',
    target = required && has(d.targetYield);
  const example = { dose: '18', yield: '36', time: '28' }[key];
  const placeholder = target
    ? t(`Goal ${d.targetYield}`, `목표 ${d.targetYield}`)
    : t(`e.g. ${example}`, `예: ${example}`);
  return `<label class="scale-cell"><span class="cell-label">${icon(metricIcons[key], 17)}<b>${esc(metricNames()[key])}</b>${required ? `<small>${t('Required', '필수')}</small>` : ''}</span>
 <span class="readout"><input data-metric="${key}" aria-label="${esc(metricNames()[key])}" ${required ? 'required' : ''} type="number" inputmode="decimal" enterkeyhint="${key === 'time' ? 'done' : 'next'}" min="0.1" max="1000" step="any" autocomplete="off" value="${esc(d[key])}" placeholder="${esc(placeholder)}"><span>${units[key]}</span></span></label>`;
}

function validOutput(d) {
  const n = Number(d.yield);
  return Number.isFinite(n) && n >= 0.1 && n <= 1000;
}
function ratioPosition(d) {
  if (!(Number(d.dose) > 0 && Number(d.yield) > 0)) return null;
  return Math.max(0, Math.min(100, ((Number(d.yield) / Number(d.dose) - 1) * 100) / 3));
}
function meanFlow(d) {
  return validOutput(d) && Number(d.time) > 0 ? (Number(d.yield) / Number(d.time)).toFixed(2) + ' g/s' : '—';
}
function ratioScale(d) {
  const pos = ratioPosition(d);
  return `<div class="scale-ratio"><div class="ratio-value"><span>${t('Brew ratio', '추출 비율')}</span><output data-ratio>${ratio(d)}</output></div>
    <div class="ruler" aria-hidden="true"><div class="rule-ticks"><i data-marker ${pos === null ? 'hidden' : `style="left:${pos}%"`}></i></div><div class="tick-labels"><span>1:1</span><span>1:2</span><span>1:3</span><span>1:4</span></div></div><div class="flow-value"><span>${t('Avg. flow', '평균 유량')}</span><output data-flow>${meanFlow(d)}</output></div></div>`;
}
function grindEntry(d) {
  const m = item('machine'),
    g = item('grinder');
  if (m?.brew === 'capsule' || (m?.fixedGrinder && !g)) return '';
  const stepped = g?.type === 'stepped' && [g.min, g.max, g.step].every(Number.isFinite) && g.step > 0;
  const attrs = stepped
    ? `type="number" inputmode="decimal" min="${g.min}" max="${g.max}" step="${g.step}"`
    : 'type="text" maxlength="24"';
  return `<label class="grind-line">${icon('grinder', 17)}<span>${metricNames().grind}</span><input ${attrs} data-metric="grind" aria-label="${metricNames().grind}" enterkeyhint="done" autocomplete="off" value="${esc(d.grind)}" placeholder="${t('Optional', '선택 입력')}"></label>`;
}
function meter(d) {
  const capsule = item('machine')?.brew === 'capsule';
  const fields = capsule ? ['yield', 'time'] : ['yield', 'dose', 'time'];
  return `<section class="scale-panel" aria-labelledby="measure-title"><div class="scale-bar"><h2 id="measure-title">${t('Shot measurements', '추출 수치')}</h2><span>${t('Shot', '샷')} ${shotNumber(nextNumber())}</span></div>
 <div class="scale-cells" style="--cells:${fields.length}">${fields.map((k) => meterField(d, k)).join('')}</div>
 ${has(d.targetYield) ? `<button class="confirm-yield" type="button" data-actual="${esc(d.targetYield)}" ${has(d.yield) ? 'hidden' : ''}>${icon('check', 16)}${t(`I measured ${d.targetYield} g`, `${d.targetYield} g 그대로 나왔어요`)}</button>` : ''}
 ${capsule ? '' : ratioScale(d)}
 ${grindEntry(d)}</section>`;
}
function lab() {
  const d = activeDraft(),
    previous = findShot(d.fromId);
  const finished = previous?.taste === 'balanced' && justFinishedId === previous.id;
  return `<article class="calculator" id="taste-panel" tabindex="-1"><header class="page-title"><h1>${t('Shot calculator', '샷 계산기')}</h1>
 <p>${previous ? t('Continue from your last shot.', '지난 샷에서 이어서 조정하세요.') : t('Measure your espresso, then choose its taste.', '방금 뽑은 샷의 수치를 넣고 맛을 고르세요.')}</p></header>
 <div class="work-layout"><div class="work-main">${previous ? previousShot(previous, d) : ''}${
   finished
     ? `<button class="primary new-measure" data-act="another">${icon('plus', 17)}${t('Measure another shot', '다음 샷 측정하기')}</button>`
     : `<form id="measure-form" class="surface">${meter(d)}${tasteChoices(d)}</form>`
 }</div>${shotDetails()}</div></article>`;
}

function nextNumber() {
  return (state.shots.at(-1)?.number || 0) + 1;
}

function timelineRow(s) {
  const measures = [has(s.dose) ? `${esc(s.dose)} g` : null, has(s.yield) ? `${esc(s.yield)} g` : null]
    .filter(Boolean)
    .join(' → ');
  return `<button class="journal-row" data-detail="${s.id}">${tasteArt(s.taste)}<span class="row-copy"><strong>${s.beanName ? esc(s.beanName) : t('Espresso', '에스프레소')} <small>${shotNumber(s.number)}</small></strong><span>${esc(tasteName(s.taste))}<i>·</i>${new Intl.DateTimeFormat(state.language, { hour: 'numeric', minute: '2-digit' }).format(new Date(s.createdAt))}</span></span>
 <span class="row-metrics">${measures}${has(s.time) ? `<small>${esc(s.time)} s</small>` : ''}</span>${icon('right', 16)}</button>`;
}
function journal() {
  const shots = [...state.shots].reverse(),
    refs = new Map(shots.map((s) => [s.beanId, beanTitle(s)]));
  if (!refs.has(journalFilter)) journalFilter = 'all';
  const filtered = journalFilter === 'all' ? shots : shots.filter((s) => s.beanId === journalFilter);
  const groups = new Map();
  for (const s of filtered) {
    const day = new Intl.DateTimeFormat(state.language, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(s.createdAt));
    if (!groups.has(day)) groups.set(day, []);
    groups.get(day).push(s);
  }
  return `<header class="page-title"><h1>${t('Shot journal', '샷 기록')}</h1><p>${t('Revisit a recipe or continue dialing in.', '기록한 레시피를 열어 다시 추출하거나 조정을 이어가세요.')}</p></header>
 ${shots.length ? `<div class="journal-tools"><b>${t(`${filtered.length} ${filtered.length === 1 ? 'shot' : 'shots'}`, `총 ${filtered.length}잔`)}</b>${refs.size > 1 ? `<label class="filter-label">${t('Beans', '원두')}<select id="journal-filter"><option value="all">${t('All beans', '전체')}</option>${[...refs].map(([id, n]) => `<option value="${esc(id)}" ${id === journalFilter ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : ''}</div>` : ''}
 ${
   filtered.length
     ? [...groups]
         .map(
           ([day, items]) =>
             `<section class="journal-day"><h2>${esc(day)}</h2><div class="surface history-box">${items.map(timelineRow).join('')}</div></section>`,
         )
         .join('')
     : `<section class="surface no-shots">${icon('journal', 32)}<h2>${t('Your journal is empty', '아직 기록한 샷이 없어요')}</h2><p>${t('Enter the weight in your cup and choose a taste to save your first shot.', '추출량을 입력하고 맛을 고르면 첫 샷이 여기에 저장돼요.')}</p><button class="primary" data-tab="lab">${t('Log my first shot', '첫 샷 입력하기')}</button></section>`
 }`;
}

function render() {
  document.documentElement.lang = state.language;
  $('#top').innerHTML = header();
  $('#main').dataset.view = tab;
  $('#main').innerHTML = tab === 'lab' ? lab() : tab === 'gear' ? setupView() : journal();
  $('#footer').textContent = saved
    ? ''
    : t(
        'Browser storage unavailable. Shots last for this session.',
        '저장 공간이 없어 기록은 현재 세션에만 남아요.',
      );
}
function notify(msg) {
  clearTimeout(noticeTimer);
  $('#notice').textContent = msg;
  $('#notice').classList.add('visible');
  noticeTimer = setTimeout(() => $('#notice').classList.remove('visible'), 3100);
}
function go(where, scroll = true) {
  if (!Object.hasOwn(tabs(), where)) return;
  closeSheet();
  const url = location.pathname + location.search + (where === 'lab' ? '' : '#' + where);
  if (location.pathname + location.search + location.hash !== url) history.pushState(null, '', url);
  tab = where;
  keepDetailsOpen = desktop.matches;
  render();
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
}
function logShot(taste) {
  if (!Object.hasOwn(tastes, taste) || performance.now() - lastTasteTap < 500) return;
  const form = $('#measure-form');
  if (!form || !form.reportValidity()) return;
  const d = activeDraft();
  if (!validOutput(d)) return;
  const shot = {
    id: uid(),
    number: nextNumber(),
    createdAt: new Date().toISOString(),
    taste,
    machineId: state.machineId,
    grinderId: state.grinderId,
    beanId: state.beanId,
    basket: state.basket,
    machineName: label(item('machine')),
    grinderName: label(item('grinder')),
    beanName: item('bean')?.name || '',
    previousShotId: d.fromId || null,
    previousPendingId: d.pendingId || null,
  };
  for (const k of Object.keys(metricNames())) if (has(d[k])) shot[k] = k === 'grind' ? d[k] : Number(d[k]);
  shot.tip = recommend(shot, { machine: item('machine'), grinder: item('grinder'), history: state.shots });
  state.shots.push(shot);
  state.drafts[contextKey()] = { ...nextRecipe(shot), pendingId: shot.id };
  justFinishedId = taste === 'balanced' ? shot.id : null;
  lastTasteTap = performance.now();
  keepDetailsOpen = desktop.matches;
  persist();
  render();
  focusResult();
  if (!saved)
    notify(t('Storage unavailable. Saved for this session.', '이 기록은 현재 세션에서만 유지돼요.'));
}

function focusResult() {
  const panel = $('#result-ticket') || $('#taste-panel');
  if (panel) {
    panel.tabIndex = -1;
    panel.focus({ preventScroll: true });
    if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: 'start' });
  }
}
function prepare(s) {
  if (!s) return;
  for (const key of ['machineId', 'grinderId', 'beanId', 'basket']) state[key] = s[key];
  state.baskets[s.machineId] = s.basket;
  justFinishedId = null;
  state.drafts[contextKey()] = nextRecipe(s);
  persist();
  go('lab');
  focusResult();
}
function undo(id) {
  if (activeDraft().pendingId !== id) return;
  const idx = state.shots.findIndex((s) => s.id === id);
  if (idx < 0) return;
  const [s] = state.shots.splice(idx, 1);
  const d = {};
  const previous = findShot(s.previousShotId);
  if (previous) Object.assign(d, { fromId: previous.id, pendingId: s.previousPendingId, prepared: true });
  for (const k of Object.keys(metricNames())) if (has(s[k])) d[k] = s[k];
  d.measurementDraft = true;
  state.drafts[contextKey()] = d;
  lastTasteTap = -Infinity;
  keepDetailsOpen = desktop.matches;
  persist();
  render();
  focusResult();
}

function closeSheet() {
  if (dialog.open) dialog.close();
}
function sheet(title, body, kind, back = null) {
  if (!dialog.open) {
    const trigger = document.activeElement;
    sheetTrigger = trigger?.closest('button') || null;
  }
  sheetBack = back;
  sheetKind = kind;
  dialog.dataset.kind = kind;
  $('#sheet-content').innerHTML =
    `<div class="sheet-head">${back ? `<button class="icon-button" aria-label="${t('Back', '뒤로')}" data-act="sheet-back">${icon('back', 18)}</button>` : ''}<h2 id="sheet-title">${title}</h2><button class="icon-button" aria-label="${t('Close', '닫기')}" data-act="close">${icon('close', 20)}</button></div>${body}`;
  if (!dialog.open) dialog.showModal();
  const initial =
    kind === 'pick'
      ? $('#catalog-search')
      : kind === 'custom'
        ? dialog.querySelector('[name=name]')
        : $('#sheet-title');
  if (initial) {
    if (initial.tagName === 'H2') initial.tabIndex = -1;
    initial.focus({ preventScroll: true });
  }
  dialog.scrollTop = 0;
}

function detail(id) {
  const s = findShot(id);
  if (!s) return;
  const tip = localTip(s);
  sheet(
    `${t('Shot', '샷')} ${shotNumber(s.number)}`,
    `<div class="detail-taste">${tasteArt(s.taste)}<div><b>${tasteName(s.taste)}</b><small>${fmtDate(s.createdAt)}</small></div></div>
    <h3>${esc(beanTitle(s))}</h3><p class="sheet-note">${esc([s.machineName, s.grinderName].filter(Boolean).join(' · '))}</p><div class="stat-line">${stats(s)}</div>
    <div class="saved-tip"><div class="kicker">${t('Next move', '다음 샷에서')}</div><h3>${esc(tip.title)}</h3><p>${esc(tip.detail)}</p></div>
    <div class="result-actions"><button class="primary" data-next="${id}">${t('Use next recipe', '다음 레시피 사용')}</button><button class="soft" data-share="${id}">${icon('share', 16)} ${t('Share', '공유')}</button></div>`,
    'detail',
  );
}
function releaseImage() {
  if (cardURL) URL.revokeObjectURL(cardURL);
  cardURL = '';
}
let shareBlob;
async function shareSheet(id) {
  const back = dialog.open && sheetKind === 'detail' ? () => detail(id) : null;
  const s = findShot(id);
  if (!s) return;
  const seq = ++shareSequence;
  releaseImage();
  shareBlob = null;
  sheet(
    t('Share this shot', '이 샷 공유하기'),
    `<div class="share-layout"><div id="card-preview" class="card-preview">${icon('image', 30)}</div><div><h3>${esc(beanTitle(s))}</h3><p>${t('A vertical shot card for your story, or a link to this recipe.', '스토리용 세로 카드나 레시피 링크로 공유하세요.')}</p>
    <button class="primary full" id="share-image" data-image="${id}" disabled>${icon('image', 17)} ${t('Share image', '이미지 공유')}</button><button class="soft full" data-copy="${id}">${icon('link', 17)} ${t('Copy recipe link', '레시피 링크 복사')}</button></div></div>`,
    'share',
    back,
  );
  try {
    const blob = await makeCard(s);
    if (seq !== shareSequence || !dialog.open || sheetKind !== 'share') return;
    cardURL = URL.createObjectURL(blob);
    shareBlob = blob;
    $('#card-preview').innerHTML =
      `<img src="${cardURL}" alt="${t('Shot card preview', '샷 카드 미리보기')}">`;
    const btn = $('#share-image');
    btn.disabled = false;
    if (!canShareFile()) btn.innerHTML = icon('image', 17) + t(' Save image', ' 이미지 저장');
  } catch {
    if (seq === shareSequence && sheetKind === 'share' && dialog.open)
      $('#card-preview').textContent = t(
        'Image unavailable. The recipe link is ready.',
        '이미지를 만들 수 없어요. 링크로 공유할 수 있어요.',
      );
  }
}
const cardFile = () => new File([shareBlob], 'shotshift-espresso.png', { type: 'image/png' });
const canShareFile = () => !!(shareBlob && navigator.canShare?.({ files: [cardFile()] }));
function downloadImage() {
  const a = document.createElement('a');
  a.download = 'shotshift-espresso.png';
  a.href = cardURL;
  a.click();
}
async function sendImage() {
  if (!cardURL) return;
  if (canShareFile()) {
    try {
      await navigator.share({ files: [cardFile()] });
    } catch (e) {
      if (e.name !== 'AbortError') downloadImage();
    }
  } else downloadImage();
}
async function copyLink(id) {
  const s = findShot(id);
  if (!s) return;
  const url = shareURL(s);
  try {
    await navigator.clipboard.writeText(url);
    const b = dialog.querySelector('[data-copy]');
    if (b) b.textContent = t('Link copied ✓', '링크 복사됨 ✓');
  } catch {
    sheet(
      t('Recipe link', '레시피 링크'),
      `<input class="copy-input" aria-label="${t('Recipe link', '레시피 링크')}" readonly value="${esc(url)}">`,
      'copy',
      () => shareSheet(id),
    );
    $('.copy-input').select();
  }
}
function sharedView() {
  shared = readShare();
  if (!shared) return;
  const hasRecipe =
    has(shared.dose) ||
    has(shared.yield) ||
    (shared.grinderId && shared.grinderId === state.grinderId && has(shared.grind));
  sheet(
    t('Shared shot', '공유받은 샷'),
    `<div class="detail-taste">${tasteArt(shared.taste)}<b>${tasteName(shared.taste)}</b></div><h3>${esc(beanTitle(shared))}</h3><p>${esc([shared.machineName, shared.grinderName].filter(Boolean).join(' · '))}</p><div class="stat-line">${stats(shared)}</div>${shared.next ? `<div class="saved-tip"><div class="kicker">${t('Their next shot', '공유한 사람의 다음 샷')}</div><h3>${esc(t(shared.next, shared.nextKo || shared.next))}</h3></div>` : ''}${hasRecipe ? `<p class="sheet-note">${t('Bring the recipe into your lab. The grind setting carries over when your grinder matches.', '레시피를 내 장비로 가져와요. 같은 그라인더를 쓰면 분쇄 눈금도 적용돼요.')}</p>` : ''}<button class="primary full" data-act="shared-start">${hasRecipe ? t('Try this recipe', '내 장비로 이 레시피 써보기') : t('Dial in my own shot', '내 샷 조절하기')}</button>`,
    'shared',
  );
}
function startShared() {
  if (
    shared &&
    (has(shared.dose) ||
      has(shared.yield) ||
      (shared.grinderId && shared.grinderId === state.grinderId && has(shared.grind)))
  ) {
    if (shared.beanName) {
      let bean = state.beans.find((b) => b.name === shared.beanName);
      if (!bean) {
        bean = { id: uid(), name: shared.beanName, roast: 'unknown' };
        state.beans.push(bean);
      }
      state.beanId = bean.id;
    }
    const d = { prepared: true };
    for (const key of ['dose', 'yield']) if (has(shared[key])) d[key] = shared[key];
    if (shared.grinderId && shared.grinderId === state.grinderId && has(shared.grind)) d.grind = shared.grind;
    state.drafts[contextKey()] = d;
    persist();
  }
  closeSheet();
  history.replaceState(null, '', location.pathname + location.search);
  go('lab');
  shared = null;
}
function method() {
  sheet(
    t('How Shotshift works', 'Shotshift의 추천 기준'),
    `<p>${t('Your taste sets the goal. We change one control at a time and check earlier shots from the same bean, gear and basket. If one yield was sour and another bitter, we can try a weight between them.', '기준은 내 입맛이에요. 같은 원두·장비·바스켓에서 기록한 샷을 비교해 한 가지씩 조정해요. 두 추출량에서 각각 시고 썼다면 그 사이의 무게를 시도해요.')}</p><p>${t('Time helps interpret conventional shots. Grinder numbers use the selected model’s dial. Known pressurized baskets, automatic machines and capsules have separate rules.', '시간은 일반적인 샷의 흐름을 해석하는 데 써요. 눈금은 선택한 그라인더 기준이에요. 가압 바스켓, 전자동 머신, 캡슐에는 별도 규칙을 적용해요.')}</p>
    <div class="saved-tip"><b>${machines.length} ${t('machine profiles', '개 머신 프로필')} · ${grinders.length} ${t('grinder profiles', '개 그라인더 프로필')}</b><p>${t('Open model details in Setup for the manufacturer’s guide.', '내 장비에서 모델별 출처를 열 수 있어요.')}</p></div><a class="source" href="https://github.com/flrngel/epresso-optimizer/blob/main/RESEARCH.md" target="_blank" rel="noopener noreferrer">${t('Read research and assumptions', '조사 자료와 계산 기준 보기')} ${icon('external', 15)}</a>`,
    'method',
    dialog.open && sheetKind === 'menu' ? optionsMenu : null,
  );
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const a = b.dataset;
  if (a.tab) go(a.tab);
  else if (a.act === 'another') {
    justFinishedId = null;
    render();
    $('#measure-form input')?.focus();
  } else if (a.actual) {
    const input = $('[data-metric="yield"]');
    input.value = a.actual;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    $('.taste-key')?.focus({ preventScroll: true });
  } else if (a.pick) {
    pickerKey = a.pick;
    keepDetailsOpen = !!$('.shot-details')?.open;
    if (a.pick === 'bean' && !state.beans.length)
      sheet(t('Add beans', '원두 추가'), customForm('bean'), 'custom');
    else sheet(category(a.pick), pickerBody(a.pick), 'pick');
  } else if (a.set) {
    changeProfile(() => selectGear(a.set, a.id));
    closeSheet();
    render();
  } else if (a.new) {
    sheet(
      a.new === 'bean' ? t('Add beans', '원두 추가') : t('Add your model', '내 모델 등록'),
      customForm(a.new),
      'custom',
      () => sheet(category(a.new), pickerBody(a.new), 'pick'),
    );
  } else if (a.next) prepare(findShot(a.next));
  else if (a.undo) undo(a.undo);
  else if (a.detail) detail(a.detail);
  else if (a.share) shareSheet(a.share);
  else if (a.copy) copyLink(a.copy);
  else if (a.image) sendImage();
  else if (a.act === 'menu') optionsMenu();
  else if (a.act === 'sheet-back') sheetBack?.();
  else if (a.act === 'close') closeSheet();
  else if (a.act === 'method') method();
  else if (a.act === 'shared-start') startShared();
  else if (a.act === 'language') {
    closeSheet();
    state.language = t('ko', 'en');
    persist();
    render();
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'basket') {
    keepDetailsOpen = !!$('.shot-details')?.open;
    changeProfile(() => {
      state.basket = e.target.value;
      state.baskets[state.machineId] = state.basket;
      persist();
    });
    render();
  }
  if (e.target.id === 'journal-filter') {
    journalFilter = e.target.value;
    render();
  }
  if (e.target.name === 'type' && $('#numeric-scale'))
    $('#numeric-scale').hidden = e.target.value !== 'stepped';
});
document.addEventListener('input', (e) => {
  const input = e.target,
    key = input.dataset.metric;
  if (input.form?.id === 'custom-form') for (const el of input.form.elements) el.setCustomValidity?.('');
  if (input.id === 'catalog-search') $('#choices').innerHTML = choices(pickerKey, input.value);
  if (key) {
    const d = activeDraft();
    d[key] = input.value;
    (d.edited ??= {})[key] = input.value;
    persist();
    syncReadings(d);
  }
});
function syncReadings(d) {
  const ratioText = $('[data-ratio]'),
    marker = $('[data-marker]');
  if (ratioText) ratioText.textContent = ratio(d);
  const flow = $('[data-flow]');
  if (flow) flow.textContent = meanFlow(d);
  if (marker) {
    const pos = ratioPosition(d);
    marker.hidden = pos === null;
    if (pos !== null) marker.style.left = pos + '%';
  }
  const enabled = validOutput(d);
  for (const key of document.querySelectorAll('.taste-key')) key.disabled = !enabled;
  const help = $('#entry-help');
  if (help && help.textContent !== tasteHint(d)) help.textContent = tasteHint(d);
  const confirm = $('[data-actual]');
  if (confirm) confirm.hidden = has(d.yield);
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || !e.target.matches('#measure-form input')) return;
  e.preventDefault();
  if (!e.target.reportValidity()) return;
  const inputs = [...document.querySelectorAll('.scale-cell input')],
    idx = inputs.indexOf(e.target);
  if (idx >= 0 && idx < inputs.length - 1) inputs[idx + 1].focus();
  else if (!validOutput(activeDraft())) $('[data-metric="yield"]').focus();
  else {
    e.target.blur();
    $('.taste-key')?.focus({ preventScroll: true });
  }
});

document.addEventListener('submit', (e) => {
  if (e.target.id === 'measure-form') {
    e.preventDefault();
    if (e.submitter?.name === 'taste') logShot(e.submitter.value);
    return;
  }
  if (e.target.id !== 'custom-form') return;
  e.preventDefault();
  let selected = false;
  changeProfile(() => {
    selected = saveCustom(e.target.dataset.kind, e.target);
  });
  if (selected) {
    closeSheet();
    render();
  }
});
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      closeSheet();
  }
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  if (sheetKind === 'shared' && location.hash.startsWith('#shot?'))
    history.replaceState(null, '', location.pathname + location.search);
  shareSequence++;
  releaseImage();
  shareBlob = null;
  sheetKind = '';
  sheetBack = null;
  if (sheetTrigger && !sheetTrigger.isConnected) {
    const previous = sheetTrigger.dataset,
      key = ['pick', 'detail', 'share', 'act', 'tab'].find((k) => previous[k]);
    if (key)
      document.querySelector(`[data-${key}="${CSS.escape(previous[key])}"]`)?.focus({ preventScroll: true });
  }
  sheetTrigger = null;
});
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) {
    reload();
    closeSheet();
    render();
  }
});
function restoreLocation() {
  closeSheet();
  tab = location.hash === '#journal' ? 'journal' : location.hash === '#gear' ? 'gear' : 'lab';
  keepDetailsOpen = desktop.matches;
  render();
  sharedView();
  if (!dialog.open) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', restoreLocation);
desktop.addEventListener('change', () => {
  keepDetailsOpen = desktop.matches;
  const panel = $('.shot-details');
  if (panel) panel.open = keepDetailsOpen;
});
restoreLocation();
