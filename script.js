const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

// Paleta RGB: amarelo, roxo e rosa
const COLORS = [
  'rgb(255, 223, 0)',
  'rgb(168, 85, 247)',
  'rgb(236, 72, 153)',
  'rgb(255, 105, 180)'
];

function randomColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

// Função para desenhar coração no Canvas
function drawHeart(x, y, size, color, alpha = 1, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;

  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(0, topCurveHeight);
  ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
  ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.1, 0, size);
  ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.1, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
  ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Corações flutuantes de fundo
const floatingHearts = Array.from({ length: 28 }, () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  size: Math.random() * 18 + 10,
  speedY: Math.random() * 0.9 + 0.4,
  sway: Math.random() * 0.02 + 0.01,
  angle: Math.random() * Math.PI * 2,
  color: randomColor(),
  alpha: Math.random() * 0.5 + 0.25
}));

// Partículas de explosão / rastro do mouse
let burstParticles = [];

function spawnBurst(x, y, count = 25) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 5 + 1.5;
    burstParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: Math.random() * 14 + 6,
      color: randomColor(),
      alpha: 1,
      life: Math.random() * 0.018 + 0.012,
      isHeart: Math.random() > 0.3
    });
  }
}

// Rastro interativo no mouse e toque
function handlePointerMove(e) {
  const x = e.touches ? e.touches[0].clientX : e.clientX;
  const y = e.touches ? e.touches[0].clientY : e.clientY;
  if (Math.random() > 0.45) {
    burstParticles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 1.6,
      vy: -Math.random() * 2 - 0.5,
      size: Math.random() * 12 + 6,
      color: randomColor(),
      alpha: 0.95,
      life: 0.025,
      isHeart: true
    });
  }
}

window.addEventListener('mousemove', handlePointerMove);
window.addEventListener('touchmove', handlePointerMove, { passive: true });
window.addEventListener('click', (e) => spawnBurst(e.clientX, e.clientY, 16));

// Loop de animação
function animate() {
  ctx.clearRect(0, 0, width, height);

  // Atualiza corações de fundo
  for (const h of floatingHearts) {
    h.y -= h.speedY;
    h.angle += h.sway;
    h.x += Math.sin(h.angle) * 0.7;

    if (h.y < -40) {
      h.y = height + 30;
      h.x = Math.random() * width;
    }

    drawHeart(h.x, h.y, h.size, h.color, h.alpha, Math.sin(h.angle) * 0.25);
  }

  // Atualiza partículas de explosão / rastro
  for (let i = burstParticles.length - 1; i >= 0; i--) {
    const p = burstParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.04; // gravidade leve
    p.alpha -= p.life;

    if (p.alpha <= 0) {
      burstParticles.splice(i, 1);
      continue;
    }

    if (p.isHeart) {
      drawHeart(p.x, p.y, p.size, p.color, p.alpha, p.vx * 0.1);
    } else {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size / 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  requestAnimationFrame(animate);
}

animate();

// Interação da Tela de Abertura
const introScreen = document.getElementById('intro-screen');
const openBtn = document.getElementById('open-btn');
const mainContent = document.getElementById('main-content');

openBtn.addEventListener('click', () => {
  spawnBurst(width / 2, height / 2, 45);
  introScreen.classList.add('fade-out');
  mainContent.classList.remove('hidden');
  setTimeout(() => {
    introScreen.style.display = 'none';
    observeCards();
  }, 750);
});

// Animação de aparecer ao rolar a página
function observeCards() {
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.18 }
  );

  reveals.forEach((el) => observer.observe(el));
}

// Botão Final: Fogos de Corações + Modal
const celebrateBtn = document.getElementById('celebrate-btn');
const modal = document.getElementById('modal');
const closeModalBtn = document.getElementById('close-modal');

celebrateBtn.addEventListener('click', () => {
  modal.classList.remove('hidden');
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      const rx = Math.random() * (width * 0.7) + width * 0.15;
      const ry = Math.random() * (height * 0.5) + height * 0.15;
      spawnBurst(rx, ry, 38);
    }, i * 240);
  }
});

closeModalBtn.addEventListener('click', () => {
  modal.classList.add('hidden');
});

modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.add('hidden');
});