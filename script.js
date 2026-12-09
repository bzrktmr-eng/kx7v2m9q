/* ===== МУЗЫКА / ПЛЕЕР ===== */
const audio        = document.getElementById('audio');
const openBtn      = document.getElementById('openBtn');
const playBtn      = document.getElementById('playBtn');
const fill         = document.getElementById('fill');
const progress     = document.getElementById('progress');
const currentEl    = document.getElementById('current');
const durationEl   = document.getElementById('duration');
const volumeSlider = document.getElementById('volume');

function fmt(sec){
  if(!isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

/* Плавный скролл */
function smoothScrollTo(targetY, duration = 1000) {
  const startY = window.pageYOffset;
  const diff = targetY - startY;
  let start;

  function step(timestamp) {
    if (!start) start = timestamp;
    const time = timestamp - start;
    const p = Math.min(time / duration, 1);
    const eased = p < 0.5
      ? 4 * p * p * p
      : 1 - Math.pow(-2 * p + 2, 3) / 2;
    window.scrollTo(0, startY + diff * eased);
    if (time < duration) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

openBtn?.addEventListener('click', () => {
  if (audio) {
    audio.play().catch(()=>{});
  }
  const next = document.getElementById('gym');
  if (next) {
    const targetY = next.getBoundingClientRect().top + window.pageYOffset;
    smoothScrollTo(targetY, 1000);
  }
});

playBtn?.addEventListener('click', () => {
  if (!audio) return;
  if (audio.paused) audio.play();
  else audio.pause();
});

if (audio) {
  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    fill.style.width = (audio.currentTime / audio.duration * 100) + '%';
    currentEl.textContent = fmt(audio.currentTime);
  });
  audio.addEventListener('loadedmetadata', () => {
    durationEl.textContent = fmt(audio.duration);
  });
  audio.addEventListener('play',  () => playBtn.textContent = '⏸');
  audio.addEventListener('pause', () => playBtn.textContent = '▶');
  audio.addEventListener('ended', () => playBtn.textContent = '▶');
}

progress?.addEventListener('click', (e) => {
  if (!audio || !audio.duration) return;
  const rect = progress.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const pct = Math.min(Math.max(x / rect.width, 0), 1);
  audio.currentTime = pct * audio.duration;
});

/* Управление громкостью */
if (volumeSlider && audio) {
  volumeSlider.value = audio.volume || 0.6;
  audio.volume = volumeSlider.value;

  volumeSlider.addEventListener('input', (e) => {
    audio.volume = e.target.value;
  });
}

/* ===== ПОЯВЛЕНИЕ БЛОКОВ ПРИ СКРОЛЛЕ ===== */
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('animate-in');
      io.unobserve(e.target);
    }
  });
}, {threshold:.15});

document
  .querySelectorAll('.story__text, .story__media, .letter__text, .song h2, .player')
  .forEach(el => io.observe(el));

/* ===== КОНФЕТТИ ===== */
const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
let parts = [];

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
addEventListener('resize', resize);
resize();

function burst() {
  for (let i = 0; i < 140; i++) {
    parts.push({
      x: innerWidth / 2,
      y: innerHeight / 2,
      vx: (Math.random() - .5) * 14,
      vy: (Math.random() - .5) * 14 - 4,
      size: 4 + Math.random() * 6,
      color: ['#f3b6c2','#e9c46a','#f6e9df','#c97b63'][Math.floor(Math.random()*4)],
      life: 100 + Math.random() * 60
    });
  }
}

function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  parts.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.12;
    p.life--;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(p.life / 160, 0);
    ctx.fillRect(p.x, p.y, p.size, p.size);
  });
  parts = parts.filter(p => p.life > 0);
  ctx.globalAlpha = 1;
  requestAnimationFrame(loop);
}
loop();

document.getElementById('cakeBtn')?.addEventListener('click', burst);