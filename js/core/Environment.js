import { CONSTANTS } from '../utils/constants.js';

/**
 * Environment - Drawing background, grid, scale, ground, targets
 * Requires: Renderer instance passed as 'renderer' parameter
 */

export const Environment = {
    /**
     * Draw background
     * @param {Renderer} renderer - Renderer instance
     */
    drawBackground(renderer) {
        const ctx = renderer.ctx;
        ctx.fillStyle = CONSTANTS.CANVAS.BACKGROUND;
        ctx.fillRect(0, 0, renderer.width, renderer.height);
    },

    /**
     * Draw grid
     * @param {Renderer} renderer - Renderer instance
     * @param {number} worldWidth - World width in meters
     * @param {number} worldHeight - World height in meters
     * @param {number} gridSize - Grid spacing in meters
     */
    drawGrid(renderer, worldWidth, worldHeight, gridSize = 1) {
        const ctx = renderer.ctx;
        ctx.strokeStyle = CONSTANTS.CANVAS.GRID_COLOR;
        ctx.lineWidth = 1;

        // Vertical lines
        for (let x = 0; x <= worldWidth; x += gridSize) {
            const { px: startX } = renderer.worldToPixel(x, 0);
            const { py: startY } = renderer.worldToPixel(0, 0);
            const { py: endY } = renderer.worldToPixel(0, worldHeight);

            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(startX, endY);
            ctx.stroke();
        }

        // Horizontal lines
        for (let y = 0; y <= worldHeight; y += gridSize) {
            const { px: startX, py: startY } = renderer.worldToPixel(0, y);
            const { px: endX } = renderer.worldToPixel(worldWidth, y);

            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, startY);
            ctx.stroke();
        }
    },

    /**
     * Draw distance scale under the ground
     * @param {Renderer} renderer - Renderer instance
     * @param {number} worldWidth - Width in meters
     */
    drawAxes(renderer, worldWidth) {
        const ctx = renderer.ctx;
        ctx.strokeStyle = CONSTANTS.CANVAS.AXIS_COLOR;
        ctx.lineWidth = 1.5;
        ctx.fillStyle = CONSTANTS.CANVAS.TEXT_COLOR;
        ctx.font = `500 14px ${CONSTANTS.CANVAS.FONT_NUMBER}`;
        ctx.textAlign = 'center';

        const step = this.calculateAxisStep(worldWidth);
        for (let x = 0; x <= worldWidth; x += step) {
            const { px, py } = renderer.worldToPixel(x, 0);

            // Tick mark
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px, py + 8);
            ctx.stroke();

            ctx.fillText(`${Math.round(x)} m`, px, py + 28);
        }
    },

    /**
     * Calculate nice step for axis labels
     * @param {number} range - Value range
     * @returns {number} Step size
     */
    calculateAxisStep(range) {
        const idealSteps = 5;
        const rawStep = range / idealSteps;

        const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
        const normalized = rawStep / magnitude;

        let step;
        if (normalized < 1.5) step = 1;
        else if (normalized < 3) step = 2;
        else if (normalized < 7) step = 5;
        else step = 10;

        return step * magnitude;
    },

    /**
     * Draw ground
     * @param {Renderer} renderer - Renderer instance
     */
    drawGround(renderer) {
        const ctx = renderer.ctx;
        const { py } = renderer.worldToPixel(0, 0);

        ctx.strokeStyle = CONSTANTS.CANVAS.GROUND_COLOR;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(renderer.width, py);
        ctx.stroke();
    },

    /**
     * Draw target
     * @param {Renderer} renderer - Renderer instance
     * @param {number} x - Position X in meters
     * @param {number} width - Target width in meters
     * @param {number} height - Target height in meters
     * @param {string} unit - Distance unit for the label
     */
    drawTarget(renderer, x, width = 1, height = 0, unit = 'm') {
        const ctx = renderer.ctx;
        const k = renderer.spriteScale;
        const { px, py } = renderer.worldToPixel(x, height);
        const targetWidth = Math.max(width * renderer.scale, 36 * k);
        const top = this.getTargetTop(renderer, height);

        // Target zone
        ctx.fillStyle = CONSTANTS.COLORS.TARGET_ZONE;
        ctx.fillRect(px - targetWidth / 2, top, targetWidth, py - top);

        // Target line
        ctx.strokeStyle = CONSTANTS.COLORS.TARGET;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, top);
        ctx.stroke();
        ctx.setLineDash([]);

        // Flag
        ctx.fillStyle = CONSTANTS.COLORS.TARGET;
        ctx.beginPath();
        ctx.moveTo(px, top);
        ctx.lineTo(px + 28 * k, top + 12 * k);
        ctx.lineTo(px, top + 24 * k);
        ctx.closePath();
        ctx.fill();

        this.drawMeasure(renderer, x, unit);
    },

    /**
     * Top of the target flag in pixels
     * @param {Renderer} renderer - Renderer instance
     * @param {number} height - Target height in meters
     * @returns {number} Y position in pixels
     */
    getTargetTop(renderer, height = 0) {
        const { py } = renderer.worldToPixel(0, height);
        return Math.max(40, py - 190);
    },

    /**
     * Draw the distance from start to target under the ground
     * @param {Renderer} renderer - Renderer instance
     * @param {number} x - Distance
     * @param {string} unit - Distance unit
     */
    drawMeasure(renderer, x, unit) {
        const ctx = renderer.ctx;
        const { px: start, py: ground } = renderer.worldToPixel(0, 0);
        const { px: end } = renderer.worldToPixel(x, 0);
        const y = ground + 52;
        const fontSize = Math.round(16.5 * renderer.spriteScale);
        const label = `${x} ${unit}`;

        ctx.font = `500 ${fontSize}px ${CONSTANTS.CANVAS.FONT_NUMBER}`;
        ctx.textAlign = 'center';
        const middle = (start + end) / 2;
        const gap = ctx.measureText(label).width / 2 + 14;

        ctx.strokeStyle = CONSTANTS.COLORS.MEASURE;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (const edge of [start, end]) {
            ctx.moveTo(edge, y - 8);
            ctx.lineTo(edge, y + 8);
        }
        if (middle - gap > start) {
            ctx.moveTo(start, y);
            ctx.lineTo(middle - gap, y);
            ctx.moveTo(middle + gap, y);
            ctx.lineTo(end, y);
        }
        ctx.stroke();

        ctx.fillStyle = CONSTANTS.CANVAS.TEXT_COLOR;
        ctx.fillText(label, middle, y + fontSize * 0.35);
    },

    /**
     * Draw user answer marker above the target flag
     * @param {Renderer} renderer - Renderer instance
     * @param {number} x - Position X in meters
     * @param {string} label - Label text
     */
    drawUserAnswerMarker(renderer, x, label = 'Jawabanmu') {
        const ctx = renderer.ctx;
        const { px } = renderer.worldToPixel(x, 0);
        const top = this.getTargetTop(renderer) - 30;

        ctx.font = `700 13px ${CONSTANTS.CANVAS.FONT_TEXT}`;
        ctx.textAlign = 'center';
        const width = ctx.measureText(label).width + 16;

        ctx.fillStyle = CONSTANTS.CANVAS.TEXT_COLOR;
        ctx.beginPath();
        ctx.roundRect(px - width / 2, top, width, 24, 6);
        ctx.fill();
        ctx.fillStyle = CONSTANTS.CANVAS.BACKGROUND;
        ctx.fillText(label, px, top + 17);
    }
};
