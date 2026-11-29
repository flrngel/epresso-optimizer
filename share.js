import { siteURL, t, has } from './store.js';
import { tastes } from './visuals.js';
import { grinders } from './data/grinders.js';
import photoURL from './assets/pour.webp';
import qrURL from './assets/site-qr.png';
import markURL from './assets/icon.svg';

export function shareURL(shot) {
  const params = new URLSearchParams({ taste: shot.taste });
  params.set('next', shot.tip.title);
  params.set('nextKo', shot.tip.ko.title);
  if (grinders.some((g) => g.id === shot.grinderId)) params.set('dial', shot.grinderId);
  for (const key of ['beanName', 'machineName', 'grinderName', 'dose', 'yield', 'time', 'grind']) {
    if (has(shot[key])) params.set(key, String(shot[key]).slice(0, 100));
  }
  return siteURL + '#shot?' + params;
}
export function readShare() {
  if (!location.hash.startsWith('#shot?')) return null;
  const p = new URLSearchParams(location.hash.slice(6));
  if (!Object.hasOwn(tastes, p.get('taste'))) return null;
  const shot = { taste: p.get('taste') };
  shot.next = (p.get('next') || '').slice(0, 120);
  shot.nextKo = (p.get('nextKo') || '').slice(0, 120);
  shot.grinderId = grinders.find((g) => g.id === p.get('dial'))?.id || '';
  for (const key of ['beanName', 'machineName', 'grinderName', 'grind'])
    shot[key] = (p.get(key) || '').slice(0, 100);
  for (const key of ['dose', 'yield', 'time']) {
    const n = Number(p.get(key));
    if (Number.isFinite(n) && n > 0 && n <= 1000) shot[key] = n;
  }
  return shot;
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
function wrap(ctx, text, x, y, width, step, lines = 2) {
  const words = text.trim().split(/\s+/);
  for (let row = 0; row < lines && words.length; row++) {
    let line = words.shift();
    while (words.length && ctx.measureText(line + ' ' + words[0]).width <= width) line += ' ' + words.shift();
    const truncated = (row === lines - 1 && words.length > 0) || ctx.measureText(line).width > width;
    if (truncated) {
      while (line.length && ctx.measureText(line + '…').width > width) line = line.slice(0, -1);
      line += '…';
    }
    ctx.fillText(line, x, y);
    y += step;
  }
}
export async function makeCard(shot) {
  await document.fonts.ready;
  const [photo, qr, mark] = await Promise.all([photoURL, qrURL, markURL].map(loadImage));
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const c = canvas.getContext('2d');
  const font = (size, weight = 600) => (c.font = weight + ' ' + size + 'px "DM Sans", system-ui, sans-serif');
  const margin = 72;
  const width = canvas.width - 2 * margin;
  const cream = '#f7f5ef';
  const ink = '#2e251e';
  const muted = '#63584b';
  const taste = tastes[shot.taste];
  c.fillStyle = cream;
  c.fillRect(0, 0, canvas.width, canvas.height);
  const metrics = [
    [t('Yield out', '추출량'), shot.yield, ' g'],
    [t('Dose in', '원두량'), shot.dose, ' g'],
    [t('Shot time', '추출 시간'), shot.time, ' s'],
    [t('Grind setting', '분쇄 눈금'), shot.grind, ''],
  ].filter(([, value]) => has(value));
  const offset = metrics.length > 2 ? 0 : metrics.length ? 144 : 274;
  const headerHeight = 555 + offset;
  const scale = Math.max(canvas.width / photo.width, headerHeight / photo.height);
  c.save();
  c.beginPath();
  c.rect(0, 0, canvas.width, headerHeight);
  c.clip();
  c.drawImage(
    photo,
    canvas.width - photo.width * scale,
    (headerHeight - photo.height * scale) * 0.49,
    photo.width * scale,
    photo.height * scale,
  );
  const shade = c.createLinearGradient(0, 0, 820, headerHeight);
  shade.addColorStop(0, '#211912b8');
  shade.addColorStop(1, '#21191200');
  c.fillStyle = shade;
  c.fillRect(0, 0, canvas.width, headerHeight);
  c.restore();
  c.drawImage(mark, margin, 68, 70, 70);
  c.fillStyle = cream;
  font(58, 800);
  c.fillText('Shotshift.', 157, 124);
  font(34, 650);
  c.fillStyle = muted;
  const serial = Number.isInteger(shot.number) ? ' #' + String(shot.number).padStart(2, '0') : '';
  c.fillText(t('Espresso', '에스프레소') + serial, margin, 650 + offset);
  c.fillStyle = ink;
  font(80, 760);
  wrap(c, shot.beanName || t('My espresso', '나의 에스프레소'), margin, 750 + offset, width, 88, 1);
  const tasteLabel = t(taste.en[0], taste.ko[0]);
  font(40, 700);
  const badgeWidth = c.measureText(tasteLabel).width + 60;
  c.fillStyle = taste.color;
  c.beginPath();
  c.roundRect(margin, 787 + offset, badgeWidth, 73, 24);
  c.fill();
  c.fillStyle = taste.ink;
  c.fillText(tasteLabel, margin + 30, 837 + offset);
  const columns = 2;
  metrics.forEach(([name, value, unit], i) => {
    const x = margin + (i % columns) * (width / columns);
    const y = 949 + offset + Math.floor(i / columns) * 144;
    c.fillStyle = muted;
    font(33, 550);
    c.fillText(name, x, y);
    c.fillStyle = ink;
    font(56, 690);
    wrap(c, String(value) + unit, x, y + 66, width / columns - 28, 60, 1);
  });
  const gear = [shot.machineName, shot.grinderName].filter(Boolean).join(' · ');
  if (gear) {
    c.fillStyle = muted;
    font(30, 500);
    wrap(c, gear, margin, 1228, width, 37, 1);
  }
  c.fillStyle = ink;
  c.fillRect(0, 1280, canvas.width, 350);
  c.fillStyle = '#ffbc92';
  font(35, 650);
  c.fillText(t('Next shot', '다음 샷에서'), margin, 1377);
  c.fillStyle = cream;
  font(62, 730);
  wrap(c, t(shot.tip.title, shot.tip.ko.title), margin, 1478, width, 76, 2);
  c.drawImage(qr, margin, 1696, 158, 158);
  c.fillStyle = ink;
  font(41, 700);
  c.fillText(t('Dial in your shot', '내 샷도 맞춰 보기'), 272, 1762);
  c.fillStyle = muted;
  font(33, 560);
  c.fillText('flrngel.github.io/epresso-optimizer', 272, 1820);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Image export failed'))), 'image/png'),
  );
}
