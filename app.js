import { recommend } from './engine.js';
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
  gearName,
  setupView,
  pickerBody,
  choices,
  selectGear,
  customForm,
  saveCustom,
} from './equipment.js';
import { tastes, icon, tasteArt } from './visuals.js';
import { shareURL, readShare, makeCard } from './share.js';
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
  lab: t('Dial-in lab', '샷 조절'),
  journal: t('Journal', '샷 기록'),
  gear: t('My setup', '내 장비'),
});
const findShot = (id) => state.shots.find((s) => s.id === id);
const pending = () => findShot(draft().pendingId);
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
const beanTitle = (s) => s.beanName || t('Unnamed beans', '이름 없는 원두');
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
  return `<div class="header-inner"><button class="brand" data-tab="lab" aria-label="Shotshift">${brand()}</button>
    <nav aria-label="${t('Main navigation', '메인 메뉴')}">${Object.entries(tabs())
      .map(
        ([id, name]) =>
          `<button data-tab="${id}" ${tab === id ? 'aria-current="page"' : ''}>${icon(id, 17)}<span>${name}</span></button>`,
      )
      .join('')}</nav>
    <button class="language" data-act="language" aria-label="${t('Switch to Korean', 'Switch to English')}">${icon('globe', 16)} ${t('EN', '한국어')}</button></div>`;
}
function hero() {
  return `<section class="hero"><div class="hero-photo"></div><div class="hero-copy">
    <div class="eyebrow hero-label"><span class="signal"><i></i><i></i><i></i><i></i></span>${t('ESPRESSO DIAL-IN LAB', '에스프레소 다이얼인 랩')}</div>
    <h1>${t('Dial in your <em>shot.</em>', '내 입맛에 맞는 <em>한 잔.</em>')}</h1>
    <p>${t('Taste your espresso. Get one adjustment for your next pull.', '에스프레소를 맛보세요. 다음 샷에서 바꿀 한 가지를 찾아드려요.')}</p></div></section>`;
}
function contextStrip() {
  return `<div class="context-strip"><button data-pick="bean">${icon('bean', 18)}<span>${esc(item('bean')?.name || t('Choose beans', '원두 선택'))}</span>${icon('down', 13)}</button><i></i><button data-tab="gear">${icon('machine', 18)}<span>${esc(item('machine')?.name || t('Choose setup', '장비 선택'))}</span>${icon('down', 13)}</button></div>`;
}
function tastePanel() {
  const current = pending();
  if (current) return resultPanel(current);
  const from = findShot(draft().fromId);
  return `<section class="panel taste-panel" id="taste-panel"><div class="panel-top"><div class="eyebrow"><span class="eyeline"></span>${t('TASTE CHECK', '테이스팅')}</div><span class="serial">${t('SHOT', '샷')} ${shotNumber(nextNumber())}</span></div>
    <h2>${t('How did it taste?', '어떤 맛이었나요?')}</h2><p class="panel-desc">${t('Tap a taste to log this shot and get your next move.', '맛을 누르면 샷이 기록되고, 다음에 바꿀 값이 나와요.')}</p>
    ${from ? `<div class="carry-tip">${icon('target', 16)}<span>${t('For this pull', '이번 샷 목표')} <b>${esc(localTip(from).title)}</b></span></div>` : ''}
    <button class="mobile-recipe" data-act="recipe">${icon('lab', 15)} ${t('Shot numbers', '추출 수치')} <span>${has(draft().dose) || has(draft().yield) ? esc(ratio(draft())) : t('Optional', '선택')}</span>${icon('right', 13)}</button>
    <div class="taste-grid">${Object.entries(tastes)
      .map(
        ([k, v]) =>
          `<button class="taste" data-taste="${k}">${tasteArt(k)}<strong>${v[state.language][0]}</strong><small>${v[state.language][1]}</small></button>`,
      )
      .join('')}</div>
    </section>`;
}
function nextNumber() {
  return (state.shots.at(-1)?.number || 0) + 1;
}
function resultPanel(s) {
  const r = localTip(s),
    hold = s.tip.kind === 'hold';
  return `<section class="panel result-panel" id="taste-panel" aria-live="polite"><div class="panel-top"><div class="eyebrow"><span class="eyeline"></span>${hold ? t('DIALED IN', '레시피 완성') : t('YOUR NEXT MOVE', '다음 샷에서')}</div><span class="serial">${t('SHOT', '샷')} ${shotNumber(s.number)}</span></div>
    <div class="result-taste">${tasteArt(s.taste)}<span>${t('Logged as', '기록한 맛')} <b>${tasteName(s.taste)}</b></span></div>
    <h2>${esc(r.title)}</h2><p class="result-detail">${esc(r.detail)}</p>
    ${has(s.tip.value) && s.tip.field && has(s[s.tip.field]) ? `<div class="change"><span>${metricNames()[s.tip.field]}</span><del>${esc(s[s.tip.field])}</del><span aria-hidden="true">→</span><strong>${esc(s.tip.value)} ${units[s.tip.field]}</strong></div>` : ''}
    <div class="result-actions"><button class="primary" data-next="${s.id}">${icon(hold ? 'cup' : 'lab', 18)} ${hold ? t('Use this recipe', '이 레시피로 추출') : t('Prepare next shot', '다음 샷 준비')}</button><button class="soft" data-share="${s.id}">${icon('share', 17)} ${t('Share', '공유')}</button></div>
    <button class="text-button" data-undo="${s.id}">${t('Undo this entry', '이번 기록 취소')}</button></section>`;
}
function recipeFields(d, locked = false) {
  const g = item('grinder'),
    m = item('machine');
  const closed = ['auto', 'capsule'].includes(m?.brew);
  return `<div class="recipe-fields">${Object.entries(metricNames())
    .filter(([k]) => !closed || k !== 'grind' || !!g)
    .filter(([k]) => m?.brew !== 'capsule' || k !== 'dose')
    .map(([k, v]) => {
      const numeric = k !== 'grind' || (g?.type === 'stepped' && g.min != null && g.max != null && g.step > 0);
      const attrs =
        k !== 'grind'
          ? 'min="0.1" max="1000" step="any"'
          : numeric
            ? `min="${g.min}" max="${g.max}" step="${g.step}"`
            : 'maxlength="24"';
      return `<label class="metric"><span>${icon(metricIcons[k], 15)} ${v}</span><div><input aria-label="${v}" data-metric="${k}" ${numeric ? 'type="number" inputmode="decimal"' : 'type="text"'} ${attrs} ${locked ? 'readonly' : ''} placeholder="—" value="${esc(d[k])}">${units[k] ? `<b>${units[k]}</b>` : ''}</div></label>`;
    })
    .join(
      '',
    )}</div><div class="ratio"><span>${t('Brew ratio', '추출 비율')}</span><strong data-ratio>${ratio(d)}</strong></div>`;
}
function recipePanel() {
  const s = pending();
  return `<aside class="panel recipe-panel"><div class="panel-top"><div class="eyebrow">${icon('lab', 16)} ${t('SHOT RECIPE', '추출 레시피')}</div><span class="small-tag">${s ? t('Logged', '기록됨') : t('Optional', '선택')}</span></div>
    <h2>${t('Shot numbers', '추출 수치')}</h2><p class="panel-desc">${s ? t('The settings recorded for this shot.', '이 샷에 기록한 설정이에요.') : draft().prepared ? t('Check the carried-over recipe against this pull.', '이전 레시피를 불러왔어요. 이번 샷과 다른 값만 바꾸세요.') : t('Add what you measured for a more precise move.', '측정한 값만 넣으면 더 정확히 안내할 수 있어요.')}</p>${recipeFields(s || draft(), !!s)}</aside>`;
}
function timelineRow(s) {
  return `<button class="journal-row" data-detail="${s.id}">${tasteArt(s.taste)}<span class="row-copy"><strong>${esc(beanTitle(s))}</strong><small>${fmtDate(s.createdAt)} <span>·</span> ${tasteName(s.taste)}</small></span>
    <span class="row-metrics">${has(s.dose) && has(s.yield) ? esc(s.dose) + ' g / ' + esc(s.yield) + ' g' : ''}</span><span class="serial">${shotNumber(s.number)}</span>${icon('right', 16)}</button>`;
}
function journalPreview() {
  const shots = state.shots.slice(-2).reverse();
  return `<section class="recent"><div class="recent-heading"><h2>${icon('journal', 22)} ${t('Recent shots', '최근 샷')}</h2><button class="text-button" data-tab="journal">${t('View journal', '기록 보기')} ${icon('right', 14)}</button></div>
    ${shots.length ? `<div class="history-box">${shots.map(timelineRow).join('')}</div>` : `<div class="empty-strip">${icon('clock', 20)} ${t('Your first shot will appear here after the taste check.', '맛을 선택하면 여기에 첫 샷이 기록돼요.')}</div>`}</section>`;
}
function lab() {
  return (
    hero() + contextStrip() + `<div class="workspace">${tastePanel()}${recipePanel()}</div>` + journalPreview()
  );
}
function journal() {
  const shots = [...state.shots].reverse(),
    refs = new Map(shots.map((s) => [s.beanId, beanTitle(s)]));
  if (!refs.has(journalFilter)) journalFilter = 'all';
  const visible = journalFilter === 'all' ? shots : shots.filter((s) => s.beanId === journalFilter);
  return `<section class="page-intro"><div class="eyebrow">${icon('journal', 16)} ${t('SHOT HISTORY', '샷 기록')}</div><h1>${t('Your journal', '나의 샷 기록')}</h1><p>${t('Revisit a good recipe or pick up an experiment where you left it.', '마음에 든 레시피를 다시 쓰거나 이전 샷에서 이어가세요.')}</p></section>
    <div class="recent-heading"><strong>${visible.length} ${t(visible.length === 1 ? 'shot' : 'shots', '샷')}</strong>${shots.length ? `<select id="journal-filter" aria-label="${t('Filter by beans', '원두별 보기')}"><option value="all">${t('All beans', '모든 원두')}</option>${[...refs].map(([id, n]) => `<option value="${esc(id)}" ${id === journalFilter ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : ''}</div>
    ${visible.length ? `<section class="history-box">${visible.map(timelineRow).join('')}</section>` : `<section class="panel no-shots"><div class="gear-icon">${icon('cup', 26)}</div><h2>${t('Your first shot goes here.', '여기에 첫 샷이 쌓여요.')}</h2><p>${t('Taste your espresso and save it with one tap.', '에스프레소를 맛보고 한 번 눌러 기록하세요.')}</p><button class="primary" data-tab="lab">${t('Log a shot', '샷 기록하기')}</button></section>`}`;
}
function render() {
  document.documentElement.lang = state.language;
  $('#top').innerHTML = header();
  $('#main').innerHTML = tab === 'lab' ? lab() : tab === 'gear' ? setupView() : journal();
  $('#footer').innerHTML =
    `<span>${icon('lock', 14)} ${saved ? t('Journal stored on this device', '이 브라우저에 기록 저장') : t('Storage unavailable · session only', '저장 공간 없음 · 현재 세션에서만 유지')}</span><button data-act="method">${icon('book', 15)} ${t('How it works', '추천 근거')}</button>`;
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
  tab = where;
  render();
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
}
function logShot(taste) {
  if (pending() || !Object.hasOwn(tastes, taste)) return;
  for (const input of document.querySelectorAll('.recipe-panel input')) {
    if (!input.validity.valid) {
      if (matchMedia('(max-width: 720px)').matches) {
        recipeSheet();
        const field = dialog.querySelector(`[data-metric="${input.dataset.metric}"]`);
        field?.reportValidity();
      } else input.reportValidity();
      return;
    }
  }
  const d = draft();
  const shot = {
    id: uid(),
    number: nextNumber(),
    createdAt: new Date().toISOString(),
    taste,
    beanId: state.beanId,
    machineId: state.machineId,
    grinderId: state.grinderId,
    basket: state.basket,
    beanName: item('bean')?.name || '',
    machineName: label(item('machine')),
    grinderName: label(item('grinder')),
  };
  for (const k of Object.keys(metricNames())) if (has(d[k])) shot[k] = k === 'grind' ? d[k] : Number(d[k]);
  shot.tip = recommend(shot, { machine: item('machine'), grinder: item('grinder'), history: state.shots });
  state.shots.push(shot);
  d.pendingId = shot.id;
  persist();
  render();
  focusResult();
  if (!saved)
    notify(
      t(
        'Browser storage is full or unavailable. This entry is kept for this session.',
        '저장 공간이 부족해 이 기록은 현재 세션에만 남아요.',
      ),
    );
}
function focusResult() {
  const panel = $('#taste-panel');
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
  const d = { prepared: true };
  for (const key of ['dose', 'yield', 'grind']) if (has(s[key])) d[key] = s[key];
  if (s.tip.field && has(s.tip.value)) d[s.tip.field] = s.tip.value;
  if (s.tip.kind === 'grind' && !s.tip.field) delete d.grind;
  if (s.tip.kind === 'yield' && !s.tip.field) delete d.yield;
  if (s.tip.kind === 'coffee') delete d.prepared;
  d.fromId = s.id;
  state.drafts[contextKey()] = d;
  persist();
  go('lab', false);
  $('#taste-panel')?.scrollIntoView({ block: 'nearest' });
}
function undo(id) {
  if (draft().pendingId !== id) return;
  const idx = state.shots.findIndex((s) => s.id === id);
  if (idx < 0) return;
  state.shots.splice(idx, 1);
  delete draft().pendingId;
  persist();
  render();
  focusResult();
}
function closeSheet() {
  if (dialog.open) dialog.close();
}
function sheet(title, body, kind) {
  sheetKind = kind;
  $('#sheet-content').innerHTML =
    `<div class="sheet-head"><h2 id="sheet-title">${title}</h2><button class="icon-button" aria-label="${t('Close', '닫기')}" data-act="close">${icon('close', 20)}</button></div>${body}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function recipeSheet() {
  sheet(
    t('Shot numbers', '추출 수치'),
    `<p class="sheet-note">${t('Add what you measured. Leave anything else blank.', '측정한 값만 입력하세요. 나머지는 비워도 돼요.')}</p>${recipeFields(draft())}<button class="primary full" data-act="recipe-done">${icon('check', 17)} ${t('Done', '완료')}</button>`,
    'recipe',
  );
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
  );
  try {
    const blob = await makeCard(s);
    if (seq !== shareSequence || !dialog.open || sheetKind !== 'share') return;
    cardURL = URL.createObjectURL(blob);
    shareBlob = blob;
    $('#card-preview').innerHTML = `<img src="${cardURL}" alt="${t('Shot card preview', '샷 카드 미리보기')}">`;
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
  go('lab');
  shared = null;
}
function method() {
  sheet(
    t('How Shotshift works', 'Shotshift의 추천 기준'),
    `<p>${t('Your taste sets the goal. We change one control at a time and check earlier shots from the same bean, gear and basket. If one yield was sour and another bitter, we can try a weight between them.', '기준은 내 입맛이에요. 같은 원두·장비·바스켓에서 기록한 샷을 비교해 한 가지씩 조정해요. 두 추출량에서 각각 시고 썼다면 그 사이의 무게를 시도해요.')}</p><p>${t('Time helps interpret conventional shots. Grinder numbers use the selected model’s dial. Known pressurized baskets, automatic machines and capsules have separate rules.', '시간은 일반적인 샷의 흐름을 해석하는 데 써요. 눈금은 선택한 그라인더 기준이에요. 가압 바스켓, 전자동 머신, 캡슐에는 별도 규칙을 적용해요.')}</p>
    <div class="saved-tip"><b>${machines.length} ${t('machine profiles', '개 머신 프로필')} · ${grinders.length} ${t('grinder profiles', '개 그라인더 프로필')}</b><p>${t('Each catalog entry links to its source under My setup.', '내 장비에서 모델별 출처를 열 수 있어요.')}</p></div><a class="source" href="https://github.com/flrngel/epresso-optimizer/blob/main/RESEARCH.md" target="_blank" rel="noopener noreferrer">${t('Read research and assumptions', '조사 자료와 계산 기준 보기')} ${icon('external', 15)}</a>`,
    'method',
  );
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const a = b.dataset;
  if (a.tab) go(a.tab);
  else if (a.taste) logShot(a.taste);
  else if (a.pick) {
    pickerKey = a.pick;
    sheet(category(a.pick), pickerBody(a.pick), 'pick');
  } else if (a.set) {
    selectGear(a.set, a.id);
    closeSheet();
    render();
  } else if (a.new) {
    sheet(
      a.new === 'bean' ? t('Add beans', '원두 추가') : t('Add your model', '내 모델 등록'),
      customForm(a.new),
      'custom',
    );
  } else if (a.next) prepare(findShot(a.next));
  else if (a.undo) undo(a.undo);
  else if (a.detail) detail(a.detail);
  else if (a.share) shareSheet(a.share);
  else if (a.copy) copyLink(a.copy);
  else if (a.image) sendImage();
  else if (a.act === 'recipe') recipeSheet();
  else if (a.act === 'recipe-done') {
    for (const el of dialog.querySelectorAll('input')) if (!el.reportValidity()) return;
    closeSheet();
    render();
  } else if (a.act === 'close') closeSheet();
  else if (a.act === 'method') method();
  else if (a.act === 'shared-start') startShared();
  else if (a.act === 'language') {
    state.language = t('ko', 'en');
    persist();
    render();
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'basket') {
    state.basket = e.target.value;
    state.baskets[state.machineId] = state.basket;
    persist();
    render();
  }
  if (e.target.id === 'journal-filter') {
    journalFilter = e.target.value;
    render();
  }
  if (e.target.name === 'type' && $('#numeric-scale')) $('#numeric-scale').hidden = e.target.value !== 'stepped';
});
document.addEventListener('input', (e) => {
  const input = e.target,
    key = input.dataset.metric;
  if (input.form?.id === 'custom-form') for (const el of input.form.elements) el.setCustomValidity?.('');
  if (input.id === 'catalog-search') $('#choices').innerHTML = choices(pickerKey, input.value);
  if (key) {
    draft()[key] = input.value;
    persist();
    for (const duplicate of document.querySelectorAll(`[data-metric="${key}"]`))
      if (duplicate !== input) duplicate.value = input.value;
    document.querySelectorAll('[data-ratio]').forEach((n) => (n.textContent = ratio(draft())));
  }
});
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'custom-form') return;
  e.preventDefault();
  if (saveCustom(e.target.dataset.kind, e.target)) {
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
  if (sheetKind === 'recipe') render();
  shareSequence++;
  releaseImage();
  shareBlob = null;
  sheetKind = '';
});
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) {
    reload();
    closeSheet();
    render();
  }
});
window.addEventListener('hashchange', sharedView);
render();
sharedView();
