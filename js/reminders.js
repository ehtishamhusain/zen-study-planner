/* ==========================================================================
   ZENSTUDY DESKTOP REMINDERS & NOTIFICATION MANAGER (ES MODULE)
   ========================================================================== */

import { AppState, sound } from './app.js';

let notificationGranted = false;

// Request notification access on first interaction
function requestNotificationPermission() {
  if ('Notification' in window) {
    Notification.requestPermission().then(permission => {
      notificationGranted = permission === 'granted';
    });
  }
}

// Display custom banner inside the page in case desktop notification fails
function showInAppAlert(title, message) {
  const alertContainer = document.createElement('div');
  
  // Custom toast styling
  alertContainer.style.position = 'fixed';
  alertContainer.style.bottom = '24px';
  alertContainer.style.right = '24px';
  alertContainer.style.padding = '20px 24px';
  alertContainer.style.background = 'rgba(15, 23, 42, 0.9)';
  alertContainer.style.border = '1px solid rgba(255, 255, 255, 0.15)';
  alertContainer.style.borderLeft = '6px solid var(--color-primary)';
  alertContainer.style.borderRadius = '12px';
  alertContainer.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
  alertContainer.style.backdropFilter = 'blur(10px)';
  alertContainer.style.color = '#fff';
  alertContainer.style.zIndex = '9999';
  alertContainer.style.maxWidth = '360px';
  alertContainer.style.animation = 'toastSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards';
  
  alertContainer.innerHTML = `
    <div style="font-weight: 700; font-size: 0.95rem; margin-bottom: 4px; display:flex; align-items:center; gap: 8px;">
      <i data-lucide="bell" style="color:var(--color-warning); width:18px; height:18px;"></i>
      <span>${escapeHTML(title)}</span>
    </div>
    <p style="font-size: 0.85rem; color:var(--text-secondary); margin: 0;">${escapeHTML(message)}</p>
  `;

  document.body.appendChild(alertContainer);
  lucide.createIcons();

  // Play chime alert
  sound.playAlarm();

  // Slide down & remove after 6 seconds
  setTimeout(() => {
    alertContainer.style.animation = 'toastSlideOut 0.4s ease forwards';
    setTimeout(() => {
      alertContainer.remove();
    }, 450);
  }, 6000);
}

// Add CSS keyframes for toasts directly to document
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes toastSlideIn {
    from { transform: translateY(50px) scale(0.9); opacity: 0; }
    to { transform: translateY(0) scale(1.0); opacity: 1; }
  }
  @keyframes toastSlideOut {
    from { transform: translateY(0) scale(1.0); opacity: 1; }
    to { transform: translateY(30px) scale(0.95); opacity: 0; }
  }
`;
document.head.appendChild(styleSheet);

// Fire native or in-app notice
function triggerNotification(title, message) {
  if (notificationGranted && 'Notification' in window) {
    try {
      new Notification(title, {
        body: message,
        tag: 'zenstudy-alert'
      });
      sound.playAlarm();
    } catch (e) {
      showInAppAlert(title, message);
    }
  } else {
    showInAppAlert(title, message);
  }
}

// Check scheduled task reminders periodically (every 5 seconds)
function checkReminders() {
  const now = new Date().getTime();
  let tasksChanged = false;

  AppState.tasks.forEach(task => {
    if (!task.completed && task.reminderTime) {
      const reminderMs = new Date(task.reminderTime).getTime();
      
      // If reminder time has passed or matches now (within 10 seconds tolerance)
      if (now >= reminderMs && now - reminderMs < 12000) {
        triggerNotification(
          'Task Study Goal Reminder',
          `Time to work on: "${task.title}"`
        );
        // Clear reminder so it doesn't fire repeatedly
        task.reminderTime = null;
        tasksChanged = true;
      }
    }
  });

  if (tasksChanged) {
    AppState.saveTasks();
    // Refresh tasks view
    window.dispatchEvent(new CustomEvent('tasks-updated'));
  }
}

// Event hooks setup
window.addEventListener('reminder-scheduled', (e) => {
  requestNotificationPermission();
  const task = e.detail;
  const targetDate = new Date(task.reminderTime).toLocaleString();
  console.log(`Reminder set for: ${task.title} at ${targetDate}`);
});

window.addEventListener('pomo-finished', (e) => {
  requestNotificationPermission();
  const { mode, duration, skipped } = e.detail;

  if (skipped) return;

  if (mode === 'work') {
    triggerNotification(
      'Work Session Completed!',
      `Focus interval of ${duration} minutes is finished. Go ahead and take a break!`
    );
  } else {
    triggerNotification(
      'Break Completed!',
      `Ready to get back? Time for another study session.`
    );
  }
});

// Sync task list views if triggered from calendar changes
window.addEventListener('tasks-updated', () => {
  // Re-run standard renderer
  import('./todo.js').then(module => {
    module.renderTasks();
  });
});

// Escape HTML helper
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

// Run checks
(function() {
  requestNotificationPermission();
  setInterval(checkReminders, 5000);
})();
