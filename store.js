export const STORAGE_KEY = 'shotshift.journal.v1';
const fresh = () => ({
  version: 1,
  language: navigator.language.toLowerCase().startsWith('ko') ? 'ko' : 'en',
  machineId: '',
  grinderId: '',
  beanId: 'house',
  basket: 'unknown',
  beans: [],
  customMachines: [],
  customGrinders: [],
  shots: [],
  drafts: {},
  baskets: {},
});
function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (stored?.version === 1) return Object.assign(fresh(), stored);
  } catch {
    /* The session remains usable with storage disabled. */
  }
  return fresh();
}
export let state = load();
export let saved = true;
export function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    saved = true;
  } catch {
    saved = false;
  }
}
export function reload() {
  state = load();
}
export function contextKey(profile = state) {
  return JSON.stringify([profile.beanId, profile.machineId, profile.grinderId, profile.basket]);
}
export function draft(profile = state) {
  const key = contextKey(profile);
  return (state.drafts[key] ??= {});
}
export function t(en, ko) {
  return state.language === 'ko' ? ko : en;
}
export function esc(text = '') {
  return String(text ?? '').replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
}
export const label = (item) => (item ? [item.brand, item.name].filter(Boolean).join(' ') : '');
export const uid = () => crypto.randomUUID();
export const siteURL = 'https://flrngel.github.io/epresso-optimizer/';
export const has = (value) => value !== undefined && value !== null && value !== '';
