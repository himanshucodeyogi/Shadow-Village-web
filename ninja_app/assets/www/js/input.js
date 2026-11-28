// ==========================================
// NINJA ARASHI - Input System
// Bulletproof Keyboard, Mouse & Responsive Touch Controller
// Instant Zero-Latency Action Triggering & Consumption
// ==========================================

class InputManager {
    constructor() {
        this.keys = {};
        this.virtualButtons = {
            left: false,
            right: false,
            jump: false,
            attack: false,
            dash: false,
            shuriken: false,
            slide: false,
            disguise: false,
            pause: false
        };

        this.mouseLeft = false;
        this.mouseRight = false;

        // One-shot triggers consumed upon read
        this.justPressedActions = {};

        this.jumpBufferTimer = 0;
        this.jumpBufferMax = 0.16; // 160ms responsive jump buffer

        this.initKeyboard();
        this.initMouse();
    }

    getActionForKey(code) {
        if (code === 'KeyJ' || code === 'KeyZ') return 'attack';
        if (code === 'KeyK' || code === 'KeyX') return 'shuriken';
        if (code === 'KeyL' || code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyC') return 'dash';
        if (code === 'KeyS' || code === 'ArrowDown') return 'slide';
        if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') return 'jump';
        if (code === 'KeyU' || code === 'KeyI') return 'disguise';
        if (code === 'Escape' || code === 'KeyP') return 'pause';
        return null;
    }

    initMouse() {
        window.addEventListener('mousedown', (e) => {
            if (e.target && e.target.closest && (e.target.closest('.screen-overlay') && !e.target.closest('#hudOverlay'))) {
                return;
            }
            if (window.AudioMgr && !window.AudioMgr.initialized) window.AudioMgr.init();

            if (e.button === 0) {
                this.mouseLeft = true;
                this.justPressedActions['attack'] = true;
                this.triggerPlayerActionDirect('attack');
            } else if (e.button === 2) {
                e.preventDefault();
                this.mouseRight = true;
                this.justPressedActions['shuriken'] = true;
                this.triggerPlayerActionDirect('shuriken');
            }
        });

        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.mouseLeft = false;
            if (e.button === 2) this.mouseRight = false;
        });

        window.addEventListener('contextmenu', (e) => {
            // Prevent context menu on game canvas so right-click fires shuriken cleanly
            if (e.target && (e.target.id === 'gameCanvas' || e.target.closest('#hudOverlay'))) {
                e.preventDefault();
            }
        });
    }

    initKeyboard() {
        window.addEventListener('keydown', (e) => {
            // Audio init on first keystroke
            if (window.AudioMgr && !window.AudioMgr.initialized) {
                window.AudioMgr.init();
            }

            const code = e.code;
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
                e.preventDefault();
            }

            // Only trigger on fresh key press (not repeating OS hold events)
            if (!this.keys[code]) {
                const action = this.getActionForKey(code);
                if (action) {
                    this.justPressedActions[action] = true;
                    this.triggerPlayerActionDirect(action);
                }
            }
            this.keys[code] = true;

            if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
                this.jumpBufferTimer = this.jumpBufferMax;
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // Reset inputs when window loses focus
        window.addEventListener('blur', () => {
            this.reset();
        });

        // Global gesture audio unlock for mobile browsers
        const unlockAudio = () => {
            if (window.AudioMgr) {
                if (!window.AudioMgr.initialized) window.AudioMgr.init();
                else if (window.AudioMgr.ctx && window.AudioMgr.ctx.state === 'suspended') {
                    window.AudioMgr.ctx.resume();
                }
            }
        };
        window.addEventListener('pointerdown', unlockAudio, { passive: true });
        window.addEventListener('touchstart', unlockAudio, { passive: true });
    }

    // Direct invocation helper for zero input drop / lag
    triggerPlayerActionDirect(actionName) {
        if (!window.Game || window.Game.state !== 'PLAYING' || !window.Game.player) return;
        const p = window.Game.player;

        if (actionName === 'attack' && p.attackCooldown <= 0) {
            p.triggerAttack(window.Game.enemies, window.Game.breakables);
            this.justPressedActions['attack'] = false; // already executed
        } else if (actionName === 'shuriken' && p.shurikenCooldown <= 0) {
            p.triggerShuriken();
            this.justPressedActions['shuriken'] = false; // already executed
        } else if (actionName === 'dash' && p.dashCooldown <= 0) {
            p.triggerDash();
            this.justPressedActions['dash'] = false; // already executed
        } else if (actionName === 'slide' && p.slideCooldown <= 0 && p.onGround) {
            p.triggerSlide();
            this.justPressedActions['slide'] = false; // already executed
        } else if (actionName === 'disguise' && p.disguiseCooldown <= 0) {
            p.triggerDisguise();
            this.justPressedActions['disguise'] = false; // already executed
        }
    }

    update(dt) {
        if (this.jumpBufferTimer > 0) {
            this.jumpBufferTimer -= dt;
        }
    }

    endFrame() {
        // Clear unconsumed just-pressed triggers at the end of each frame
        this.justPressedActions = {};
    }

    reset() {
        this.keys = {};
        for (let k in this.virtualButtons) {
            this.virtualButtons[k] = false;
        }
        this.justPressedActions = {};
        this.mouseLeft = false;
        this.mouseRight = false;
        this.jumpBufferTimer = 0;
    }

    // Directional queries
    get moveLeft() {
        return !!(this.keys['KeyA'] || this.keys['ArrowLeft'] || this.virtualButtons.left);
    }

    get moveRight() {
        return !!(this.keys['KeyD'] || this.keys['ArrowRight'] || this.virtualButtons.right);
    }

    get jump() {
        return !!(this.keys['Space'] || this.keys['KeyW'] || this.keys['ArrowUp'] || this.virtualButtons.jump);
    }

    get jumpBuffered() {
        return this.jumpBufferTimer > 0 || this.isActionJustPressed('jump');
    }

    consumeJumpBuffer() {
        this.jumpBufferTimer = 0;
        this.justPressedActions['jump'] = false;
    }

    // Katana Melee Slash
    get attack() {
        return !!(this.keys['KeyJ'] || this.keys['KeyZ'] || this.mouseLeft || this.virtualButtons.attack);
    }

    // Katana Dash Slash
    get dash() {
        return !!(this.keys['KeyL'] || this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.keys['KeyC'] || this.virtualButtons.dash);
    }

    // Cross-Fire Shuriken
    get shuriken() {
        return !!(this.keys['KeyK'] || this.keys['KeyX'] || this.mouseRight || this.virtualButtons.shuriken);
    }

    // Ninja Ground Slide / Roll
    get slide() {
        return !!(this.keys['KeyS'] || this.keys['ArrowDown'] || this.virtualButtons.slide);
    }

    // Disguise Wood Log
    get disguise() {
        return !!(this.keys['KeyU'] || this.keys['KeyI'] || this.virtualButtons.disguise);
    }

    get pause() {
        return !!(this.keys['Escape'] || this.keys['KeyP'] || this.virtualButtons.pause);
    }

    // Check if an action was pressed this exact frame (consumes it)
    isActionJustPressed(action) {
        if (this.justPressedActions[action]) {
            this.justPressedActions[action] = false;
            return true;
        }
        return false;
    }

    // Hook up virtual touch buttons with multi-pointer tracking
    bindButton(elementId, actionName) {
        const el = document.getElementById(elementId);
        if (!el) return;

        el.style.touchAction = 'none';

        const press = (e) => {
            if (e.cancelable) e.preventDefault();
            if (window.AudioMgr && !window.AudioMgr.initialized) window.AudioMgr.init();

            if (el.setPointerCapture && e.pointerId !== undefined) {
                try { el.setPointerCapture(e.pointerId); } catch (_) {}
            }

            this.virtualButtons[actionName] = true;
            this.justPressedActions[actionName] = true;

            if (actionName === 'jump') {
                this.jumpBufferTimer = this.jumpBufferMax;
            }

            el.classList.add('active');

            // Immediately trigger action for 0-latency feel on touch screens
            this.triggerPlayerActionDirect(actionName);
        };

        const release = (e) => {
            if (e.cancelable) e.preventDefault();
            if (el.releasePointerCapture && e.pointerId !== undefined) {
                try { el.releasePointerCapture(e.pointerId); } catch (_) {}
            }
            this.virtualButtons[actionName] = false;
            el.classList.remove('active');
        };

        el.addEventListener('pointerdown', press);
        el.addEventListener('pointerup', release);
        el.addEventListener('pointercancel', release);

        // Fallback touch listeners for older mobile WebKit
        el.addEventListener('touchstart', press, { passive: false });
        el.addEventListener('touchend', release, { passive: false });
        el.addEventListener('touchcancel', release, { passive: false });
    }
}

window.Input = new InputManager();
