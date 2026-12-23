import { CONSTANTS } from '../utils/constants.js';
import { Helpers } from '../utils/helpers.js';

/**
 * Sprites - Drawing entities (car, ball, cannon)
 * Requires: Renderer instance passed as 'renderer' parameter
 */

export const Sprites = {
    /**
     * Draw car (for GLB and GLBB)
     * @param {Renderer} renderer - Renderer instance
     * @param {number} x - Position X in meters
     * @param {number} y - Position Y in meters
     */
    drawCar(renderer, x, y = 0) {
        const { px, py } = renderer.worldToPixel(x, y);
        const ctx = renderer.ctx;

        const k = renderer.spriteScale;

        // Digambar di kotak 40 x 40.5, titik (20, 40.5) menyentuh tanah
        ctx.save();
        ctx.translate(px - 20 * k, py - 40.5 * k);
        ctx.scale(k, k);

        // Roof
        ctx.fillStyle = CONSTANTS.COLORS.CAR_ROOF;
        ctx.beginPath();
        ctx.roundRect(5, 0, 25, 14, [5, 5, 0, 0]);
        ctx.fill();

        // Body
        ctx.fillStyle = CONSTANTS.COLORS.CAR;
        ctx.beginPath();
        ctx.roundRect(0, 10, 40, 20, 5);
        ctx.fill();

        // Wheels and rims
        for (const [radius, color] of [[8.5, CONSTANTS.COLORS.WHEEL], [3.5, CONSTANTS.COLORS.RIM]]) {
            ctx.fillStyle = color;
            for (const cx of [8, 32]) {
                ctx.beginPath();
                ctx.arc(cx, 32, radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        ctx.restore();
    },

    /**
     * Draw ball/projectile (for parabola)
     * @param {Renderer} renderer - Renderer instance
     * @param {number} x - Position X in meters
     * @param {number} y - Position Y in meters
     */
    drawBall(renderer, x, y) {
        const { px, py } = renderer.worldToPixel(x, y);
        const ctx = renderer.ctx;

        ctx.fillStyle = CONSTANTS.COLORS.BALL;
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fill();
    },

    /**
     * Draw cannon/launcher (for parabola)
     * @param {Renderer} renderer - Renderer instance
     * @param {number} x - Position X
     * @param {number} y - Position Y
     * @param {number} angle - Angle in degrees
     */
    drawCannon(renderer, x, y, angle) {
        const { px, py } = renderer.worldToPixel(x, y);
        const ctx = renderer.ctx;
        const angleRad = Helpers.degreesToRadians(angle);

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-angleRad);  // Negative because canvas Y is inverted

        // Barrel
        ctx.fillStyle = CONSTANTS.COLORS.CANNON;
        ctx.fillRect(0, -8, 50, 16);

        // Barrel tip
        ctx.fillStyle = CONSTANTS.COLORS.CANNON_DARK;
        ctx.fillRect(45, -10, 10, 20);

        ctx.restore();

        // Base
        ctx.fillStyle = CONSTANTS.COLORS.CANNON_DARK;
        ctx.beginPath();
        ctx.arc(px, py, 20, 0, Math.PI * 2);
        ctx.fill();

        // Angle indicator
        ctx.fillStyle = CONSTANTS.CANVAS.TEXT_COLOR;
        ctx.font = `500 14px ${CONSTANTS.CANVAS.FONT_NUMBER}`;
        ctx.textAlign = 'center';
        ctx.fillText(`${angle}°`, px, py + 37);
    }
};
