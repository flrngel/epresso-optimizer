import { machines } from './data/machines.js';
import { grinders } from './data/grinders.js';
import { state, t, esc, label, uid, persist } from './store.js';
import { icon } from './visuals.js';
const category = (key) =>
  ({ machine: t('Machine', '머신'), grinder: t('Grinder', '그라인더'), bean: t('Beans', '원두') })[key];
const all = (key) =>
  key === 'machine'
    ? [...state.customMachines, ...machines]
    : key === 'grinder'
      ? [...state.customGrinders, ...grinders]
      : state.beans;
const item = (key) => all(key).find((i) => i.id === state[key + 'Id']);
const titles = { machine: 'machine', grinder: 'grinder', bean: 'bean' };
const brewLabels = () => ({
  semi: t('Portafilter machine', '반자동 머신'),
  lever: t('Manual lever', '수동 레버'),
  auto: t('Bean-to-cup', '전자동 머신'),
  capsule: t('Capsule', '캡슐 머신'),
});
const basketLabels = () => ({
  unknown: t('Not sure', '모르겠어요'),
  pressurized: t('Dual-wall / pressurized', '이중벽 / 가압'),
  unpressurized: t('Single-wall / unpressurized', '단일벽 / 비가압'),
});
const typeLabels = () => ({
  stepped: t('Stepped dial', '클릭식'),
  stepless: t('Stepless dial', '무단 조절식'),
  compound: t('Multi-part dial', '복합 눈금'),
  generic: t('Other scale', '기타 눈금'),
});
const optionList = (obj, value) =>
  Object.entries(obj)
    .map(([k, v]) => `<option value="${esc(k)}" ${k === value ? 'selected' : ''}>${esc(v)}</option>`)
    .join('');
const controlsKo = {
  Dose: '도징량',
  'Shot volume': '추출량',
  'Brew temperature': '추출 온도',
  'Pre-infusion': '프리인퓨전',
  'Aroma strength': '커피 강도',
  'Grind size': '분쇄도',
  'Pressure profile': '압력 프로파일',
  'Pre-infusion power': '프리인퓨전 출력',
  'Tamp setting': '탬핑 설정',
  'Espresso ratio': '추출 비율',
  'Brew pressure limit': '추출 압력 제한',
  'Flow rate': '유량',
  'Boiler temperature preset': '보일러 온도 단계',
  'Pre-brewing': '사전 적심',
  'Lever pressure': '레버 압력',
  'Kettle temperature': '물 온도',
  'Brew head preheat': '추출부 예열',
  'Capsule choice': '캡슐 선택',
};
function grinderLocked() {
  const m = item('machine');
  return Boolean(m?.fixedGrinder && !(m.brew === 'auto' && state.customMachines.includes(m)));
}
function basketChoice() {
  return `<label class="basket-line"><span>${t('Basket', '바스켓')}</span><select id="basket">${optionList(basketLabels(), state.basket)}</select></label>`;
}
function equipmentRow(k, withNotes = false) {
  const obj = item(k),
    locked = k === 'grinder' && grinderLocked(),
    m = item('machine');
  const name = obj
    ? label(obj)
    : locked
      ? m?.brew === 'capsule'
        ? t('Capsule coffee', '캡슐 커피')
        : t('Built in', '머신 내장')
      : t('Choose', '선택하기');
  const text = `<span class="gear-glyph">${icon(titles[k], 20)}</span>${obj || locked ? `<span class="gear-copy"><small>${category(k)}</small><strong>${esc(name)}</strong></span>` : `<span class="gear-copy"><strong>${category(k)}</strong></span><span class="gear-action">${t('Choose', '선택')}</span>`}`;
  const row = locked
    ? `<div class="equipment-row">${text}${icon('lock', 15)}</div>`
    : `<button type="button" class="equipment-row" data-pick="${k}">${text}${icon('right', 16)}</button>`;
  if (!withNotes || !obj) return row;
  const desc =
    k === 'machine' ? brewLabels()[obj.brew] : k === 'grinder' ? obj.scale : roastNames()[obj.roast];
  if (!desc && !obj.controls?.length && !obj.notes && !obj.source) return row;
  return (
    row +
    `<details class="model-notes"><summary>${k === 'bean' ? t('Roast level', '로스팅 정도') : t('Profile details', '모델 정보')}${icon('down', 14)}</summary><div>
    ${desc ? `<p>${esc(desc)}</p>` : ''}${obj.controls?.length ? `<p>${obj.controls.map((c) => esc(t(c, controlsKo[c] || c))).join(' · ')}</p>` : ''}
    ${obj.notes ? `<p lang="en">${esc(obj.notes)}</p>` : ''}
    ${obj.source ? `<a class="source" target="_blank" rel="noopener noreferrer" href="${esc(obj.source)}">${t('Manufacturer guide', '제조사 자료')}${icon('external', 14)}</a>` : ''}</div></details>`
  );
}
function setupView() {
  const m = item('machine');
  return `<header class="page-title"><h1>${t('My setup', '원두와 장비')}</h1><p>${t('Choose what you brew with. We’ll remember it for the next shot.', '사용 중인 원두와 장비를 선택하세요. 다음 샷에도 그대로 적용돼요.')}</p></header>
    <section class="gear-page surface">${['bean', 'machine', 'grinder'].map((k) => `<div class="gear-item">${equipmentRow(k, true)}</div>`).join('')}
    ${!['auto', 'capsule'].includes(m?.brew) ? basketChoice() : ''}</section>
    <button class="primary return-calc" data-tab="lab">${icon('scale', 17)}${t('Open calculator', '샷 계산기로')}</button>`;
}
function roastNames() {
  return {
    unknown: t('Unspecified', '미지정'),
    light: t('Light roast', '약배전'),
    medium: t('Medium roast', '중배전'),
    dark: t('Dark roast', '강배전'),
  };
}
function pickerBody(k) {
  return `<label class="search-box">${icon('search', 19)}<input aria-label="${esc(category(k))} ${t('search', '검색')}" id="catalog-search" type="search" autocomplete="off" placeholder="${k === 'bean' ? t('Find saved beans', '저장한 원두 찾기') : t('Search brand or model', '브랜드 또는 모델 검색')}"></label>
    <div class="picker-list" aria-label="${esc(category(k))}" id="choices">${choices(k, '')}</div>
    <button class="soft full" data-new="${k}">${icon('plus', 17)} ${k === 'bean' ? t('Add beans', '원두 추가') : t('Add my own model', '직접 모델 등록')}</button>`;
}
const normalize = (value) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}]/gu, '');
function choices(k, q) {
  const term = normalize(q);
  const candidates = all(k).filter((x) =>
    normalize(`${label(x)} ${x.id} ${x.brand === 'Breville' ? 'Sage' : ''}`).includes(term),
  );
  const unset = k === 'bean' ? t('Unnamed beans', '이름 없는 원두') : t('Unspecified', '미지정');
  const buttons = candidates
    .map(
      (x) =>
        `<button class="choice" data-set="${k}" data-id="${esc(x.id)}"><span><strong>${esc(label(x))}</strong>${k !== 'bean' ? `<small>${esc(k === 'machine' ? brewLabels()[x.brew] || '' : x.scale || '')}</small>` : ''}</span>${icon(x.id === state[k + 'Id'] ? 'check' : 'right', 16)}</button>`,
    )
    .join('');
  return (
    buttons +
      (!term
        ? `<button class="choice" data-set="${k}" data-id="${k === 'bean' ? 'house' : ''}">${unset}${icon('right', 16)}</button>`
        : '') ||
    `<p class="empty-choice">${t('No matching model. Add yours below.', '검색 결과가 없어요. 아래에서 직접 추가하세요.')}</p>`
  );
}
function selectGear(k, id) {
  if (k === 'grinder' && item('machine')?.brew === 'auto' && state.customMachines.includes(item('machine')))
    item('machine').builtIn = id;
  if (k === 'machine' && state.machineId !== id) {
    const prev = item('machine'),
      next = all(k).find((x) => x.id === id);
    if (next?.builtIn) state.grinderId = next.builtIn;
    else if (next?.fixedGrinder || prev?.fixedGrinder || (prev?.builtIn && prev.builtIn === state.grinderId))
      state.grinderId = '';
    state.basket =
      state.baskets[id] ||
      (['pressurized', 'unpressurized'].includes(next?.basket) ? next.basket : 'unknown');
  }
  state[k + 'Id'] = id;
  persist();
}
function customForm(k) {
  const input = (key, title, options = '') =>
    `<label class="form-row">${title}<input name="${key}" ${options}></label>`;
  return `<form id="custom-form" data-kind="${k}">
    ${input('name', k === 'bean' ? t('Bean or blend name', '원두 이름') : t('Brand and model', '브랜드와 모델명'), 'required maxlength="80" autocomplete="off"')}
    ${k === 'bean' ? `<label class="form-row">${t('Roast', '배전도')}<select name="roast">${optionList(roastNames(), 'unknown')}</select></label>` : ''}
    ${
      k === 'machine'
        ? `<label class="form-row">${t('Machine type', '머신 유형')}<select name="brew">${optionList(brewLabels(), 'semi')}</select></label>
    <label class="check-row"><input type="checkbox" name="volume" checked>${t('I can adjust the amount in the cup', '추출량을 조절할 수 있어요')}</label>`
        : ''
    }
    ${
      k === 'grinder'
        ? `<label class="form-row">${t('Dial type', '조절 방식')}<select name="type">${optionList(typeLabels(), 'generic')}</select></label>
      ${input('scale', t('Dial markings (optional)', '눈금 표기 (선택)'), 'maxlength="60" placeholder="1–40, 1.2.3, …"')}
      <div id="numeric-scale" hidden><label class="form-row">${t('Finer direction', '더 곱게 가는 방향')}<select name="finer">${optionList({ unknown: t('Not sure', '모르겠어요'), lower: t('Lower number', '작은 숫자'), higher: t('Higher number', '큰 숫자') }, 'unknown')}</select></label>
      <div class="form-trio">${[
        ['min', t('Minimum', '최솟값')],
        ['max', t('Maximum', '최댓값')],
        ['step', t('One click', '한 클릭 간격')],
      ]
        .map(([id, title]) => input(id, title, 'type="number" step="any" placeholder="—"'))
        .join('')}</div></div>`
        : ''
    }
    <button class="primary full">${icon('check', 17)} ${t('Save and use', '저장하고 사용')}</button>
    </form>`;
}
function saveCustom(k, form) {
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  if (!name) {
    form.elements.name.setCustomValidity(t('Enter a name.', '이름을 입력하세요.'));
    form.reportValidity();
    return false;
  }
  const obj = { id: uid(), name };
  if (k === 'machine') {
    obj.brew = data.get('brew');
    obj.basket = 'unknown';
    obj.controls = data.has('volume') ? ['Shot volume'] : [];
    obj.fixedGrinder = ['capsule', 'auto'].includes(obj.brew);
    state.customMachines.push(obj);
  } else if (k === 'grinder') {
    obj.type = data.get('type');
    obj.scale = String(data.get('scale') || '').trim();
    obj.finer = obj.type === 'stepped' ? data.get('finer') : 'unknown';
    if (obj.type === 'stepped') {
      for (const key of ['min', 'max', 'step']) if (data.get(key) !== '') obj[key] = Number(data.get(key));
      if ((obj.min != null && obj.max != null && obj.min >= obj.max) || (obj.step != null && obj.step <= 0)) {
        const el = form.elements[obj.step != null && obj.step <= 0 ? 'step' : 'max'];
        el.setCustomValidity(
          t('Check the dial limits and click size.', '눈금 범위와 클릭 간격을 확인하세요.'),
        );
        form.reportValidity();
        return false;
      }
    }
    state.customGrinders.push(obj);
  } else {
    obj.roast = data.get('roast');
    state.beans.push(obj);
  }
  selectGear(k, obj.id);
  return true;
}

export {
  machines,
  grinders,
  category,
  item,
  setupView,
  equipmentRow,
  basketChoice,
  pickerBody,
  choices,
  selectGear,
  customForm,
  saveCustom,
};
