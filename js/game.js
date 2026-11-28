// ==========================================
// NINJA ARASHI - Game Core & State Machine
// Main Loop, Save Data, State Management & HUD
// ==========================================

const SAVE_VERSION = 2;

// Virtual canvas is 720px tall; width stretches from 16:9 up to ~21:9 so wide phones have no side bars
const VIEW_HEIGHT = 720;
const MIN_VIEW_WIDTH = 1280;
const MAX_VIEW_WIDTH = 1680;
const REVIVE_GEM_COST = 10;
const DAILY_REWARD_GEMS = 15;

// Difficulty presets: lives offset, enemy/boss HP multipliers and boss damage multiplier
const DIFFICULTIES = {
    easy:   { livesBonus: 1,  enemyHpMult: 1, bossHpMult: 0.75, bossDamageMult: 0.7 },
    normal: { livesBonus: 0,  enemyHpMult: 1, bossHpMult: 1.0,  bossDamageMult: 1.0 },
    hard:   { livesBonus: -1, enemyHpMult: 2, bossHpMult: 1.3,  bossDamageMult: 1.35 }
};

// Level 1 tutorial: each step completes when its condition is seen on the player
const TUTORIAL_STEPS = [
    { key: 'move', done: p => Math.abs(p.vx) > 1 },
    { key: 'jump', done: p => !p.onGround && p.vy < -2 },
    { key: 'double', done: p => p.isDoubleJumping },
    { key: 'attack', done: p => p.isAttacking },
    { key: 'shuriken', done: p => p.shurikens.length > 0 },
    { key: 'dash', done: p => p.isDashing }
];

function formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const m = Math.floor(total / 60);
    const sec = total % 60;
    return `${m}:${sec < 10 ? '0' : ''}${sec}`;
}

function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

class GameManager {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // Virtual resolution: 720 tall, 1280-1680 wide depending on the screen's aspect ratio
        this.width = MIN_VIEW_WIDTH;
        this.height = VIEW_HEIGHT;
        this.viewScale = 1;
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        this.camera = new Camera2D(this.width, this.height);
        window.Camera = this.camera;
        window.Game = this;

        // DOM element cache + last written values (avoid per-frame lookups/writes)
        this.domCache = {};
        this.domValues = {};

        this.isTouchDevice = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);

        this.renderer = new WorldRenderer(this.width, this.height);
        let savedQuality = null;
        try { savedQuality = localStorage.getItem('ninja_graphics_quality'); } catch (e) { }
        this.graphicsQuality = savedQuality || this.detectGraphicsQuality();
        this.renderer.setQuality(this.graphicsQuality);
        if (window.Particles && window.Particles.setQuality) window.Particles.setQuality(this.graphicsQuality);

        // Game State: 'TITLE', 'LOBBY', 'PLAYING', 'PAUSED', 'SETTINGS', 'GAMEOVER', 'VICTORY'
        this.state = 'TITLE';
        this.previousState = 'TITLE';

        this.currentLevelId = 1;
        this.player = null;
        this.platforms = [];
        this.enemies = [];
        this.traps = [];
        this.breakables = [];
        this.coins = [];
        this.gems = [];
        this.scrolls = [];
        this.checkpoints = [];
        this.exitShrine = null;
        this.boss = null;

        // Session Stats
        this.sessionCoins = 0;
        this.sessionGems = 0;
        this.sessionScrolls = [false, false, false];
        this.levelTime = 0;
        this.usedRevive = false;
        this.tutorial = null;
        this.bossHudKey = '';

        // Persistence Data
        this.saveData = this.loadSaveData();

        this.lastTime = performance.now();

        this.initGlobals();
        this.setupUIEvents();
        this.setupLifecycleEvents();
        if (window.I18N) window.I18N.apply();
        this.applyTouchSize();
        this.resize();
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.resize(), 150);
        });
        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', () => this.resize());
        }
        if (window.screen && window.screen.orientation) {
            window.screen.orientation.addEventListener('change', () => {
                setTimeout(() => this.resize(), 150);
            });
        }
    }

    loadSaveData() {
        let data = {
            saveVersion: SAVE_VERSION,
            difficulty: 'normal',
            touchSize: 'auto',
            tutorialDone: false,
            bestTimes: {},
            resume: null,      // { levelId, x, y, scrolls, time } of last checkpoint
            dailyDone: '',     // date key of last completed daily challenge
            unlockedLevel: 1,
            totalCoins: 839, // Starter bonus
            totalGems: 40,   // Starter bonus
            unlockedNinjas: ['shadow'],
            equippedNinja: 'shadow',
            levelStars: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 },
            levelScrolls: {
                1: [false, false, false],
                2: [false, false, false],
                3: [false, false, false],
                4: [false, false, false],
                5: [false, false, false],
                6: [false, false, false],
                7: [false, false, false],
                8: [false, false, false],
                9: [false, false, false],
                10: [false, false, false]
            }
        };
        let raw = null;
        try { raw = localStorage.getItem('ninja_save_data'); } catch (e) { }
        if (raw) {
            try {
                const parsed = this.migrateSaveData(JSON.parse(raw));
                data = { ...data, ...parsed };
                data.bestTimes = { ...(parsed.bestTimes || {}) };
                if (!DIFFICULTIES[data.difficulty]) data.difficulty = 'normal';
                data.unlockedNinjas = Array.isArray(parsed.unlockedNinjas) ? parsed.unlockedNinjas : ['shadow'];
                data.equippedNinja = parsed.equippedNinja || 'shadow';
                data.levelStars = { ...data.levelStars, ...(parsed.levelStars || {}) };
                data.levelScrolls = { ...data.levelScrolls, ...(parsed.levelScrolls || {}) };
                for (let i = 1; i <= 10; i++) {
                    if (data.levelStars[i] === undefined) data.levelStars[i] = 0;
                    if (!data.levelScrolls[i]) data.levelScrolls[i] = [false, false, false];
                }
            } catch (e) { }
        }
        return data;
    }

    // Upgrade older save formats in place so existing players keep their progress
    migrateSaveData(parsed) {
        if (!parsed || typeof parsed !== 'object') return {};
        const version = parsed.saveVersion || 1;
        if (version < 2) {
            // v1 had no difficulty, best times, checkpoint resume or tutorial flag.
            // Existing players have already seen level 1, so skip the tutorial for them.
            parsed.tutorialDone = (parsed.unlockedLevel || 1) > 1;
        }
        parsed.saveVersion = SAVE_VERSION;
        return parsed;
    }

    saveCurrentProgress() {
        this.saveData.saveVersion = SAVE_VERSION;
        try {
            localStorage.setItem('ninja_save_data', JSON.stringify(this.saveData));
        } catch (e) {
            console.warn('Save failed:', e);
        }
    }

    getDifficulty() {
        return DIFFICULTIES[this.saveData.difficulty] || DIFFICULTIES.normal;
    }

    // Pick a sensible default for first launch: desktops get Ultra, phones scale by hardware
    detectGraphicsQuality() {
        if (!this.isTouchDevice) return 'ultra';
        const cores = navigator.hardwareConcurrency || 4;
        const mem = navigator.deviceMemory || 4;
        if (cores >= 8 && mem >= 6) return 'high';
        if (cores >= 4 && mem >= 3) return 'medium';
        return 'low';
    }

    // --- Cached DOM helpers ---
    $(id) {
        let el = this.domCache[id];
        if (el === undefined) {
            el = document.getElementById(id);
            this.domCache[id] = el;
        }
        return el;
    }

    setText(id, text) {
        if (this.domValues[id] === text) return;
        const el = this.$(id);
        if (!el) return;
        el.textContent = text;
        this.domValues[id] = text;
    }

    setStyle(id, prop, value) {
        const key = id + '.' + prop;
        if (this.domValues[key] === value) return;
        const el = this.$(id);
        if (!el) return;
        el.style[prop] = value;
        this.domValues[key] = value;
    }

    t(key, vars) {
        return window.I18N ? window.I18N.t(key, vars) : key;
    }

    initGlobals() {
        window.onEnemyKilled = (x, y) => {
            // Drop 1-2 coins at enemy location
            this.coins.push(new Coin(x, y));
            if (Math.random() > 0.5) {
                this.coins.push(new Coin(x + 16, y));
            }
        };

        window.onCoinCollected = (amount) => {
            this.sessionCoins += amount;
            this.saveData.totalCoins += amount;
            this.updateHUD();
        };

        window.onGemCollected = (amount) => {
            this.sessionGems += amount;
            this.saveData.totalGems += amount;
            this.updateHUD();
        };

        // Scrolls only count for this run; they are committed to the save on victory
        window.onScrollCollected = (index) => {
            this.sessionScrolls[index] = true;
            this.updateHUD();
        };

        // Remember the checkpoint so the run can be continued after closing the game
        window.onCheckpointReached = (cp) => {
            this.saveData.resume = {
                levelId: this.currentLevelId,
                x: cp.x,
                y: cp.y - 10,
                scrolls: this.sessionScrolls.slice(),
                time: this.levelTime
            };
            this.saveCurrentProgress();
        };

        window.onLevelComplete = () => {
            this.handleVictory();
        };
    }

    loadLevel(levelId, resume = null) {
        const lvl = LEVELS[levelId];
        if (!lvl) return;
        const diff = this.getDifficulty();

        this.currentLevelId = levelId;
        this.renderer.setLevelTheme(levelId);
        this.platforms = lvl.platforms;
        this.camera.setBounds(lvl.bounds.minX, lvl.bounds.maxX, lvl.bounds.minY, lvl.bounds.maxY);

        // Instantiate Player with Equipped Ninja from Shop
        this.player = new Player(lvl.playerStart.x, lvl.playerStart.y);
        const eqNinja = (window.NINJA_ROSTER && window.NINJA_ROSTER[this.saveData.equippedNinja]) || (window.NINJA_ROSTER && window.NINJA_ROSTER.shadow);
        if (eqNinja) {
            this.player.applyNinjaConfig(eqNinja);
        }
        this.player.maxLives = Math.max(1, this.player.maxLives + diff.livesBonus);
        this.player.lives = this.player.maxLives;

        // Instantiate Traps
        this.traps = [];
        for (let t of lvl.traps) {
            if (t.type === 'spike') {
                this.traps.push(new SpikeTrap(t.x, t.y, t.w, t.h));
            } else if (t.type === 'swinging') {
                this.traps.push(new SwingingBall(t.anchorX, t.anchorY, t.length, t.maxAngle, t.speed));
            } else if (t.type === 'spear_floor') {
                this.traps.push(new SpearTrap(t.x, t.y, t.w));
            }
        }

        // Instantiate Enemies
        this.enemies = [];
        for (let e of lvl.enemies) {
            if (e.type === 'spearman') {
                this.enemies.push(new Spearman(e.x, e.y, e.patrolDist));
            } else if (e.type === 'swordsman') {
                this.enemies.push(new Swordsman(e.x, e.y, e.patrolDist));
            } else if (e.type === 'gunner') {
                this.enemies.push(new Gunner(e.x, e.y));
            }
        }
        if (diff.enemyHpMult !== 1) {
            for (const e of this.enemies) e.hp = Math.ceil(e.hp * diff.enemyHpMult);
        }

        // Breakables
        this.breakables = lvl.breakables.map(b => new BreakablePot(b.x, b.y, b.reward));

        // Coins
        this.coins = lvl.coins.map(c => new Coin(c.x, c.y));

        // Gems
        this.gems = lvl.gems.map(g => new Gem(g.x, g.y));

        // Scrolls
        this.scrolls = lvl.scrolls.map(s => new SecretScroll(s.x, s.y, s.index));

        // Checkpoints
        this.checkpoints = lvl.checkpoints.map(cp => new Checkpoint(cp.x, cp.y));

        // Exit Shrine
        this.exitShrine = new ExitShrine(lvl.exitShrine.x, lvl.exitShrine.y, lvl.exitShrine.locked || false);

        // Instantiate Boss if level defines one
        this.boss = null;
        const bossHud = document.getElementById('hudBossContainer');
        const miniHpWrap = document.getElementById('hudPlayerHpMiniWrap');
        if (lvl.boss) {
            if (lvl.boss.type === 'dragon' || lvl.id === 10) {
                this.boss = new BossDragon(lvl.boss.x, lvl.boss.y, lvl.boss.name);
            } else {
                this.boss = new Boss(lvl.boss.x, lvl.boss.y, lvl.boss.name);
            }
            if (diff.bossHpMult !== 1) {
                this.boss.maxHp = Math.max(1, Math.round(this.boss.maxHp * diff.bossHpMult));
                this.boss.hp = this.boss.maxHp;
            }
            this.enemies.push(this.boss);
            if (this.player) {
                this.player.bossHp = this.player.bossMaxHp;
            }
            if (miniHpWrap) miniHpWrap.classList.remove('hidden');
            if (bossHud) {
                bossHud.classList.remove('hidden');
                bossHud.classList.remove('enraged');
                const bossNameEl = document.getElementById('hudBossName');
                if (bossNameEl) bossNameEl.textContent = lvl.boss.name;
                const bossKanjiEl = document.getElementById('hudBossKanji');
                if (bossKanjiEl) {
                    bossKanjiEl.textContent = (lvl.boss.type === 'dragon' || lvl.id === 10) ? '血龍帝 竜神' : '鬼影将軍 オロチ';
                }
                const phaseBadge = document.getElementById('hudBossPhaseBadge');
                if (phaseBadge) phaseBadge.classList.add('hidden');
                const fill = document.getElementById('hudBossFill');
                if (fill) {
                    fill.style.width = '100%';
                    fill.classList.remove('enraged');
                }
                const hpTxt = document.getElementById('hudBossHpText');
                if (hpTxt) hpTxt.textContent = `100% (${this.boss.hp}/${this.boss.maxHp})`;
            }
        } else {
            if (bossHud) bossHud.classList.add('hidden');
            if (miniHpWrap) miniHpWrap.classList.add('hidden');
        }

        this.sessionCoins = 0;
        this.sessionGems = 0;
        this.sessionScrolls = [false, false, false];
        this.levelTime = 0;
        this.usedRevive = false;
        this.bossHudKey = '';
        this.domValues = {};
        this.syncPlayerToResume(resume);

        // Snap camera onto the player so a new level doesn't pan in from the old position
        this.camera.x = this.player.x + this.player.width / 2 - this.width / 2;
        this.camera.y = this.player.y + this.player.height / 2 - this.height * 0.62;
        this.camera.follow(this.player, 1 / 60);

        this.startTutorialIfNeeded(levelId);
        this.updateHUD();
    }

    // Restore a run from a saved checkpoint: place the player, light earlier checkpoints,
    // and remove pickups behind it so they can't be farmed by continuing repeatedly
    syncPlayerToResume(resume) {
        if (!resume || resume.levelId !== this.currentLevelId) return;
        const p = this.player;
        p.x = p.checkpointX = resume.x;
        p.y = p.checkpointY = resume.y;
        for (let i = 0; i < p.scarfJoints.length; i++) {
            p.scarfJoints[i].x = p.x - i * 6;
            p.scarfJoints[i].y = p.y + 16;
        }
        for (const cp of this.checkpoints) {
            if (cp.x <= resume.x) cp.active = true;
        }
        const behind = (o) => o.x < resume.x - 40;
        this.coins = this.coins.filter(c => !behind(c));
        this.gems = this.gems.filter(g => !behind(g));
        this.breakables = this.breakables.filter(b => !behind(b));
        this.enemies = this.enemies.filter(e => e === this.boss || !behind(e));
        if (Array.isArray(resume.scrolls)) {
            this.sessionScrolls = resume.scrolls.slice(0, 3);
            this.scrolls = this.scrolls.filter(s => !this.sessionScrolls[s.index]);
        }
        this.levelTime = resume.time || 0;
    }

    startLevel(levelId, fromResume = false) {
        const resume = fromResume ? this.saveData.resume : null;
        if (!fromResume && this.saveData.resume) {
            // A fresh start replaces any older checkpoint run
            this.saveData.resume = null;
            this.saveCurrentProgress();
        }
        this.loadLevel(levelId, resume);
        this.setState('PLAYING');
    }

    // Spend gems to get back up at the last checkpoint with full hearts
    reviveAtCheckpoint() {
        if (!this.player || !this.player.dead) return;
        if (this.saveData.totalGems < REVIVE_GEM_COST) return;
        this.saveData.totalGems -= REVIVE_GEM_COST;
        this.usedRevive = true;
        this.player.lives = this.player.maxLives;
        this.player.resetToCheckpoint();
        this.saveCurrentProgress();
        this.bossHudKey = '';
        this.updateHUD();
        this.setState('PLAYING');
    }

    handleVictory() {
        this.setState('VICTORY');
        const scrollsFound = this.sessionScrolls.filter(Boolean).length;
        const lvlId = this.currentLevelId;

        // Commit scrolls found in this run
        const saved = this.saveData.levelScrolls[lvlId] || [false, false, false];
        this.saveData.levelScrolls[lvlId] = saved.map((v, i) => v || this.sessionScrolls[i]);

        // Best clear time
        const prevBest = this.saveData.bestTimes[lvlId];
        const isRecord = !prevBest || this.levelTime < prevBest;
        if (isRecord) this.saveData.bestTimes[lvlId] = Math.round(this.levelTime * 10) / 10;

        const dailyWon = this.checkDailyChallenge();
        this.saveData.resume = null;
        if (lvlId === 1) this.saveData.tutorialDone = true;
        this.hideTutorial();
        this.saveData.levelStars[this.currentLevelId] = Math.max(
            this.saveData.levelStars[this.currentLevelId] || 0,
            scrollsFound
        );

        // Unlock next level (up to Level 10)
        if (this.currentLevelId < 10) {
            this.saveData.unlockedLevel = Math.max(
                this.saveData.unlockedLevel,
                this.currentLevelId + 1
            );
        }

        this.saveCurrentProgress();
        this.populateVictoryScreen(scrollsFound, isRecord, !!prevBest, dailyWon);
    }

    handleGameOver() {
        this.setState('GAMEOVER');
        this.saveCurrentProgress();
        document.getElementById('goCoins').textContent = this.sessionCoins;
        document.getElementById('goGems').textContent = this.sessionGems;

        const reviveBtn = document.getElementById('btnContinueRevive');
        if (reviveBtn) {
            const canAfford = this.saveData.totalGems >= REVIVE_GEM_COST;
            reviveBtn.textContent = this.t(canAfford ? 'continueRevive' : 'continueReviveNoGems', { cost: REVIVE_GEM_COST });
            reviveBtn.classList.toggle('disabled', !canAfford);
        }
    }

    // --- Daily Challenge (deterministic per calendar day) ---
    getDailyChallenge() {
        const key = todayKey();
        let seed = 0;
        for (let i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;

        const maxLvl = Math.max(1, Math.min(10, this.saveData.unlockedLevel));
        const levelId = 1 + (seed % maxLvl);
        const types = ['nodamage', 'scrolls', 'coins', 'speed'];
        const type = types[(seed >>> 4) % types.length];
        const lvl = LEVELS[levelId];

        const challenge = { key, levelId, type, reward: DAILY_REWARD_GEMS };
        if (type === 'coins') {
            challenge.target = Math.max(5, Math.floor((lvl.coins.length || 10) * 0.6));
        } else if (type === 'speed') {
            // Par time from level width: generous enough for a careful run
            const width = lvl.bounds.maxX - lvl.bounds.minX;
            challenge.target = Math.ceil((width / 300 * 2 + 40) / 10) * 10 + (lvl.boss ? 90 : 0);
        }
        return challenge;
    }

    describeDaily(ch) {
        return this.t('daily_' + ch.type, { lvl: ch.levelId, n: ch.target, time: formatTime(ch.target || 0) });
    }

    checkDailyChallenge() {
        const ch = this.getDailyChallenge();
        if (this.saveData.dailyDone === ch.key || this.currentLevelId !== ch.levelId) return 0;
        let ok = false;
        if (ch.type === 'nodamage') ok = this.player.lives === this.player.maxLives && !this.usedRevive;
        else if (ch.type === 'scrolls') ok = this.sessionScrolls.every(Boolean);
        else if (ch.type === 'coins') ok = this.sessionCoins >= ch.target;
        else if (ch.type === 'speed') ok = this.levelTime <= ch.target;
        if (!ok) return 0;
        this.saveData.dailyDone = ch.key;
        this.saveData.totalGems += ch.reward;
        return ch.reward;
    }

    // --- Level 1 Tutorial ---
    startTutorialIfNeeded(levelId) {
        this.hideTutorial();
        this.tutorial = null;
        if (levelId !== 1 || this.saveData.tutorialDone) return;
        this.tutorial = { step: 0, shownFor: 0, doneTimer: 0 };
        this.showTutorialStep();
    }

    showTutorialStep() {
        const step = TUTORIAL_STEPS[this.tutorial.step];
        const suffix = this.isTouchDevice ? '_touch' : '_key';
        this.showToast(this.t('tut_' + step.key + suffix));
    }

    updateTutorial(dt) {
        const tut = this.tutorial;
        if (!tut || !this.player) return;

        if (tut.step >= TUTORIAL_STEPS.length) {
            tut.doneTimer -= dt;
            if (tut.doneTimer <= 0) {
                this.hideTutorial();
                this.tutorial = null;
            }
            return;
        }

        tut.shownFor += dt;
        // Minimum display time so each tip can actually be read
        if (tut.shownFor > 0.6 && TUTORIAL_STEPS[tut.step].done(this.player)) {
            tut.step++;
            tut.shownFor = 0;
            if (tut.step >= TUTORIAL_STEPS.length) {
                tut.doneTimer = 3.5;
                this.showToast(this.t('tut_done'));
                this.saveData.tutorialDone = true;
                this.saveCurrentProgress();
                if (window.AudioMgr) window.AudioMgr.playCheckpoint();
            } else {
                this.showTutorialStep();
            }
        }
    }

    showToast(text) {
        const el = this.$('hudTutorial');
        if (!el) return;
        el.textContent = text;
        el.classList.remove('hidden');
        // Restart pop animation
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
    }

    hideTutorial() {
        const el = this.$('hudTutorial');
        if (el) el.classList.add('hidden');
    }

    // 'auto' picks large buttons when the physical screen makes them small (phones)
    applyTouchSize() {
        const hud = this.$('hudOverlay');
        if (!hud) return;
        let size = this.saveData.touchSize || 'auto';
        if (size === 'auto') {
            const physicalArrow = 92 * this.viewScale; // arrow button size in real CSS px
            size = physicalArrow < 58 ? 'l' : 'm';
        }
        hud.dataset.btnSize = size;
    }

    // Auto-pause + save when the app goes to background (phone call, home button, tab switch)
    setupLifecycleEvents() {
        document.addEventListener('visibilitychange', () => {
            const audio = window.AudioMgr;
            if (document.hidden) {
                if (this.state === 'PLAYING') this.setState('PAUSED');
                this.saveCurrentProgress();
                if (audio && audio.ctx) {
                    audio.stopBGM();
                    if (audio.ctx.state === 'running') audio.ctx.suspend();
                }
            } else if (audio && audio.ctx) {
                audio.ctx.resume();
                if (audio.musicEnabled) audio.startBGM();
            }
        });
        window.addEventListener('pagehide', () => this.saveCurrentProgress());

        // Esc / P while paused resumes the game
        window.addEventListener('keydown', (e) => {
            if ((e.code === 'Escape' || e.code === 'KeyP') && this.state === 'PAUSED' && !e.repeat) {
                this.setState('PLAYING');
            }
        });
    }

    setState(newState) {
        this.previousState = this.state;
        this.state = newState;
        if (window.Input) window.Input.reset();

        // Hide all screens
        const screens = ['titleScreen', 'lobbyScreen', 'hudOverlay', 'pauseScreen', 'settingsScreen', 'gameOverScreen', 'victoryScreen', 'shopScreen'];
        screens.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
        });

        // Hide boss HUD when leaving gameplay
        const bossHud = document.getElementById('hudBossContainer');
        if (bossHud) {
            if ((this.state === 'PLAYING' || this.state === 'PAUSED') && this.boss && !this.boss.dead) {
                bossHud.classList.remove('hidden');
            } else {
                bossHud.classList.add('hidden');
            }
        }

        // Show appropriate screen
        if (this.state === 'TITLE') {
            document.getElementById('titleScreen').classList.remove('hidden');
        } else if (this.state === 'LOBBY') {
            this.updateLobbyUI();
            document.getElementById('lobbyScreen').classList.remove('hidden');
        } else if (this.state === 'SHOP') {
            if (window.Shop) window.Shop.renderShop();
            document.getElementById('shopScreen').classList.remove('hidden');
        } else if (this.state === 'PLAYING') {
            document.getElementById('hudOverlay').classList.remove('hidden');
        } else if (this.state === 'PAUSED') {
            this.saveCurrentProgress();
            document.getElementById('hudOverlay').classList.remove('hidden');
            document.getElementById('pauseScreen').classList.remove('hidden');
        } else if (this.state === 'SETTINGS') {
            this.updateSettingsUI();
            document.getElementById('settingsScreen').classList.remove('hidden');
        } else if (this.state === 'GAMEOVER') {
            document.getElementById('gameOverScreen').classList.remove('hidden');
        } else if (this.state === 'VICTORY') {
            document.getElementById('victoryScreen').classList.remove('hidden');
        }
    }

    updateHUD() {
        if (!this.player) return;

        this.setText('hudLives', `x ${Math.max(0, this.player.lives)}`);
        this.syncHearts('hudHearts', 'heart-icon');

        // Avatar glow styling in HUD
        if (this.player.ninjaConfig) {
            const avatarCircle = document.querySelector('.avatar-circle');
            if (avatarCircle) {
                avatarCircle.style.borderColor = this.player.ninjaConfig.eyeColor || '#00f0ff';
                avatarCircle.style.boxShadow = `0 0 18px ${this.player.ninjaConfig.eyeGlow || '#00f0ff'}`;
            }
        }

        // Currency
        this.setText('hudCoins', String(this.saveData.totalCoins));
        this.setText('hudGems', String(this.saveData.totalGems));
        this.setText('hudScrolls', `x ${this.sessionScrolls.filter(Boolean).length}`);

        if (this.boss) this.syncDuelHud(true);
    }

    // Render N heart icons (3 or 4 depending on ninja/difficulty) and mark lost ones
    syncHearts(containerId, className) {
        const wrap = this.$(containerId);
        if (!wrap || !this.player) return;
        if (wrap.children.length !== this.player.maxLives) {
            wrap.innerHTML = '';
            for (let i = 0; i < this.player.maxLives; i++) {
                const span = document.createElement('span');
                span.className = `${className} active`;
                span.textContent = '❤️';
                wrap.appendChild(span);
            }
        }
        for (let idx = 0; idx < wrap.children.length; idx++) {
            const h = wrap.children[idx];
            const alive = idx < this.player.lives;
            h.classList.toggle('active', alive);
            h.classList.toggle('lost', !alive);
        }
    }

    // Boss + player duel bars. Only touches the DOM when a displayed value changed.
    syncDuelHud(force = false) {
        const boss = this.boss;
        const player = this.player;
        if (!boss || !player) return;

        const key = `${boss.hp}|${boss.maxHp}|${boss.phase}|${boss.enraged}|${boss.apocalypse}|${boss.dead}|${player.bossHp}|${player.lives}`;
        if (!force && key === this.bossHudKey) return;
        this.bossHudKey = key;

        const bossHud = this.$('hudBossContainer');
        const fill = this.$('hudBossFill');
        const phaseBadge = this.$('hudBossPhaseBadge');
        const pct = Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100));

        if (fill) {
            fill.style.width = `${pct}%`;
            let badge = null;
            if (boss.phase === 3 || boss.apocalypse) {
                badge = '⚡ PHASE 3: ABYSSAL DRAGON APOCALYPSE ⚡';
            } else if (boss.phase === 2 || boss.enraged) {
                badge = boss.isDragon ? '🔥 PHASE 2: INFERNAL DRAGON WRATH 🔥' : '🔥 PHASE 2: ONI AWAKENING 🔥';
            }
            fill.classList.toggle('enraged', !!badge);
            if (bossHud) bossHud.classList.toggle('enraged', !!badge);
            if (phaseBadge) {
                phaseBadge.classList.toggle('hidden', !badge);
                if (badge) phaseBadge.textContent = badge;
            }
        }
        this.setText('hudBossHpText', `${Math.ceil(pct)}% (${Math.max(0, boss.hp)}/${boss.maxHp})`);

        // Player duel bar
        const pPct = Math.max(0, Math.min(100, (player.bossHp / player.bossMaxHp) * 100));
        const pFill = this.$('hudPlayerDuelFill');
        if (pFill) {
            pFill.style.width = `${pPct}%`;
            pFill.classList.toggle('danger', pPct <= 25);
            pFill.classList.toggle('warning', pPct > 25 && pPct <= 50);
        }
        const hpText = Math.max(0, Math.ceil(player.bossHp));
        this.setText('hudPlayerDuelHpText', `${hpText} / ${player.bossMaxHp} HP`);
        this.setStyle('hudPlayerHpMiniFill', 'width', `${pPct}%`);
        this.setText('hudPlayerHpMiniText', `${hpText} HP`);
        this.syncHearts('duelPlayerHearts', 'duel-heart');

        // When boss is slain and drops loot, hide duel HUD
        if (boss.dead && boss.defeatHandled) {
            if (bossHud) bossHud.classList.add('hidden');
            const miniHpWrap = this.$('hudPlayerHpMiniWrap');
            if (miniHpWrap) miniHpWrap.classList.add('hidden');
        }
    }

    updateLobbyUI() {
        document.getElementById('lobbyCoins').textContent = this.saveData.totalCoins;
        document.getElementById('lobbyGems').textContent = this.saveData.totalGems;

        // Calculate total scrolls collected
        let totalScrolls = 0;
        for (let lvl in this.saveData.levelScrolls) {
            totalScrolls += this.saveData.levelScrolls[lvl].filter(Boolean).length;
        }
        document.getElementById('lobbyScrolls').textContent = `${totalScrolls}/30`;

        // Update level buttons (unlocked / locked) with scroll stars and best time
        for (let i = 1; i <= 10; i++) {
            const btn = document.getElementById(`levelBtn${i}`);
            if (btn) {
                const bossBadge = i === 10 ? '<span class="boss-lvl-badge dragon">🐉 FINAL BOSS</span>' : (i === 5 ? '<span class="boss-lvl-badge orochi">👹 BOSS 1</span>' : '');
                if (i <= this.saveData.unlockedLevel) {
                    btn.classList.remove('locked');
                    btn.classList.add('unlocked');
                    const scrollsCount = (this.saveData.levelScrolls && this.saveData.levelScrolls[i])
                        ? this.saveData.levelScrolls[i].filter(Boolean).length
                        : 0;
                    let starsHtml = '';
                    for (let s = 0; s < 3; s++) {
                        starsHtml += `<span class="star-mini ${s < scrollsCount ? 'earned' : ''}">📜</span>`;
                    }
                    const best = this.saveData.bestTimes[i];
                    const bestHtml = best ? `<span class="best-time">⏱ ${formatTime(best)}</span>` : '';
                    btn.innerHTML = `<span class="lvl-num">${i}</span><div class="card-stars">${starsHtml}</div>${bestHtml}${bossBadge}`;
                } else {
                    btn.classList.remove('unlocked');
                    btn.classList.add('locked');
                    btn.innerHTML = `<span class="lock-icon">🔒</span><span class="lvl-sub">${i}</span>${bossBadge}`;
                }
                btn.classList.toggle('selected', i === this.currentLevelId);
            }
        }

        // Continue-from-checkpoint button
        const contBtn = document.getElementById('btnLobbyContinue');
        const resume = this.saveData.resume;
        if (contBtn) {
            const canResume = resume && LEVELS[resume.levelId] && resume.levelId <= this.saveData.unlockedLevel;
            contBtn.classList.toggle('hidden', !canResume);
            if (canResume) {
                document.getElementById('lobbyContinueText').textContent = this.t('continueRun', { lvl: resume.levelId });
            }
        }

        // Daily challenge card
        const ch = this.getDailyChallenge();
        const done = this.saveData.dailyDone === ch.key;
        const card = document.getElementById('lobbyDaily');
        if (card) card.classList.toggle('done', done);
        const goalEl = document.getElementById('lobbyDailyGoal');
        if (goalEl) goalEl.textContent = this.describeDaily(ch);
        const rewardEl = document.getElementById('lobbyDailyReward');
        if (rewardEl) rewardEl.textContent = done ? this.t('dailyDone') : this.t('dailyReward', { gems: ch.reward });
    }

    setGraphicsQuality(quality) {
        this.graphicsQuality = quality;
        localStorage.setItem('ninja_graphics_quality', quality);
        this.renderer.setQuality(quality);
        if (window.Particles && window.Particles.setQuality) window.Particles.setQuality(quality);
        this.updateSettingsUI();
    }

    updateSettingsUI() {
        const audio = window.AudioMgr;
        const set = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };
        set('btnToggleMusic', this.t('music', { state: this.t(audio.musicEnabled ? 'on' : 'off') }));
        set('btnToggleSfx', this.t('sound', { state: this.t(audio.sfxEnabled ? 'on' : 'off') }));
        set('btnGraphicsQuality', this.t('gfx_' + this.graphicsQuality));
        set('btnDifficulty', this.t('diff_' + this.saveData.difficulty));
        set('btnTouchSize', this.t('btnSize_' + (this.saveData.touchSize || 'auto')));
        set('btnLanguage', this.t('language'));
    }

    populateVictoryScreen(scrollsFound, isRecord = false, hadPrevBest = false, dailyGems = 0) {
        document.getElementById('vicCoins').textContent = `+${this.sessionCoins}`;
        document.getElementById('vicGems').textContent = `+${this.sessionGems}`;
        document.getElementById('vicScrolls').textContent = `${scrollsFound}/3`;

        // Display 3 Scroll Stars
        for (let i = 1; i <= 3; i++) {
            const starEl = document.getElementById(`vicStar${i}`);
            if (starEl) {
                if (i <= scrollsFound) {
                    starEl.classList.add('earned');
                } else {
                    starEl.classList.remove('earned');
                }
            }
        }

        // Clear time, record and daily challenge reward
        const extra = document.getElementById('vicExtra');
        if (extra) {
            extra.innerHTML = '';
            const timeLine = document.createElement('div');
            timeLine.textContent = this.t('timeLabel', { time: formatTime(this.levelTime) });
            if (isRecord && hadPrevBest) {
                const rec = document.createElement('span');
                rec.className = 'record';
                rec.textContent = '  ' + this.t('newRecord');
                timeLine.appendChild(rec);
            } else if (!isRecord) {
                timeLine.textContent += '  •  ' + this.t('bestTime', { time: formatTime(this.saveData.bestTimes[this.currentLevelId]) });
            }
            extra.appendChild(timeLine);
            if (dailyGems) {
                const d = document.createElement('div');
                d.className = 'daily';
                d.textContent = this.t('dailyComplete', { gems: dailyGems });
                extra.appendChild(d);
            }
        }
    }

    setupUIEvents() {
        // Title Screen Buttons
        document.getElementById('btnTitlePlay').addEventListener('click', () => {
            window.AudioMgr.init();
            window.AudioMgr.playClick();
            this.setState('LOBBY');
        });

        // Shop Buttons (Title, Lobby, Pause, GameOver, Victory)
        const openShopAction = () => {
            window.AudioMgr.init();
            window.AudioMgr.playClick();
            this.setState('SHOP');
        };

        const btnTitleShop = document.getElementById('btnTitleShop');
        if (btnTitleShop) btnTitleShop.addEventListener('click', openShopAction);

        const btnLobbyShop = document.getElementById('btnLobbyShop');
        if (btnLobbyShop) btnLobbyShop.addEventListener('click', openShopAction);

        const btnPauseShop = document.getElementById('btnPauseShop');
        if (btnPauseShop) btnPauseShop.addEventListener('click', openShopAction);

        const btnGameOverShop = document.getElementById('btnGameOverShop');
        if (btnGameOverShop) btnGameOverShop.addEventListener('click', openShopAction);

        const btnVictoryShop = document.getElementById('btnVictoryShop');
        if (btnVictoryShop) btnVictoryShop.addEventListener('click', openShopAction);

        // Lobby Back to Title Button
        const btnLobbyBack = document.getElementById('btnLobbyBack');
        if (btnLobbyBack) {
            btnLobbyBack.addEventListener('click', () => {
                window.AudioMgr.playClick();
                this.setState('TITLE');
            });
        }

        // Lobby Play Button (starts selected level, defaults to 1)
        document.getElementById('btnLobbyPlay').addEventListener('click', () => {
            window.AudioMgr.playClick();
            this.startLevel(this.currentLevelId || 1);
        });

        // Level Select Buttons (1 to 10)
        for (let i = 1; i <= 10; i++) {
            const btn = document.getElementById(`levelBtn${i}`);
            if (btn) {
                btn.addEventListener('click', () => {
                    if (i <= this.saveData.unlockedLevel) {
                        window.AudioMgr.playClick();
                        // Highlight active level
                        document.querySelectorAll('.level-card').forEach(c => c.classList.remove('selected'));
                        btn.classList.add('selected');
                        this.currentLevelId = i;
                    }
                });
            }
        }

        // Lobby Settings Button
        document.getElementById('btnLobbySettings').addEventListener('click', () => {
            window.AudioMgr.playClick();
            this.setState('SETTINGS');
        });

        // HUD Pause Button
        document.getElementById('btnHudPause').addEventListener('click', () => {
            window.AudioMgr.playClick();
            this.setState('PAUSED');
        });

        // Pause Menu Buttons
        document.getElementById('btnResume').addEventListener('click', () => {
            window.AudioMgr.playClick();
            this.setState('PLAYING');
        });

        document.getElementById('btnRestart').addEventListener('click', () => {
            window.AudioMgr.playClick();
            this.startLevel(this.currentLevelId);
        });

        document.getElementById('btnPauseSettings').addEventListener('click', () => {
            window.AudioMgr.playClick();
            this.setState('SETTINGS');
        });

        document.getElementById('btnPauseQuit').addEventListener('click', () => {
            window.AudioMgr.playClick();
            this.setState('LOBBY');
        });

        // Settings Buttons
        document.getElementById('btnToggleMusic').addEventListener('click', () => {
            window.AudioMgr.playClick();
            window.AudioMgr.setMusic(!window.AudioMgr.musicEnabled);
            this.updateSettingsUI();
        });

        document.getElementById('btnToggleSfx').addEventListener('click', () => {
            window.AudioMgr.playClick();
            window.AudioMgr.setSFX(!window.AudioMgr.sfxEnabled);
            this.updateSettingsUI();
        });

        const gfxBtn = document.getElementById('btnGraphicsQuality');
        if (gfxBtn) {
            gfxBtn.addEventListener('click', () => {
                window.AudioMgr.playClick();
                const order = ['ultra', 'high', 'medium', 'low'];
                const nextIdx = (order.indexOf(this.graphicsQuality) + 1) % order.length;
                this.setGraphicsQuality(order[nextIdx]);
            });
        }

        const diffBtn = document.getElementById('btnDifficulty');
        if (diffBtn) {
            diffBtn.addEventListener('click', () => {
                window.AudioMgr.playClick();
                const order = ['easy', 'normal', 'hard'];
                this.saveData.difficulty = order[(order.indexOf(this.saveData.difficulty) + 1) % order.length];
                this.saveCurrentProgress();
                this.updateSettingsUI();
            });
        }

        const sizeBtn = document.getElementById('btnTouchSize');
        if (sizeBtn) {
            sizeBtn.addEventListener('click', () => {
                window.AudioMgr.playClick();
                const order = ['auto', 's', 'm', 'l'];
                this.saveData.touchSize = order[(order.indexOf(this.saveData.touchSize || 'auto') + 1) % order.length];
                this.saveCurrentProgress();
                this.applyTouchSize();
                this.updateSettingsUI();
            });
        }

        const langBtn = document.getElementById('btnLanguage');
        if (langBtn) {
            langBtn.addEventListener('click', () => {
                window.AudioMgr.playClick();
                window.I18N.toggle();
                this.updateSettingsUI();
            });
        }

        const tutBtn = document.getElementById('btnTutorialReset');
        if (tutBtn) {
            tutBtn.addEventListener('click', () => {
                window.AudioMgr.playClick();
                this.saveData.tutorialDone = false;
                this.saveCurrentProgress();
                tutBtn.textContent = this.t('tutorialResetDone');
                setTimeout(() => { tutBtn.textContent = this.t('tutorialReset'); }, 2000);
            });
        }

        const reviveBtn = document.getElementById('btnContinueRevive');
        if (reviveBtn) {
            reviveBtn.addEventListener('click', () => {
                if (this.saveData.totalGems < REVIVE_GEM_COST) return;
                window.AudioMgr.playClick();
                this.reviveAtCheckpoint();
            });
        }

        const contBtn = document.getElementById('btnLobbyContinue');
        if (contBtn) {
            contBtn.addEventListener('click', () => {
                const resume = this.saveData.resume;
                if (!resume || !LEVELS[resume.levelId]) return;
                window.AudioMgr.playClick();
                this.startLevel(resume.levelId, true);
            });
        }

        document.getElementById('btnSettingsBack').addEventListener('click', () => {
            window.AudioMgr.playClick();
            this.setState(this.previousState === 'PLAYING' || this.previousState === 'PAUSED' ? 'PAUSED' : 'LOBBY');
        });

        // Game Over Buttons
        document.getElementById('btnRetry').addEventListener('click', () => {
            window.AudioMgr.playClick();
            this.startLevel(this.currentLevelId);
        });

        document.getElementById('btnGameOverLobby').addEventListener('click', () => {
            window.AudioMgr.playClick();
            this.setState('LOBBY');
        });

        // Victory Screen Buttons
        document.getElementById('btnNextLevel').addEventListener('click', () => {
            window.AudioMgr.playClick();
            const nextLvl = this.currentLevelId + 1;
            if (LEVELS[nextLvl]) {
                this.startLevel(nextLvl);
            } else {
                this.setState('LOBBY');
            }
        });

        document.getElementById('btnVictoryLobby').addEventListener('click', () => {
            window.AudioMgr.playClick();
            this.setState('LOBBY');
        });

        // Fullscreen Toggle Buttons (Mobile & Laptop)
        const onFullscreenClick = () => {
            window.AudioMgr.playClick();
            this.toggleFullscreen();
        };

        const btnLobbyFs = document.getElementById('btnLobbyFullscreen');
        if (btnLobbyFs) btnLobbyFs.addEventListener('click', onFullscreenClick);

        const btnHudFs = document.getElementById('btnHudFullscreen');
        if (btnHudFs) btnHudFs.addEventListener('click', onFullscreenClick);

        // Bind Virtual Touch Buttons via InputManager
        window.Input.bindButton('btnTouchLeft', 'left');
        window.Input.bindButton('btnTouchRight', 'right');
        window.Input.bindButton('btnTouchJump', 'jump');
        window.Input.bindButton('btnTouchAttack', 'attack');
        window.Input.bindButton('btnTouchDash', 'dash');
        window.Input.bindButton('btnTouchShuriken', 'shuriken');
        window.Input.bindButton('btnTouchSlide', 'slide');
        window.Input.bindButton('btnTouchDisguise', 'disguise');
    }

    toggleFullscreen() {
        const doc = document;
        const docEl = document.documentElement;

        const requestFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
        const exitFs = doc.exitFullscreen || doc.webkitExitFullscreen || doc.mozCancelFullScreen || doc.msExitFullscreen;

        const isFs = doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement;

        if (!isFs) {
            if (requestFs) requestFs.call(docEl).catch(() => {});
        } else {
            if (exitFs) exitFs.call(doc).catch(() => {});
        }
    }

    resize() {
        const container = document.getElementById('gameContainer');
        if (!container) return;

        // Viewport dimensions (visualViewport is immune to mobile address bar shifts)
        const windowW = window.visualViewport ? window.visualViewport.width : window.innerWidth;
        const windowH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        if (!windowW || !windowH) return;

        // Mobile Portrait Mode Detection (Prompt to rotate to Landscape)
        const rotateOverlay = document.getElementById('rotateScreen');
        const isMobilePortrait = (windowW < windowH) && (windowW < 960);
        if (rotateOverlay) {
            rotateOverlay.classList.toggle('hidden', !isMobilePortrait);
        }

        // Wider-than-16:9 screens get a wider virtual canvas instead of black side bars
        const aspect = windowW / windowH;
        const viewW = Math.round(Math.max(MIN_VIEW_WIDTH, Math.min(MAX_VIEW_WIDTH, VIEW_HEIGHT * aspect)));
        if (viewW !== this.width) this.setViewWidth(viewW);

        const scale = Math.min(windowW / viewW, windowH / VIEW_HEIGHT);
        this.viewScale = scale;

        container.style.transform = `scale(${scale})`;
        container.style.left = `${(windowW - viewW * scale) / 2}px`;
        container.style.top = `${(windowH - VIEW_HEIGHT * scale) / 2}px`;

        // Notch / rounded-corner safe areas, converted into virtual (pre-scale) pixels.
        // Only the part of the inset that overlaps the game area matters.
        const inset = this.readSafeAreaInsets();
        const sideGap = (windowW - viewW * scale) / 2;
        const toVirtual = (v) => `${Math.max(0, v - sideGap) / scale}px`;
        container.style.setProperty('--safe-left', toVirtual(inset.left));
        container.style.setProperty('--safe-right', toVirtual(inset.right));
        container.style.setProperty('--safe-bottom', `${inset.bottom / scale}px`);

        this.applyTouchSize();
    }

    setViewWidth(viewW) {
        this.width = viewW;
        this.canvas.width = viewW;
        const container = document.getElementById('gameContainer');
        if (container) container.style.width = `${viewW}px`;
        this.camera.width = viewW;
        this.renderer.resize(viewW, this.height);
    }

    readSafeAreaInsets() {
        let probe = this.safeAreaProbe;
        if (!probe) {
            probe = document.createElement('div');
            probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
                'padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);padding-bottom:env(safe-area-inset-bottom,0px);';
            document.body.appendChild(probe);
            this.safeAreaProbe = probe;
        }
        const cs = getComputedStyle(probe);
        return {
            left: parseFloat(cs.paddingLeft) || 0,
            right: parseFloat(cs.paddingRight) || 0,
            bottom: parseFloat(cs.paddingBottom) || 0
        };
    }

    updateCooldownOverlays() {
        const p = this.player;
        if (!p) return;
        const pct = (v, max) => `${Math.round(Math.max(0, v / max) * 100)}%`;
        this.setStyle('maskAttack', 'height', pct(p.attackCooldown, 0.18));
        this.setStyle('maskShuriken', 'height', pct(p.shurikenCooldown, p.shurikenMaxCooldown));
        this.setStyle('maskDash', 'height', pct(p.dashCooldown, p.dashMaxCooldown));
        this.setStyle('maskDisguise', 'height', pct(p.disguiseCooldown, p.disguiseMaxCooldown));
    }

    // --- Main Game Loop (Ultra-Smooth Fixed Timestep Accumulator) ---
    run() {
        const now = performance.now();
        // Prevent huge time jump after tab background or frame pauses
        const elapsed = Math.min(0.1, (now - this.lastTime) / 1000);
        this.lastTime = now;

        if (this.state === 'PLAYING') {
            const FIXED_DT = 1 / 60; // Deterministic 60 FPS physics tick
            this.accumulator = (this.accumulator || 0) + elapsed;
            if (this.accumulator > 0.15) {
                this.accumulator = 0.15; // Prevent spiral of death on severe hiccups
            }

            let steps = 0;
            while (this.accumulator >= FIXED_DT && steps < 4) {
                this.update(FIXED_DT);
                this.accumulator -= FIXED_DT;
                steps++;
            }
        } else {
            this.accumulator = 0;
            this.renderer.update(elapsed);
            window.Particles.update(elapsed, { x: 0, y: 0, width: this.width, height: this.height, drawX: 0, drawY: 0 });
        }

        this.draw();

        requestAnimationFrame(() => this.run());
    }

    update(dt) {
        // Check pause hotkey (Esc / P)
        if (window.Input.isActionJustPressed('pause')) {
            this.setState('PAUSED');
            return;
        }

        window.Input.update(dt);
        this.renderer.update(dt);

        if (this.player) {
            // Active combat targets (enemies + boss shadow clones)
            const combatTargets = (this.boss && this.boss.clones && this.boss.clones.length)
                ? this.enemies.concat(this.boss.clones.filter(c => !c.dead))
                : this.enemies;

            // Update player
            this.player.update(dt, this.platforms, combatTargets);

            // Breakable items interaction with player & shurikens
            for (let b of this.breakables) {
                if (b.broken) continue;
                // Dash into breakable
                if (this.player.isDashing &&
                    Math.abs((this.player.x + 16) - (b.x + 12)) < 30 &&
                    Math.abs((this.player.y + 27) - (b.y + 15)) < 30) {
                    b.hit();
                }
                // Shuriken hitting breakable
                for (let sh of this.player.shurikens) {
                    if (!sh.dead &&
                        Math.abs(sh.x - (b.x + 12)) < 20 &&
                        Math.abs(sh.y - (b.y + 15)) < 20) {
                        sh.dead = true;
                        b.hit();
                    }
                }
            }

            // Shuriken hitting enemies or boss clones
            for (let sh of this.player.shurikens) {
                if (sh.dead) continue;
                for (let e of combatTargets) {
                    if (e.dead) continue;
                    if (sh.x > e.x && sh.x < e.x + e.width &&
                        sh.y > e.y && sh.y < e.y + e.height) {
                        sh.dead = true;
                        e.takeHit(1);
                        window.Particles.spawnSparkle(sh.x, sh.y, '#ffffff', 8);
                        window.AudioMgr.playShurikenHit();
                        break;
                    }
                }
            }

            // Pit death threshold
            if (this.player.y > this.camera.maxY + 100) {
                this.player.takeDamage(1, true);
            }

            // Game over check
            if (this.player.dead) {
                this.handleGameOver();
                return;
            }

            // Camera follow
            this.camera.follow(this.player, dt);
        }

        // Update Traps
        for (let t of this.traps) {
            if (t.update.length === 1) {
                t.update(this.player);
            } else {
                t.update(dt, this.player);
            }
        }

        // Update Enemies
        for (let e of this.enemies) {
            e.update(dt, this.player, this.platforms);
        }

        // Update Collectibles
        for (let c of this.coins) c.update(dt, this.player);
        for (let g of this.gems) g.update(dt, this.player);
        for (let s of this.scrolls) s.update(dt, this.player);
        for (let cp of this.checkpoints) cp.update(dt, this.player);

        // Update Exit Shrine
        if (this.exitShrine) {
            this.exitShrine.update(dt, this.player);
        }

        // Update Particles
        window.Particles.update(dt, this.camera);

        // Update Cooldown HUD overlays
        this.updateCooldownOverlays();

        // Level timer (DOM only changes once per second thanks to setText)
        if (this.exitShrine && !this.exitShrine.completed) this.levelTime += dt;
        this.setText('hudTimer', `⏱ ${formatTime(this.levelTime)}`);

        this.updateTutorial(dt);

        // Boss & Player Duel Health Bars
        if (this.boss) this.syncDuelHud();

        // End input frame to clear consumed triggers
        if (window.Input) {
            window.Input.endFrame();
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // In menu states, draw calm background
        if (this.state === 'TITLE' || this.state === 'LOBBY' || this.state === 'SETTINGS') {
            this.renderer.clearLights();
            this.renderer.drawBackground(this.ctx, { drawX: 0, drawY: 0, x: 0, y: 0, width: this.width, height: this.height });
            window.Particles.draw(this.ctx, { drawX: 0, drawY: 0, x: 0, y: 0, width: this.width, height: this.height });
            this.renderer.drawLighting(this.ctx, { drawX: 0, drawY: 0, x: 0, y: 0, width: this.width, height: this.height });
            this.renderer.drawWeather(this.ctx, { drawX: 0, drawY: 0, x: 0, y: 0, width: this.width, height: this.height });
            this.renderer.drawForeground(this.ctx, { drawX: 0, drawY: 0, x: 0, y: 0, width: this.width, height: this.height });
            this.renderer.drawPostProcessing(this.ctx);
            return;
        }

        // --- Active In-Game Rendering ---
        // 0. Reset lights list for frame
        this.renderer.clearLights();

        // 1. Parallax Japanese Sky & Biome Backdrop
        this.renderer.drawBackground(this.ctx, this.camera);

        // 2. Traps (behind platforms)
        for (let t of this.traps) t.draw(this.ctx, this.camera);

        // 3. Checkpoints & Exit Shrine
        for (let cp of this.checkpoints) cp.draw(this.ctx, this.camera);
        if (this.exitShrine) this.exitShrine.draw(this.ctx, this.camera);

        // 4. Platforms & Ground Silhouettes with Rim Lighting
        this.renderer.drawPlatforms(this.ctx, this.platforms, this.camera);

        // 5. Breakables
        for (let b of this.breakables) b.draw(this.ctx, this.camera);

        // 6. Collectibles (Coins, Gems, Scrolls)
        for (let c of this.coins) c.draw(this.ctx, this.camera);
        for (let g of this.gems) g.draw(this.ctx, this.camera);
        for (let s of this.scrolls) s.draw(this.ctx, this.camera);

        // 7. Enemies
        for (let e of this.enemies) e.draw(this.ctx, this.camera);

        // 8. Player (Ninja) with Scarf & Neon Eye Ribbon
        if (this.player) this.player.draw(this.ctx, this.camera);

        // 9. Particles, Sumi-e Slashes, Kanji Flashes, Sparks, Petals
        window.Particles.draw(this.ctx, this.camera);

        // 10. Dynamic 2D Lighting Pass (Ambient Darkness + Light Halos)
        if (this.player && !this.player.dead) {
            const p = this.player;
            const glow = (p.ninjaConfig && p.ninjaConfig.beltGlow) || '#00f0ff';
            this.renderer.addLight(p.x + p.width / 2, p.y + p.height / 2, 125, glow, p.isDisguised ? 0.2 : 0.42,
                0, false, 1, 0, 0, false);
        }
        this.renderer.drawLighting(this.ctx, this.camera);

        // 11. Dynamic Weather Pass (Rain streaks, splash ripples, lightning, cinders)
        this.renderer.drawWeather(this.ctx, this.camera);

        // 12. Cinematic Foreground Bamboo (Passes across camera)
        this.renderer.drawForeground(this.ctx, this.camera);

        // 13. Atmospheric Vignette & Color Grading
        this.renderer.drawPostProcessing(this.ctx);
    }
}

window.GameManager = GameManager;

// Start Game Engine when window loads
window.addEventListener('DOMContentLoaded', () => {
    window.Game = new GameManager();
    window.Game.run();
});
