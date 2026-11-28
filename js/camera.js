// ==========================================
// NINJA ARASHI - Camera System
// Ultra-Smooth Frame-Rate Independent Follow,
// Soft Vertical Damping, Intelligent Look-Ahead & Shake
// ==========================================

class Camera2D {
    constructor(viewWidth, viewHeight) {
        this.width = viewWidth;
        this.height = viewHeight;
        this.x = 0;
        this.y = 0;

        this.targetX = 0;
        this.targetY = 0;

        // Level bounds
        this.minX = 0;
        this.maxX = 3000;
        this.minY = -200;
        this.maxY = 600;

        // Intelligent Look-ahead
        this.lookAhead = 0;
        this.targetLookAhead = 0;
        this.maxLookAhead = 75;

        // Screen Shake (trauma based)
        this.shakeTrauma = 0;
        this.shakeAngle = 0;
        this.shakeOffset = { x: 0, y: 0 };
    }

    setBounds(minX, maxX, minY, maxY) {
        this.minX = minX;
        this.maxX = maxX;
        this.minY = minY;
        this.maxY = maxY;
    }

    addTrauma(amount) {
        this.shakeTrauma = Math.min(1.0, this.shakeTrauma + amount);
    }

    follow(target, dt) {
        if (!target) return;

        const delta = Math.min(0.05, Math.max(0.001, dt || (1 / 60)));

        // 1. Intelligent Look-ahead: Only activate when moving continuously
        if (Math.abs(target.vx) > 1.2) {
            const speedRatio = Math.min(1, Math.abs(target.vx) / (target.speed || 5.4));
            this.targetLookAhead = target.facing * this.maxLookAhead * speedRatio;
        } else {
            // Gently center back when slow or idle
            this.targetLookAhead = 0;
        }

        // Frame-rate independent exponential interpolation for lookahead
        const lookAheadBlend = 1 - Math.exp(-3.8 * delta);
        this.lookAhead += (this.targetLookAhead - this.lookAhead) * lookAheadBlend;

        // 2. Horizontal Target Position
        this.targetX = target.x + target.width / 2 - this.width / 2 + this.lookAhead;

        // 3. Vertical Target Position with Soft Jump Relaxation
        // Keep ninja in lower-middle area (62% from top)
        const desiredY = target.y + target.height / 2 - this.height * 0.62;
        this.targetY = desiredY;

        // 4. Smooth Frame-rate Independent Damping
        // Horizontal tracking is snappy and responsive
        const smoothFactorX = 1 - Math.exp(-6.2 * delta);
        this.x += (this.targetX - this.x) * smoothFactorX;

        // Vertical tracking: softer when jumping/airborne so jumps don't shake the screen violently
        const verticalStiffness = target.onGround ? 4.8 : 2.6;
        const smoothFactorY = 1 - Math.exp(-verticalStiffness * delta);
        this.y += (this.targetY - this.y) * smoothFactorY;

        // 5. Clamp inside level bounds
        const maxScrollX = Math.max(this.minX, this.maxX - this.width);
        const maxScrollY = Math.max(this.minY, this.maxY - this.height);
        this.x = Math.max(this.minX, Math.min(maxScrollX, this.x));
        this.y = Math.max(this.minY, Math.min(maxScrollY, this.y));

        // 6. Smooth Harmonic Screen Shake (Trauma falloff)
        if (this.shakeTrauma > 0) {
            const shake = this.shakeTrauma * this.shakeTrauma;
            const maxOffset = 14;
            this.shakeAngle += 2.4;
            this.shakeOffset.x = Math.sin(this.shakeAngle * 5.3) * maxOffset * shake;
            this.shakeOffset.y = Math.cos(this.shakeAngle * 4.1) * maxOffset * shake;

            this.shakeTrauma = Math.max(0, this.shakeTrauma - delta * 2.2);
        } else {
            this.shakeOffset.x = 0;
            this.shakeOffset.y = 0;
        }
    }

    // Rounded draw coordinates eliminate canvas subpixel edge shimmering / tile jitter
    get drawX() {
        return Math.round(this.x + this.shakeOffset.x);
    }

    get drawY() {
        return Math.round(this.y + this.shakeOffset.y);
    }
}

window.Camera2D = Camera2D;
