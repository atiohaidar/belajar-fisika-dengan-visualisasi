/**
 * InputPanel - Mengelola input form untuk jawaban
 */

export const InputPanel = {
    currentInputs: {},
    onInputChange: null,

    /**
     * Render input form berdasarkan level configuration
     * @param {Object} level - Level configuration
     */
    render(level) {
        const container = document.getElementById('inputFields');
        if (!container) return;

        const inputs = level.inputs || [];
        this.currentInputs = {};

        let html = '';

        inputs.forEach((input) => {
            // Set default value
            let defaultValue = '';
            if (input.defaultValue !== undefined) {
                defaultValue = input.defaultValue;
                this.currentInputs[input.id] = input.defaultValue;
            }

            // Check if from given values
            const givenValue = level.given?.[input.id]?.value;
            if (givenValue !== undefined) {
                defaultValue = givenValue;
                this.currentInputs[input.id] = givenValue;
            }

            // Simbol diambil dari label, misalnya "Kecepatan (v)"
            const symbol = input.label.match(/\(([^)]+)\)/)?.[1] || input.label;

            html += `
                <div class="field">
                    <div class="input-box${input.disabled ? ' is-fixed' : ''}">
                        <label for="input-${input.id}"><span class="sr-only">${input.label}</span><span aria-hidden="true">${symbol} =</span></label>
                        <input 
                            type="number"
                            id="input-${input.id}"
                            name="${input.id}"
                            class="input-field"
                            ${input.min >= 0 ? 'inputmode="decimal"' : ''}
                            aria-describedby="error-${input.id}"
                            ${input.min !== undefined ? `min="${input.min}"` : ''}
                            ${input.max !== undefined ? `max="${input.max}"` : ''}
                            ${input.disabled ? 'disabled' : ''}
                            ${defaultValue !== '' ? `value="${defaultValue}"` : ''}
                            step="any"
                        >
                        <span class="unit">${input.unit}</span>
                    </div>
                    <div id="error-${input.id}" class="field-error hidden" role="alert"></div>
                </div>
            `;
        });

        container.innerHTML = html;

        // Add event listeners
        inputs.forEach(input => {
            const element = document.getElementById(`input-${input.id}`);
            if (element) {
                element.addEventListener('input', (e) => this.handleInputChange(input.id, e.target.value));
                element.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        document.getElementById('submitBtn')?.click();
                    }
                });
            }
        });
    },

    /**
     * Handle input change
     * @param {string} id - Input ID
     * @param {string} value - Input value
     */
    handleInputChange(id, value) {
        this.currentInputs[id] = value;
        this.clearError(id);

        if (this.onInputChange) {
            this.onInputChange(this.getInputs());
        }
    },

    /**
     * Get all input values
     * @returns {Object} Input values
     */
    getInputs() {
        const inputs = {};

        for (const [id, value] of Object.entries(this.currentInputs)) {
            // Don't convert empty strings to 0 - let physics handle defaults
            if (value === '' || value === undefined || value === null) {
                inputs[id] = '';
            } else {
                inputs[id] = parseFloat(value);
            }
        }

        return inputs;
    },

    /**
     * Show validation errors
     * @param {Array} errors - Array of error objects
     */
    showErrors(errors) {
        // Clear all errors first
        document.querySelectorAll('[id^="error-"]').forEach(el => {
            el.classList.add('hidden');
            el.textContent = '';
        });

        document.querySelectorAll('[id^="input-"]').forEach(el => {
            el.classList.remove('error');
        });

        // Show new errors
        errors.forEach(error => {
            const errorEl = document.getElementById(`error-${error.field}`);
            const inputEl = document.getElementById(`input-${error.field}`);

            if (errorEl) {
                errorEl.textContent = error.message;
                errorEl.classList.remove('hidden');
            }

            if (inputEl) {
                inputEl.classList.add('error');
            }
        });
    },

    /**
     * Clear error for specific field
     * @param {string} field - Field ID
     */
    clearError(field) {
        const errorEl = document.getElementById(`error-${field}`);
        const inputEl = document.getElementById(`input-${field}`);

        if (errorEl) {
            errorEl.classList.add('hidden');
            errorEl.textContent = '';
        }

        if (inputEl) {
            inputEl.classList.remove('error');
        }
    },

    /**
     * Clear all inputs
     */
    clear() {
        this.currentInputs = {};
        document.querySelectorAll('.input-field').forEach(el => {
            if (!el.disabled) {
                el.value = '';
            }
        });
    },

    /**
     * Disable/enable submit button
     * @param {boolean} disabled - Disabled state
     */
    setSubmitDisabled(disabled) {
        const submitBtn = document.getElementById('submitBtn');
        if (submitBtn) {
            submitBtn.disabled = disabled;
        }
    },

    /**
     * Show loading state
     * @param {boolean} loading - Loading state
     */
    setLoading(loading) {
        const submitBtn = document.getElementById('submitBtn');
        if (!submitBtn) return;

        submitBtn.textContent = loading ? 'Berjalan...' : 'Jalankan';
        submitBtn.disabled = loading;
    }
};
