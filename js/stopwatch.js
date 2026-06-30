/* ==========================================================================
   ZENSTUDY STOPWATCH TIMING MODULE (ES MODULE)
   ========================================================================== */

import { sound } from './app.js';

// DOM Elements
const swDigits = document.getElementById('swDigits');
const swPlayBtn = document.getElementById('swPlayBtn');
const swPlayIcon = document.getElementById('swPlayIcon');
const swLapResetBtn = document.getElementById('swLapResetBtn');
const swLapList = document.getElementById('swLapList');
const swClearLapsBtn = document.getElementById('swClearLapsBtn');

// State configuration
let isRunning = false;
let startTime = 0;
let elapsedTime = 0; // in milliseconds
let timerInterval = null;
let laps = JSON.parse(localStorage.getItem('zenstudy_sw_laps')) || [];

// Event Listeners
if (swPlayBtn) {
  swPlayBtn.addEventListener('click', toggleStopwatch);
}

if (swLapResetBtn) {
  swLapResetBtn.addEventListener('click', handleLapOrReset);
}

if (swClearLapsBtn) {
  swClearLapsBtn.addEventListener('click', clearLaps);
}

// Functions
function toggleStopwatch() {
  sound.playClick();
  if (isRunning) {
    pause();
  } else {
    start();
  }
}

function start() {
  isRunning = true;
  startTime = Date.now() - elapsedTime;
  timerInterval = requestAnimationFrame(updateTime);
  updateButtonStates();
}

function pause() {
  isRunning = false;
  cancelAnimationFrame(timerInterval);
  elapsedTime = Date.now() - startTime;
  updateButtonStates();
}

function reset() {
  isRunning = false;
  cancelAnimationFrame(timerInterval);
  elapsedTime = 0;
  startTime = 0;
  swDigits.textContent = '00:00.00';
  updateButtonStates();
}

function updateTime() {
  if (!isRunning) return;
  
  elapsedTime = Date.now() - startTime;
  swDigits.textContent = formatTime(elapsedTime);
  
  timerInterval = requestAnimationFrame(updateTime);
}

function formatTime(ms) {
  let minutes = Math.floor(ms / 60000);
  let seconds = Math.floor((ms % 60000) / 1000);
  let hundredths = Math.floor((ms % 1000) / 10);

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
}

function handleLapOrReset() {
  sound.playClick();
  if (isRunning) {
    recordLap();
  } else {
    reset();
  }
}

function recordLap() {
  const currentFormatted = formatTime(elapsedTime);
  
  // Calculate lap interval delta
  let lastLapTime = 0;
  if (laps.length > 0) {
    lastLapTime = laps[0].rawMs;
  }
  const lapDelta = elapsedTime - lastLapTime;
  
  const lap = {
    id: Date.now(),
    num: laps.length + 1,
    time: currentFormatted,
    delta: formatTime(lapDelta),
    rawMs: elapsedTime
  };

  laps.unshift(lap); // Put new lap on top
  localStorage.setItem('zenstudy_sw_laps', JSON.stringify(laps));
  renderLaps();
}

function clearLaps() {
  sound.playClick();
  laps = [];
  localStorage.removeItem('zenstudy_sw_laps');
  renderLaps();
}

function renderLaps() {
  if (!swLapList) return;

  if (laps.length === 0) {
    swLapList.innerHTML = `
      <div class="empty-state py-3">
        <p class="text-xs">No laps recorded yet</p>
      </div>
    `;
    return;
  }

  swLapList.innerHTML = laps.map(lap => {
    return `
      <div class="lap-item">
        <span class="lap-num">Lap ${lap.num}</span>
        <span class="lap-delta text-secondary">+${lap.delta}</span>
        <span class="lap-time">${lap.time}</span>
      </div>
    `;
  }).join('');
}

function updateButtonStates() {
  if (swPlayIcon) {
    swPlayIcon.setAttribute('data-lucide', isRunning ? 'pause' : 'play');
    lucide.createIcons();
  }
  
  if (swPlayBtn) {
    swPlayBtn.className = isRunning ? 'btn btn-lg btn-secondary' : 'btn btn-lg btn-primary';
  }

  if (swLapResetBtn) {
    swLapResetBtn.textContent = isRunning ? 'Lap' : 'Reset';
  }
}

// Initialize
(function() {
  renderLaps();
})();
