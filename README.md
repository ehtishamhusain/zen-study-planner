# ZenStudy 🌌
> A premium, dark-mode Single Page Application (SPA) combining structured study planning with mindfulness resources. Built with Vanilla HTML5, CSS3, and ES Modules.

ZenStudy helps scholars organize tasks, manage focus intervals, test retention, practice active recall, and regulate stress using guided mindfulness tools.

---

## 🗺️ Application Workflows & Diagrams

### 1. Core Application Architecture
This diagram outlines how different modules are connected to the central state coordinator (`AppState`) and local storage.

```mermaid
graph TD
    subgraph "Core Infrastructure (app.js)"
        AS[AppState] <--> LS[(Browser LocalStorage)]
        Router[Tab Router]
        SE[Sound Engine - Web Audio API]
    end

    subgraph "Productivity Modules"
        Todo[Todo List - todo.js]
        Pomo[Pomodoro Timer - pomodoro.js]
        SW[Stopwatch - stopwatch.js]
    end

    subgraph "Learning Modules"
        Quiz[Quiz Generator - quiz.js]
        Flash[Flashcards - flashcards.js]
    end

    subgraph "Mindfulness Modules"
        Stress[Zen Zone - stress.js]
        Notice[Reminders - reminders.js]
    end

    Todo <--> AS
    Pomo --> AS
    Flash <--> AS
    Pomo --> Notice
    Todo --> Notice
    Pomo -.-> |Plays chimes| SE
    Quiz -.-> |Plays success/fail beep| SE
    Stress -.-> |Plays breathing sweeps & pop sound| SE
```

---

### 2. Pomodoro & Break Transition Workflow
Shows how the Pomodoro timer tracks work durations and automatically routes the student to rest intervals.

```mermaid
stateDiagram-v2
    [*] --> WorkSession : Start Timer
    WorkSession --> BreakDecision : Time reaches 0
    
    state BreakDecision <<choice>>
    BreakDecision --> ShortBreak : Completed focus count < 4
    BreakDecision --> LongBreak : Completed focus count >= 4 (Multiple of 4)
    
    ShortBreak --> WorkSession : Break finished (Alarm sounds)
    LongBreak --> WorkSession : Break finished (Alarm sounds)
    
    WorkSession --> [*] : Pause / Reset
```

---

### 3. AI-Style Quiz Generator Logic
Details the workflow when a user enters a topic for a quick quiz.

```mermaid
flowchart TD
    A[User enters topic keyword] --> B{Exists in local database?}
    
    B -->|Yes: e.g., JavaScript, Biology| C[Load preloaded core academic questions]
    B -->|No: Custom word| D[Fallback Procedural Question Engine]
    
    D --> E[Inject keyword into structural learning templates]
    E --> F[Generate definition, context, true/false, and acronym questions]
    
    C --> G[Shuffle question & choices layout]
    F --> G
    
    G --> H[Render question to User]
    H --> I[User submits answer]
    
    I --> J{Correct?}
    J -->|Yes| K[Highlight option in Green & Play click audio]
    J -->|No| L[Highlight wrong in Red, correct in Green & Play buzzer]
    
    K --> M[Show detailed explanation box]
    L --> M
    
    M --> N{Has next question?}
    N -->|Yes| H
    N -->|No| O[Compute final score % and award XP points]
```

---

### 4. Flashcard Spaced Repetition Workflow
Visualizes how cards are studied and flagged for continuous review.

```mermaid
flowchart TD
    A[Open Deck] --> B[Load first card - Front Side]
    B --> C[Click card to flip]
    C --> D[View Answer - Back Side]
    D --> E{Did you get it right?}
    
    E -->|Need Practice| F[Tag card as 'practice' & move to next card]
    E -->|Mastered| G[Tag card as 'mastered' & move to next card]
    
    F --> H{More cards in deck?}
    G --> H
    
    H -->|Yes| B
    H -->|No| I[Report study results & go back to Decks menu]
```

---

## ✨ Features

1. **Focus Dashboard**: Quick stats on today's progress (XP, tasks complete, focus minutes), mini to-do lists, and an integrated mini-timer.
2. **Task Manager (Todo)**: Sort and filter tasks by priority (Low, Medium, High), categories (Subjects), and due dates. Support for calendar reminders.
3. **Pomodoro Timer**: Work, short break, and long break intervals with customized circular progress bars and configurable timer settings.
4. **Precision Stopwatch**: Standard lap tracking and interval comparisons.
5. **AI Quiz Generator**: Generates interactive multiple-choice tests on any topic instantly with immediate feedback and explanation boxes.
6. **3D Flashcards**: Flip cards in 3D to reveal answers, customize study decks, and tag card confidence levels.
7. **Zen Zone (Stress Relief)**:
   * **Box Breathing**: Calms the nervous system with expanding/shrinking visual guide lines and pitch frequency sweeps.
   * **Zen Bubble Pop**: Satisfying canvas popping game with custom floating circles, pop sound synthesizers, and particle explosion trails.
8. **Browser Notification Scheduler**: Schedules native desktop reminders for focus completions, breaks, and task dates. Falls back to slide-in glassmorphic banners if blocked.

---

## 🛠️ Installation & Local Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org) installed on your system.

### Steps to Run:
1. Navigate to the project directory:
   ```bash
   cd "My Capstone project"
   ```
2. Install the dev dependencies (Vite):
   ```bash
   npm install
   ```
3. Boot up the local server:
   ```bash
   npm run dev
   ```
4. Click the link shown in your terminal (usually **`http://localhost:5173/`**) to run the app in your browser!

---

## 📂 Codebase File Structure

* **`index.html`**: Master structure and template layout.
* **`styles.css`**: Global design tokens, layout positioning, animations.
* **`package.json`**: Package configuration and scripts.
* **`js/`** (Logic Modules):
  * `app.js`: State persistence, Web Audio synth triggers, main tabs routing.
  * `todo.js`: Task operations, filters, and dashboard hooks.
  * `pomodoro.js`: Interval controls, circles progress, session tallies.
  * `stopwatch.js`: Timing functions, lap list arrays.
  * `quiz.js`: Database mapping, template generators, scores tracker.
  * `flashcards.js`: Flip actions, deck builders, confidence arrays.
  * `stress.js`: Breathing triggers, canvas animation loop, collision tests.
  * `reminders.js`: Permission handles, desktop alerts, calendar comparisons.
