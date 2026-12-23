import { Renderer } from './core/Renderer.js';
import { Engine } from './core/Engine.js';
import { LevelManager } from './levels/LevelManager.js';
import { QuestionPanel } from './ui/QuestionPanel.js';
import { InputPanel } from './ui/InputPanel.js';
import { FeedbackPanel } from './ui/FeedbackPanel.js';
import { UIManager } from './ui/UIManager.js';
import { Storage } from './utils/storage.js';
import { CONSTANTS } from './utils/constants.js';

/**
 * Main Application - Entry point dan koordinasi semua komponen
 */

export class App {
    constructor() {
        // Core components
        this.canvas = document.getElementById('gameCanvas');
        this.renderer = new Renderer(this.canvas);
        this.engine = new Engine(this.renderer);

        // State
        this.currentLevel = null;
        this.selectedTopic = null;

        // Initialize
        this.init();
    }

    /**
     * Initialize application
     */
    init() {
        // Setup engine callbacks
        this.engine.onStateChange = (state) => this.handleStateChange(state);
        this.engine.onSimulationComplete = (result) => this.handleSimulationComplete(result);
        this.engine.onTimeUpdate = (data) => this.updateSimulationInfo(data);

        // Setup input change callback
        InputPanel.onInputChange = (inputs) => this.engine.setUserInputs(inputs);

        // Bind event listeners
        this.bindEvents();

        // Load progress and update UI
        this.updateProgressUI();

        // Check if should resume
        const progress = Storage.getProgress();
        if (progress.currentLevel > 1) {
            document.getElementById('continueBtn').classList.remove('hidden');
        }

        // Canvas tidak menunggu font, jadi gambar ulang setelah font siap
        document.fonts?.load('500 30px "IBM Plex Mono"').then(() => this.engine.draw());

        console.log('🎮 Fisika Game initialized!');
    }

    /**
     * Bind all event listeners
     */
    bindEvents() {
        // Topic cards
        document.querySelectorAll('.topic-card').forEach(card => {
            card.addEventListener('click', () => {
                const topic = card.dataset.topic;
                this.showLevelSelect(topic);
            });
        });

        // Continue button
        document.getElementById('continueBtn')?.addEventListener('click', () => {
            const level = LevelManager.getLastUnlockedLevel();
            if (level) {
                this.startLevel(level.id);
            }
        });

        // Menu button
        document.getElementById('menuBtn')?.addEventListener('click', () => {
            this.showMenu();
        });

        // Answer form
        document.getElementById('answerForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitAnswer();
        });

        // Hint button
        document.getElementById('hintBtn')?.addEventListener('click', () => {
            this.showHints();
        });

        // Skip animation button
        document.getElementById('skipAnimationBtn')?.addEventListener('click', () => {
            this.engine.skipAnimation();
        });

        // Play/Pause animation button
        document.getElementById('playPauseBtn')?.addEventListener('click', () => {
            const isPaused = this.engine.togglePauseAnimation();
            document.getElementById('playPauseIcon').innerHTML = isPaused
                ? '<path d="m5 3.5 7 4.5-7 4.5z"/>'
                : '<path d="M5.5 3.5v9M10.5 3.5v9"/>';
            document.getElementById('playPauseText').textContent = isPaused ? 'Play' : 'Pause';
        });

        // Close modals
        document.getElementById('closeLevelModal')?.addEventListener('click', () => {
            this.hideLevelSelect();
        });

        document.getElementById('closeHintModal')?.addEventListener('click', () => {
            this.hideHints();
        });

        // Click outside modal to close
        document.getElementById('levelModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'levelModal') {
                this.hideLevelSelect();
            }
        });

        document.getElementById('hintModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'hintModal') {
                this.hideHints();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideLevelSelect();
                this.hideHints();
            }
        });
    }

    /**
     * Show level selection modal
     * @param {string} topic - Topic type (glb, glbb, parabola)
     */
    showLevelSelect(topic) {
        this.selectedTopic = topic.toUpperCase();

        const modal = document.getElementById('levelModal');
        const title = document.getElementById('modalTitle');
        const list = document.getElementById('levelList');

        if (!modal || !list) return;

        // Set title
        const titles = {
            GLB: 'Gerak Lurus Beraturan (GLB)',
            GLBB: 'Gerak Lurus Berubah Beraturan (GLBB)',
            PARABOLA: 'Gerak Parabola'
        };
        title.textContent = titles[this.selectedTopic] || 'Pilih Level';

        // Get levels for this topic
        const levels = LevelManager.getAllLevelsWithProgress()
            .filter(l => l.type === this.selectedTopic);

        // Render level cards
        list.innerHTML = levels.map(level => this.renderLevelCard(level)).join('');

        // Add click listeners
        list.querySelectorAll('.level-card').forEach(card => {
            card.addEventListener('click', () => {
                const levelId = parseInt(card.dataset.levelId);
                if (!card.classList.contains('locked')) {
                    this.hideLevelSelect();
                    this.startLevel(levelId);
                }
            });
        });

        modal.showModal();
    }

    /**
     * Render a level card
     * @param {Object} level - Level with progress
     * @returns {string} HTML string
     */
    renderLevelCard(level) {
        const stateClass = level.isCompleted ? 'completed' : (level.isUnlocked ? '' : 'locked');
        const stars = level.stars || 0;

        return `
            <button type="button" class="level-card ${stateClass}" data-level-id="${level.id}"${level.isUnlocked ? '' : ' disabled'}>
                <span class="level-num">${level.id}</span>
                <span class="level-name">
                    <b>${level.title}</b>
                    ${level.isCompleted ? `<span>${level.score} poin</span>` : ''}
                </span>
                ${level.isUnlocked
                ? FeedbackPanel.renderStars(stars)
                : `<svg class="ico" viewBox="0 0 16 16" role="img" aria-label="Terkunci"><rect x="3" y="7" width="10" height="6.5" rx="1.5"/><path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2"/></svg>`}
            </button>
        `;
    }

    /**
     * Hide level selection modal
     */
    hideLevelSelect() {
        document.getElementById('levelModal')?.close();
    }

    /**
     * Start a level
     * @param {number} levelId - Level ID
     */
    startLevel(levelId) {
        const level = LevelManager.getLevelWithProgress(levelId);
        if (!level) {
            console.error('Level not found:', levelId);
            return;
        }

        if (!level.isUnlocked) {
            alert('Level ini masih terkunci! Selesaikan level sebelumnya terlebih dahulu.');
            return;
        }

        this.currentLevel = level;

        // Update UI
        document.getElementById('menuScreen').classList.add('hidden');
        document.getElementById('gameScreen').classList.remove('hidden');
        this.toggleGameHeader(true);

        // Update header
        document.getElementById('currentLevel').textContent = level.id;
        document.getElementById('totalLevels').textContent = LevelManager.getTotalLevels();
        document.getElementById('levelBar').style.width = `${level.id / LevelManager.getTotalLevels() * 100}%`;

        // Render panels
        QuestionPanel.render(level);
        QuestionPanel.renderFormulas(level);
        InputPanel.render(level);
        FeedbackPanel.hide();

        // Hide simulation info initially
        document.getElementById('simInfo')?.classList.add('hidden');

        // Start engine with level
        this.engine.setLevel(level);

        // Set initial inputs
        this.engine.setUserInputs(InputPanel.getInputs());
    }

    /**
     * Show or hide the header parts that only matter inside a level
     * @param {boolean} show - Whether a level is open
     */
    toggleGameHeader(show) {
        ['menuBtn', 'levelIndicator', 'hintBtn'].forEach(id => {
            document.getElementById(id)?.classList.toggle('hidden', !show);
        });
    }

    /**
     * Submit answer and start simulation
     */
    submitAnswer() {
        const inputs = InputPanel.getInputs();
        const validation = this.engine.startSimulation();

        if (!validation.valid) {
            InputPanel.showErrors(validation.errors);
            return;
        }

        // Show simulation info
        document.getElementById('simInfo')?.classList.remove('hidden');

        // Disable submit during simulation
        InputPanel.setLoading(true);
    }

    /**
     * Handle state change from engine
     * @param {string} state - New state
     */
    handleStateChange(state) {
        const animationControls = document.getElementById('animationControls');
        
        if (state === CONSTANTS.GAME_STATES.SIMULATING) {
            // Show animation controls during simulation
            animationControls?.classList.remove('hidden');
        } else if (state === CONSTANTS.GAME_STATES.RESULT) {
            // Hide animation controls when done
            animationControls?.classList.add('hidden');
            InputPanel.setLoading(false);
        } else {
            // Hide animation controls in other states
            animationControls?.classList.add('hidden');
        }
    }

    /**
     * Handle simulation complete
     * @param {Object} result - Simulation result
     */
    handleSimulationComplete(result) {
        // Save progress if successful
        if (result.stars >= 1) {
            const progress = Storage.completeLevel(
                this.currentLevel.id,
                result.score,
                result.stars
            );

            // Update total score in header
            document.getElementById('totalScore').textContent = progress.totalScore;

            // Update progress UI
            this.updateProgressUI();
        }

        // Show feedback
        FeedbackPanel.show(result, this.currentLevel);
    }

    /**
     * Update simulation info display
     * @param {Object} data - Time, position, velocity data
     */
    updateSimulationInfo(data) {
        document.getElementById('simTime').innerHTML = `${data.time} <small>s</small>`;
        document.getElementById('simPosition').innerHTML = `${data.position} <small>m</small>`;
        document.getElementById('simVelocity').innerHTML = `${data.velocity} <small>m/s</small>`;
    }

    /**
     * Go to next level
     */
    nextLevel() {
        if (!this.currentLevel) return;

        const nextLevel = LevelManager.getNextLevel(this.currentLevel.id);

        if (nextLevel) {
            this.startLevel(nextLevel.id);
        } else {
            // All levels completed!
            alert('Selamat! Semua level selesai.');
            this.showMenu();
        }
    }

    /**
     * Reset current level
     */
    reset() {
        if (!this.currentLevel) return;

        this.engine.reset();
        FeedbackPanel.hide();
        InputPanel.setLoading(false);
        document.getElementById('simInfo')?.classList.add('hidden');
    }

    /**
     * Show menu screen
     */
    showMenu() {
        this.engine.stopSimulation();

        document.getElementById('gameScreen').classList.add('hidden');
        document.getElementById('menuScreen').classList.remove('hidden');
        this.toggleGameHeader(false);

        this.updateProgressUI();
    }

    /**
     * Update progress UI on menu screen
     */
    updateProgressUI() {
        const progress = Storage.getProgress();

        // Update topic progress
        document.getElementById('glbProgress').textContent = `${progress.glbCompleted}/3`;
        document.getElementById('glbbProgress').textContent = `${progress.glbbCompleted}/3`;
        document.getElementById('parabolaProgress').textContent = `${progress.parabolaCompleted}/4`;

        // Update total score
        document.getElementById('totalScore').textContent = progress.totalScore;

        // Show/hide continue button
        const continueBtn = document.getElementById('continueBtn');
        if (progress.currentLevel > 1 && progress.currentLevel <= LevelManager.getTotalLevels()) {
            continueBtn?.classList.remove('hidden');
            if (continueBtn) continueBtn.textContent = 'Lanjutkan';
        } else if (progress.currentLevel > LevelManager.getTotalLevels()) {
            // All completed
            if (continueBtn) {
                continueBtn.textContent = 'Semua level selesai';
                continueBtn.disabled = true;
            }
        }
    }

    /**
     * Show hints modal
     */
    showHints() {
        if (!this.currentLevel) return;

        const modal = document.getElementById('hintModal');
        const content = document.getElementById('hintContent');

        if (!modal || !content) return;

        const hints = this.currentLevel.hints || [];

        content.innerHTML = `
            ${QuestionPanel.renderStory(this.currentLevel)}
            <ol class="hints">
                ${hints.map(hint => `<li>${hint}</li>`).join('')}
            </ol>
        `;

        modal.showModal();
    }

    /**
     * Hide hints modal
     */
    hideHints() {
        document.getElementById('hintModal')?.close();
    }
}

// Initialize app when DOM is ready
let app;
let game;

document.addEventListener('DOMContentLoaded', () => {
    app = new App();
    game = app.engine;

    // Expose to window for debugging
    window.app = app;
    window.game = game;
});
