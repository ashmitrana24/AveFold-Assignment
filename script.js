const root = document.documentElement;
const card = document.getElementById('card');
const avatar = document.getElementById('avatar');
const theme = document.getElementById('theme');
const follow = document.getElementById('follow');
const dialog = document.getElementById('about-dialog');
const notice = document.getElementById('notice');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
function setTheme(value) {
  const dark = value === 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  document.getElementById('theme-label').textContent = dark ? 'Light mode' : 'Dark mode';
  theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}
setTheme(read('ashmit-theme') || 'dark');
theme.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  save('ashmit-theme', next);
});
let style = Number(read('ashmit-avatar'));
if (![0, 1, 2].includes(style)) style = 0;
function setStyle() {
  avatar.dataset.style = String(style);
  avatar.setAttribute('aria-label', 'Change avatar style, current style ' + (style + 1) + ' of 3');
}
setStyle();
avatar.addEventListener('click', () => {
  style = (style + 1) % 3;
  setStyle();
  save('ashmit-avatar', String(style));
});
follow.addEventListener('click', () => {
  const active = follow.getAttribute('aria-pressed') !== 'true';
  follow.setAttribute('aria-pressed', String(active));
  follow.setAttribute('aria-label', active ? 'Unfollow' : 'Follow');
  follow.title = active ? 'Following' : 'Follow';
});
function resetFace() {
  for (const name of ['--face-x', '--face-y', '--eye-x', '--eye-y']) avatar.style.removeProperty(name);
}
card.addEventListener('pointermove', event => {
  if (motion.matches || event.pointerType === 'touch') return;
  const box = avatar.getBoundingClientRect();
  const x = Math.max(-1, Math.min(1, (event.clientX - box.left - box.width / 2) / 180));
  const y = Math.max(-1, Math.min(1, (event.clientY - box.top - box.height / 2) / 180));
  avatar.style.setProperty('--face-x', (x * 2.5) + 'px');
  avatar.style.setProperty('--face-y', (y * 2) + 'px');
  avatar.style.setProperty('--eye-x', (x * 3) + 'px');
  avatar.style.setProperty('--eye-y', (y * 2.5) + 'px');
});
card.addEventListener('pointerleave', resetFace);
motion.addEventListener('change', resetFace);
let expression = 0;
setInterval(() => {
  if (motion.matches || document.hidden) return;
  expression = (expression + 1) % 3;
  avatar.dataset.expression = String(expression);
}, 1000);
let noticeTimer;
function tell(message) {
  notice.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 3500);
}
document.getElementById('copy').addEventListener('click', async () => {
  const email = 'ashmit.rana2019@gmail.com';
  try {
    if (!navigator.clipboard) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(email);
    tell('Email copied to clipboard.');
  } catch {
    const field = document.createElement('textarea');
    field.value = email;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    field.remove();
    document.getElementById('copy').focus();
    tell(copied ? 'Email copied to clipboard.' : 'Email: ' + email);
  }
});
document.getElementById('about').addEventListener('click', () => dialog.showModal());
document.getElementById('close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
