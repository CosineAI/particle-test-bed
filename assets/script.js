const box = document.getElementById("particle-box");
const canvas = document.getElementById("particle-canvas");
const ctx = canvas.getContext("2d");

const PARTICLE_COUNT = 240;
const particles = [];

const mouse = {
  x: 0,
  y: 0,
  inside: false,
  radius: 110
};

let width = 0;
let height = 0;
let centerX = 0;
let centerY = 0;
let ringRadius = 0;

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
}

function createParticles() {
  particles.length = 0;

  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    const angle = (i / PARTICLE_COUNT) * Math.PI * 2 + random(-0.12, 0.12);
    const baseRadius = ringRadius + random(-32, 32);

    const targetX = centerX + Math.cos(angle) * baseRadius;
    const targetY = centerY + Math.sin(angle) * baseRadius;

    particles.push({
      x: targetX + random(-120, 120),
      y: targetY + random(-120, 120),
      vx: random(-0.5, 0.5),
      vy: random(-0.5, 0.5),
      angle,
      baseRadius,
      size: randomParticleSize(),
      alpha: random(0.4, 0.95),
      phaseSpeed: random(0.8, 1.5),
      wobbleSeed: random(0, Math.PI * 2)
    });
  }
}

function updateParticles(time) {
  const t = time * 0.001;

  for (let i = 0; i < particles.length; i += 1) {
    const particle = particles[i];

    const wobble = Math.sin(t * particle.phaseSpeed + particle.wobbleSeed) * 7;
    const angleDrift = Math.sin(t * 0.35 + particle.wobbleSeed) * 0.045;
    const orbitalRadius = particle.baseRadius + wobble;
    const targetX = centerX + Math.cos(particle.angle + angleDrift) * orbitalRadius;
    const targetY = centerY + Math.sin(particle.angle + angleDrift) * orbitalRadius;

    particle.vx += (targetX - particle.x) * 0.02;
    particle.vy += (targetY - particle.y) * 0.02;

    if (mouse.inside) {
      const dx = particle.x - mouse.x;
      const dy = particle.y - mouse.y;
      const distanceSq = dx * dx + dy * dy;
      const radiusSq = mouse.radius * mouse.radius;

      if (distanceSq < radiusSq) {
        const distance = Math.sqrt(distanceSq) || 0.0001;
        const strength = (1 - distance / mouse.radius) * 2.2;
        particle.vx += (dx / distance) * strength;
        particle.vy += (dy / distance) * strength;
      }
    }

    particle.vx *= 0.92;
    particle.vy *= 0.92;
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

function drawParticles() {
  ctx.clearRect(0, 0, width, height);

  ctx.beginPath();
  ctx.strokeStyle = "rgba(132, 160, 250, 0.18)";
  ctx.lineWidth = 1;
  ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
  ctx.stroke();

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

box.addEventListener("pointermove", (event) => {
  const rect = box.getBoundingClientRect();
  mouse.x = event.clientX - rect.left;
  mouse.y = event.clientY - rect.top;
  mouse.inside = true;
});

box.addEventListener("pointerenter", () => {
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
createParticles();
requestAnimationFrame(tick);