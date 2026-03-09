const box = document.getElementById("particle-box");
const canvas = document.getElementById("particle-canvas");
const shapeButtons = document.querySelectorAll(".shape-button");
const particleCountInput = document.getElementById("particle-count");
const particleCountValue = document.getElementById("particle-count-value");
const inertiaInput = document.getElementById("inertia-control");
const inertiaValue = document.getElementById("inertia-value");
const avoidanceInput = document.getElementById("avoidance-control");
const avoidanceValue = document.getElementById("avoidance-value");
const idleSpeedInput = document.getElementById("idle-speed-control");
const idleSpeedValue = document.getElementById("idle-speed-value");
const returnForceInput = document.getElementById("return-force-control");
const returnForceValue = document.getElementById("return-force-value");
const noisinessInput = document.getElementById("noisiness-control");
const noisinessValue = document.getElementById("noisiness-value");
const ctx = canvas.getContext("2d");

const DEFAULT_PARTICLE_COUNT = 240;
let particleCount = DEFAULT_PARTICLE_COUNT;
const particles = [];

const SHAPE_RING = "ring";
const SHAPE_BALL = "ball";
const SHAPE_SQUARE = "square";

let activeShape = SHAPE_RING;

const tuning = {
  inertia: 0.9,
  avoidance: 1.15,
  idleSpeed: 1,
  returnForce: 0.017,
  noisiness: 0.35
};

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
  if (particleCountValue) {
    particleCountValue.textContent = String(particleCount);
  }
}

function syncTuningLabels() {
  if (inertiaValue) {
    inertiaValue.textContent = tuning.inertia.toFixed(2);
  }

  if (avoidanceValue) {
    avoidanceValue.textContent = tuning.avoidance.toFixed(2);
  }

  if (idleSpeedValue) {
    idleSpeedValue.textContent = tuning.idleSpeed.toFixed(2);
  }

  if (returnForceValue) {
    returnForceValue.textContent = tuning.returnForce.toFixed(3);
  }

  if (noisinessValue) {
    noisinessValue.textContent = tuning.noisiness.toFixed(2);
  }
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
      wobbleSeed: random(0, Math.PI * 2),
      noisePhaseX: random(0, Math.PI * 2),
      noisePhaseY: random(0, Math.PI * 2),
      noiseSpeed: random(0.8, 1.8)
    });
  }
}

function setParticleCount(nextCount) {
  if (!Number.isFinite(nextCount)) {
    return;
  }

  const normalizedCount = Math.max(20, Math.round(nextCount));
  particleCount = normalizedCount;

  syncParticleCountLabel();
  createParticles();
}

function setInertia(rawValue) {
  if (!Number.isFinite(rawValue)) {
    return;
  }

  tuning.inertia = Math.max(0.84, Math.min(0.97, rawValue / 100));
  syncTuningLabels();
}

function setAvoidance(rawValue) {
  if (!Number.isFinite(rawValue)) {
    return;
  }

  tuning.avoidance = Math.max(0.2, Math.min(2.6, rawValue / 100));
  syncTuningLabels();
}

function setIdleSpeed(rawValue) {
  if (!Number.isFinite(rawValue)) {
    return;
  }

  tuning.idleSpeed = Math.max(0.2, Math.min(2.2, rawValue / 100));
  syncTuningLabels();
}

function setReturnForce(rawValue) {
  if (!Number.isFinite(rawValue)) {
    return;
  }

  tuning.returnForce = Math.max(0.004, Math.min(0.04, rawValue / 1000));
  syncTuningLabels();
}

function setNoisiness(rawValue) {
  if (!Number.isFinite(rawValue)) {
    return;
  }

  tuning.noisiness = Math.max(0, Math.min(2, rawValue / 100));
  syncTuningLabels();
}

function getShapeTarget(particle, t) {
  const idleT = t * tuning.idleSpeed;

  if (activeShape === SHAPE_BALL) {
    const angle = particle.diskAngle + idleT * 0.22 + Math.sin(idleT * 0.45 + particle.wobbleSeed) * 0.08;
    const radialDrift = 1 + Math.sin(idleT * particle.phaseSpeed + particle.wobbleSeed) * 0.03;
    const radius = ballRadius * particle.diskRadiusFactor * radialDrift;

    return {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius
    };
  }

  if (activeShape === SHAPE_SQUARE) {
    return {
      x: centerX + particle.squareX * squareHalf + Math.sin(idleT * particle.phaseSpeed + particle.wobbleSeed) * 3.5,
      y: centerY + particle.squareY * squareHalf + Math.cos(idleT * (particle.phaseSpeed * 0.9) + particle.wobbleSeed) * 3.5
    };
  }

  const clockwiseRotation = idleT * 0.55;
  const wobble = Math.sin(idleT * particle.phaseSpeed + particle.wobbleSeed) * 7;
  const angleDrift = Math.sin(idleT * 0.35 + particle.wobbleSeed) * 0.045;
  const radius = ringRadius + particle.ringOffset + wobble;

  return {
    x: centerX + Math.cos(particle.ringAngle + clockwiseRotation + angleDrift) * radius,
    y: centerY + Math.sin(particle.ringAngle + clockwiseRotation + angleDrift) * radius
  };
}

function updateParticles(time) {
  const t = time * 0.001;
  const mouseEase = 0.08 + (1 - tuning.inertia) * 0.9;
  const settleStrength = tuning.returnForce;
  const damping = tuning.inertia;

  if (mouse.inside) {
    mouse.x += (mouse.targetX - mouse.x) * mouseEase;
    mouse.y += (mouse.targetY - mouse.y) * mouseEase;
  }

  for (let i = 0; i < particles.length; i += 1) {
    const particle = particles[i];
    const target = getShapeTarget(particle, t);

    particle.vx += (target.x - particle.x) * settleStrength;
    particle.vy += (target.y - particle.y) * settleStrength;

    if (mouse.inside) {
      const dx = particle.x - mouse.x;
      const dy = particle.y - mouse.y;
      const distanceSq = dx * dx + dy * dy;
      const radiusSq = mouse.radius * mouse.radius;

      if (distanceSq < radiusSq) {
        const distance = Math.sqrt(distanceSq) || 0.0001;
        const strength = (1 - distance / mouse.radius) * tuning.avoidance;
        particle.vx += (dx / distance) * strength;
        particle.vy += (dy / distance) * strength;
      }
    }

    const noiseT = t * particle.noiseSpeed;
    const noiseForce = tuning.noisiness * 0.08;
    particle.vx += Math.sin(noiseT + particle.noisePhaseX) * noiseForce;
    particle.vy += Math.cos(noiseT + particle.noisePhaseY) * noiseForce;

    particle.vx *= damping;
    particle.vy *= damping;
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

  syncParticleCountLabel();

  particleCountInput.addEventListener("input", (event) => {
    setParticleCount(Number(event.target.value));
  });
}

if (inertiaInput) {
  setInertia(Number(inertiaInput.value));

  inertiaInput.addEventListener("input", (event) => {
    setInertia(Number(event.target.value));
  });
}

if (avoidanceInput) {
  setAvoidance(Number(avoidanceInput.value));

  avoidanceInput.addEventListener("input", (event) => {
    setAvoidance(Number(event.target.value));
  });
}

if (idleSpeedInput) {
  setIdleSpeed(Number(idleSpeedInput.value));

  idleSpeedInput.addEventListener("input", (event) => {
    setIdleSpeed(Number(event.target.value));
  });
}

if (returnForceInput) {
  setReturnForce(Number(returnForceInput.value));

  returnForceInput.addEventListener("input", (event) => {
    setReturnForce(Number(event.target.value));
  });
}

if (noisinessInput) {
  setNoisiness(Number(noisinessInput.value));

  noisinessInput.addEventListener("input", (event) => {
    setNoisiness(Number(event.target.value));
  });
}

syncTuningLabels();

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
createParticles();
requestAnimationFrame(tick);