/**
 * QuestionPanel - Menampilkan soal dan rumus
 */

const SYMBOLS = {
    velocity: 'v',
    initialVelocity: 'v₀',
    finalVelocity: 'v akhir',
    acceleration: 'a',
    gravity: 'g',
    initialHeight: 'h₀',
    targetY: 'h'
};

const CLOCK = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/></svg>';

export const QuestionPanel = {
    /**
     * Render soal: judul dan yang diketahui di atas simulasi
     * @param {Object} level - Level configuration
     */
    render(level) {
        const title = document.getElementById('questionContent');
        const container = document.getElementById('stageGiven');
        if (!title || !container) return;

        title.textContent = `Tentukan ${this.formatFindLabels(level)} yang tepat!`;

        const given = Object.entries(level.given || {});
        document.getElementById('gameCanvas')
            ?.setAttribute('aria-label', given.map(([, d]) => `${d.label} ${d.value} ${d.unit}`).join(', '));

        // Jarak sudah tertulis di garis ukur, nilai yang jadi isian tidak diulang
        container.innerHTML = given
            .filter(([key, data]) => key !== 'distance' && key !== 'targetX' &&
                !(key === 'initialHeight' && data.value === 0) &&
                !level.inputs?.some(input => input.id === key))
            .map(([key, data]) => key === 'time'
                ? `<span>${CLOCK}${data.value} ${data.unit}</span>`
                : `<span>${SYMBOLS[key] || key} = ${data.value} ${data.unit}</span>`)
            .join('');
    },

    /**
     * Format labels untuk yang dicari
     * @param {Object} level - Level configuration
     * @returns {string} Formatted labels
     */
    formatFindLabels(level) {
        const findLabels = {
            velocity: 'kecepatan',
            acceleration: 'percepatan',
            angle: 'sudut',
            time: 'waktu',
            distance: 'jarak'
        };

        return (level.find || [])
            .map(f => findLabels[f] || f)
            .join(' dan ');
    },

    /**
     * Render soal lengkap untuk lembar petunjuk
     * @param {Object} level - Level configuration
     * @returns {string} HTML string
     */
    renderStory(level) {
        return `
            <p>${level.description}</p>
            <dl class="data">
                ${Object.values(level.given || {}).map(data => `
                    <div><dt>${data.label}</dt><dd>${data.value} ${data.unit}</dd></div>
                `).join('')}
            </dl>
        `;
    },

    /**
     * Render rumus di lembar petunjuk
     * @param {Object} level - Level configuration
     */
    renderFormulas(level) {
        const container = document.getElementById('formulaContent');
        if (!container) return;

        container.innerHTML = (level.formulas || [])
            .map(formula => `<div class="formula">${formula}</div>`)
            .join('') + (level.explanation ? `<div class="prose">${level.explanation}</div>` : '');
    }
};
