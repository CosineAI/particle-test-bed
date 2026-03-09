const box = document.getElementById("particle-box");
const canvas = document.getElementById("particle-canvas");
const shapeButtons = document.querySelectorAll(".shape-button");
const particleCountInput = document.getElementById("particle-count");
const particleCountValue = document.getElementById("particle-count-value");
const ctx = canvas.getContext("2d");

const DEFAULT_PARTICLE_COUNT = 240;
let particleCount = DEFAULT_PARTICLE_COUNT;
const particles = [];

const SHAPE_RING = "ring";
const SHAPE_BALL = "ball";
const SHAPE_SQUARE = "square";

let activeShape = SHAPE_RING;

const mouse = {
  x: 0,
  y: 0,
  targetX: 0,
  targetY: 0,
  inside: false,
  radius: 110
};

let width = 0;
let height = 0;
let centerX = 0;
let centerY = 0;
let ringRadius = 0;
let ballRadius = 0;
let squareHalf = 0;

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function randomParticleSize() {
  const roll = Math.random();

  if (roll < 0.58) {
    return random(0.8, 1.9);
  }

  if (roll < 0.9) {
    return random(1.9, 3.4);
  }

  return random(3.4, 5.8);
}

function syncParticleCountLabel() {
  particleCountValue.textContent = String(particleCount);
}

function resizeCanvas() {
  const rect = box.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  width = rect.width;
  height = rect.height;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  centerX = width * 0.5;
  centerY = height * 0.5;
  ringRadius = Math.min(width, height) * 0.3;
  ballRadius = Math.min(width, height) * 0.23;
  squareHalf = Math.min(width, height) * 0.25;

  if (!mouse.inside) {
    mouse.x = centerX;
    mouse.y = centerY;
    mouse.targetX = centerX;
    mouse.targetY = centerY;
  }
}

function createParticles() {
  particles.length = 0;

  for (let i = 0; i < particleCount; i += 1) {
    const ringAngle = (i / particleCount) * Math.PI * 2 + random(-0.12, 0.12);
    const ringOffset = random(-32, 32);
    const diskAngle = random(0, Math.PI * 2);
    const diskRadiusFactor = Math.sqrt(Math.random());

    particles.push({
      x: centerX + random(-120, 120),
      y: centerY + random(-120, 120),
      vx: random(-0.35, 0.35),
      vy: random(-0.35, 0.35),
      ringAngle,
      ringOffset,
      diskAngle,
      diskRadiusFactor,
      squareX: random(-1, 1),
      squareY: random(-1, 1),
      size: randomParticleSize(),
      alpha: random(0.4, 0.95),
      phaseSpeed: random(0.8, 1.5),
      wobbleSeed: random(0, Math.PI * 2)
    });
  }
}

function setParticleCount(nextCount) {
  if (!Number.isFinite(nextCount)) {
    return;
  }

  const normalizedCount = Math.max(20, Math.round(nextCount));
  particleCount = normalizedCount;

  if (particleCountValue) {
    particleCountValue.textContent = String(normalizedCount);
  }

  createParticles();
}

function getShapeTarget(particle, t) {
  if (activeShape === SHAPE_BALL) {
    const angle = particle.diskAngle + Math.sin(t * 0.45 + particle.wobbleSeed) * 0.08;
    const radialDrift = 1 + Math.sin(t * particle.phaseSpeed + particle.wobbleSeed) * 0.03;
    const radius = ballRadius * particle.diskRadiusFactor * radialDrift;

    return {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius
    };
  }

  if (activeShape === SHAPE_SQUARE) {
    return {
      x: centerX + particle.squareX * squareHalf + Math.sin(t * particle.phaseSpeed + particle.wobbleSeed) * 3.5,
      y: centerY + particle.squareY * squareHalf + Math.cos(t * (particle.phaseSpeed * 0.9) + particle.wobbleSeed) * 3.5
    };
  }

  const wobble = Math.sin(t * particle.phaseSpeed + particle.wobbleSeed) * 7;
  const angleDrift = Math.sin(t * 0.35 + particle.wobbleSeed) * 0.045;
  const radius = ringRadius + particle.ringOffset + wobble;

  return {
    x: centerX + Math.cos(particle.ringAngle + angleDrift) * radius,
    y: centerY + Math.sin(particle.ringAngle + angleDrift) * radius
  };
}

function updateParticles(time) {
  const t = time * 0.001;

  if (mouse.inside) {
    mouse.x += (mouse.targetX - mouse.x) * 0.14;
    mouse.y += (mouse.targetY - mouse.y) * 0.14;
  }

  for (let i = 0; i < particles.length; i += 1) {
    const particle = particles[i];
    const target = getShapeTarget(particle, t);

    particle.vx += (target.x - particle.x) * 0.015;
    particle.vy += (target.y - particle.y) * 0.015;

    if (mouse.inside) {
      const dx = particle.x - mouse.x;
      const dy = particle.y - mouse.y;
      const distanceSq = dx * dx + dy * dy;
      const radiusSq = mouse.radius * mouse.radius;

      if (distanceSq < radiusSq) {
        const distance = Math.sqrt(distanceSq) || 0.0001;
        const strength = (1 - distance / mouse.radius) * 1.15;
        particle.vx += (dx / distance) * strength;
        particle.vy += (dy / distance) * strength;
      }
    }

    particle.vx *= 0.9;
    particle.vy *= 0.9;
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.x < 0) {
      particle.x = 0;
      particle.vx *= -0.5;
    } else if (particle.x > width) {
      particle.x = width;
      particle.vx *= -0.5;
    }

    if (particle.y < 0) {
      particle.y = 0;
      particle.vy *= -0.5;
    } else if (particle.y > height) {
      particle.y = height;
      particle.vy *= -0.5;
    }
  }
}

function drawShapeGuide() {
  ctx.beginPath();
  ctx.strokeStyle = "rgba(132, 160, 250, 0.2)";
  ctx.lineWidth = 1;

  if (activeShape === SHAPE_BALL) {
    ctx.arc(centerX, centerY, ballRadius, 0, Math.PI * 2);
  } else if (activeShape === SHAPE_SQUARE) {
    ctx.rect(centerX - squareHalf, centerY - squareHalf, squareHalf * 2, squareHalf * 2);
  } else {
    ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
  }

  ctx.stroke();
}

function drawParticles() {
  ctx.clearRect(0, 0, width, height);
  drawShapeGuide();

  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  for (let i = 0; i < particles.length; i += 1) {
    const particle = particles[i];
    ctx.beginPath();
    ctx.fillStyle = `rgba(140, 214, 255, ${particle.alpha})`;
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function tick(time) {
  updateParticles(time);
  drawParticles();
  requestAnimationFrame(tick);
}

shapeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeShape = button.dataset.shape;
    shapeButtons.forEach((candidate) => {
      candidate.classList.toggle("is-active", candidate === button);
    });
  });
});

if (particleCountInput) {
  const initialParticleCount = Number(particleCountInput.value);

  if (Number.isFinite(initialParticleCount)) {
    particleCount = initialParticleCount;
  }

  if (particleCountValue) {
    particleCountValue.textContent = String(particleCount);
  }

  particleCountInput.addEventListener("input", (event) => {
    setParticleCount(Number(event.target.value));
  });
}

particleCountSlider.addEventListener("input", () => {
  particleCount = Number(particleCountSlider.value);
  syncParticleCountLabel();
  createParticles();
});

box.addEventListener("pointerenter", (event) => {
  const rect = box.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  mouse.inside = true;
  mouse.x = x;
  mouse.y = y;
  mouse.targetX = x;
  mouse.targetY = y;
});

box.addEventListener("pointermove", (event) => {
  const rect = box.getBoundingClientRect();
  mouse.targetX = event.clientX - rect.left;
  mouse.targetY = event.clientY - rect.top;
  mouse.inside = true;
});

box.addEventListener("pointerleave", () => {
  mouse.inside = false;
});

window.addEventListener("resize", () => {
  resizeCanvas();
  createParticles();
});

resizeCanvas();
syncParticleCountLabel();
createParticles();
requestAnimationFrame(tick);