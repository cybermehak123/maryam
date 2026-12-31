const $ = id => document.getElementById(id);
const pages = document.querySelectorAll('.page');
let current = 0, typing, counting, delay, audio, volume, muted = false;

const message = `Dear Maryam ❤️

As we welcome another beautiful year, I just want to wish you endless happiness, success, peace and countless reasons to smile.

May this year bring beautiful memories, new opportunities and everything your heart wishes for.

I hope every day of this new year becomes a little more special and every dream of yours comes closer to reality.

Thank you for being someone worth celebrating.

Wishing you a wonderful and magical 2027!

With lots of good wishes,
Sami ❤️`;

function show(n) {
  clearInterval(typing); clearInterval(counting); clearTimeout(delay);
  pages[current].classList.remove('active');
  current = n;
  pages[n].classList.add('active');
  scrollTo(0, 0);
  const left = pages.length - 1 - n;
  $('progress').hidden = n === 0;
  $('left').textContent = left ? `${left} surprise${left > 1 ? 's' : ''} left` : 'The biggest surprise ❤️';
  $('bar').style.width = (n / (pages.length - 1)) * 100 + '%';
  if (n === 1) countdown();
  if (n === 3) openLetter();
  if (n === 6) playMusic();
}
document.querySelectorAll('.next').forEach(b => b.onclick = () => show(current + 1));

/* Password */
function unlock() {
  const input = $('pass');
  if (input.value !== '1525') {
    $('error').textContent = "Oops! That's not the magic number. Try again ❤️";
    input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake');
    return;
  }
  // Browsers allow sound only after a click, so prepare audio here
  audio = new (window.AudioContext || window.webkitAudioContext)();
  volume = audio.createGain();
  volume.connect(audio.destination);
  $('unlock').disabled = true;
  $('error').textContent = 'Unlocked ✨';
  $('lock').textContent = '🔓';
  $('lock').classList.add('open');
  setTimeout(() => show(1), 1500);
}
$('unlock').onclick = unlock;
$('pass').onkeydown = e => { if (e.key === 'Enter') unlock(); };

/* Countdown to 1 January 2027 (visitor's local time) */
function countdown() {
  const target = new Date(2027, 0, 1).getTime();
  const tick = () => {
    const t = Math.max(0, Math.floor((target - Date.now()) / 1000));
    $('d').textContent = Math.floor(t / 86400);
    $('h').textContent = String(Math.floor(t / 3600) % 24).padStart(2, '0');
    $('m').textContent = String(Math.floor(t / 60) % 60).padStart(2, '0');
    $('s').textContent = String(t % 60).padStart(2, '0');
    if (!t) {
      clearInterval(counting);
      for (let i = 0; i < 6; i++) setTimeout(firework, i * 350);
      delay = setTimeout(() => show(2), 3500);
    }
  };
  counting = setInterval(tick, 1000);
  tick();
}

/* Envelope and typing */
function openLetter() {
  $('letter').hidden = true;
  $('letter').textContent = '';
  $('envelope').hidden = false;
  delay = setTimeout(() => {
    $('envelope').hidden = true;
    $('letter').hidden = false;
    const chars = Array.from(message);
    let i = 0;
    typing = setInterval(() => {
      $('letter').textContent += chars[i++];
      if (i === chars.length) clearInterval(typing);
    }, 35);
  }, 2500);
}

/* Gift */
$('gift').onclick = () => {
  $('gift').classList.add('open');
  $('wish').hidden = false;
  for (let i = 0; i < 3; i++) setTimeout(firework, i * 250);
};
$('replay').onclick = () => location.reload();

/* Soft music-box melody, no audio file needed */
function playMusic() {
  if (!audio) return;
  $('mute').hidden = false;
  const notes = [523, 659, 784, 1047, 784, 659, 587, 698, 880, 698, 494, 587, 784, 587];
  let i = 0;
  setInterval(() => {
    const osc = audio.createOscillator(), g = audio.createGain(), now = audio.currentTime;
    osc.frequency.value = notes[i++ % notes.length];
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    osc.connect(g).connect(volume);
    osc.start(now); osc.stop(now + 1.2);
  }, 450);
}
$('mute').onclick = () => {
  muted = !muted;
  volume.gain.value = muted ? 0 : 1;
  $('mute').textContent = muted ? '🔇' : '🔊';
};

/* Floating hearts (golden on the last page) */
setInterval(() => {
  if (document.hidden) return;
  const h = document.createElement('span');
  h.textContent = current === 6 ? '💛' : ['💗', '💜', '❤️'][Math.floor(Math.random() * 3)];
  h.style.left = Math.random() * 100 + '%';
  h.style.fontSize = 12 + Math.random() * 22 + 'px';
  h.style.animationDuration = 6 + Math.random() * 6 + 's';
  h.onanimationend = () => h.remove();
  $('hearts').appendChild(h);
}, 600);

/* Stars and fireworks */
const canvas = $('sky'), ctx = canvas.getContext('2d');
let sparks = [], stars = [];
function resize() {
  canvas.width = innerWidth; canvas.height = innerHeight;
  stars = Array.from({ length: 90 }, () => [Math.random() * innerWidth, Math.random() * innerHeight, Math.random() * 6]);
}
addEventListener('resize', resize);
resize();

function firework() {
  const x = Math.random() * canvas.width, y = Math.random() * canvas.height * 0.6;
  const color = ['#ff6fae', '#ffd479', '#b983ff', '#ffffff'][Math.floor(Math.random() * 4)];
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * Math.PI * 2, v = Math.random() * 5;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color });
  }
}
setInterval(() => { if (!document.hidden && (current === 2 || current === 6)) firework(); }, 700);

(function draw(time = 0) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  for (const [x, y, p] of stars) {
    ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(time / 900 + p));
    ctx.fillRect(x, y, 2, 2);
  }
  sparks = sparks.filter(s => s.life > 0);
  for (const s of sparks) {
    s.x += s.vx; s.y += s.vy; s.vy += 0.04; s.life -= 0.014;
    ctx.globalAlpha = Math.max(0, s.life);
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x, s.y, 3, 3);
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(draw);
})();