/* ==========================================================================
   ZENSTUDY FLASHCARDS DECK ENGINE (ES MODULE)
   ========================================================================== */

import { AppState, sound } from './app.js';

// DOM Screen Elements
const fcScreenList = document.getElementById('fc-screen-list');
const fcScreenStudy = document.getElementById('fc-screen-study');
const fcDecksContainer = document.getElementById('fcDecksContainer');

// Modal Elements
const fcDeckModal = document.getElementById('fcDeckModal');
const fcOpenCreateModalBtn = document.getElementById('fcOpenCreateModalBtn');
const fcCloseModalBtn = document.getElementById('fcCloseModalBtn');
const fcCancelDeckBtn = document.getElementById('fcCancelDeckBtn');
const fcDeckForm = document.getElementById('fcDeckForm');
const fcModalCardsContainer = document.getElementById('fcModalCardsContainer');
const fcAddCardRowBtn = document.getElementById('fcAddCardRowBtn');

// Study Panel Elements
const fcQuitStudyBtn = document.getElementById('fcQuitStudyBtn');
const fcStudyProgressText = document.getElementById('fcStudyProgressText');
const flashcardContainer = document.getElementById('flashcardContainer');
const flashcardInner = document.getElementById('flashcardInner');
const fcFrontText = document.getElementById('fcFrontText');
const fcBackText = document.getElementById('fcBackText');
const fcFlagPracticeBtn = document.getElementById('fcFlagPracticeBtn');
const fcFlagMasteredBtn = document.getElementById('fcFlagMasteredBtn');

// Active Deck Session state
let activeDeck = null;
let currentCardIndex = 0;
let cardStateList = []; // Array tracking confidence ('practice' or 'mastered')

// --- MODAL TRIGGERS ---
if (fcOpenCreateModalBtn) {
  fcOpenCreateModalBtn.addEventListener('click', openCreateModal);
}
if (fcCloseModalBtn) {
  fcCloseModalBtn.addEventListener('click', closeCreateModal);
}
if (fcCancelDeckBtn) {
  fcCancelDeckBtn.addEventListener('click', closeCreateModal);
}
if (fcAddCardRowBtn) {
  fcAddCardRowBtn.addEventListener('click', addCardRowInModal);
}
if (fcDeckForm) {
  fcDeckForm.addEventListener('submit', handleCreateDeck);
}

// --- STUDY STATE TRIGGERS ---
if (fcQuitStudyBtn) {
  fcQuitStudyBtn.addEventListener('click', quitStudyMode);
}
if (flashcardContainer) {
  flashcardContainer.addEventListener('click', flipCard);
}
if (fcFlagPracticeBtn) {
  fcFlagPracticeBtn.addEventListener('click', () => markConfidence('practice'));
}
if (fcFlagMasteredBtn) {
  fcFlagMasteredBtn.addEventListener('click', () => markConfidence('mastered'));
}

// Show list / study panel
function showDeckScreen(type) {
  fcScreenList.classList.add('hidden-field');
  fcScreenStudy.classList.add('hidden-field');

  if (type === 'list') {
    fcScreenList.classList.remove('hidden-field');
    renderDecks();
  } else if (type === 'study') {
    fcScreenStudy.classList.remove('hidden-field');
  }
}

// Render available decks
function renderDecks() {
  if (!fcDecksContainer) return;

  if (AppState.decks.length === 0) {
    fcDecksContainer.innerHTML = `
      <div class="col-span-3 text-center py-4">
        <div class="empty-state">
          <i data-lucide="layers"></i>
          <p>No study decks available. Click "New Deck" to get started.</p>
        </div>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  fcDecksContainer.innerHTML = AppState.decks.map(deck => {
    return `
      <div class="card glass-card deck-card" onclick="startStudyMode('${deck.id}')">
        <div class="card-header border-none padding-none pb-2" style="padding: 20px 24px 0 24px;">
          <h3>${escapeHTML(deck.title)}</h3>
          <span class="deck-count">${deck.cards.length} Cards</span>
        </div>
        <div class="card-body" style="padding: 10px 24px 20px 24px;">
          <p class="text-sm text-secondary">${escapeHTML(deck.desc || 'No description provided.')}</p>
          <div class="deck-meta-info">
            <span class="text-xs text-muted">Click to Study</span>
            <button class="btn-icon btn-icon-danger btn-xs" onclick="event.stopPropagation(); deleteDeck('${deck.id}')" title="Delete Deck">
              <i data-lucide="trash-2" style="width:14px;height:14px;"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
  lucide.createIcons();
}

window.deleteDeck = function(deckId) {
  sound.playClick();
  if (confirm('Are you sure you want to delete this deck?')) {
    AppState.decks = AppState.decks.filter(d => d.id !== deckId);
    AppState.saveDecks();
    renderDecks();
  }
};

// Start card flip study
window.startStudyMode = function(deckId) {
  const deck = AppState.decks.find(d => d.id === deckId);
  if (deck) {
    sound.playClick();
    activeDeck = deck;
    currentCardIndex = 0;
    cardStateList = new Array(deck.cards.length).fill(null);
    
    showDeckScreen('study');
    loadCard();
  }
};

function loadCard() {
  if (!activeDeck || activeDeck.cards.length === 0) return;

  // Reset flip structure
  flashcardInner.classList.remove('flipped');

  // Load texts
  const card = activeDeck.cards[currentCardIndex];
  fcFrontText.textContent = card.front;
  fcBackText.textContent = card.back;

  // Set counter text
  fcStudyProgressText.textContent = `Card ${currentQuestionIndexText()} / ${activeDeck.cards.length}`;
}

function currentQuestionIndexText() {
  return currentCardIndex + 1;
}

function flipCard() {
  sound.playClick();
  flashcardInner.classList.toggle('flipped');
}

function markConfidence(confidence) {
  sound.playClick();
  cardStateList[currentCardIndex] = confidence;

  // Proceed to next card or loop through pending ones
  currentCardIndex++;
  
  if (currentCardIndex < activeDeck.cards.length) {
    loadCard();
  } else {
    // Session completed checks
    const masteredCount = cardStateList.filter(s => s === 'mastered').length;
    sound.playSuccess();
    alert(`Study session finished! You mastered ${masteredCount} out of ${activeDeck.cards.length} cards.`);
    quitStudyMode();
  }
}

function quitStudyMode() {
  sound.playClick();
  activeDeck = null;
  showDeckScreen('list');
}

// --- CREATOR MODAL LOGIC ---
function openCreateModal() {
  sound.playClick();
  fcDeckModal.classList.add('active');
  
  // Clear modal template state
  fcDeckForm.reset();
  fcModalCardsContainer.innerHTML = `
    <div class="editor-card-row">
      <div class="form-group flex-1">
        <label class="text-xs">Front (Question/Term)</label>
        <textarea class="input-control card-front-input" rows="2" placeholder="e.g. Closure" required></textarea>
      </div>
      <div class="form-group flex-1">
        <label class="text-xs">Back (Answer/Definition)</label>
        <textarea class="input-control card-back-input" rows="2" placeholder="e.g. Function lexical closure state" required></textarea>
      </div>
    </div>
  `;
}

function closeCreateModal() {
  sound.playClick();
  fcDeckModal.classList.remove('active');
}

function addCardRowInModal() {
  sound.playClick();
  const row = document.createElement('div');
  row.className = 'editor-card-row mt-2';
  row.innerHTML = `
    <div class="form-group flex-1">
      <label class="text-xs">Front (Question/Term)</label>
      <textarea class="input-control card-front-input" rows="2" required></textarea>
    </div>
    <div class="form-group flex-1">
      <label class="text-xs">Back (Answer/Definition)</label>
      <textarea class="input-control card-back-input" rows="2" required></textarea>
    </div>
    <button type="button" class="btn-icon btn-icon-danger btn-xs" style="position:absolute;top:2px;right:2px;" onclick="this.parentElement.remove()" title="Remove Card">
      <i data-lucide="x" style="width:12px;height:12px;"></i>
    </button>
  `;
  fcModalCardsContainer.appendChild(row);
  lucide.createIcons();
}

function handleCreateDeck(e) {
  e.preventDefault();

  const title = document.getElementById('fcDeckName').value.trim();
  const desc = document.getElementById('fcDeckDesc').value.trim();
  
  // Scrape card rows
  const cardRows = fcModalCardsContainer.querySelectorAll('.editor-card-row');
  const cards = [];
  
  cardRows.forEach(row => {
    const front = row.querySelector('.card-front-input').value.trim();
    const back = row.querySelector('.card-back-input').value.trim();
    if (front && back) {
      cards.push({ front, back });
    }
  });

  if (cards.length === 0) {
    alert('Please add at least one flashcard inside the deck.');
    return;
  }

  const newDeck = {
    id: 'deck_' + Date.now(),
    title,
    desc,
    cards
  };

  AppState.decks.push(newDeck);
  AppState.saveDecks();
  
  closeCreateModal();
  renderDecks();
  sound.playSuccess();
}

// Utility escape helper
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

// Initialize
(function() {
  showDeckScreen('list');
})();
