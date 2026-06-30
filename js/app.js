/* ==========================================================================
   ZENSTUDY APP STATE & ROUTER BOOTSTRAP (ES MODULE)
   ========================================================================== */

// --- PROCEDURAL AUDIO ENGINE (WEB AUDIO API) ---
class AudioSynth {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  toggle(forceState) {
    this.enabled = forceState !== undefined ? forceState : !this.enabled;
    return this.enabled;
  }

  playClick() {
    if (!this.enabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.05);
    
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.06);
  }

  playSuccess() {
    if (!this.enabled) return;
    this.init();
    const t = this.ctx.currentTime;
    
    // Play a gentle 3-tone arpeggio (C5 - E5 - G5)
    const playTone = (freq, delay, duration) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + delay);
      
      gain.gain.setValueAtTime(0, t + delay);
      gain.gain.linearRampToValueAtTime(0.08, t + delay + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, t + delay + duration);
      
      osc.start(t + delay);
      osc.stop(t + delay + duration);
    };

    playTone(523.25, 0, 0.4);      // C5
    playTone(659.25, 0.1, 0.4);    // E5
    playTone(783.99, 0.2, 0.5);    // G5
  }

  playPop() {
    if (!this.enabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    // Frequency sweeps down rapidly for a bubbly pop sound
    osc.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }

  playAlarm() {
    if (!this.enabled) return;
    this.init();
    const t = this.ctx.currentTime;
    
    // Play a repeating gentle alert chime
    const playChime = (delay) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t + delay);
      osc.frequency.setValueAtTime(660, t + delay + 0.15);
      
      gain.gain.setValueAtTime(0, t + delay);
      gain.gain.linearRampToValueAtTime(0.1, t + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.4);
      
      osc.start(t + delay);
      osc.stop(t + delay + 0.4);
    };

    playChime(0);
    playChime(0.5);
    playChime(1.0);
  }

  playBreatheSweep(inhale) {
    if (!this.enabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    
    if (inhale) {
      // Slow sweep up
      osc.frequency.setValueAtTime(220, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(330, this.ctx.currentTime + 4.0);
      gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.04, this.ctx.currentTime + 4.0);
    } else {
      // Slow sweep down
      osc.frequency.setValueAtTime(330, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(220, this.ctx.currentTime + 4.0);
      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 4.0);
    }
    
    osc.start();
    osc.stop(this.ctx.currentTime + 4.0);
  }
}

export const sound = new AudioSynth();

// --- STATE MANAGEMENT ---
export const AppState = {
  tasks: JSON.parse(localStorage.getItem('zenstudy_tasks')) || [],
  decks: JSON.parse(localStorage.getItem('zenstudy_decks')) || [
    // Pre-made high quality decks
    {
      id: 'premade-js',
      title: 'JavaScript Fundamentals',
      desc: 'Core rules of JS closure, scope, and arrays.',
      cards: [
        { front: 'What is a Closure?', back: 'The combination of a function bundled together with references to its surrounding state (lexical environment).' },
        { front: 'What is Hoisting?', back: 'JS engine behavior where variable and function declarations are moved to the top of their containing scope before code execution.' },
        { front: 'Difference between let and var?', back: 'var is function-scoped and hoisted. let is block-scoped and is not initialized until its definition is evaluated.' }
      ]
    },
    {
      id: 'premade-bio',
      title: 'Photosynthesis Essentials',
      desc: 'Important reactions and structures in green plants.',
      cards: [
        { front: 'Where does photosynthesis occur?', back: 'Within the chloroplasts, primarily inside the thylakoid membrane and stroma.' },
        { front: 'What are the main products of the light reactions?', back: 'ATP, NADPH, and Oxygen (O2).' },
        { front: 'What does the Calvin Cycle produce?', back: 'G3P (a 3-carbon sugar precursors to Glucose), using ATP, NADPH, and CO2.' }
      ]
    }
  ],
  stats: JSON.parse(localStorage.getItem('zenstudy_stats')) || {
    tasksCompletedToday: 0,
    focusMinutesToday: 0,
    pomodorosCompletedToday: 0,
    lastActiveDate: new Date().toDateString()
  },

  saveTasks() {
    localStorage.setItem('zenstudy_tasks', JSON.stringify(this.tasks));
    this.updateStats();
  },

  saveDecks() {
    localStorage.setItem('zenstudy_decks', JSON.stringify(this.decks));
  },

  saveStats() {
    localStorage.setItem('zenstudy_stats', JSON.stringify(this.stats));
    this.updateHeaderStatsDisplay();
  },

  resetStatsIfNewDay() {
    const today = new Date().toDateString();
    if (this.stats.lastActiveDate !== today) {
      this.stats.tasksCompletedToday = 0;
      this.stats.focusMinutesToday = 0;
      this.stats.pomodorosCompletedToday = 0;
      this.stats.lastActiveDate = today;
      this.saveStats();
    }
  },

  addFocusTime(minutes) {
    this.stats.focusMinutesToday += minutes;
    this.saveStats();
  },

  incrementCompletedTasks() {
    this.stats.tasksCompletedToday++;
    this.saveStats();
  },

  decrementCompletedTasks() {
    this.stats.tasksCompletedToday = Math.max(0, this.stats.tasksCompletedToday - 1);
    this.saveStats();
  },

  incrementPomodoros() {
    this.stats.pomodorosCompletedToday++;
    this.saveStats();
  },

  updateStats() {
    // Sync completed tasks based on current active tasks list
    const completedTasksToday = this.tasks.filter(t => t.completed).length;
    this.stats.tasksCompletedToday = completedTasksToday;
    this.saveStats();
  },

  updateHeaderStatsDisplay() {
    const tasksCount = document.getElementById('headerTasksCount');
    const focusTime = document.getElementById('headerFocusTime');
    if (tasksCount) tasksCount.textContent = this.stats.tasksCompletedToday;
    if (focusTime) focusTime.textContent = `${this.stats.focusMinutesToday}m`;
  }
};

// --- ROUTER & NAVIGATION ---
const viewsMap = {
  'dashboard': { title: 'Welcome, Scholar', subtitle: 'Ready for another productive session?' },
  'todo': { title: 'Study Tasks', subtitle: 'Plan and cross off your academic milestones.' },
  'pomodoro': { title: 'Pomodoro Timer', subtitle: 'Structure your intervals for high-efficiency learning.' },
  'stopwatch': { title: 'Stopwatch Track', subtitle: 'Log accurate study intervals and timings.' },
  'quiz': { title: 'AI Quiz Generator', subtitle: 'Test your memory and identify knowledge gaps.' },
  'flashcards': { title: 'Flashcards Decks', subtitle: 'Active recall and spaced repetition practice.' },
  'stress': { title: 'Zen Zone', subtitle: 'Take a break, practice box-breathing, or pop bubbles to clear your mind.' }
};

function navigateToTab(tabId) {
  // Play sound on click
  sound.playClick();

  // Deactivate all nav-items and views
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.view-pane').forEach(pane => pane.classList.remove('active'));

  // Activate targeted item
  const selectedBtn = document.querySelector(`.nav-item[data-tab="${tabId}"]`);
  const selectedPane = document.getElementById(`view-${tabId}`);
  
  if (selectedBtn) selectedBtn.classList.add('active');
  if (selectedPane) selectedPane.classList.add('active');

  // Update header descriptions
  const headerTitle = document.getElementById('headerTitle');
  const headerSubtitle = document.getElementById('headerSubtitle');
  if (headerTitle && headerSubtitle && viewsMap[tabId]) {
    headerTitle.textContent = viewsMap[tabId].title;
    headerSubtitle.textContent = viewsMap[tabId].subtitle;
  }

  // Trigger special view layouts if needed
  if (tabId === 'stress') {
    window.dispatchEvent(new CustomEvent('zen-view-loaded'));
  }
}

// --- BOOTSTRAP INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // Check new day reset
  AppState.resetStatsIfNewDay();
  AppState.updateHeaderStatsDisplay();

  // Setup navigation handlers
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      navigateToTab(tab);
    });
  });

  // Sound Toggle click
  const soundToggle = document.getElementById('soundToggle');
  const soundIcon = document.getElementById('soundIcon');
  if (soundToggle && soundIcon) {
    soundToggle.addEventListener('click', () => {
      const isEnabled = sound.toggle();
      if (isEnabled) {
        soundIcon.setAttribute('data-lucide', 'volume-2');
        soundToggle.querySelector('span').textContent = 'Sound Effects';
      } else {
        soundIcon.setAttribute('data-lucide', 'volume-x');
        soundToggle.querySelector('span').textContent = 'Muted';
      }
      lucide.createIcons();
      sound.playClick();
    });
  }

  // Update date/time widget
  const updateDateTime = () => {
    const dateSpan = document.getElementById('currentDate');
    const timeSpan = document.getElementById('currentTime');
    const now = new Date();
    
    if (dateSpan) {
      dateSpan.textContent = now.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    }
    
    if (timeSpan) {
      timeSpan.textContent = now.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
    }
  };

  updateDateTime();
  setInterval(updateDateTime, 1000);

  // Bind Dashboard actions
  const dashStartPomo = document.getElementById('dashboardStartFocusBtn');
  if (dashStartPomo) {
    dashStartPomo.addEventListener('click', () => navigateToTab('pomodoro'));
  }
  const dashQuickQuiz = document.getElementById('dashboardQuickQuizBtn');
  if (dashQuickQuiz) {
    dashQuickQuiz.addEventListener('click', () => navigateToTab('quiz'));
  }
  const dashGoTasks = document.getElementById('dashboardGoTasksBtn');
  if (dashGoTasks) {
    dashGoTasks.addEventListener('click', () => navigateToTab('todo'));
  }
  const dashBreath = document.getElementById('dashBreathBtn');
  if (dashBreath) {
    dashBreath.addEventListener('click', () => {
      navigateToTab('stress');
      // Set stress sub-tab to breathing
      const breatheTab = document.querySelector('.stress-tab-btn[data-stress-view="breathing"]');
      if (breatheTab) breatheTab.click();
    });
  }
});

// Import dynamically so they register their event listeners in priority order
import('./todo.js');
import('./pomodoro.js');
import('./stopwatch.js');
import('./quiz.js');
import('./flashcards.js');
import('./stress.js');
import('./reminders.js');
