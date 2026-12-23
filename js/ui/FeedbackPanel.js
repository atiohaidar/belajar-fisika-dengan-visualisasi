import { CONSTANTS } from '../utils/constants.js';
import { Helpers } from '../utils/helpers.js';

/**
 * FeedbackPanel - Menampilkan hasil dan feedback
 */

export const FeedbackPanel = {
    /**
     * Show feedback panel with results
     * @param {Object} result - Simulation result
     * @param {Object} level - Level configuration
     */
    show(result, level) {
        const panel = document.getElementById('feedbackPanel');
        const content = document.getElementById('feedbackContent');

        if (!panel || !content) return;

        // Determine feedback type
        let status, title;

        if (result.allCorrect || result.rating === 'perfect') {
            status = 'ok';
            title = 'Sempurna!';
        } else if (result.rating === 'close') {
            status = 'ok';
            title = 'Hampir tepat';
        } else if (result.rating === 'partial') {
            status = 'hedge';
            title = 'Cukup baik';
        } else {
            status = 'bad';
            title = 'Belum tepat';
        }

        content.innerHTML = `
            <div class="result">
                <div class="result-head">
                    <h2 class="status status-${status}">${title}</h2>
                    ${this.renderStars(result.stars)}
                    <span class="points">+${result.score} poin</span>
                </div>

                ${this.renderResultDetails(result, level)}

                <div class="result-actions">
                    ${result.allCorrect || result.stars >= 1 ? `
                        <button id="nextLevelBtn" class="btn btn-main" type="button">Lanjut</button>
                    ` : ''}
                    <button id="retryBtn" class="btn" type="button">Coba Lagi</button>
                    <button id="showExplanationBtn" class="btn" type="button">Penjelasan</button>
                </div>
            </div>
        `;

        panel.classList.remove('hidden');

        // Add event listeners
        this.attachEventListeners();
    },

    /**
     * Render star rating
     * @param {number} stars - Number of stars (0-3)
     * @returns {string} HTML string
     */
    renderStars(stars) {
        return `<span class="stars" role="img" aria-label="${stars} dari 3 bintang">${[1, 2, 3]
            .map(i => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</span>`;
    },

    /**
     * Render result details
     * @param {Object} result - Simulation result
     * @param {Object} level - Level configuration
     * @returns {string} HTML string
     */
    renderResultDetails(result, level) {
        const row = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
        let html = '';

        // Show per-input results if available
        if (result.results) {
            html += '<dl class="data">';
            for (const [key, data] of Object.entries(result.results)) {
                const input = level.inputs?.find(i => i.id === key);
                const label = input?.label || key;
                const unit = input?.unit || '';

                html += row(label, `
                    ${Helpers.roundTo(data.userValue, 2)} ${unit}
                    ${data.isCorrect
                        ? '<span class="tag tag-ok">Benar</span>'
                        : `<span class="tag tag-bad">Salah</span> → ${Helpers.roundTo(data.expectedValue, 2)} ${unit}`}
                `);
            }
            html += '</dl>';
        }

        // Show simulation results
        let details = '';
        if (level.type === CONSTANTS.LEVEL_TYPES.GLB || level.type === CONSTANTS.LEVEL_TYPES.GLBB) {
            details = row('Posisi Akhir', `${Helpers.roundTo(result.finalPosition, 2)} m`) +
                row('Target', `${result.targetDistance} m`);
        } else if (level.type === CONSTANTS.LEVEL_TYPES.PARABOLA) {
            details = row('Jangkauan', `${result.range} m`) +
                row('Tinggi Maksimum', `${result.maxHeight} m`) +
                row('Waktu di Udara', `${result.timeOfFlight} s`);
        }

        if (details) {
            html += `<details class="more"><summary>Rincian</summary><dl class="data">${details}</dl></details>`;
        }

        return html;
    },

    /**
     * Attach event listeners to buttons
     */
    attachEventListeners() {
        const retryBtn = document.getElementById('retryBtn');
        const showExplanationBtn = document.getElementById('showExplanationBtn');
        const nextLevelBtn = document.getElementById('nextLevelBtn');

        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                if (window.game) {
                    window.game.reset();
                }
            });
        }

        if (showExplanationBtn) {
            showExplanationBtn.addEventListener('click', () => {
                if (window.game) {
                    this.showExplanation(window.game.getExplanationSteps());
                }
            });
        }

        if (nextLevelBtn) {
            nextLevelBtn.addEventListener('click', () => {
                if (window.app) {
                    window.app.nextLevel();
                }
            });
        }
    },

    /**
     * Show explanation panel
     * @param {Array} steps - Explanation steps
     */
    showExplanation(steps) {
        const panel = document.getElementById('explanationPanel');
        const content = document.getElementById('explanationContent');

        if (!panel || !content) return;

        content.innerHTML = steps.map(step => `
            <div class="step">
                <h3>${step.title}</h3>
                ${step.content}
                ${step.formula ? `<div class="formula">${step.formula}</div>` : ''}
            </div>
        `).join('');
        panel.classList.remove('hidden');

        // Scroll to explanation
        panel.scrollIntoView({ block: 'start' });
    },

    /**
     * Hide feedback panel
     */
    hide() {
        const panel = document.getElementById('feedbackPanel');
        const explanationPanel = document.getElementById('explanationPanel');

        if (panel) panel.classList.add('hidden');
        if (explanationPanel) explanationPanel.classList.add('hidden');
    }
};
