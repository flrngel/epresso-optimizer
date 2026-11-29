const paths = {
  lab: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.4" fill="var(--ic-bg,currentColor)"/><circle cx="15" cy="17" r="2.4" fill="var(--ic-bg,currentColor)"/>',
  journal:
    '<path d="M5 3.5h12a2 2 0 0 1 2 2V20H6a2 2 0 0 1-2-2V5a1.5 1.5 0 0 1 1-1.5ZM8 4v16M11.5 9H16M11.5 12H15"/>',
  gear: '<path d="M4 4h11v3l-2 3v3H6v-3L4 7zM6 13h12M7 17h7v1a3 3 0 0 1-3 3h-1a3 3 0 0 1-3-3zM3 21h15"/>',
  machine: '<path d="M4 4h16v6H4zM6 10v10h14M10 10v3h6v-3M10 16h6v1a3 3 0 0 1-6 0zM7 7h1"/>',
  grinder: '<path d="M6 3h12l-2 6H8zM9 9h6v4H9zM6 13h12l1 8H5zM10 17h4"/>',
  bean: '<path d="M19.7 4.3C16.3.9 9.5 3.2 5.8 7.6 2 12 1.8 17.1 4.6 19.8c3.2 3 9.1 1.1 13.2-3.4C21.8 12 22.3 7 19.7 4.3Z"/><path d="M17.9 4.1c-6.5 2.5-3 6.6-7.9 10.3-1.5 1.2-3.3 1.9-5.6 4.2"/>',
  cup: '<path d="M3 8h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h1.5a3 3 0 1 1 0 6h-2M3 21h16M7 3v2m4-2v2"/>',
  wave: '<path d="M2 12h4l2.2-7L12 19l3.5-13 2 6H22"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="m12 12 7.5-8"/>',
  timer: '<circle cx="12" cy="14" r="7.5"/><path d="M12 14V9m-3-6h6m-3 0v3m6 2 2-2"/>',
  scale: '<path d="m6 8-3 11h18L18 8zM5 5h14M11 12h2"/>',
  droplet: '<path d="M12 2c-1.5 4.6-7 9-7 13.1a7 7 0 1 0 14 0C19 11 13.5 6.6 12 2Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m14 5-7 7 7 7"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  share: '<path d="M12 15V3m-4 4 4-4 4 4M5 11v9h14v-9"/>',
  external: '<path d="M14 3h7v7m-11 4L21 3M10 5H4v15h15v-6"/>',
  link: '<path d="m10 13 4-4m-5 1L6 13a3 3 0 1 0 4 4l3-3m-2-6 3-3a3 3 0 1 1 5 5l-3 3"/>',
  image:
    '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m4 17 5-5 4 4 3-3 5 5"/><circle cx="15.5" cy="8" r="1.2"/>',
  book: '<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14"/>',
  edit: '<path d="m4 20 4-1L20 7l-3-3L5 16zM14 7l3 3"/>',
  spark: '<path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
};
export function icon(name, size = 20) {
  return (
    '<svg class="icon" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    (paths[name] || '') +
    '</svg>'
  );
}

export const tastes = {
  sour: {
    en: ['Sour', 'Sharp, puckering'],
    ko: ['셔요', '날카롭고 시큼해요'],
    color: '#ffe08b',
    ink: '#6c4a09',
    art: '<path d="M6 17a14 14 0 0 0 27 0z" fill="#ffce43"/><path d="M10 18a10 10 0 0 0 19 0M19.5 18v8m-.5-8-6 6m8-6 5 5"/><path d="m26 12 3-3m-8 1 1-4"/>',
  },
  bitter: {
    en: ['Bitter', 'Dry, lingering'],
    ko: ['써요', '텁텁한 끝맛이 남아요'],
    color: '#f2c4a7',
    ink: '#6c3c25',
    art: '<g transform="rotate(-23 20 20)"><rect x="11" y="5" width="18" height="29" rx="2.5" fill="#b17656"/><path d="M11 15h18m-18 9h18M20 6v26"/><path d="M14 9h2m7 9h2" stroke="#ffddbf"/></g>',
  },
  balanced: {
    en: ['Balanced', 'Sweet, rounded'],
    ko: ['딱 좋아요', '달고 균형이 맞아요'],
    color: '#cae6bb',
    ink: '#315f36',
    art: '<path d="m20 4 3 4 5-1 1 5 5 2-2 5 3 4-5 3-1 5-5-1-4 4-4-4-5 1-1-5-5-3 3-4-2-5 5-2 1-5 5 1Z" fill="#8ec37e"/><path d="M14 21c3 5 8 5 12 0"/><circle cx="15.5" cy="16.5" r="1" fill="currentColor"/><circle cx="24" cy="16.5" r="1" fill="currentColor"/>',
  },
  weak: {
    en: ['Weak', 'Thin, watery'],
    ko: ['연해요', '묽고 가벼워요'],
    color: '#c8dfea',
    ink: '#395c75',
    art: '<path d="M18 4c-2 7-10 13-10 19a10 10 0 0 0 20 0c0-6-8-12-10-19Z" fill="#98c6dc"/><path d="M12 23c.2 3 2 5 5 6m12-19 3 5"/>',
  },
  strong: {
    en: ['Strong', 'Too intense'],
    ko: ['진해요', '맛이 너무 강해요'],
    color: '#f7c4b9',
    ink: '#844433',
    art: '<path d="m22 3-14 20h10l-2 12 17-22H22l4-10z" fill="#ed967e"/>',
  },
  mixed: {
    en: ['Uneven', 'Sour and bitter'],
    ko: ['맛이 섞여요', '시고 쓴맛이 함께 나요'],
    color: '#ddd1ed',
    ink: '#645078',
    art: '<path d="M5 13c5-8 9 8 15 0s10 8 15 0M5 21c5-8 9 8 15 0s10 8 15 0M5 29c5-8 9 8 15 0s10 8 15 0" stroke-width="3.5"/>',
  },
};
export function tasteArt(key) {
  const taste = tastes[key];
  return (
    '<span class="taste-art" style="--tile:' +
    taste.color +
    ';--ink:' +
    taste.ink +
    '"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    taste.art +
    '</svg></span>'
  );
}
