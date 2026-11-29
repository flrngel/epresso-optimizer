import { siteURL, t, has } from './store.js';
import { tastes } from './visuals.js';
import { grinders } from './data/grinders.js';

export function shareURL(shot) {
  const params = new URLSearchParams({ taste: shot.taste });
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
    img.src = new URL(src, import.meta.url);
  });
function wrap(ctx, text, x, y, width, step, lines = 2) {
  let line = '',
    count = 0;
  for (const word of Array.from(String(text))) {
    if (ctx.measureText(line + word).width > width && line) {
      ctx.fillText(line.trim(), x, y);
      y += step;
      if (++count >= lines - 1) {
        const rest = Array.from(String(text)).slice(line.length).join('').trim();
        let tail = rest;
        while (tail.length && ctx.measureText(tail + '…').width > width) tail = tail.slice(0, -1);
        ctx.fillText(tail === rest ? tail : tail + '…', x, y);
        return y + step;
      }
      line = '';
    }
    line += word;
  }
  ctx.fillText(line.trim(), x, y);
  return y + step;
}
export async function makeCard(shot) {
  await document.fonts.ready;
  const [photo, qr, mark] = await Promise.all(
    ['./assets/pour.webp', './assets/site-qr.png', './assets/icon.svg'].map(loadImage),
  );
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const c = canvas.getContext('2d');
  const font = (size, weight = 600) => (c.font = weight + ' ' + size + 'px "DM Sans", system-ui, sans-serif');
  c.fillStyle = '#181612';
  c.fillRect(0, 0, 1080, 1920);
  const s = Math.max(1080 / photo.width, 870 / photo.height);
  c.drawImage(photo, 1080 - photo.width * s, 0, photo.width * s, photo.height * s);
  const fade = c.createLinearGradient(0, 550, 0, 900);
  fade.addColorStop(0, '#18161200');
  fade.addColorStop(1, '#181612');
  c.fillStyle = fade;
  c.fillRect(0, 550, 1080, 350);
  c.drawImage(mark, 72, 72, 68, 68);
  c.fillStyle = '#fff9ed';
  font(56, 800);
  c.fillText('Shotshift', 154, 127);
  c.fillStyle = '#ff8755';
  font(31, 800);
  c.fillText(t('ESPRESSO JOURNAL', '에스프레소 기록'), 72, 798);
  const taste = tastes[shot.taste];
  c.fillStyle = taste.color;
  font(108, 800);
  c.fillText(t(taste.en[0], taste.ko[0]), 66, 933);
  c.fillStyle = '#fff9ed';
  font(53, 700);
  wrap(c, shot.beanName || t('My espresso', '나의 에스프레소'), 72, 1053, 925, 65);
  const metrics = [
    ['Dose', '도징', shot.dose, ' g'],
    ['Yield', '추출량', shot.yield, ' g'],
    ['Time', '시간', shot.time, ' s'],
    ['Grind', '분쇄도', shot.grind, ''],
  ];
  metrics.forEach(([en, ko, v, u], index) => {
    const x = 72 + (index % 2) * 485,
      y = 1240 + Math.floor(index / 2) * 153;
    c.fillStyle = '#c6c2b7';
    font(30);
    c.fillText(t(en, ko), x, y);
    c.fillStyle = '#fff9ed';
    font(54, 700);
    c.fillText(has(v) ? String(v) + u : '—', x, y + 69, 440);
  });
  c.fillStyle = '#cccbc2';
  font(31);
  wrap(c, [shot.machineName, shot.grinderName].filter(Boolean).join('  /  '), 72, 1562, 920, 39);
  c.strokeStyle = '#514b42';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(72, 1663);
  c.lineTo(1008, 1663);
  c.stroke();
  c.drawImage(qr, 72, 1712, 128, 128);
  c.fillStyle = '#fff9ed';
  font(38, 750);
  c.fillText(t('Dial in your shot.', '내 샷도 맞춰 보기'), 230, 1766);
  c.fillStyle = '#ff9b75';
  font(29);
  c.fillText('flrngel.github.io/epresso-optimizer', 230, 1821);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Image export failed'))), 'image/png'),
  );
}
