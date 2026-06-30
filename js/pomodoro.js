/* ==========================================================================
   ZENSTUDY POMODORO TIMER MODULE (ES MODULE)
   ========================================================================= */

import { AppState, sound } from './app.js';

// DOM Elements
const pomoTimeDisplay = document.getElementById('pomoTimeDisplay');
const pomoLabel = document.getElementById('pomoLabel');
const pomoPlayBtn = document.getElementById('pomoPlayBtn');
const pomoPlayIcon = document.getElementById('pomoPlayIcon');
const pomoResetBtn = document.getElementById('pomoResetBtn');
const pomoSkipBtn = document.getElementById('pomoSkipBtn');
const pomoProgressRing = document.getElementById('pomoProgressRing');

const modeTabs = document.querySelectorAll('.mode-tab');

// Settings Elements
const pomoCustomSettingsBtn = document.getElementById('pomoCustomSettingsBtn');
const pomoSettingsFields = document.getElementById('pomoSettingsFields');
const pomoApplySettingsBtn = document.getElementById('pomoApplySettingsBtn');
const pomoCustomWork = document.getElementById('pomoCustomWork');
const pomoCustomShort = document.getElementById('pomoCustomShort');
const pomoCustomLong = document.getElementById('pomoCustomLong');

const sessionsDotsContainer = document.getElementById('sessionsDotsContainer');

// Dashboard Timer Bindings
const dashTimerDisplay = document.getElementById('dashTimerDisplay');
const dashTimerLabel = document.getElementById('dashTimerLabel');
const dashTimerPlayBtn = document.getElementById('dashTimerPlayBtn');
const dashTimerPlayIcon = document.getElementById('dashTimerPlayIcon');

// State configuration
let customDurations = JSON.parse(localStorage.getItem('zenstudy_pomo_durations')) || {
  work: 25,
  short: 5,
  long: 15
};

let currentMode = 'work'; // 'work', 'short', 'long'
let timerInterval = null;
let secondsRemaining = customDurations.work * 60;
let totalDurationSeconds = customDurations.work * 60;
let isRunning = false;

// Progress Ring settings
// Circumference is 2 * PI * r = 2 * 3.14159 * 120 = 753.98
const ringCircumference = 753.98;

// Event Listeners
modeTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const mode = tab.getAttribute('data-mode');
    switchMode(mode);
  });
});

if (pomoPlayBtn) {
  pomoPlayBtn.addEventListener('click', toggleTimer);
}
if (dashTimerPlayBtn) {
  dashTimerPlayBtn.addEventListener('click', toggleTimer);
}

if (pomoResetBtn) {
  pomoResetBtn.addEventListener('click', resetTimer);
}

if (pomoSkipBtn) {
  pomoSkipBtn.addEventListener('click', skipSession);
}

if (pomoCustomSettingsBtn) {
  pomoCustomSettingsBtn.addEventListener('click', () => {
    pomoSettingsFields.classList.toggle('hidden-field');
  });
}

if (pomoApplySettingsBtn) {
  pomoApplySettingsBtn.addEventListener('click', applyCustomDurations);
}

// Functions
function updateTimerDisplay() {
  const min = Math.floor(secondsRemaining / 60);
  const sec = secondsRemaining % 60;
  const digits = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  
  // Update Pomodoro Tab Display
  if (pomoTimeDisplay) pomoTimeDisplay.textContent = digits;
  
  // Update Dashboard Widget Display
  if (dashTimerDisplay) dashTimerDisplay.textContent = digits;

  // Update Page Title
  document.title = `(${digits}) ZenStudy`;

  // Update Radial Circle
  if (pomoProgressRing) {
    const percentDone = (totalDurationSeconds - secondsRemaining) / totalDurationSeconds;
    const offset = ringCircumference - (percentDone * ringCircumference);
    pomoProgressRing.style.strokeDashoffset = offset;
  }
}

function switchMode(mode) {
  // Play click audio
  sound.playClick();

  // Deactivate tabs
  modeTabs.forEach(tab => {
    tab.classList.remove('active');
    if (tab.getAttribute('data-mode') === mode) {
      tab.classList.add('active');
    }
  });

  currentMode = mode;
  isRunning = false;
  clearInterval(timerInterval);
  timerInterval = null;

  // Toggle color based on timer states
  if (pomoProgressRing) {
    if (mode === 'work') {
      pomoProgressRing.style.stroke = 'var(--color-pomo)';
      pomoLabel.textContent = 'Stay Focused';
      if (dashTimerLabel) {
        dashTimerLabel.textContent = 'Work Session';
        dashTimerLabel.style.color = 'var(--color-pomo)';
      }
    } else if (mode === 'short') {
      pomoProgressRing.style.stroke = 'var(--color-pomo-break)';
      pomoLabel.textContent = 'Short Recharge';
      if (dashTimerLabel) {
        dashTimerLabel.textContent = 'Short Break';
        dashTimerLabel.style.color = 'var(--color-pomo-break)';
      }
    } else {
      pomoProgressRing.style.stroke = 'var(--color-pomo-break)';
      pomoLabel.textContent = 'Deep Recharge';
      if (dashTimerLabel) {
        dashTimerLabel.textContent = 'Long Break';
        dashTimerLabel.style.color = 'var(--color-pomo-break)';
      }
    }
  }

  // Set minutes
  const mins = customDurations[mode];
  secondsRemaining = mins * 60;
  totalDurationSeconds = mins * 60;

  updateTimerDisplay();
  updateButtonStates();
}

function toggleTimer() {
  sound.playClick();
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function startTimer() {
  isRunning = true;
  updateButtonStates();
  
  timerInterval = setInterval(() => {
    secondsRemaining--;
    updateTimerDisplay();

    if (secondsRemaining <= 0) {
      handleTimerCompletion();
    }
  }, 1000);
}

function pauseTimer() {
  isRunning = false;
  clearInterval(timerInterval);
  timerInterval = null;
  updateButtonStates();
}

function resetTimer() {
  sound.playClick();
  pauseTimer();
  secondsRemaining = customDurations[currentMode] * 60;
  totalDurationSeconds = customDurations[currentMode] * 60;
  updateTimerDisplay();
}

function skipSession() {
  sound.playClick();
  pauseTimer();
  handleTimerCompletion(true); // skip without adding progress points
}

function handleTimerCompletion(skipped = false) {
  pauseTimer();
  sound.playAlarm();

  // Send window notification custom event
  window.dispatchEvent(new CustomEvent('pomo-finished', {
    detail: {
      mode: currentMode,
      duration: customDurations[currentMode],
      skipped
    }
  }));

  if (!skipped && currentMode === 'work') {
    AppState.incrementPomodoros();
    AppState.addFocusTime(customDurations.work);
    renderSessionsDots();
  }

  // Auto transition to next logical state
  if (currentMode === 'work') {
    // If completed 4 focus sessions, trigger long break, otherwise short break
    const sessions = AppState.stats.pomodorosCompletedToday;
    if (sessions > 0 && sessions % 4 === 0) {
      switchMode('long');
    } else {
      switchMode('short');
    }
  } else {
    switchMode('work');
  }
}

function updateButtonStates() {
  const iconName = isRunning ? 'pause' : 'play';
  
  if (pomoPlayIcon) pomoPlayIcon.setAttribute('data-lucide', iconName);
  if (dashTimerPlayIcon) dashTimerPlayIcon.setAttribute('data-lucide', iconName);
  
  if (pomoPlayBtn) {
    pomoPlayBtn.className = isRunning ? 'btn btn-lg btn-secondary btn-play' : 'btn btn-lg btn-primary btn-play';
  }
  
  if (dashTimerPlayBtn) {
    dashTimerPlayBtn.className = isRunning ? 'btn btn-sm btn-secondary mt-3' : 'btn btn-sm btn-outline mt-3';
    dashTimerPlayBtn.querySelector('span') ? dashTimerPlayBtn.querySelector('span').textContent = isRunning ? 'Pause' : 'Start' : null;
  }

  lucide.createIcons();
}

function applyCustomDurations() {
  sound.playClick();
  const workVal = parseInt(pomoCustomWork.value);
  const shortVal = parseInt(pomoCustomShort.value);
  const longVal = parseInt(pomoCustomLong.value);

  if (workVal > 0 && shortVal > 0 && longVal > 0) {
    customDurations = { work: workVal, short: shortVal, long: longVal };
    localStorage.setItem('zenstudy_pomo_durations', JSON.stringify(customDurations));
    pomoSettingsFields.classList.add('hidden-field');
    
    // Refresh current mode bounds
    switchMode(currentMode);
  }
}

// Render small visual circles indicating focusing milestones accomplished today
function renderSessionsDots() {
  if (!sessionsDotsContainer) return;
  
  const count = AppState.stats.pomodorosCompletedToday;
  // Let's cap at showing 8 dots, highlighting completed ones
  let html = '';
  const totalDots = Math.max(4, count + 1);
  for (let i = 0; i < totalDots; i++) {
    const isCompleted = i < count;
    html += `<div class="dot ${isCompleted ? 'completed' : ''}"></div>`;
  }
  sessionsDotsContainer.innerHTML = html;
}

// Init run
(function() {
  // Sync form inputs with values
  if (pomoCustomWork) pomoCustomWork.value = customDurations.work;
  if (pomoCustomShort) pomoCustomShort.value = customDurations.short;
  if (pomoCustomLong) pomoCustomLong.value = customDurations.long;

  renderSessionsDots();
  switchMode('work');
})();
