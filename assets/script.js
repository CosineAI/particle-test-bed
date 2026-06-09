const box = document.getElementById("particle-box");
const canvas = document.getElementById("particle-canvas");
const shapeButtons = document.querySelectorAll(".shape-button");
const particleCountInput = document.getElementById("particle-count");
const particleCountValue = document.getElementById("particle-count-value");
const particleCountNumberInput = document.getElementById("particle-count-number");
const inertiaInput = document.getElementById("inertia-control");
const inertiaValue = document.getElementById("inertia-value");
const inertiaNumberInput = document.getElementById("inertia-number");
const avoidanceInput = document.getElementById("avoidance-control");
const avoidanceValue = document.getElementById("avoidance-value");
const avoidanceNumberInput = document.getElementById("avoidance-number");
const idleSpeedInput = document.getElementById("idle-speed-control");
const idleSpeedValue = document.getElementById("idle-speed-value");
const idleSpeedNumberInput = document.getElementById("idle-speed-number");
const returnForceInput = document.getElementById("return-force-control");
const returnForceValue = document.getElementById("return-force-value");
const returnForceNumberInput = document.getElementById("return-force-number");
const noisinessInput = document.getElementById("noisiness-control");
const noisinessValue = document.getElementById("noisiness-value");
const noisinessNumberInput = document.getElementById("noisiness-number");
const themeSelect = document.getElementById("theme-select");
const mouseForceSelect = document.getElementById("mouse-force-select");
const themeEditorPageStartInput = document.getElementById("theme-editor-page-start");
const themeEditorPageMidInput = document.getElementById("theme-editor-page-mid");
const themeEditorPageEndInput = document.getElementById("theme-editor-page-end");
const themeEditorAccentInput = document.getElementById("theme-editor-accent");
const themeEditorPanelInput = document.getElementById("theme-editor-panel");
const themeEditorParticleInput = document.getElementById("theme-editor-particle");
const themeEditorResetButton = document.getElementById("theme-editor-reset");
const ctx = canvas.getContext("2d");

const DEFAULT_PARTICLE_COUNT = 240;
let particleCount = DEFAULT_PARTICLE_COUNT;
const particles = [];

const SHAPE_RING = "ring";
const SHAPE_BALL = "ball";
const SHAPE_FIREWORKS = "fireworks";
const SHAPE_SQUARE = "square";
const SHAPE_LINE = "line";

const FORCE_CIRCULAR_REPULSION = "circular-repulsion";
const FORCE_GRAVITY_ATTRACTION = "gravity-attraction";
const FORCE_GRAVITY_REPULSION = "gravity-repulsion";
const FORCE_VORTEX_CLOCKWISE = "vortex-clockwise";
const FORCE_VORTEX_COUNTERCLOCKWISE = "vortex-counterclockwise";
const FORCE_MAGNETIC = "magnetic";
const FORCE_DIRECTIONAL_DRIFT = "directional-drift";

const MOUSE_FORCE_OPTIONS = [
  { id: FORCE_CIRCULAR_REPULSION, label: "Circular Repulsion" },
  { id: FORCE_GRAVITY_ATTRACTION, label: "Gravitation Attraction" },
  { id: FORCE_GRAVITY_REPULSION, label: "Gravitation Repulsion (Inverse Square)" },
  { id: FORCE_VORTEX_CLOCKWISE, label: "Vortex Clockwise" },
  { id: FORCE_VORTEX_COUNTERCLOCKWISE, label: "Vortex Counterclockwise" },
  { id: FORCE_MAGNETIC, label: "Magnetic Push/Pull" },
  { id: FORCE_DIRECTIONAL_DRIFT, label: "Directional Drift" }
];

let activeShape = SHAPE_RING;
let activeMouseForce = FORCE_CIRCULAR_REPULSION;
let activeThemeId = "blue";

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
let shapeGuideStroke = "rgba(132, 160, 250, 0.2)";
let particleRgb = "140, 214, 255";
let lineHalf = 0;
let ballRadius = 0;
let squareHalf = 0;

const FIREWORK_PARTICLE_MULTIPLIER = 1.65;
const FIREWORK_GRAVITY = 0.052;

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

function getActiveParticleCount() {
  if (activeShape === SHAPE_FIREWORKS) {
    return Math.round(particleCount * FIREWORK_PARTICLE_MULTIPLIER);
  }

  return particleCount;
}

const THEMES = [
  {
    id: "blue",
    name: "Blue",
    vars: {
      "--page-bg": "radial-gradient(circle at 25% 15%, #242f53 0%, #131a30 46%, #0c1120 100%)",
      "--text-color": "#e7edff",
      "--panel-bg": "rgba(16, 23, 45, 0.82)",
      "--subtitle-color": "#adbce6",
      "--box-border": "rgba(145, 169, 245, 0.34)",
      "--box-bg": "radial-gradient(circle at 40% 25%, rgba(96, 132, 255, 0.18), rgba(22, 33, 68, 0.9) 60%, rgba(13, 20, 42, 0.95) 100%)",
      "--controls-border": "rgba(150, 172, 245, 0.2)",
      "--controls-bg": "rgba(25, 36, 70, 0.5)",
      "--control-text": "#d8e4ff",
      "--button-bg": "rgba(39, 53, 98, 0.55)",
      "--button-border": "rgba(150, 172, 245, 0.35)",
      "--button-color": "#d8e4ff",
      "--button-hover-bg": "rgba(60, 82, 150, 0.6)",
      "--button-hover-border": "rgba(172, 192, 255, 0.7)",
      "--button-active-bg": "rgba(111, 145, 255, 0.28)",
      "--button-active-border": "rgba(172, 201, 255, 0.95)",
      "--footer-bg": "#151b31",
      "--footer-color": "#dbe4ff",
      "--range-accent": "#8ab2ff",
      "--guide-stroke": "rgba(132, 160, 250, 0.2)",
      "--particle-rgb": "140, 214, 255"
    }
  },
  {
    id: "synthwave",
    name: "Synthwave",
    vars: {
      "--page-bg": "radial-gradient(circle at 30% 0%, #5f2b9d 0%, #251648 38%, #100b24 100%)",
      "--text-color": "#ffe9ff",
      "--panel-bg": "rgba(37, 19, 61, 0.83)",
      "--subtitle-color": "#ffb7f3",
      "--box-border": "rgba(255, 113, 206, 0.45)",
      "--box-bg": "radial-gradient(circle at 45% 28%, rgba(255, 113, 206, 0.2), rgba(77, 32, 122, 0.92) 62%, rgba(19, 9, 37, 0.96) 100%)",
      "--controls-border": "rgba(255, 153, 234, 0.28)",
      "--controls-bg": "rgba(67, 25, 103, 0.5)",
      "--control-text": "#ffd3fb",
      "--button-bg": "rgba(101, 44, 151, 0.62)",
      "--button-border": "rgba(255, 153, 234, 0.42)",
      "--button-color": "#ffe4ff",
      "--button-hover-bg": "rgba(143, 62, 210, 0.64)",
      "--button-hover-border": "rgba(255, 193, 243, 0.8)",
      "--button-active-bg": "rgba(255, 113, 206, 0.32)",
      "--button-active-border": "rgba(255, 197, 240, 0.95)",
      "--footer-bg": "#1a0f2e",
      "--footer-color": "#ffdff9",
      "--range-accent": "#ff71ce",
      "--guide-stroke": "rgba(255, 153, 234, 0.26)",
      "--particle-rgb": "255, 169, 244"
    }
  },
  {
    id: "rainbow",
    name: "Rainbow",
    vars: {
      "--page-bg": "linear-gradient(130deg, #ff4d6d 0%, #ff8a00 18%, #ffd60a 35%, #00c853 52%, #00b0ff 69%, #7b61ff 84%, #ff4ec7 100%)",
      "--text-color": "#ffffff",
      "--panel-bg": "rgba(20, 24, 45, 0.74)",
      "--subtitle-color": "#e5eeff",
      "--box-border": "rgba(255, 255, 255, 0.42)",
      "--box-bg": "radial-gradient(circle at 45% 25%, rgba(255, 255, 255, 0.2), rgba(34, 45, 86, 0.9) 60%, rgba(16, 22, 40, 0.95) 100%)",
      "--controls-border": "rgba(255, 255, 255, 0.32)",
      "--controls-bg": "rgba(43, 57, 110, 0.45)",
      "--control-text": "#eef4ff",
      "--button-bg": "rgba(87, 103, 180, 0.5)",
      "--button-border": "rgba(255, 255, 255, 0.45)",
      "--button-color": "#ffffff",
      "--button-hover-bg": "rgba(126, 145, 230, 0.55)",
      "--button-hover-border": "rgba(255, 255, 255, 0.86)",
      "--button-active-bg": "rgba(255, 255, 255, 0.24)",
      "--button-active-border": "rgba(255, 255, 255, 1)",
      "--footer-bg": "#1e2a55",
      "--footer-color": "#f6f9ff",
      "--range-accent": "#ffd60a",
      "--guide-stroke": "rgba(255, 255, 255, 0.26)",
      "--particle-rgb": "255, 230, 160"
    }
  },
  {
    id: "ocean",
    name: "Ocean",
    vars: {
      "--page-bg": "radial-gradient(circle at 20% 10%, #0a5b7a 0%, #06344b 42%, #041e2f 100%)",
      "--text-color": "#e2f7ff",
      "--panel-bg": "rgba(4, 36, 54, 0.82)",
      "--subtitle-color": "#a4d8ec",
      "--box-border": "rgba(120, 219, 255, 0.34)",
      "--box-bg": "radial-gradient(circle at 44% 26%, rgba(64, 184, 255, 0.2), rgba(9, 58, 87, 0.9) 60%, rgba(3, 27, 43, 0.95) 100%)",
      "--controls-border": "rgba(128, 223, 255, 0.24)",
      "--controls-bg": "rgba(7, 52, 74, 0.54)",
      "--control-text": "#d0f0ff",
      "--button-bg": "rgba(15, 77, 108, 0.6)",
      "--button-border": "rgba(121, 213, 247, 0.38)",
      "--button-color": "#d5f4ff",
      "--button-hover-bg": "rgba(25, 105, 145, 0.62)",
      "--button-hover-border": "rgba(172, 234, 255, 0.8)",
      "--button-active-bg": "rgba(83, 186, 225, 0.3)",
      "--button-active-border": "rgba(185, 238, 255, 0.95)",
      "--footer-bg": "#07243a",
      "--footer-color": "#d7f4ff",
      "--range-accent": "#5fd3ff",
      "--guide-stroke": "rgba(144, 226, 255, 0.24)",
      "--particle-rgb": "147, 231, 255"
    }
  },
  {
    id: "emerald",
    name: "Emerald",
    vars: {
      "--page-bg": "radial-gradient(circle at 25% 10%, #1f6d50 0%, #14493a 42%, #0b2d26 100%)",
      "--text-color": "#e8fff6",
      "--panel-bg": "rgba(16, 51, 40, 0.82)",
      "--subtitle-color": "#aee5cf",
      "--box-border": "rgba(133, 247, 193, 0.34)",
      "--box-bg": "radial-gradient(circle at 45% 25%, rgba(95, 235, 170, 0.2), rgba(20, 71, 52, 0.9) 60%, rgba(10, 36, 27, 0.95) 100%)",
      "--controls-border": "rgba(133, 247, 193, 0.26)",
      "--controls-bg": "rgba(20, 63, 48, 0.54)",
      "--control-text": "#dbfff0",
      "--button-bg": "rgba(33, 92, 67, 0.6)",
      "--button-border": "rgba(145, 242, 201, 0.38)",
      "--button-color": "#deffef",
      "--button-hover-bg": "rgba(44, 123, 89, 0.62)",
      "--button-hover-border": "rgba(179, 250, 219, 0.8)",
      "--button-active-bg": "rgba(95, 235, 170, 0.28)",
      "--button-active-border": "rgba(190, 255, 226, 0.95)",
      "--footer-bg": "#0f3025",
      "--footer-color": "#defff1",
      "--range-accent": "#6af2bf",
      "--guide-stroke": "rgba(152, 248, 205, 0.25)",
      "--particle-rgb": "154, 253, 208"
    }
  },
  {
    id: "sunset",
    name: "Sunset",
    vars: {
      "--page-bg": "radial-gradient(circle at 20% 5%, #ff8b5f 0%, #d65462 36%, #5a2b5f 100%)",
      "--text-color": "#fff1ea",
      "--panel-bg": "rgba(64, 25, 57, 0.78)",
      "--subtitle-color": "#ffc4b4",
      "--box-border": "rgba(255, 176, 135, 0.42)",
      "--box-bg": "radial-gradient(circle at 45% 26%, rgba(255, 169, 122, 0.22), rgba(94, 36, 85, 0.9) 60%, rgba(42, 15, 42, 0.95) 100%)",
      "--controls-border": "rgba(255, 180, 148, 0.28)",
      "--controls-bg": "rgba(92, 37, 80, 0.52)",
      "--control-text": "#ffe4d7",
      "--button-bg": "rgba(130, 53, 102, 0.58)",
      "--button-border": "rgba(255, 182, 152, 0.42)",
      "--button-color": "#fff0e8",
      "--button-hover-bg": "rgba(163, 68, 125, 0.62)",
      "--button-hover-border": "rgba(255, 209, 184, 0.82)",
      "--button-active-bg": "rgba(255, 164, 120, 0.28)",
      "--button-active-border": "rgba(255, 220, 198, 0.95)",
      "--footer-bg": "#3b173b",
      "--footer-color": "#ffe5d8",
      "--range-accent": "#ff9d7d",
      "--guide-stroke": "rgba(255, 198, 169, 0.24)",
      "--particle-rgb": "255, 205, 169"
    }
  },
  {
    id: "midnight",
    name: "Midnight",
    vars: {
      "--page-bg": "radial-gradient(circle at 40% 0%, #1b1f38 0%, #0f1328 52%, #090c1a 100%)",
      "--text-color": "#dde3ff",
      "--panel-bg": "rgba(13, 19, 40, 0.86)",
      "--subtitle-color": "#9ca8d9",
      "--box-border": "rgba(122, 140, 209, 0.32)",
      "--box-bg": "radial-gradient(circle at 40% 24%, rgba(94, 113, 190, 0.16), rgba(19, 26, 58, 0.92) 60%, rgba(10, 13, 30, 0.96) 100%)",
      "--controls-border": "rgba(129, 147, 216, 0.2)",
      "--controls-bg": "rgba(19, 27, 62, 0.54)",
      "--control-text": "#cad5ff",
      "--button-bg": "rgba(33, 44, 90, 0.58)",
      "--button-border": "rgba(129, 147, 216, 0.34)",
      "--button-color": "#d8e1ff",
      "--button-hover-bg": "rgba(49, 67, 131, 0.62)",
      "--button-hover-border": "rgba(166, 182, 239, 0.72)",
      "--button-active-bg": "rgba(116, 137, 219, 0.27)",
      "--button-active-border": "rgba(186, 199, 249, 0.9)",
      "--footer-bg": "#0f142d",
      "--footer-color": "#d4ddff",
      "--range-accent": "#8da3ff",
      "--guide-stroke": "rgba(146, 164, 234, 0.23)",
      "--particle-rgb": "159, 188, 255"
    }
  },
  {
    id: "lavender",
    name: "Lavender",
    vars: {
      "--page-bg": "radial-gradient(circle at 25% 10%, #7c67c3 0%, #5a4a9d 38%, #332d66 100%)",
      "--text-color": "#f4eeff",
      "--panel-bg": "rgba(53, 42, 92, 0.8)",
      "--subtitle-color": "#d5c7ff",
      "--box-border": "rgba(202, 176, 255, 0.36)",
      "--box-bg": "radial-gradient(circle at 44% 26%, rgba(185, 152, 255, 0.2), rgba(71, 56, 122, 0.9) 60%, rgba(38, 30, 76, 0.95) 100%)",
      "--controls-border": "rgba(203, 179, 255, 0.24)",
      "--controls-bg": "rgba(73, 59, 126, 0.5)",
      "--control-text": "#eee1ff",
      "--button-bg": "rgba(95, 77, 160, 0.58)",
      "--button-border": "rgba(206, 185, 255, 0.4)",
      "--button-color": "#f5ecff",
      "--button-hover-bg": "rgba(121, 99, 196, 0.62)",
      "--button-hover-border": "rgba(224, 210, 255, 0.82)",
      "--button-active-bg": "rgba(182, 157, 255, 0.28)",
      "--button-active-border": "rgba(230, 219, 255, 0.95)",
      "--footer-bg": "#3b3173",
      "--footer-color": "#f0e7ff",
      "--range-accent": "#bda4ff",
      "--guide-stroke": "rgba(214, 194, 255, 0.24)",
      "--particle-rgb": "223, 204, 255"
    }
  },
  {
    id: "candy",
    name: "Candy",
    vars: {
      "--page-bg": "radial-gradient(circle at 25% 10%, #ff8fbe 0%, #ff5e9f 38%, #743572 100%)",
      "--text-color": "#fff0f8",
      "--panel-bg": "rgba(95, 33, 89, 0.78)",
      "--subtitle-color": "#ffc6df",
      "--box-border": "rgba(255, 184, 219, 0.38)",
      "--box-bg": "radial-gradient(circle at 45% 24%, rgba(255, 172, 219, 0.22), rgba(116, 47, 109, 0.9) 60%, rgba(60, 24, 58, 0.95) 100%)",
      "--controls-border": "rgba(255, 189, 223, 0.25)",
      "--controls-bg": "rgba(116, 44, 108, 0.48)",
      "--control-text": "#ffe0f0",
      "--button-bg": "rgba(149, 55, 136, 0.58)",
      "--button-border": "rgba(255, 193, 226, 0.42)",
      "--button-color": "#fff0f8",
      "--button-hover-bg": "rgba(180, 66, 162, 0.62)",
      "--button-hover-border": "rgba(255, 214, 237, 0.82)",
      "--button-active-bg": "rgba(255, 169, 212, 0.28)",
      "--button-active-border": "rgba(255, 221, 242, 0.95)",
      "--footer-bg": "#60285c",
      "--footer-color": "#ffe6f3",
      "--range-accent": "#ff95c6",
      "--guide-stroke": "rgba(255, 205, 231, 0.25)",
      "--particle-rgb": "255, 206, 233"
    }
  },
  {
    id: "monochrome",
    name: "Monochrome",
    vars: {
      "--page-bg": "radial-gradient(circle at 20% 10%, #4c4f58 0%, #2b2d33 42%, #17181d 100%)",
      "--text-color": "#f2f3f5",
      "--panel-bg": "rgba(34, 36, 42, 0.84)",
      "--subtitle-color": "#c3c7d0",
      "--box-border": "rgba(180, 188, 205, 0.3)",
      "--box-bg": "radial-gradient(circle at 44% 24%, rgba(174, 185, 211, 0.15), rgba(45, 50, 63, 0.9) 60%, rgba(25, 28, 36, 0.96) 100%)",
      "--controls-border": "rgba(180, 188, 205, 0.2)",
      "--controls-bg": "rgba(47, 52, 66, 0.5)",
      "--control-text": "#e3e6ed",
      "--button-bg": "rgba(64, 71, 90, 0.56)",
      "--button-border": "rgba(180, 188, 205, 0.32)",
      "--button-color": "#f0f2f6",
      "--button-hover-bg": "rgba(86, 95, 119, 0.6)",
      "--button-hover-border": "rgba(206, 212, 224, 0.74)",
      "--button-active-bg": "rgba(176, 186, 207, 0.26)",
      "--button-active-border": "rgba(218, 223, 233, 0.92)",
      "--footer-bg": "#24272f",
      "--footer-color": "#eceff4",
      "--range-accent": "#a8b0c6",
      "--guide-stroke": "rgba(190, 197, 215, 0.22)",
      "--particle-rgb": "214, 223, 240"
    }
  },
  {
    id: "arctic",
    name: "Arctic",
    vars: {
      "--page-bg": "radial-gradient(circle at 30% 0%, #d8f3ff 0%, #9cc9e8 42%, #4f7398 100%)",
      "--text-color": "#eef8ff",
      "--panel-bg": "rgba(36, 74, 106, 0.76)",
      "--subtitle-color": "#c5e8ff",
      "--box-border": "rgba(203, 236, 255, 0.45)",
      "--box-bg": "radial-gradient(circle at 44% 24%, rgba(197, 231, 255, 0.25), rgba(57, 102, 143, 0.88) 60%, rgba(32, 66, 96, 0.95) 100%)",
      "--controls-border": "rgba(190, 228, 250, 0.3)",
      "--controls-bg": "rgba(62, 108, 149, 0.48)",
      "--control-text": "#eaf7ff",
      "--button-bg": "rgba(79, 130, 176, 0.56)",
      "--button-border": "rgba(198, 233, 255, 0.45)",
      "--button-color": "#f4fbff",
      "--button-hover-bg": "rgba(98, 153, 201, 0.62)",
      "--button-hover-border": "rgba(222, 243, 255, 0.86)",
      "--button-active-bg": "rgba(192, 229, 255, 0.3)",
      "--button-active-border": "rgba(231, 247, 255, 0.96)",
      "--footer-bg": "#335a83",
      "--footer-color": "#f1f9ff",
      "--range-accent": "#b6dcff",
      "--guide-stroke": "rgba(218, 240, 255, 0.3)",
      "--particle-rgb": "236, 248, 255"
    }
  },
  {
    id: "ember",
    name: "Ember",
    vars: {
      "--page-bg": "radial-gradient(circle at 20% 5%, #ff7647 0%, #8f2e24 38%, #2b1212 100%)",
      "--text-color": "#ffece4",
      "--panel-bg": "rgba(63, 24, 24, 0.82)",
      "--subtitle-color": "#ffbfad",
      "--box-border": "rgba(255, 168, 129, 0.38)",
      "--box-bg": "radial-gradient(circle at 44% 24%, rgba(255, 151, 108, 0.22), rgba(98, 36, 34, 0.9) 60%, rgba(46, 17, 17, 0.95) 100%)",
      "--controls-border": "rgba(255, 168, 129, 0.24)",
      "--controls-bg": "rgba(89, 33, 31, 0.52)",
      "--control-text": "#ffe0d4",
      "--button-bg": "rgba(128, 45, 40, 0.58)",
      "--button-border": "rgba(255, 173, 136, 0.42)",
      "--button-color": "#ffece5",
      "--button-hover-bg": "rgba(166, 58, 50, 0.62)",
      "--button-hover-border": "rgba(255, 205, 179, 0.82)",
      "--button-active-bg": "rgba(255, 153, 106, 0.28)",
      "--button-active-border": "rgba(255, 223, 205, 0.95)",
      "--footer-bg": "#3f1a1b",
      "--footer-color": "#ffe4d8",
      "--range-accent": "#ff9863",
      "--guide-stroke": "rgba(255, 193, 164, 0.25)",
      "--particle-rgb": "255, 207, 179"
    }
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    vars: {
      "--page-bg": "radial-gradient(circle at 30% 0%, #1f224f 0%, #12112f 46%, #0a0a1f 100%)",
      "--text-color": "#f2fbff",
      "--panel-bg": "rgba(17, 18, 44, 0.84)",
      "--subtitle-color": "#95f8f1",
      "--box-border": "rgba(0, 255, 224, 0.42)",
      "--box-bg": "radial-gradient(circle at 45% 24%, rgba(0, 255, 224, 0.14), rgba(36, 27, 76, 0.9) 60%, rgba(12, 12, 32, 0.95) 100%)",
      "--controls-border": "rgba(255, 58, 183, 0.28)",
      "--controls-bg": "rgba(34, 24, 73, 0.54)",
      "--control-text": "#d5fff9",
      "--button-bg": "rgba(62, 40, 123, 0.58)",
      "--button-border": "rgba(0, 255, 224, 0.4)",
      "--button-color": "#e8fffd",
      "--button-hover-bg": "rgba(88, 57, 173, 0.62)",
      "--button-hover-border": "rgba(111, 255, 238, 0.82)",
      "--button-active-bg": "rgba(255, 58, 183, 0.28)",
      "--button-active-border": "rgba(255, 159, 224, 0.95)",
      "--footer-bg": "#121138",
      "--footer-color": "#e3fffb",
      "--range-accent": "#00ffe0",
      "--guide-stroke": "rgba(126, 255, 242, 0.28)",
      "--particle-rgb": "118, 255, 241"
    }
  },
  {
    id: "forest",
    name: "Forest",
    vars: {
      "--page-bg": "radial-gradient(circle at 24% 10%, #335f3e 0%, #23402f 44%, #15261d 100%)",
      "--text-color": "#ecf8ee",
      "--panel-bg": "rgba(23, 46, 34, 0.82)",
      "--subtitle-color": "#b9d8be",
      "--box-border": "rgba(165, 214, 171, 0.34)",
      "--box-bg": "radial-gradient(circle at 45% 24%, rgba(118, 195, 135, 0.2), rgba(34, 67, 47, 0.9) 60%, rgba(16, 35, 24, 0.95) 100%)",
      "--controls-border": "rgba(165, 214, 171, 0.22)",
      "--controls-bg": "rgba(35, 63, 46, 0.5)",
      "--control-text": "#def2e1",
      "--button-bg": "rgba(49, 88, 62, 0.58)",
      "--button-border": "rgba(171, 219, 176, 0.36)",
      "--button-color": "#ecf9ee",
      "--button-hover-bg": "rgba(66, 117, 82, 0.62)",
      "--button-hover-border": "rgba(200, 233, 203, 0.78)",
      "--button-active-bg": "rgba(124, 203, 140, 0.26)",
      "--button-active-border": "rgba(209, 240, 212, 0.92)",
      "--footer-bg": "#1c3325",
      "--footer-color": "#e5f5e8",
      "--range-accent": "#8fc79a",
      "--guide-stroke": "rgba(178, 223, 184, 0.24)",
      "--particle-rgb": "199, 236, 206"
    }
  },
  {
    id: "rose-gold",
    name: "Rose Gold",
    vars: {
      "--page-bg": "radial-gradient(circle at 30% 0%, #c98295 0%, #935b6f 44%, #472c3f 100%)",
      "--text-color": "#fff0f4",
      "--panel-bg": "rgba(74, 42, 57, 0.82)",
      "--subtitle-color": "#f4c7d3",
      "--box-border": "rgba(255, 201, 214, 0.38)",
      "--box-bg": "radial-gradient(circle at 45% 24%, rgba(250, 192, 210, 0.22), rgba(112, 68, 88, 0.9) 60%, rgba(55, 33, 44, 0.95) 100%)",
      "--controls-border": "rgba(255, 204, 216, 0.24)",
      "--controls-bg": "rgba(101, 60, 78, 0.5)",
      "--control-text": "#ffe3eb",
      "--button-bg": "rgba(135, 78, 103, 0.58)",
      "--button-border": "rgba(255, 206, 219, 0.4)",
      "--button-color": "#fff2f6",
      "--button-hover-bg": "rgba(163, 95, 124, 0.62)",
      "--button-hover-border": "rgba(255, 223, 232, 0.84)",
      "--button-active-bg": "rgba(250, 190, 208, 0.28)",
      "--button-active-border": "rgba(255, 232, 239, 0.95)",
      "--footer-bg": "#5b374b",
      "--footer-color": "#ffe7ee",
      "--range-accent": "#f1b5c8",
      "--guide-stroke": "rgba(255, 214, 226, 0.25)",
      "--particle-rgb": "255, 220, 232"
    }
  },
  {
    id: "desert",
    name: "Desert",
    vars: {
      "--page-bg": "radial-gradient(circle at 20% 0%, #f0bf7e 0%, #b87d47 42%, #5a3e26 100%)",
      "--text-color": "#fff7e9",
      "--panel-bg": "rgba(97, 61, 36, 0.8)",
      "--subtitle-color": "#f4d4aa",
      "--box-border": "rgba(255, 215, 157, 0.38)",
      "--box-bg": "radial-gradient(circle at 45% 24%, rgba(248, 203, 134, 0.22), rgba(123, 80, 46, 0.88) 60%, rgba(67, 45, 29, 0.95) 100%)",
      "--controls-border": "rgba(255, 214, 157, 0.26)",
      "--controls-bg": "rgba(114, 74, 44, 0.5)",
      "--control-text": "#ffedd2",
      "--button-bg": "rgba(149, 97, 57, 0.58)",
      "--button-border": "rgba(255, 216, 162, 0.4)",
      "--button-color": "#fff6ea",
      "--button-hover-bg": "rgba(179, 117, 67, 0.62)",
      "--button-hover-border": "rgba(255, 229, 188, 0.82)",
      "--button-active-bg": "rgba(247, 197, 122, 0.28)",
      "--button-active-border": "rgba(255, 238, 207, 0.95)",
      "--footer-bg": "#6a4529",
      "--footer-color": "#fff0d9",
      "--range-accent": "#f7c988",
      "--guide-stroke": "rgba(255, 222, 176, 0.24)",
      "--particle-rgb": "255, 226, 182"
    }
  },
  {
    id: "aurora",
    name: "Aurora",
    vars: {
      "--page-bg": "radial-gradient(circle at 20% 10%, #33a67f 0%, #2f6ea6 40%, #1d2b6e 100%)",
      "--text-color": "#eafffb",
      "--panel-bg": "rgba(29, 51, 95, 0.8)",
      "--subtitle-color": "#aeeed9",
      "--box-border": "rgba(124, 237, 212, 0.4)",
      "--box-bg": "radial-gradient(circle at 45% 24%, rgba(109, 239, 212, 0.2), rgba(43, 84, 145, 0.88) 60%, rgba(24, 40, 86, 0.95) 100%)",
      "--controls-border": "rgba(123, 229, 220, 0.26)",
      "--controls-bg": "rgba(37, 78, 128, 0.5)",
      "--control-text": "#d8fff6",
      "--button-bg": "rgba(49, 106, 164, 0.58)",
      "--button-border": "rgba(132, 236, 220, 0.42)",
      "--button-color": "#e8fffb",
      "--button-hover-bg": "rgba(63, 133, 201, 0.62)",
      "--button-hover-border": "rgba(174, 248, 236, 0.82)",
      "--button-active-bg": "rgba(109, 239, 212, 0.28)",
      "--button-active-border": "rgba(192, 255, 245, 0.95)",
      "--footer-bg": "#234c86",
      "--footer-color": "#e5fffa",
      "--range-accent": "#71edd5",
      "--guide-stroke": "rgba(165, 247, 234, 0.26)",
      "--particle-rgb": "178, 255, 238"
    }
  },
  {
    id: "grape",
    name: "Grape",
    vars: {
      "--page-bg": "radial-gradient(circle at 25% 0%, #6d42b6 0%, #4a2d83 44%, #251840 100%)",
      "--text-color": "#f5edff",
      "--panel-bg": "rgba(48, 30, 84, 0.82)",
      "--subtitle-color": "#d8c2ff",
      "--box-border": "rgba(201, 172, 255, 0.38)",
      "--box-bg": "radial-gradient(circle at 45% 24%, rgba(182, 142, 255, 0.2), rgba(67, 44, 116, 0.9) 60%, rgba(32, 20, 58, 0.95) 100%)",
      "--controls-border": "rgba(195, 166, 255, 0.24)",
      "--controls-bg": "rgba(71, 47, 120, 0.52)",
      "--control-text": "#eddfff",
      "--button-bg": "rgba(95, 63, 156, 0.58)",
      "--button-border": "rgba(201, 172, 255, 0.4)",
      "--button-color": "#f4edff",
      "--button-hover-bg": "rgba(122, 81, 195, 0.62)",
      "--button-hover-border": "rgba(221, 201, 255, 0.82)",
      "--button-active-bg": "rgba(182, 142, 255, 0.29)",
      "--button-active-border": "rgba(231, 218, 255, 0.95)",
      "--footer-bg": "#34255f",
      "--footer-color": "#f1e8ff",
      "--range-accent": "#c19eff",
      "--guide-stroke": "rgba(216, 192, 255, 0.25)",
      "--particle-rgb": "224, 205, 255"
    }
  },
  {
    id: "neon-lime",
    name: "Neon Lime",
    vars: {
      "--page-bg": "radial-gradient(circle at 20% 0%, #6bff5f 0%, #2d7f3f 44%, #163727 100%)",
      "--text-color": "#f2ffef",
      "--panel-bg": "rgba(33, 69, 40, 0.82)",
      "--subtitle-color": "#c6ffbe",
      "--box-border": "rgba(175, 255, 159, 0.4)",
      "--box-bg": "radial-gradient(circle at 45% 24%, rgba(159, 255, 130, 0.2), rgba(39, 99, 52, 0.9) 60%, rgba(18, 47, 30, 0.95) 100%)",
      "--controls-border": "rgba(171, 255, 154, 0.26)",
      "--controls-bg": "rgba(40, 88, 49, 0.5)",
      "--control-text": "#ebffe7",
      "--button-bg": "rgba(56, 122, 63, 0.58)",
      "--button-border": "rgba(178, 255, 163, 0.4)",
      "--button-color": "#f3ffef",
      "--button-hover-bg": "rgba(73, 152, 80, 0.62)",
      "--button-hover-border": "rgba(211, 255, 199, 0.82)",
      "--button-active-bg": "rgba(158, 255, 129, 0.28)",
      "--button-active-border": "rgba(224, 255, 215, 0.95)",
      "--footer-bg": "#2a5c33",
      "--footer-color": "#ecffe7",
      "--range-accent": "#98ff7f",
      "--guide-stroke": "rgba(199, 255, 188, 0.24)",
      "--particle-rgb": "213, 255, 199"
    }
  },
  {
    id: "coffee",
    name: "Coffee",
    vars: {
      "--page-bg": "radial-gradient(circle at 25% 0%, #8a6446 0%, #5a3f2c 44%, #2c1f16 100%)",
      "--text-color": "#fff3e8",
      "--panel-bg": "rgba(60, 41, 29, 0.84)",
      "--subtitle-color": "#e8cdb4",
      "--box-border": "rgba(214, 176, 142, 0.34)",
      "--box-bg": "radial-gradient(circle at 45% 24%, rgba(201, 156, 119, 0.2), rgba(79, 55, 39, 0.9) 60%, rgba(40, 28, 20, 0.95) 100%)",
      "--controls-border": "rgba(214, 177, 143, 0.22)",
      "--controls-bg": "rgba(79, 56, 40, 0.52)",
      "--control-text": "#f8e7d7",
      "--button-bg": "rgba(103, 73, 51, 0.6)",
      "--button-border": "rgba(214, 177, 143, 0.36)",
      "--button-color": "#fff4e8",
      "--button-hover-bg": "rgba(131, 93, 65, 0.64)",
      "--button-hover-border": "rgba(236, 209, 184, 0.76)",
      "--button-active-bg": "rgba(201, 155, 118, 0.28)",
      "--button-active-border": "rgba(243, 223, 204, 0.92)",
      "--footer-bg": "#3d2c1f",
      "--footer-color": "#ffefe0",
      "--range-accent": "#d7ad88",
      "--guide-stroke": "rgba(228, 196, 167, 0.24)",
      "--particle-rgb": "237, 208, 181"
    }
  },
  {
    id: "pastel-sky",
    name: "Pastel Sky",
    vars: {
      "--page-bg": "radial-gradient(circle at 25% 0%, #b7d7ff 0%, #8db6f2 44%, #5f7fc7 100%)",
      "--text-color": "#f4f8ff",
      "--panel-bg": "rgba(79, 106, 168, 0.78)",
      "--subtitle-color": "#d8e8ff",
      "--box-border": "rgba(213, 230, 255, 0.42)",
      "--box-bg": "radial-gradient(circle at 45% 24%, rgba(200, 223, 255, 0.22), rgba(94, 128, 194, 0.9) 60%, rgba(58, 83, 143, 0.95) 100%)",
      "--controls-border": "rgba(210, 228, 255, 0.28)",
      "--controls-bg": "rgba(92, 124, 191, 0.5)",
      "--control-text": "#eef5ff",
      "--button-bg": "rgba(116, 149, 214, 0.58)",
      "--button-border": "rgba(214, 231, 255, 0.44)",
      "--button-color": "#f6faff",
      "--button-hover-bg": "rgba(139, 170, 230, 0.62)",
      "--button-hover-border": "rgba(233, 243, 255, 0.86)",
      "--button-active-bg": "rgba(199, 222, 255, 0.3)",
      "--button-active-border": "rgba(240, 247, 255, 0.96)",
      "--footer-bg": "#5f83c7",
      "--footer-color": "#f4f8ff",
      "--range-accent": "#c5dbff",
      "--guide-stroke": "rgba(224, 238, 255, 0.3)",
      "--particle-rgb": "236, 245, 255"
    }
  }
];

function hslToRgb(h, s, l) {
  const saturation = s / 100;
  const lightness = l / 100;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const segment = h / 60;
  const second = chroma * (1 - Math.abs((segment % 2) - 1));
  const match = lightness - chroma / 2;
  let red = 0;
  let green = 0;
  let blue = 0;

  if (segment >= 0 && segment < 1) {
    red = chroma;
    green = second;
  } else if (segment < 2) {
    red = second;
    green = chroma;
  } else if (segment < 3) {
    green = chroma;
    blue = second;
  } else if (segment < 4) {
    green = second;
    blue = chroma;
  } else if (segment < 5) {
    red = second;
    blue = chroma;
  } else {
    red = chroma;
    blue = second;
  }

  return [
    Math.round((red + match) * 255),
    Math.round((green + match) * 255),
    Math.round((blue + match) * 255)
  ];
}

function rgbToHex(red, green, blue) {
  const toHex = (value) => {
    const clamped = Math.max(0, Math.min(255, value));
    return clamped.toString(16).padStart(2, "0");
  };

  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function hslToHex(h, s, l) {
  const [red, green, blue] = hslToRgb(h, s, l);
  return rgbToHex(red, green, blue);
}

function hexToRgb(hex) {
  const clean = (hex || "").replace("#", "").trim();
  const normalized = clean.length === 3 ? clean.split("").map((piece) => piece + piece).join("") : clean;

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return { r: 255, g: 255, b: 255 };
  }

  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16)
  };
}

function hexToRgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const THEME_HUE_PRESETS = {
  blue: [220, 205, 238],
  synthwave: [316, 286, 198],
  rainbow: [0, 48, 102],
  ocean: [204, 188, 232],
  emerald: [142, 116, 174],
  sunset: [6, 30, 52],
  midnight: [272, 252, 236],
  lavender: [268, 246, 304],
  candy: [332, 302, 18],
  monochrome: [224, 210, 246],
  arctic: [204, 186, 236],
  ember: [8, 24, 44],
  cyberpunk: [188, 320, 262],
  forest: [126, 98, 156],
  "rose-gold": [346, 20, 306],
  desert: [28, 16, 48],
  aurora: [156, 194, 236],
  grape: [276, 248, 320],
  "neon-lime": [102, 140, 184],
  coffee: [24, 14, 44],
  "pastel-sky": [212, 188, 256]
};

const THEME_STYLE_OVERRIDES = {
  rainbow: {
    "--page-bg": "linear-gradient(125deg, #ff3b3b 0%, #ff8c1a 15%, #ffe34d 30%, #48df58 45%, #2bc6ff 60%, #5b72ff 76%, #b14dff 90%, #ff4dc0 100%)",
    "--panel-bg": "linear-gradient(145deg, rgba(30, 34, 68, 0.78) 0%, rgba(20, 25, 58, 0.82) 100%)",
    "--subtitle-color": "#f4f8ff",
    "--box-bg": "radial-gradient(circle at 20% 20%, rgba(255, 227, 77, 0.28) 0%, rgba(43, 198, 255, 0.22) 34%, rgba(91, 114, 255, 0.2) 62%, rgba(24, 22, 56, 0.95) 100%)",
    "--controls-bg": "linear-gradient(120deg, rgba(88, 54, 160, 0.5) 0%, rgba(28, 98, 186, 0.46) 50%, rgba(175, 66, 148, 0.46) 100%)",
    "--button-bg": "linear-gradient(120deg, rgba(255, 99, 80, 0.62) 0%, rgba(86, 118, 255, 0.58) 100%)",
    "--button-hover-bg": "linear-gradient(120deg, rgba(255, 130, 88, 0.7) 0%, rgba(112, 142, 255, 0.66) 100%)",
    "--button-active-bg": "linear-gradient(120deg, rgba(255, 220, 95, 0.4) 0%, rgba(255, 89, 185, 0.35) 100%)",
    "--range-accent": "#ffe34d",
    "--guide-stroke": "rgba(255, 236, 170, 0.3)",
    "--particle-rgb": "245, 248, 255"
  },
  sunset: {
    "--page-bg": "radial-gradient(circle at 18% 3%, hsl(4 92% 60%) 0%, hsl(22 90% 52%) 32%, hsl(43 94% 62%) 56%, hsl(289 52% 22%) 100%)",
    "--panel-bg": "linear-gradient(135deg, rgba(96, 40, 30, 0.8) 0%, rgba(64, 28, 52, 0.84) 100%)",
    "--subtitle-color": "#ffd9b1",
    "--box-bg": "radial-gradient(circle at 18% 18%, rgba(255, 221, 120, 0.24) 0%, rgba(255, 140, 86, 0.2) 30%, rgba(238, 76, 84, 0.2) 56%, rgba(64, 23, 42, 0.95) 100%)",
    "--controls-bg": "linear-gradient(120deg, rgba(112, 48, 44, 0.5) 0%, rgba(131, 68, 36, 0.48) 52%, rgba(92, 44, 74, 0.46) 100%)",
    "--button-bg": "linear-gradient(120deg, rgba(204, 88, 50, 0.64) 0%, rgba(214, 138, 48, 0.58) 100%)",
    "--button-hover-bg": "linear-gradient(120deg, rgba(224, 104, 56, 0.7) 0%, rgba(236, 160, 66, 0.65) 100%)",
    "--button-active-bg": "linear-gradient(120deg, rgba(255, 199, 88, 0.36) 0%, rgba(255, 124, 74, 0.33) 100%)",
    "--range-accent": "#ffc566",
    "--guide-stroke": "rgba(255, 213, 154, 0.3)",
    "--particle-rgb": "255, 230, 186"
  },
  midnight: {
    "--page-bg": "radial-gradient(circle at 18% 2%, hsl(276 78% 34%) 0%, hsl(254 56% 18%) 38%, hsl(242 34% 8%) 100%)",
    "--panel-bg": "linear-gradient(135deg, rgba(42, 24, 76, 0.8) 0%, rgba(18, 15, 38, 0.86) 100%)",
    "--subtitle-color": "#d9d2ff",
    "--box-bg": "radial-gradient(circle at 20% 18%, rgba(171, 137, 255, 0.22) 0%, rgba(108, 84, 196, 0.18) 34%, rgba(40, 29, 88, 0.86) 62%, rgba(10, 9, 22, 0.96) 100%)",
    "--controls-bg": "linear-gradient(120deg, rgba(56, 42, 112, 0.52) 0%, rgba(34, 30, 82, 0.5) 55%, rgba(20, 19, 50, 0.48) 100%)",
    "--button-bg": "linear-gradient(120deg, rgba(94, 75, 170, 0.62) 0%, rgba(71, 56, 138, 0.58) 100%)",
    "--button-hover-bg": "linear-gradient(120deg, rgba(116, 94, 198, 0.68) 0%, rgba(88, 69, 172, 0.64) 100%)",
    "--button-active-bg": "linear-gradient(120deg, rgba(177, 162, 255, 0.35) 0%, rgba(124, 104, 210, 0.32) 100%)",
    "--range-accent": "#c6b6ff",
    "--guide-stroke": "rgba(220, 214, 255, 0.32)",
    "--particle-rgb": "245, 247, 255"
  }
};

function getThemeToneProfile(themeId) {
  if (themeId === "monochrome") {
    return {
      mainSaturation: 22,
      midSaturation: 18,
      deepSaturation: 20,
      accentSaturation: 30,
      mainLightness: 54,
      midLightness: 36,
      deepLightness: 17,
      textColor: "#f4f6fa",
      subtitleLightness: 84,
      particleLightness: 82,
      guideLightness: 86
    };
  }

  if (themeId === "pastel-sky" || themeId === "arctic" || themeId === "rose-gold") {
    return {
      mainSaturation: 66,
      midSaturation: 58,
      deepSaturation: 52,
      accentSaturation: 78,
      mainLightness: 66,
      midLightness: 46,
      deepLightness: 24,
      textColor: "#f5f9ff",
      subtitleLightness: 86,
      particleLightness: 84,
      guideLightness: 88
    };
  }

  if (themeId === "coffee" || themeId === "desert") {
    return {
      mainSaturation: 70,
      midSaturation: 62,
      deepSaturation: 54,
      accentSaturation: 80,
      mainLightness: 58,
      midLightness: 42,
      deepLightness: 21,
      textColor: "#fff7ef",
      subtitleLightness: 84,
      particleLightness: 80,
      guideLightness: 86
    };
  }

  return {
    mainSaturation: 86,
    midSaturation: 76,
    deepSaturation: 66,
    accentSaturation: 92,
    mainLightness: 60,
    midLightness: 42,
    deepLightness: 20,
    textColor: "#f6f9ff",
    subtitleLightness: 84,
    particleLightness: 79,
    guideLightness: 84
  };
}

function getThemeHues(themeId, index) {
  const preset = THEME_HUE_PRESETS[themeId];

  if (preset) {
    return preset;
  }

  const base = (index * 31 + 18) % 360;
  return [base, (base + 28) % 360, (base + 56) % 360];
}

const THEME_EDITOR_OVERRIDES = {
  rainbow: {
    pageStart: "#ff3b3b",
    pageMid: "#2bc6ff",
    pageEnd: "#3e1e86",
    accent: "#ffe34d",
    panel: "#313a8f",
    particle: "#f5f8ff"
  },
  sunset: {
    pageStart: "#ff5d3b",
    pageMid: "#ff9e29",
    pageEnd: "#4d1e43",
    accent: "#ffcf6a",
    panel: "#8f4a42",
    particle: "#ffe8bd"
  },
  midnight: {
    pageStart: "#7440d9",
    pageMid: "#2e2a72",
    pageEnd: "#0f1025",
    accent: "#c8bcff",
    panel: "#3a2e75",
    particle: "#f7f9ff"
  }
};

function buildThemeEditorPalette(theme, index) {
  const [primaryHue, secondaryHue, tertiaryHue] = getThemeHues(theme.id, index);
  const tone = getThemeToneProfile(theme.id);
  const accentHue = (secondaryHue + 18) % 360;

  return {
    pageStart: hslToHex(primaryHue, tone.mainSaturation, tone.mainLightness),
    pageMid: hslToHex(secondaryHue, tone.midSaturation, tone.midLightness),
    pageEnd: hslToHex(tertiaryHue, tone.deepSaturation, Math.max(8, tone.deepLightness)),
    accent: hslToHex(accentHue, tone.accentSaturation, Math.max(54, tone.mainLightness + 6)),
    panel: hslToHex(secondaryHue, Math.max(28, tone.midSaturation - 18), Math.max(18, tone.deepLightness + 5)),
    particle: hslToHex(accentHue, Math.min(98, tone.accentSaturation + 4), tone.particleLightness)
  };
}

function buildThemeVarsFromEditorPalette(palette) {
  const particleColor = hexToRgb(palette.particle);

  return {
    "--page-bg": `radial-gradient(circle at 18% 4%, ${palette.pageStart} 0%, ${palette.pageMid} 38%, ${palette.pageEnd} 100%)`,
    "--text-color": "#f6f9ff",
    "--panel-bg": `linear-gradient(135deg, ${hexToRgba(palette.panel, 0.82)} 0%, ${hexToRgba(palette.pageEnd, 0.86)} 100%)`,
    "--subtitle-color": palette.accent,
    "--box-border": hexToRgba(palette.accent, 0.46),
    "--box-bg": `radial-gradient(circle at 22% 18%, ${hexToRgba(palette.accent, 0.24)} 0%, ${hexToRgba(palette.pageStart, 0.18)} 34%, ${hexToRgba(palette.pageMid, 0.22)} 64%, ${hexToRgba(palette.pageEnd, 0.96)} 100%)`,
    "--controls-border": hexToRgba(palette.accent, 0.34),
    "--controls-bg": `linear-gradient(120deg, ${hexToRgba(palette.pageEnd, 0.54)} 0%, ${hexToRgba(palette.pageMid, 0.5)} 50%, ${hexToRgba(palette.panel, 0.46)} 100%)`,
    "--control-text": "#f0f5ff",
    "--button-bg": `linear-gradient(120deg, ${hexToRgba(palette.pageStart, 0.62)} 0%, ${hexToRgba(palette.pageMid, 0.58)} 100%)`,
    "--button-border": hexToRgba(palette.accent, 0.48),
    "--button-color": "#f7fbff",
    "--button-hover-bg": `linear-gradient(120deg, ${hexToRgba(palette.pageStart, 0.72)} 0%, ${hexToRgba(palette.pageMid, 0.66)} 100%)`,
    "--button-hover-border": hexToRgba(palette.accent, 0.88),
    "--button-active-bg": `linear-gradient(120deg, ${hexToRgba(palette.accent, 0.38)} 0%, ${hexToRgba(palette.pageStart, 0.32)} 100%)`,
    "--button-active-border": hexToRgba(palette.accent, 0.98),
    "--footer-bg": `linear-gradient(120deg, ${hexToRgba(palette.pageEnd, 0.95)} 0%, ${hexToRgba(palette.pageMid, 0.9)} 100%)`,
    "--footer-color": "#f2f6ff",
    "--range-accent": palette.accent,
    "--guide-stroke": hexToRgba(palette.accent, 0.3),
    "--particle-rgb": `${particleColor.r}, ${particleColor.g}, ${particleColor.b}`
  };
}

function enhanceThemesWithMulticolor() {
  THEMES.forEach((theme, index) => {
    const [primaryHue, secondaryHue, tertiaryHue] = getThemeHues(theme.id, index);
    const tone = getThemeToneProfile(theme.id);
    const accentHue = (secondaryHue + 18) % 360;
    const particleColor = hslToRgb(accentHue, Math.min(98, tone.accentSaturation + 4), tone.particleLightness);
    const guideColor = `hsla(${accentHue}, ${tone.accentSaturation}%, ${tone.guideLightness}%, 0.28)`;

    Object.assign(theme.vars, {
      "--page-bg": `radial-gradient(circle at 18% 4%, hsl(${primaryHue} ${tone.mainSaturation}% ${tone.mainLightness}%) 0%, hsl(${secondaryHue} ${tone.midSaturation}% ${tone.midLightness}%) 34%, hsl(${accentHue} ${Math.max(56, tone.accentSaturation - 24)}% ${Math.max(30, tone.midLightness - 4)}%) 58%, hsl(${tertiaryHue} ${tone.deepSaturation}% ${tone.deepLightness}%) 100%)`,
      "--text-color": tone.textColor,
      "--panel-bg": `linear-gradient(135deg, hsla(${secondaryHue}, ${Math.max(20, tone.midSaturation - 12)}%, ${Math.max(14, tone.deepLightness - 1)}%, 0.8) 0%, hsla(${tertiaryHue}, ${Math.max(18, tone.deepSaturation - 10)}%, ${Math.max(12, tone.deepLightness - 4)}%, 0.84) 100%)`,
      "--subtitle-color": `hsl(${accentHue} ${tone.accentSaturation}% ${tone.subtitleLightness}%)`,
      "--box-border": `hsla(${accentHue}, ${tone.accentSaturation}%, ${Math.max(70, tone.subtitleLightness - 2)}%, 0.46)`,
      "--box-bg": `radial-gradient(circle at 22% 18%, hsla(${accentHue}, ${Math.max(44, tone.accentSaturation - 8)}%, ${Math.max(56, tone.mainLightness + 6)}%, 0.22) 0%, hsla(${primaryHue}, ${Math.max(35, tone.mainSaturation - 10)}%, ${Math.max(40, tone.mainLightness - 2)}%, 0.17) 34%, hsla(${secondaryHue}, ${Math.max(32, tone.midSaturation - 6)}%, ${Math.max(20, tone.deepLightness + 2)}%, 0.9) 64%, hsla(${tertiaryHue}, ${Math.max(26, tone.deepSaturation - 6)}%, ${Math.max(12, tone.deepLightness - 4)}%, 0.96) 100%)`,
      "--controls-border": `hsla(${accentHue}, ${Math.max(36, tone.accentSaturation - 10)}%, ${Math.max(68, tone.subtitleLightness - 4)}%, 0.34)`,
      "--controls-bg": `linear-gradient(120deg, hsla(${tertiaryHue}, ${Math.max(24, tone.deepSaturation - 12)}%, ${Math.max(20, tone.deepLightness + 4)}%, 0.52) 0%, hsla(${secondaryHue}, ${Math.max(24, tone.midSaturation - 12)}%, ${Math.max(18, tone.deepLightness + 1)}%, 0.5) 50%, hsla(${accentHue}, ${Math.max(30, tone.accentSaturation - 24)}%, ${Math.max(20, tone.deepLightness + 6)}%, 0.46) 100%)`,
      "--control-text": "#f0f5ff",
      "--button-bg": `linear-gradient(120deg, hsla(${primaryHue}, ${Math.max(30, tone.mainSaturation - 16)}%, ${Math.max(28, tone.midLightness - 8)}%, 0.62) 0%, hsla(${secondaryHue}, ${Math.max(30, tone.midSaturation - 14)}%, ${Math.max(26, tone.midLightness - 10)}%, 0.58) 100%)`,
      "--button-border": `hsla(${accentHue}, ${Math.max(48, tone.accentSaturation - 8)}%, ${Math.max(72, tone.subtitleLightness - 2)}%, 0.48)`,
      "--button-color": "#f7fbff",
      "--button-hover-bg": `linear-gradient(120deg, hsla(${primaryHue}, ${Math.max(38, tone.mainSaturation - 8)}%, ${Math.max(38, tone.midLightness + 2)}%, 0.68) 0%, hsla(${secondaryHue}, ${Math.max(38, tone.midSaturation - 8)}%, ${Math.max(36, tone.midLightness + 1)}%, 0.64) 100%)`,
      "--button-hover-border": `hsla(${accentHue}, ${Math.max(58, tone.accentSaturation - 2)}%, ${Math.min(92, tone.subtitleLightness + 4)}%, 0.88)`,
      "--button-active-bg": `linear-gradient(120deg, hsla(${accentHue}, ${Math.max(46, tone.accentSaturation - 6)}%, ${Math.max(52, tone.mainLightness)}%, 0.36) 0%, hsla(${primaryHue}, ${Math.max(44, tone.mainSaturation - 6)}%, ${Math.max(50, tone.mainLightness - 2)}%, 0.32) 100%)`,
      "--button-active-border": `hsla(${accentHue}, ${Math.max(64, tone.accentSaturation)}%, ${Math.min(95, tone.subtitleLightness + 6)}%, 0.98)`,
      "--footer-bg": `linear-gradient(120deg, hsl(${tertiaryHue} ${Math.max(28, tone.deepSaturation - 8)}% ${Math.max(18, tone.deepLightness + 1)}%) 0%, hsl(${secondaryHue} ${Math.max(30, tone.midSaturation - 10)}% ${Math.max(20, tone.deepLightness + 4)}%) 100%)`,
      "--footer-color": "#f2f6ff",
      "--range-accent": `hsl(${accentHue} ${Math.max(70, tone.accentSaturation - 8)}% ${Math.max(66, tone.subtitleLightness - 8)}%)`,
      "--guide-stroke": guideColor,
      "--particle-rgb": `${particleColor[0]}, ${particleColor[1]}, ${particleColor[2]}`
    });

    if (THEME_STYLE_OVERRIDES[theme.id]) {
      Object.assign(theme.vars, THEME_STYLE_OVERRIDES[theme.id]);
    }
  });
}

enhanceThemesWithMulticolor();

function initializeThemeEditorState() {
  THEMES.forEach((theme, index) => {
    const basePalette = buildThemeEditorPalette(theme, index);
    const mergedPalette = {
      ...basePalette,
      ...(THEME_EDITOR_OVERRIDES[theme.id] || {})
    };

    theme.editorPalette = { ...mergedPalette };
    theme.defaultEditorPalette = { ...mergedPalette };
    theme.defaultVars = { ...theme.vars };
  });
}

initializeThemeEditorState();

function refreshThemeColors() {
  const computedStyles = getComputedStyle(document.documentElement);
  const nextGuideStroke = computedStyles.getPropertyValue("--guide-stroke").trim();
  const nextParticleRgb = computedStyles.getPropertyValue("--particle-rgb").trim();

  if (nextGuideStroke) {
    shapeGuideStroke = nextGuideStroke;
  }

  if (nextParticleRgb) {
    particleRgb = nextParticleRgb;
  }
}

function applyTheme(themeId) {
  const chosenTheme = THEMES.find((theme) => theme.id === themeId) || THEMES[0];
  const root = document.documentElement;

  activeThemeId = chosenTheme.id;

  Object.entries(chosenTheme.vars).forEach(([cssVar, value]) => {
    root.style.setProperty(cssVar, value);
  });

  if (themeSelect) {
    themeSelect.value = chosenTheme.id;
  }

  refreshThemeColors();
  syncThemeEditorInputs(chosenTheme.id);
}

function syncThemeEditorInputs(themeId) {
  const theme = THEMES.find((candidate) => candidate.id === themeId);

  if (!theme || !theme.editorPalette) {
    return;
  }

  const palette = theme.editorPalette;

  if (themeEditorPageStartInput) {
    themeEditorPageStartInput.value = palette.pageStart;
  }

  if (themeEditorPageMidInput) {
    themeEditorPageMidInput.value = palette.pageMid;
  }

  if (themeEditorPageEndInput) {
    themeEditorPageEndInput.value = palette.pageEnd;
  }

  if (themeEditorAccentInput) {
    themeEditorAccentInput.value = palette.accent;
  }

  if (themeEditorPanelInput) {
    themeEditorPanelInput.value = palette.panel;
  }

  if (themeEditorParticleInput) {
    themeEditorParticleInput.value = palette.particle;
  }
}

function readThemeEditorPaletteFromInputs() {
  return {
    pageStart: themeEditorPageStartInput ? themeEditorPageStartInput.value : "#3f4dff",
    pageMid: themeEditorPageMidInput ? themeEditorPageMidInput.value : "#4f3fd8",
    pageEnd: themeEditorPageEndInput ? themeEditorPageEndInput.value : "#181a36",
    accent: themeEditorAccentInput ? themeEditorAccentInput.value : "#9ab2ff",
    panel: themeEditorPanelInput ? themeEditorPanelInput.value : "#2f3570",
    particle: themeEditorParticleInput ? themeEditorParticleInput.value : "#b2d8ff"
  };
}

function applyThemeEditorPalette(themeId, palette) {
  const theme = THEMES.find((candidate) => candidate.id === themeId);

  if (!theme) {
    return;
  }

  const nextPalette = {
    ...(theme.editorPalette || {}),
    ...palette
  };

  theme.editorPalette = nextPalette;
  Object.assign(theme.vars, buildThemeVarsFromEditorPalette(nextPalette));
  applyTheme(themeId);
}

function resetThemeEditor(themeId) {
  const theme = THEMES.find((candidate) => candidate.id === themeId);

  if (!theme || !theme.defaultVars || !theme.defaultEditorPalette) {
    return;
  }

  theme.vars = { ...theme.defaultVars };
  theme.editorPalette = { ...theme.defaultEditorPalette };
  applyTheme(theme.id);
}

function syncParticleCountLabel() {
  if (particleCountValue) {
    particleCountValue.textContent = String(particleCount);
  }

  if (particleCountNumberInput) {
    particleCountNumberInput.value = String(particleCount);
  }
}

function syncTuningLabels() {
  if (inertiaValue) {
    inertiaValue.textContent = tuning.inertia.toFixed(2);
  }

  if (inertiaNumberInput) {
    inertiaNumberInput.value = tuning.inertia.toFixed(2);
  }

  if (avoidanceValue) {
    avoidanceValue.textContent = tuning.avoidance.toFixed(2);
  }

  if (avoidanceNumberInput) {
    avoidanceNumberInput.value = tuning.avoidance.toFixed(2);
  }

  if (idleSpeedValue) {
    idleSpeedValue.textContent = tuning.idleSpeed.toFixed(2);
  }

  if (idleSpeedNumberInput) {
    idleSpeedNumberInput.value = tuning.idleSpeed.toFixed(2);
  }

  if (returnForceValue) {
    returnForceValue.textContent = tuning.returnForce.toFixed(4);
  }

  if (returnForceNumberInput) {
    returnForceNumberInput.value = tuning.returnForce.toFixed(4);
  }

  if (noisinessValue) {
    noisinessValue.textContent = tuning.noisiness.toFixed(2);
  }

  if (noisinessNumberInput) {
    noisinessNumberInput.value = tuning.noisiness.toFixed(2);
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
  lineHalf = Math.min(width, height) * 0.36;
  ballRadius = Math.min(width, height) * 0.23;
  squareHalf = Math.min(width, height) * 0.25;

  if (!mouse.inside) {
    mouse.x = centerX;
    mouse.y = centerY;
    mouse.targetX = centerX;
    mouse.targetY = centerY;
  }
}

function resetFireworkParticle(particle, shouldStagger) {
  const burstX = centerX + random(-width * 0.32, width * 0.32);
  const burstY = centerY + random(-height * 0.28, height * 0.12);
  const angle = random(0, Math.PI * 2);
  const speed = random(1.4, 5.8);
  const upwardLift = random(0.6, 2.2);

  particle.x = burstX;
  particle.y = burstY;
  particle.vx = Math.cos(angle) * speed;
  particle.vy = Math.sin(angle) * speed - upwardLift;
  particle.fireworkAge = shouldStagger ? random(0, particle.fireworkLife * 0.75) : 0;

  if (shouldStagger) {
    particle.x += particle.vx * particle.fireworkAge;
    particle.y += particle.vy * particle.fireworkAge + FIREWORK_GRAVITY * particle.fireworkAge * particle.fireworkAge * 0.5;
    particle.vy += FIREWORK_GRAVITY * particle.fireworkAge;
    particle.alpha = Math.max(0, 1 - particle.fireworkAge / particle.fireworkLife);
  } else {
    particle.alpha = random(0.75, 1);
  }
}

function createParticles() {
  particles.length = 0;

  const activeParticleCount = getActiveParticleCount();

  for (let i = 0; i < activeParticleCount; i += 1) {
    const ringAngle = (i / activeParticleCount) * Math.PI * 2 + random(-0.12, 0.12);
    const ringOffset = random(-32, 32);
    const diskAngle = random(0, Math.PI * 2);
    const diskRadiusFactor = Math.sqrt(Math.random());
    const particle = {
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
      lineX: random(-1, 1),
      lineY: random(-1, 1),
      size: randomParticleSize(),
      alpha: random(0.4, 0.95),
      phaseSpeed: random(0.8, 1.5),
      wobbleSeed: random(0, Math.PI * 2),
      noisePhaseX: random(0, Math.PI * 2),
      noisePhaseY: random(0, Math.PI * 2),
      noiseSpeed: random(0.8, 1.8),
      fireworkLife: random(70, 145),
      fireworkAge: 0
    };

    if (activeShape === SHAPE_FIREWORKS) {
      resetFireworkParticle(particle, true);
    }

    particles.push(particle);
  }
}

function setParticleCount(nextCount) {
  if (!Number.isFinite(nextCount)) {
    return;
  }

  const normalizedCount = Math.max(20, Math.round(nextCount));
  particleCount = normalizedCount;

  if (particleCountInput) {
    particleCountInput.value = String(normalizedCount);
  }

  syncParticleCountLabel();
  createParticles();
}

function setInertia(rawValue) {
  if (!Number.isFinite(rawValue)) {
    return;
  }

  tuning.inertia = Math.max(0.84, Math.min(0.97, rawValue / 100));

  if (inertiaInput) {
    inertiaInput.value = String(Math.round(tuning.inertia * 100));
  }

  syncTuningLabels();
}

function setAvoidance(rawValue) {
  if (!Number.isFinite(rawValue)) {
    return;
  }

  tuning.avoidance = Math.max(0.2, Math.min(2.6, rawValue / 100));

  if (avoidanceInput) {
    avoidanceInput.value = String(Math.round(tuning.avoidance * 100));
  }

  syncTuningLabels();
}

function setIdleSpeed(rawValue) {
  if (!Number.isFinite(rawValue)) {
    return;
  }

  tuning.idleSpeed = Math.max(0.2, Math.min(2.2, rawValue / 100));

  if (idleSpeedInput) {
    idleSpeedInput.value = String(Math.round(tuning.idleSpeed * 100));
  }

  syncTuningLabels();
}

function setReturnForce(rawValue) {
  if (!Number.isFinite(rawValue)) {
    return;
  }

  tuning.returnForce = Math.max(0, Math.min(0.04, rawValue / 10000));

  if (returnForceInput) {
    returnForceInput.value = String(Math.round(tuning.returnForce * 10000));
  }

  syncTuningLabels();
}

function setNoisiness(rawValue) {
  if (!Number.isFinite(rawValue)) {
    return;
  }

  tuning.noisiness = Math.max(0, Math.min(2, rawValue / 100));

  if (noisinessInput) {
    noisinessInput.value = String(Math.round(tuning.noisiness * 100));
  }

  syncTuningLabels();
}

function setMouseForceType(nextType) {
  const isKnownType = MOUSE_FORCE_OPTIONS.some((option) => option.id === nextType);
  activeMouseForce = isKnownType ? nextType : FORCE_CIRCULAR_REPULSION;

  if (mouseForceSelect) {
    mouseForceSelect.value = activeMouseForce;
  }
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

  if (activeShape === SHAPE_LINE) {
    const verticalBand = Math.max(10, Math.min(width, height) * 0.08);

    return {
      x: centerX + particle.lineX * lineHalf + Math.sin(idleT * 0.4 + particle.wobbleSeed) * 3.5,
      y: centerY + particle.lineY * verticalBand + Math.sin(idleT * particle.phaseSpeed + particle.wobbleSeed) * 4.5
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

function applyMouseForce(particle, t) {
  if (!mouse.inside) {
    return;
  }

  const dx = particle.x - mouse.x;
  const dy = particle.y - mouse.y;
  const distanceSq = dx * dx + dy * dy;
  const distance = Math.sqrt(distanceSq) || 0.0001;
  const nx = dx / distance;
  const ny = dy / distance;

  const radius = mouse.radius;
  const radiusSq = radius * radius;
  const nearFalloff = Math.max(0, 1 - distance / radius);
  const wideFalloff = Math.max(0, 1 - distance / (radius * 1.6));
  const inverseStrength = Math.min(2.8, (tuning.avoidance * 2400) / (distanceSq + 120));

  if (activeMouseForce === FORCE_GRAVITY_ATTRACTION) {
    particle.vx -= nx * inverseStrength;
    particle.vy -= ny * inverseStrength;
    return;
  }

  if (activeMouseForce === FORCE_GRAVITY_REPULSION) {
    particle.vx += nx * inverseStrength;
    particle.vy += ny * inverseStrength;
    return;
  }

  if (activeMouseForce === FORCE_VORTEX_CLOCKWISE || activeMouseForce === FORCE_VORTEX_COUNTERCLOCKWISE) {
    if (distance > radius * 1.6) {
      return;
    }

    const tangentialDirection = activeMouseForce === FORCE_VORTEX_CLOCKWISE ? 1 : -1;
    const tx = tangentialDirection * ny;
    const ty = tangentialDirection * -nx;
    const swirlStrength = wideFalloff * tuning.avoidance * 0.95;
    const inwardStrength = wideFalloff * tuning.avoidance * 0.28;

    particle.vx += tx * swirlStrength - nx * inwardStrength;
    particle.vy += ty * swirlStrength - ny * inwardStrength;
    return;
  }

  if (activeMouseForce === FORCE_MAGNETIC) {
    if (distance < radius * 0.4) {
      const repel = inverseStrength * 1.35;
      particle.vx += nx * repel;
      particle.vy += ny * repel;
      return;
    }

    if (distance < radius * 1.4) {
      const attract = inverseStrength * 0.95;
      particle.vx -= nx * attract;
      particle.vy -= ny * attract;
    }

    return;
  }

  if (activeMouseForce === FORCE_DIRECTIONAL_DRIFT) {
    if (distance > radius * 1.5) {
      return;
    }

    const driftStrength = wideFalloff * tuning.avoidance * 0.8;
    particle.vx += driftStrength;
    particle.vy += Math.sin(t * 2 + particle.wobbleSeed) * driftStrength * 0.38;
    return;
  }

  if (distanceSq < radiusSq) {
    const strength = nearFalloff * tuning.avoidance;
    particle.vx += nx * strength;
    particle.vy += ny * strength;
  }
}

function updateFireworkParticle(particle) {
  particle.fireworkAge += 1;
  particle.vy += FIREWORK_GRAVITY;
  particle.vx *= 0.992;
  particle.vy *= 0.992;
  particle.x += particle.vx;
  particle.y += particle.vy;

  const lifeProgress = particle.fireworkAge / particle.fireworkLife;
  particle.alpha = Math.max(0, 1 - lifeProgress);

  if (particle.fireworkAge >= particle.fireworkLife || particle.y > height + 24 || particle.x < -24 || particle.x > width + 24) {
    resetFireworkParticle(particle, false);
    particle.alpha = random(0.75, 1);
  }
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

    if (activeShape === SHAPE_FIREWORKS) {
      updateFireworkParticle(particle);
      continue;
    }

    const target = getShapeTarget(particle, t);

    particle.vx += (target.x - particle.x) * settleStrength;
    particle.vy += (target.y - particle.y) * settleStrength;

    applyMouseForce(particle, t);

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
  if (activeShape === SHAPE_FIREWORKS) {
    return;
  }

  ctx.beginPath();
  ctx.strokeStyle = shapeGuideStroke;
  ctx.lineWidth = 1;

  if (activeShape === SHAPE_BALL) {
    ctx.arc(centerX, centerY, ballRadius, 0, Math.PI * 2);
  } else if (activeShape === SHAPE_SQUARE) {
    ctx.rect(centerX - squareHalf, centerY - squareHalf, squareHalf * 2, squareHalf * 2);
  } else if (activeShape === SHAPE_LINE) {
    ctx.moveTo(centerX - lineHalf, centerY);
    ctx.lineTo(centerX + lineHalf, centerY);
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
    const size = activeShape === SHAPE_FIREWORKS ? particle.size * (0.45 + particle.alpha * 0.9) : particle.size;

    ctx.beginPath();
    ctx.fillStyle = `rgba(${particleRgb}, ${particle.alpha})`;
    ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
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
    createParticles();
  });
});

if (themeSelect) {
  THEMES.forEach((theme) => {
    const option = document.createElement("option");
    option.value = theme.id;
    option.textContent = theme.name;
    themeSelect.appendChild(option);
  });

  themeSelect.addEventListener("change", (event) => {
    applyTheme(event.target.value);
  });
}

if (mouseForceSelect) {
  MOUSE_FORCE_OPTIONS.forEach((mode) => {
    const option = document.createElement("option");
    option.value = mode.id;
    option.textContent = mode.label;
    mouseForceSelect.appendChild(option);
  });

  setMouseForceType(FORCE_CIRCULAR_REPULSION);

  mouseForceSelect.addEventListener("change", (event) => {
    setMouseForceType(event.target.value);
  });
}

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

if (particleCountNumberInput) {
  particleCountNumberInput.addEventListener("input", (event) => {
    setParticleCount(Number(event.target.value));
  });
}

if (inertiaInput) {
  setInertia(Number(inertiaInput.value));

  inertiaInput.addEventListener("input", (event) => {
    setInertia(Number(event.target.value));
  });
}

if (inertiaNumberInput) {
  inertiaNumberInput.addEventListener("input", (event) => {
    setInertia(Number(event.target.value) * 100);
  });
}

if (avoidanceInput) {
  setAvoidance(Number(avoidanceInput.value));

  avoidanceInput.addEventListener("input", (event) => {
    setAvoidance(Number(event.target.value));
  });
}

if (avoidanceNumberInput) {
  avoidanceNumberInput.addEventListener("input", (event) => {
    setAvoidance(Number(event.target.value) * 100);
  });
}

if (idleSpeedInput) {
  setIdleSpeed(Number(idleSpeedInput.value));

  idleSpeedInput.addEventListener("input", (event) => {
    setIdleSpeed(Number(event.target.value));
  });
}

if (idleSpeedNumberInput) {
  idleSpeedNumberInput.addEventListener("input", (event) => {
    setIdleSpeed(Number(event.target.value) * 100);
  });
}

if (returnForceInput) {
  setReturnForce(Number(returnForceInput.value));

  returnForceInput.addEventListener("input", (event) => {
    setReturnForce(Number(event.target.value));
  });
}

if (returnForceNumberInput) {
  returnForceNumberInput.addEventListener("input", (event) => {
    setReturnForce(Number(event.target.value) * 10000);
  });
}

if (noisinessInput) {
  setNoisiness(Number(noisinessInput.value));

  noisinessInput.addEventListener("input", (event) => {
    setNoisiness(Number(event.target.value));
  });
}

if (noisinessNumberInput) {
  noisinessNumberInput.addEventListener("input", (event) => {
    setNoisiness(Number(event.target.value) * 100);
  });
}

const themeEditorInputs = [
  themeEditorPageStartInput,
  themeEditorPageMidInput,
  themeEditorPageEndInput,
  themeEditorAccentInput,
  themeEditorPanelInput,
  themeEditorParticleInput
];

themeEditorInputs.forEach((input) => {
  if (!input) {
    return;
  }

  input.addEventListener("input", () => {
    applyThemeEditorPalette(activeThemeId, readThemeEditorPaletteFromInputs());
  });
});

if (themeEditorResetButton) {
  themeEditorResetButton.addEventListener("click", () => {
    resetThemeEditor(activeThemeId);
  });
}

syncTuningLabels();
applyTheme("blue");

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
