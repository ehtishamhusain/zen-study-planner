/* ==========================================================================
   ZENZONE STRESS RELIEF: BOX BREATHING & BUBBLE POP GAME (ES MODULE)
   ========================================================================== */

import { sound } from './app.js';

// DOM Elements
const stressTabBtns = document.querySelectorAll('.stress-tab-btn');
const stressPanes = document.querySelectorAll('.stress-pane');

// Breathing Elements
const breathCircle = document.getElementById('breathCircle');
const breathInstruction = document.getElementById('breathInstruction');
const breathTimer = document.getElementById('breathTimer');
const breathStartBtn = document.getElementById('breathStartBtn');

// Bubble Game Elements
const bubbleCanvas = document.getElementById('bubbleCanvas');
const canvasInstructions = document.getElementById('canvasInstructions');
const canvasStartBtn = document.getElementById('canvasStartBtn');
const bubbleResetBtn = document.getElementById('bubbleResetBtn');
const bubbleScoreText = document.getElementById('bubbleScore');

// Sub-Tab Switcher
stressTabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    stressTabBtns.forEach(b => b.classList.remove('active'));
    stressPanes.forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    const viewId = btn.getAttribute('data-stress-view');
    document.getElementById(`stress-pane-${viewId}`).classList.add('active');
    
    // Stop breathing when tab switched
    if (viewId !== 'breathing') {
      stopBreathingSession();
    }
    
    // Resize bubble canvas if switching to it
    if (viewId === 'bubbles') {
      resizeCanvas();
    }
  });
});

// ==========================================================================
// GUIDED BOX BREATHING EXERCISE (4s Inhale, 4s Hold, 4s Exhale, 4s Hold)
// ==========================================================================

let breathingInterval = null;
let breathingSeconds = 0;
let breathState = 'idle'; // 'inhale', 'hold1', 'exhale', 'hold2'
let breathCycleTime = 0;

if (breathStartBtn) {
  breathStartBtn.addEventListener('click', toggleBreathingSession);
}

function toggleBreathingSession() {
  sound.playClick();
  if (breathingInterval) {
    stopBreathingSession();
  } else {
    startBreathingSession();
  }
}

function startBreathingSession() {
  breathingSeconds = 0;
  breathCycleTime = 0;
  breathState = 'inhale';
  
  if (breathTimer) breathTimer.textContent = '0:00';
  if (breathStartBtn) breathStartBtn.textContent = 'End Breathing';
  
  triggerBreatheCycle();
  
  breathingInterval = setInterval(() => {
    breathingSeconds++;
    breathCycleTime++;

    // Format timer
    const min = Math.floor(breathingSeconds / 60);
    const sec = breathingSeconds % 60;
    if (breathTimer) breathTimer.textContent = `${min}:${String(sec).padStart(2, '0')}`;

    // Box breath state changes every 4 seconds
    if (breathCycleTime >= 4) {
      breathCycleTime = 0;
      transitionBreatheState();
    }
  }, 1000);
}

function transitionBreatheState() {
  if (breathState === 'inhale') {
    breathState = 'hold1';
  } else if (breathState === 'hold1') {
    breathState = 'exhale';
  } else if (breathState === 'exhale') {
    breathState = 'hold2';
  } else {
    breathState = 'inhale';
  }
  
  triggerBreatheCycle();
}

function triggerBreatheCycle() {
  if (!breathCircle || !breathInstruction) return;

  // Clear previous animations classes
  breathCircle.className = 'breathing-circle';

  switch (breathState) {
    case 'inhale':
      breathCircle.classList.add('inhale');
      breathInstruction.textContent = 'Breathe In';
      sound.playBreatheSweep(true); // Sweep pitch up
      break;
    case 'hold1':
      breathCircle.classList.add('hold');
      breathInstruction.textContent = 'Hold';
      break;
    case 'exhale':
      breathCircle.classList.add('exhale');
      breathInstruction.textContent = 'Breathe Out';
      sound.playBreatheSweep(false); // Sweep pitch down
      break;
    case 'hold2':
      // Keeps contracted state
      breathInstruction.textContent = 'Hold';
      break;
  }
}

function stopBreathingSession() {
  if (breathingInterval) {
    clearInterval(breathingInterval);
    breathingInterval = null;
  }
  
  breathState = 'idle';
  if (breathCircle) {
    breathCircle.className = 'breathing-circle';
  }
  if (breathInstruction) breathInstruction.textContent = 'Ready';
  if (breathTimer) breathTimer.textContent = '0:00';
  if (breathStartBtn) breathStartBtn.textContent = 'Begin Session';
}


// ==========================================================================
// ZEN BUBBLE POPPING CANVAS GAME
// ==========================================================================

let ctx = null;
let bubbles = [];
let particles = [];
let gameScore = 0;
let isGameRunning = false;
let animationId = null;

if (bubbleCanvas) {
  ctx = bubbleCanvas.getContext('2d');
  
  window.addEventListener('resize', resizeCanvas);
  
  if (canvasStartBtn) {
    canvasStartBtn.addEventListener('click', startGame);
  }
  if (bubbleResetBtn) {
    bubbleResetBtn.addEventListener('click', resetGame);
  }
  
  bubbleCanvas.addEventListener('mousedown', handleCanvasClick);
  bubbleCanvas.addEventListener('touchstart', handleCanvasTouch, { passive: true });
}

function resizeCanvas() {
  if (!bubbleCanvas) return;
  const parent = bubbleCanvas.parentElement;
  if (parent) {
    // Set actual canvas size based on visual container
    bubbleCanvas.width = parent.clientWidth;
    bubbleCanvas.height = 400;
  }
}

// Game entity constructors
class Bubble {
  constructor(x, y, radius, speed, hue) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.speed = speed;
    this.hue = hue;
    this.waveSpeed = Math.random() * 0.02 + 0.01;
    this.waveOffset = Math.random() * Math.PI * 2;
    this.waveAmplitude = Math.random() * 1.5 + 0.5;
  }

  update() {
    this.y -= this.speed;
    this.waveOffset += this.waveSpeed;
    this.x += Math.sin(this.waveOffset) * this.waveAmplitude;
  }

  draw() {
    ctx.beginPath();
    
    // Create a beautiful glass glow gradient
    const gradient = ctx.createRadialGradient(
      this.x - this.radius * 0.3,
      this.y - this.radius * 0.3,
      this.radius * 0.1,
      this.x,
      this.y,
      this.radius
    );
    
    gradient.addColorStop(0, `hsla(${this.hue}, 90%, 80%, 0.6)`);
    gradient.addColorStop(0.3, `hsla(${this.hue}, 70%, 60%, 0.3)`);
    gradient.addColorStop(0.9, `hsla(${this.hue}, 80%, 50%, 0.1)`);
    gradient.addColorStop(1, `hsla(${this.hue}, 90%, 50%, 0.5)`);

    ctx.fillStyle = gradient;
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Add specular white highlight reflection
    ctx.beginPath();
    ctx.arc(this.x - this.radius * 0.3, this.y - this.radius * 0.3, this.radius * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fill();
  }
}

class Particle {
  constructor(x, y, vx, vy, radius, hue) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.radius = radius;
    this.hue = hue;
    this.opacity = 1.0;
    this.decay = Math.random() * 0.02 + 0.015;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.opacity = Math.max(0, this.opacity - this.decay);
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${this.hue}, 90%, 65%, ${this.opacity})`;
    ctx.fill();
  }
}

function startGame() {
  sound.playClick();
  canvasInstructions.classList.add('hidden-field');
  isGameRunning = true;
  bubbles = [];
  particles = [];
  gameScore = 0;
  if (bubbleScoreText) bubbleScoreText.textContent = gameScore;

  resizeCanvas();
  animate();
}

function resetGame() {
  sound.playClick();
  stopGame();
  startGame();
}

function stopGame() {
  isGameRunning = false;
  cancelAnimationFrame(animationId);
  canvasInstructions.classList.remove('hidden-field');
}

function animate() {
  if (!isGameRunning) return;

  // Clear screen with a slight translucent trail to create organic motion blur
  ctx.fillStyle = 'rgba(6, 9, 19, 0.25)';
  ctx.fillRect(0, 0, bubbleCanvas.width, bubbleCanvas.height);

  // Spawn bubbles occasionally
  if (Math.random() < 0.035 && bubbles.length < 25) {
    const radius = Math.random() * 25 + 15;
    const x = Math.random() * (bubbleCanvas.width - radius * 2) + radius;
    const y = bubbleCanvas.height + radius;
    const speed = Math.random() * 1.2 + 0.6;
    // Glow in warm stress relief colors (rose, coral, lilac)
    const hue = [340, 360, 260, 190][Math.floor(Math.random() * 4)];
    bubbles.push(new Bubble(x, y, radius, speed, hue));
  }

  // Update & Draw bubbles
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const bubble = bubbles[i];
    bubble.update();
    bubble.draw();

    // Check boundary
    if (bubble.y < -bubble.radius) {
      bubbles.splice(i, 1);
    }
  }

  // Update & Draw popping particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const part = particles[i];
    part.update();
    part.draw();

    if (part.opacity <= 0) {
      particles.splice(i, 1);
    }
  }

  animationId = requestAnimationFrame(animate);
}

function handleCanvasClick(e) {
  if (!isGameRunning) return;
  
  const rect = bubbleCanvas.getBoundingClientRect();
  // Support responsive canvas coordinate mapping
  const scaleX = bubbleCanvas.width / rect.width;
  const scaleY = bubbleCanvas.height / rect.height;
  
  const clickX = (e.clientX - rect.left) * scaleX;
  const clickY = (e.clientY - rect.top) * scaleY;

  checkPop(clickX, clickY);
}

function handleCanvasTouch(e) {
  if (!isGameRunning || e.touches.length === 0) return;
  
  const rect = bubbleCanvas.getBoundingClientRect();
  const scaleX = bubbleCanvas.width / rect.width;
  const scaleY = bubbleCanvas.height / rect.height;
  
  const clickX = (e.touches[0].clientX - rect.left) * scaleX;
  const clickY = (e.touches[0].clientY - rect.top) * scaleY;

  checkPop(clickX, clickY);
}

function checkPop(clickX, clickY) {
  // Check if click hits any bubble (reverse loop to pop topmost first)
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    const dist = Math.sqrt((clickX - b.x) ** 2 + (clickY - b.y) ** 2);
    
    if (dist <= b.radius) {
      // Pop!
      bubbles.splice(i, 1);
      
      // Play pop synth chime
      sound.playPop();

      // Spawn burst particles
      const burstCount = Math.floor(b.radius * 0.7);
      for (let p = 0; p < burstCount; p++) {
        const angle = Math.random() * Math.PI * 2;
        const force = Math.random() * 3 + 1;
        const vx = Math.cos(angle) * force;
        const vy = Math.sin(angle) * force;
        const radius = Math.random() * 2 + 1;
        particles.push(new Particle(b.x, b.y, vx, vy, radius, b.hue));
      }

      gameScore++;
      if (bubbleScoreText) bubbleScoreText.textContent = gameScore;
      break; // stop checking once one popped
    }
  }
}

// Attach stop actions when exiting page tabs
window.addEventListener('zen-view-loaded', () => {
  // Triggered when switching tabs to Zen Zone
  resizeCanvas();
});
