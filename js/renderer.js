// ==========================================
// NINJA ARASHI - Environment, Art & Dynamic Lighting Engine (v7.0)
// 5 Distinct Biomes, Multi-Layer Parallax, Volumetric Ground Fog,
// Dynamic 2D Lighting, Real-Time Weather (Rain, Lightning, Embers),
// Authentic Japanese Ink-Wash & Edge Rim Lighting
// ==========================================

class WorldRenderer {
    constructor(width, height) {
        this.width = width;
        this.height = height;

        // Active Biome / Theme: 'bamboo_grove', 'crimson_fortress', 'shadow_cavern', 'iron_citadel', 'demon_abyss'
        this.currentBiome = 'bamboo_grove';
        this.currentLevelId = 1;
        this.graphicsQuality = 'ultra'; // 'ultra', 'high', 'medium', 'low'

        // Timers & Oscillators
        this.animTimer = 0;
        this.fogTimer = 0;
        this.lampFlicker = 0;
        this.windTimer = 0;
        this.weatherTimer = 0;

        // Dynamic 2D Lighting System
        // The darkness mask is rendered at half resolution and upscaled: soft gradients
        // look identical but it costs a quarter of the fill-rate (big win on phones).
        this.lights = [];
        this.lightScale = 0.5;
        this.lightCanvas = document.createElement('canvas');
        this.lightCtx = this.lightCanvas.getContext('2d');
        this.resizeLightBuffer();

        // Pre-rendered gradient sprites (avoid creating 2 gradients per light per frame)
        this.lightMaskSprite = this.createRadialSprite([[0, 'rgba(0,0,0,1)'], [0.5, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0)']]);
        this.bloomSprites = {};

        // Weather: Lightning system
        this.lightningActive = false;
        this.lightningTimer = 4.0; // time until next strike
        this.lightningElapsed = 0;
        this.lightningAlpha = 0;
        this.lightningBolts = []; // main bolt + branches, each an array of points

        // Weather: Rain streaks & ripples
        this.rainDrops = [];
        for (let i = 0; i < 140; i++) {
            this.rainDrops.push({
                x: Math.random() * (width + 400) - 200,
                y: Math.random() * (height + 200) - 100,
                length: 16 + Math.random() * 22,
                speed: 16 + Math.random() * 12,
                alpha: 0.25 + Math.random() * 0.45,
                thickness: 1.0 + Math.random() * 0.8
            });
        }
        this.rainRipples = [];

        // Weather: Volcanic Embers (for fortress & demon abyss)
        this.embers = [];
        for (let i = 0; i < 65; i++) {
            this.embers.push({
                x: Math.random() * 4500,
                y: Math.random() * 900,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -1.0 - Math.random() * 2.2,
                radius: 1.5 + Math.random() * 3.2,
                alpha: 0.3 + Math.random() * 0.7,
                sway: Math.random() * Math.PI * 2,
                swaySpeed: 0.03 + Math.random() * 0.04,
                color: Math.random() > 0.4 ? '#ff3700' : (Math.random() > 0.5 ? '#ffaa00' : '#ff1144')
            });
        }

        // Weather: Subterranean Cave Moisture & Bioluminescent Spores
        this.caveDrops = [];
        for (let i = 0; i < 35; i++) {
            this.caveDrops.push({
                x: Math.random() * 4500,
                y: -100 - Math.random() * 300,
                vy: 6 + Math.random() * 5,
                alpha: 0.35 + Math.random() * 0.45
            });
        }
        this.caveSpores = [];
        for (let i = 0; i < 45; i++) {
            this.caveSpores.push({
                x: Math.random() * 4500,
                y: 100 + Math.random() * 700,
                vx: (Math.random() - 0.5) * 0.5,
                vy: -0.4 - Math.random() * 0.6,
                radius: 1.2 + Math.random() * 2.5,
                pulse: Math.random() * Math.PI * 2,
                color: Math.random() > 0.4 ? '#00f0ff' : '#bd00ff'
            });
        }

        // 1. Distant Jagged Mountains (Layer 0)
        this.distantMountains = [];
        for (let i = 0; i < 40; i++) {
            this.distantMountains.push({
                x: i * 190,
                height: 240 + Math.sin(i * 1.3) * 110 + Math.cos(i * 0.8) * 60,
                width: 250,
                hasSnow: i % 2 === 0
            });
        }

        // 2. Midground Rolling Hills & Pagoda Spires (Layer 1)
        this.midHills = [];
        for (let i = 0; i < 35; i++) {
            this.midHills.push({
                x: i * 220,
                height: 140 + Math.sin(i * 1.8) * 65,
                width: 280,
                hasPagoda: i % 5 === 2,
                hasCastle: i % 7 === 3
            });
        }

        // 3. Background Bamboo Groves (Faint distant stalks)
        this.farBamboo = [];
        for (let i = 0; i < 65; i++) {
            this.farBamboo.push({
                x: i * 85 + (Math.sin(i * 3.7) * 40),
                thickness: 6 + (i % 5) * 2,
                color: `rgba(28, 48, 38, ${0.35 + (i % 3) * 0.12})`,
                nodes: 6 + (i % 4),
                leafBranch: i % 3 === 0
            });
        }

        // 4. Midground Bamboo Stalks
        this.midBamboo = [];
        for (let i = 0; i < 85; i++) {
            this.midBamboo.push({
                x: i * 65 + (Math.cos(i * 2.3) * 35),
                thickness: 9 + (i % 6) * 2.5,
                color: `rgba(14, 28, 20, ${0.65 + (i % 4) * 0.1})`,
                nodes: 6 + (i % 3),
                leafBranch: i % 2 === 0,
                curve: (Math.sin(i * 1.9) * 15)
            });
        }

        // 5. Foreground Cinematic Bamboo Silhouettes
        this.fgBamboo = [];
        for (let i = 0; i < 28; i++) {
            this.fgBamboo.push({
                x: i * 280 + Math.sin(i * 5.1) * 90,
                thickness: 24 + (i % 4) * 8,
                nodes: 5,
                side: i % 2 === 0 ? 'left' : 'right'
            });
        }

        // 6. Distant Atmospheric Cloud Bands
        this.clouds = [];
        for (let i = 0; i < 14; i++) {
            this.clouds.push({
                x: i * 360,
                y: 50 + (i % 4) * 45,
                w: 240 + (i % 3) * 100,
                h: 24 + (i % 2) * 14,
                speed: 0.15 + (i % 3) * 0.08,
                alpha: 0.18 + (i % 3) * 0.08
            });
        }

        // 7. Stalactites for Cavern Biome
        this.stalactites = [];
        for (let i = 0; i < 45; i++) {
            this.stalactites.push({
                x: i * 110 + (Math.sin(i * 2.3) * 30),
                length: 60 + Math.sin(i * 1.7) * 45 + (i % 3) * 35,
                width: 24 + (i % 4) * 8,
                hasCrystal: i % 3 === 0
            });
        }

        // 8. Ground Props (Jizo statues, Stone Toro lanterns, rocks, hanging vines)
        this.groundProps = [];
        for (let i = 0; i < 50; i++) {
            this.groundProps.push({
                worldX: 100 + i * 95 + (Math.sin(i * 2.7) * 35),
                type: (i % 4 === 0) ? 'jizo' : (i % 4 === 2 ? 'lantern' : (i % 4 === 1 ? 'rock' : 'sprout')),
                lanternId: i
            });
        }
    }

    // Called when the game widens/narrows its virtual canvas to fit the screen
    resize(width, height) {
        this.width = width;
        this.height = height;
        this.resizeLightBuffer();
    }

    resizeLightBuffer() {
        this.lightCanvas.width = Math.ceil(this.width * this.lightScale);
        this.lightCanvas.height = Math.ceil(this.height * this.lightScale);
    }

    createRadialSprite(stops, size = 128) {
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const g = c.getContext('2d');
        const r = size / 2;
        const grad = g.createRadialGradient(r, r, 0, r, r, r);
        for (const [pos, col] of stops) grad.addColorStop(pos, col);
        g.fillStyle = grad;
        g.fillRect(0, 0, size, size);
        return c;
    }

    getBloomSprite(color) {
        let sprite = this.bloomSprites[color];
        if (!sprite) {
            sprite = this.createRadialSprite([[0, color], [0.5, `${color}44`], [1, 'rgba(0,0,0,0)']]);
            this.bloomSprites[color] = sprite;
        }
        return sprite;
    }

    setQuality(quality) {
        if (['ultra', 'high', 'medium', 'low'].includes(quality)) {
            this.graphicsQuality = quality;
        }
    }

    // Set Biome theme based on Level ID
    setLevelTheme(levelId) {
        this.currentLevelId = levelId;
        if (levelId === 1 || levelId === 6) {
            this.currentBiome = 'bamboo_grove';
        } else if (levelId === 2) {
            this.currentBiome = 'crimson_fortress';
        } else if (levelId === 3 || levelId === 7) {
            this.currentBiome = 'shadow_cavern';
        } else if (levelId === 4 || levelId === 8) {
            this.currentBiome = 'iron_citadel';
        } else if (levelId === 5 || levelId === 9 || levelId === 10) {
            this.currentBiome = 'demon_abyss';
        } else {
            this.currentBiome = 'bamboo_grove';
        }
    }

    // --- Dynamic 2D Light Registration ---
    clearLights() {
        this.lights.length = 0;
    }

    addLight(x, y, radius, color = '#00f0ff', intensity = 1.0, flicker = 0, isCone = false, dirX = 1, dirY = 0, coneAngle = Math.PI / 3, bloom = true) {
        if (this.graphicsQuality === 'low') return;
        this.lights.push({
            x, y, radius, color, intensity, flicker, isCone, dirX, dirY, coneAngle, bloom
        });
    }

    update(dt) {
        this.animTimer += dt;
        this.fogTimer += dt * 0.45;
        this.lampFlicker += dt * 7.5;
        this.windTimer += dt * 2.5;
        this.weatherTimer += dt;

        // Drift clouds
        for (let c of this.clouds) {
            c.x += c.speed;
            if (c.x > 4500) c.x = -300;
        }

        // Weather update according to active biome
        if (this.currentBiome === 'iron_citadel') {
            // Stormy Rain & Lightning
            const windShift = Math.sin(this.windTimer * 0.5) * 4;
            for (let r of this.rainDrops) {
                r.y += r.speed;
                r.x -= (3.5 + windShift * 0.5);
                if (r.y > this.height + 50) {
                    r.y = -30;
                    r.x = Math.random() * (this.width + 500) - 100;
                }
            }

            // Update ripples
            for (let i = this.rainRipples.length - 1; i >= 0; i--) {
                const rp = this.rainRipples[i];
                rp.radius += rp.speed;
                rp.alpha -= rp.decay;
                if (rp.alpha <= 0) this.rainRipples.splice(i, 1);
            }

            // Lightning strike timer
            this.lightningTimer -= dt;
            if (this.lightningTimer <= 0) {
                this.triggerLightning();
                this.lightningTimer = 5.0 + Math.random() * 5.0;
            }
            if (this.lightningActive) {
                // Real lightning flickers: bright strike, near-dark gap, second strike that fades out
                const t = (this.lightningElapsed += dt);
                if (t < 0.07) this.lightningAlpha = 1.0;
                else if (t < 0.13) this.lightningAlpha = 0.12;
                else if (t < 0.19) this.lightningAlpha = 0.9;
                else if (t < 0.5) this.lightningAlpha = 0.9 * (1 - (t - 0.19) / 0.31);
                else {
                    this.lightningActive = false;
                    this.lightningAlpha = 0;
                }
            }

        } else if (this.currentBiome === 'crimson_fortress' || this.currentBiome === 'demon_abyss') {
            // Volcanic Embers rising in thermal currents
            for (let e of this.embers) {
                e.sway += e.swaySpeed;
                e.x += e.vx + Math.sin(e.sway) * 0.8;
                e.y += e.vy;
                if (e.y < -50) {
                    e.y = 800;
                    e.x = Math.random() * 4500;
                }
            }
        } else if (this.currentBiome === 'shadow_cavern') {
            // Dripping cave water & spores
            for (let cd of this.caveDrops) {
                cd.y += cd.vy;
                if (cd.y > 750) {
                    cd.y = -20 - Math.random() * 100;
                    cd.x = Math.random() * 4500;
                }
            }
            for (let sp of this.caveSpores) {
                sp.pulse += dt * 2;
                sp.x += sp.vx + Math.sin(sp.pulse) * 0.3;
                sp.y += sp.vy;
                if (sp.y < 50) {
                    sp.y = 750;
                    sp.x = Math.random() * 4500;
                }
            }
        }
    }

    triggerLightning() {
        this.lightningActive = true;
        this.lightningElapsed = 0;
        this.lightningAlpha = 1.0;

        // Jagged main bolt with 1-3 forking branches
        const main = [];
        let x = this.width * 0.2 + Math.random() * (this.width * 0.6);
        let y = 0;
        main.push({ x, y });
        while (y < this.height * 0.72) {
            x += (Math.random() - 0.5) * 60;
            y += 22 + Math.random() * 36;
            main.push({ x, y });
        }
        this.lightningBolts = [main];

        const branches = 1 + Math.floor(Math.random() * 3);
        for (let b = 0; b < branches; b++) {
            const start = main[2 + Math.floor(Math.random() * Math.max(1, main.length - 4))];
            const dir = Math.random() < 0.5 ? -1 : 1;
            const branch = [{ x: start.x, y: start.y }];
            let bx = start.x, by = start.y;
            const segs = 3 + Math.floor(Math.random() * 4);
            for (let i = 0; i < segs; i++) {
                bx += dir * (14 + Math.random() * 30);
                by += 14 + Math.random() * 26;
                branch.push({ x: bx, y: by });
            }
            this.lightningBolts.push(branch);
        }

        // Thunder rolls in a moment after the flash
        if (window.AudioMgr && window.AudioMgr.playBossThunder) {
            setTimeout(() => {
                if (this.currentBiome === 'iron_citadel' && window.Game && window.Game.state === 'PLAYING') {
                    window.AudioMgr.playBossThunder();
                }
            }, 250 + Math.random() * 600);
        }
    }

    // ========================================================
    // 1. DRAW PARALLAX MULTI-LAYER BACKGROUND (Per Biome Theme)
    // ========================================================
    drawBackground(ctx, camera) {
        const w = this.width;
        const h = this.height;
        const camX = camera.drawX;
        const camY = camera.drawY;

        switch (this.currentBiome) {
            case 'crimson_fortress':
                this.drawCrimsonFortressSky(ctx, w, h, camX, camY);
                break;
            case 'shadow_cavern':
                this.drawShadowCavernSky(ctx, w, h, camX, camY);
                break;
            case 'iron_citadel':
                this.drawIronCitadelSky(ctx, w, h, camX, camY);
                break;
            case 'demon_abyss':
                this.drawDemonAbyssSky(ctx, w, h, camX, camY);
                break;
            case 'bamboo_grove':
            default:
                this.drawBambooGroveSky(ctx, w, h, camX, camY);
                break;
        }

        // --- Volumetric Ground Mist & Atmospheric Fog ---
        this.drawVolumetricFog(ctx, w, h);
    }

    // --- BIOME 1: BAMBOO GROVE (Emerald Twilight & Crimson Blood Sun) ---
    drawBambooGroveSky(ctx, w, h, camX, camY) {
        // Sky Gradient
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, '#0a1512');     // Deep indigo jade night
        skyGrad.addColorStop(0.35, '#152b22');  // Mystical dark pine mist
        skyGrad.addColorStop(0.70, '#2b493c');  // Ethereal emerald haze
        skyGrad.addColorStop(1, '#4e705f');     // Foggy glowing horizon
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // Giant Crimson Blood Sun
        ctx.save();
        const sunX = w * 0.72 - (camX * 0.015) % (w * 1.6);
        const sunY = h * 0.28 - (camY * 0.01);

        // Outer radial halo bloom
        const outerHalo = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, 170);
        outerHalo.addColorStop(0, 'rgba(255, 60, 45, 0.45)');
        outerHalo.addColorStop(0.4, 'rgba(215, 35, 45, 0.22)');
        outerHalo.addColorStop(0.75, 'rgba(180, 20, 30, 0.08)');
        outerHalo.addColorStop(1, 'rgba(150, 10, 20, 0)');
        ctx.fillStyle = outerHalo;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 170, 0, Math.PI * 2);
        ctx.fill();

        // Inner glowing core
        const coreGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 68);
        coreGrad.addColorStop(0, '#fff4db');
        coreGrad.addColorStop(0.35, '#ff473d');
        coreGrad.addColorStop(0.75, '#b80f1e');
        coreGrad.addColorStop(1, '#660810');
        ctx.fillStyle = coreGrad;
        ctx.shadowColor = '#ff2b2b';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 56, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Decorative Ink Rings
        ctx.strokeStyle = 'rgba(255, 60, 50, 0.25)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 76, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 120, 80, 0.15)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 98, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Volumetric God Rays
        this.drawGodRays(ctx, sunX, sunY, 'rgba(255, 140, 90, ');

        // Parallax Mountains (Layer 0)
        this.drawMountains(ctx, camX, h, '#172c23', '#234436', 0.05);

        // Parallax Mid Hills & Pagodas (Layer 1)
        this.drawMidHills(ctx, camX, h, '#1b3629', 0.12);

        // Parallax Distant Bamboo (Layer 2)
        this.drawFarBambooStalks(ctx, camX, w, h, 0.22);

        // Parallax Mid Bamboo (Layer 3)
        this.drawMidBambooStalks(ctx, camX, w, h, 0.42);
    }

    // --- BIOME 2: CRIMSON FORTRESS (Blood Eclipse Moon & Castle Spires) ---
    drawCrimsonFortressSky(ctx, w, h, camX, camY) {
        // Dark Scarlet Sky Gradient
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, '#0b0305');
        skyGrad.addColorStop(0.35, '#280710');
        skyGrad.addColorStop(0.70, '#530f21');
        skyGrad.addColorStop(1, '#841935');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // Blood Eclipse Moon
        ctx.save();
        const moonX = w * 0.70 - (camX * 0.015) % (w * 1.6);
        const moonY = h * 0.26 - (camY * 0.01);

        // Fiery Solar Corona Rim
        const coronaGrad = ctx.createRadialGradient(moonX, moonY, 40, moonX, moonY, 130);
        coronaGrad.addColorStop(0, '#ff3300');
        coronaGrad.addColorStop(0.4, 'rgba(255, 60, 0, 0.4)');
        coronaGrad.addColorStop(0.8, 'rgba(200, 20, 0, 0.1)');
        coronaGrad.addColorStop(1, 'rgba(150, 10, 0, 0)');
        ctx.fillStyle = coronaGrad;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 130, 0, Math.PI * 2);
        ctx.fill();

        // Dark Eclipse Silhouette Disc
        ctx.fillStyle = '#080103';
        ctx.shadowColor = '#ff2200';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Radiant Eclipse Ring
        ctx.strokeStyle = '#ff9933';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 53, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Fiery God Rays
        this.drawGodRays(ctx, moonX, moonY, 'rgba(255, 60, 30, ');

        // Mountain Fortresses & Jagged Peaks (Layer 0)
        this.drawMountains(ctx, camX, h, '#20070e', '#360d19', 0.05);

        // Midground Fortress Towers & Battlements (Layer 1)
        this.drawMidHills(ctx, camX, h, '#2c0914', 0.12, true);

        // Distant Gnarled Matsu Pine Trees (Layer 2)
        this.drawMatsuPines(ctx, camX, w, h, 0.26);
    }

    // --- BIOME 3: SHADOW CAVERN (Underground Vault, Stalactites & Waterfalls) ---
    drawShadowCavernSky(ctx, w, h, camX, camY) {
        // Deep Subterranean Cyan/Indigo Cavern Darkness
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, '#030508');
        skyGrad.addColorStop(0.4, '#071018');
        skyGrad.addColorStop(0.75, '#0e2030');
        skyGrad.addColorStop(1, '#183850');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // Cascading Distant Underground Waterfalls
        ctx.save();
        const pWfSpeed = 0.08;
        ctx.fillStyle = 'rgba(0, 229, 255, 0.12)';
        for (let i = 0; i < 3; i++) {
            const wfX = ((i * 1200 + 400) - camX * pWfSpeed) % (w * 2);
            const drawWfX = wfX < -150 ? wfX + w * 2 : wfX;
            if (drawWfX > -100 && drawWfX < w + 100) {
                // Falling water column
                ctx.fillRect(drawWfX, 80, 28, h * 0.7);
                // Foam spray at bottom
                const foamGrad = ctx.createRadialGradient(drawWfX + 14, h * 0.78, 5, drawWfX + 14, h * 0.78, 65);
                foamGrad.addColorStop(0, 'rgba(0, 240, 255, 0.28)');
                foamGrad.addColorStop(1, 'rgba(0, 200, 255, 0)');
                ctx.fillStyle = foamGrad;
                ctx.beginPath();
                ctx.arc(drawWfX + 14, h * 0.78, 65, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();

        // Parallax Subterranean Pillars & Arches (Layer 0)
        this.drawCavernArches(ctx, camX, h, '#060d14', 0.06);

        // Cavern Ceiling Stalactites with Bioluminescent Crystals
        this.drawStalactites(ctx, camX, w, h);
    }

    // --- BIOME 4: IRON CITADEL (Stormy Tempest Night, Rain & Castle Keeps) ---
    drawIronCitadelSky(ctx, w, h, camX, camY) {
        // Stormy Charcoal & Violet Sky
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, '#04040a');
        skyGrad.addColorStop(0.4, '#0e0e22');
        skyGrad.addColorStop(0.75, '#1e1c3c');
        skyGrad.addColorStop(1, '#322d56');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // Full Screen Lightning Flash
        if (this.lightningActive && this.lightningAlpha > 0) {
            ctx.fillStyle = `rgba(235, 230, 255, ${this.lightningAlpha * 0.65})`;
            ctx.fillRect(0, 0, w, h);
        }

        // Draw Branching Lightning Bolt (only while the flash is visible)
        if (this.lightningActive && this.lightningAlpha > 0.3 && this.lightningBolts.length) {
            ctx.save();
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            ctx.globalAlpha = Math.min(1, this.lightningAlpha + 0.1);
            const glow = this.graphicsQuality === 'ultra' || this.graphicsQuality === 'high';
            this.lightningBolts.forEach((bolt, idx) => {
                const isMain = idx === 0;
                ctx.beginPath();
                ctx.moveTo(bolt[0].x, bolt[0].y);
                for (let i = 1; i < bolt.length; i++) ctx.lineTo(bolt[i].x, bolt[i].y);
                // Outer glow
                ctx.strokeStyle = 'rgba(150, 200, 255, 0.55)';
                ctx.lineWidth = isMain ? 9 : 5;
                if (glow) {
                    ctx.shadowColor = '#9fd8ff';
                    ctx.shadowBlur = isMain ? 24 : 12;
                }
                ctx.stroke();
                // White-hot core
                ctx.shadowBlur = 0;
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = isMain ? 2.6 : 1.4;
                ctx.stroke();
            });
            ctx.restore();
        }

        // Parallax Distant Japanese Castle Keeps (Tenshu) (Layer 0)
        this.drawCastleKeeps(ctx, camX, h, '#0a0a1a', 0.05);

        // Midground Pagoda Roofs with Curved Eaves (Layer 1)
        this.drawMidHills(ctx, camX, h, '#111126', 0.12, true);
    }

    // --- BIOME 5: DEMON ABYSS (Apocalyptic Void, Blood Vortex & Demonic Spires) ---
    drawDemonAbyssSky(ctx, w, h, camX, camY) {
        // Apocalyptic Dark Crimson & Cosmic Purple Void
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, '#060104');
        skyGrad.addColorStop(0.35, '#1b040d');
        skyGrad.addColorStop(0.70, '#350718');
        skyGrad.addColorStop(1, '#560b26');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // Swirling Cursed Blood Moon Vortex
        ctx.save();
        const vortexX = w * 0.68 - (camX * 0.015) % (w * 1.6);
        const vortexY = h * 0.28 - (camY * 0.01);

        // Swirling vortex spiral rings
        ctx.translate(vortexX, vortexY);
        ctx.rotate(this.animTimer * 0.4);

        const vGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 150);
        vGrad.addColorStop(0, '#ff0033');
        vGrad.addColorStop(0.4, 'rgba(180, 0, 80, 0.35)');
        vGrad.addColorStop(0.8, 'rgba(80, 0, 120, 0.15)');
        vGrad.addColorStop(1, 'rgba(20, 0, 40, 0)');
        ctx.fillStyle = vGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 150, 0, Math.PI * 2);
        ctx.fill();

        // Shattered Blood Moon fragments
        ctx.fillStyle = '#0a0206';
        ctx.shadowColor = '#ff0044';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(0, 0, 48, 0, Math.PI * 2);
        ctx.fill();

        // Demonic crack fissures
        ctx.strokeStyle = '#ff3366';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-35, -20);
        ctx.lineTo(-5, 0);
        ctx.lineTo(25, -25);
        ctx.moveTo(-5, 0);
        ctx.lineTo(15, 30);
        ctx.stroke();
        ctx.restore();

        // Demonic God Rays
        this.drawGodRays(ctx, vortexX, vortexY, 'rgba(255, 0, 60, ');

        // Jagged Abyssal Obelisks (Layer 0)
        this.drawMountains(ctx, camX, h, '#160309', '#2a0612', 0.05);

        // Ruined Torii Pillars & Demonic Horns (Layer 1)
        this.drawMidHills(ctx, camX, h, '#1f040d', 0.12);
    }

    // Helper: Draw Volumetric God Rays
    drawGodRays(ctx, sunX, sunY, colorPrefix) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const numRays = 5;
        for (let r = 0; r < numRays; r++) {
            const rayAngle = 0.58 + (r * 0.07);
            const rayWidth = 45 + (r % 3) * 20;
            const rayX = sunX - 120 + r * 60;
            const rayGrad = ctx.createLinearGradient(rayX, sunY, rayX + Math.cos(rayAngle) * 700, sunY + Math.sin(rayAngle) * 700);
            const rayPulse = 0.08 + Math.sin(this.animTimer * 1.5 + r) * 0.03;
            rayGrad.addColorStop(0, `${colorPrefix}${rayPulse * 1.6})`);
            rayGrad.addColorStop(0.5, `${colorPrefix}${rayPulse})`);
            rayGrad.addColorStop(1, `${colorPrefix}0)`);
            ctx.fillStyle = rayGrad;

            ctx.beginPath();
            ctx.moveTo(rayX - 10, sunY);
            ctx.lineTo(rayX + 10, sunY);
            ctx.lineTo(rayX + Math.cos(rayAngle) * 800 + rayWidth, sunY + Math.sin(rayAngle) * 800);
            ctx.lineTo(rayX + Math.cos(rayAngle) * 800 - rayWidth, sunY + Math.sin(rayAngle) * 800);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    // Helper: Draw Jagged Mountain Silhouettes
    drawMountains(ctx, camX, h, baseColor, highlightColor, speed) {
        ctx.save();
        const w = this.width;
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.moveTo(0, h);

        for (let m of this.distantMountains) {
            const mx = m.x - (camX * speed);
            const my = h * 0.72 - m.height;
            if (mx + m.width < -100 || mx > w + 100) continue;

            ctx.lineTo(mx, my);
            ctx.lineTo(mx + m.width * 0.48, my - 38);
            ctx.lineTo(mx + m.width, h * 0.72);
        }
        ctx.lineTo(w + 120, h);
        ctx.closePath();
        ctx.fill();

        // Peak Highlights
        ctx.fillStyle = highlightColor;
        for (let m of this.distantMountains) {
            const mx = m.x - (camX * speed);
            const my = h * 0.72 - m.height;
            if (mx + m.width < -50 || mx > w + 50 || !m.hasSnow) continue;
            ctx.beginPath();
            ctx.moveTo(mx + m.width * 0.38, my - 16);
            ctx.lineTo(mx + m.width * 0.48, my - 38);
            ctx.lineTo(mx + m.width * 0.58, my - 18);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    // Helper: Draw Midground Rolling Hills & Pagodas
    drawMidHills(ctx, camX, h, color, speed, hasCastles = false) {
        ctx.save();
        const w = this.width;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, h);

        for (let hill of this.midHills) {
            const hx = hill.x - (camX * speed);
            const hy = h * 0.75 - hill.height;
            if (hx + hill.width < -100 || hx > w + 100) continue;

            ctx.quadraticCurveTo(hx + hill.width * 0.5, hy, hx + hill.width, h * 0.75);

            // Pagoda silhouette
            if (hill.hasPagoda) {
                const px = hx + hill.width * 0.5;
                const py = hy + 8;
                ctx.rect(px - 3, py - 36, 6, 36);
                ctx.rect(px - 14, py - 28, 28, 4);
                ctx.rect(px - 18, py - 18, 36, 4);
                ctx.rect(px - 22, py - 8, 44, 4);
            }
        }
        ctx.lineTo(w + 120, h);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    // Helper: Far Bamboo Stalks
    drawFarBambooStalks(ctx, camX, w, h, speed) {
        ctx.save();
        for (let b of this.farBamboo) {
            const bx = (b.x - camX * speed) % (this.farBamboo.length * 85);
            const wrapX = bx < -60 ? bx + (this.farBamboo.length * 85) : bx;
            if (wrapX < -60 || wrapX > w + 60) continue;

            ctx.fillStyle = b.color;
            ctx.fillRect(wrapX, 0, b.thickness, h);

            // Nodes
            ctx.fillStyle = 'rgba(12, 22, 17, 0.45)';
            for (let j = 1; j <= b.nodes; j++) {
                const nodeY = (h / b.nodes) * j;
                ctx.fillRect(wrapX - 1.5, nodeY, b.thickness + 3, 3);
            }
        }
        ctx.restore();
    }

    // Helper: Mid Bamboo Stalks
    drawMidBambooStalks(ctx, camX, w, h, speed) {
        ctx.save();
        const sway = Math.sin(this.windTimer * 0.8) * 4;
        for (let b of this.midBamboo) {
            const bx = (b.x - camX * speed) % (this.midBamboo.length * 65);
            const wrapX = bx < -60 ? bx + (this.midBamboo.length * 65) : bx;
            if (wrapX < -60 || wrapX > w + 60) continue;

            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.moveTo(wrapX, h);
            ctx.quadraticCurveTo(wrapX + b.curve * 0.5, h * 0.5, wrapX + b.curve + sway, 0);
            ctx.lineTo(wrapX + b.curve + sway + b.thickness, 0);
            ctx.quadraticCurveTo(wrapX + b.curve * 0.5 + b.thickness, h * 0.5, wrapX + b.thickness, h);
            ctx.closePath();
            ctx.fill();

            // Leaves
            if (b.leafBranch) {
                const branchY = h * 0.35 + (b.nodes * 32) % (h * 0.3);
                const branchX = wrapX + b.curve * 0.6 + sway * 0.7;
                this.drawBambooLeaves(ctx, branchX, branchY, b.color, sway);
            }
        }
        ctx.restore();
    }

    // Helper: Matsu Pine Silhouettes
    drawMatsuPines(ctx, camX, w, h, speed) {
        ctx.save();
        ctx.fillStyle = '#1c060d';
        for (let i = 0; i < 20; i++) {
            const px = ((i * 320) - camX * speed) % (w * 2.2);
            const drawPx = px < -100 ? px + w * 2.2 : px;
            if (drawPx < -80 || drawPx > w + 80) continue;

            const py = h * 0.65;
            // Twisted trunk
            ctx.beginPath();
            ctx.moveTo(drawPx, py);
            ctx.quadraticCurveTo(drawPx + 15, py - 40, drawPx + 25, py - 85);
            ctx.lineTo(drawPx + 33, py - 85);
            ctx.quadraticCurveTo(drawPx + 20, py - 40, drawPx + 8, py);
            ctx.closePath();
            ctx.fill();

            // Cloud foliage pads
            ctx.beginPath();
            ctx.ellipse(drawPx + 30, py - 90, 36, 14, -0.2, 0, Math.PI * 2);
            ctx.ellipse(drawPx + 10, py - 65, 28, 11, 0.3, 0, Math.PI * 2);
            ctx.ellipse(drawPx + 50, py - 55, 24, 9, -0.1, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    // Helper: Cavern Ceiling Stalactites
    drawStalactites(ctx, camX, w, h) {
        ctx.save();
        ctx.fillStyle = '#060a10';
        for (let st of this.stalactites) {
            const sx = (st.x - camX * 0.15) % (w * 2);
            const drawSx = sx < -80 ? sx + w * 2 : sx;
            if (drawSx < -50 || drawSx > w + 50) continue;

            ctx.beginPath();
            ctx.moveTo(drawSx, 0);
            ctx.lineTo(drawSx + st.width * 0.5, st.length);
            ctx.lineTo(drawSx + st.width, 0);
            ctx.closePath();
            ctx.fill();

            // Bioluminescent Crystal Cluster on select stalactites
            if (st.hasCrystal) {
                ctx.fillStyle = '#00f0ff';
                ctx.shadowColor = '#00f0ff';
                ctx.shadowBlur = 10;
                ctx.fillRect(drawSx + st.width * 0.4, st.length - 12, 4, 10);
                ctx.shadowBlur = 0;
                ctx.fillStyle = '#060a10';
            }
        }
        ctx.restore();
    }

    // Helper: Cavern Background Arches
    drawCavernArches(ctx, camX, h, color, speed) {
        ctx.save();
        const w = this.width;
        ctx.fillStyle = color;
        for (let i = 0; i < 12; i++) {
            const ax = ((i * 440) - camX * speed) % (w * 2.2);
            const drawAx = ax < -150 ? ax + w * 2.2 : ax;
            if (drawAx < -120 || drawAx > w + 120) continue;

            ctx.beginPath();
            ctx.rect(drawAx, 0, 75, h);
            ctx.rect(drawAx + 220, 0, 75, h);
            ctx.ellipse(drawAx + 147, 180, 110, 80, 0, Math.PI, 0);
            ctx.fill();
        }
        ctx.restore();
    }

    // Helper: Japanese Castle Keeps (Tenshu)
    drawCastleKeeps(ctx, camX, h, color, speed) {
        ctx.save();
        const w = this.width;
        ctx.fillStyle = color;
        for (let i = 0; i < 8; i++) {
            const kx = ((i * 580 + 120) - camX * speed) % (w * 2.2);
            const drawKx = kx < -200 ? kx + w * 2.2 : kx;
            if (drawKx < -180 || drawKx > w + 180) continue;

            const basePy = h * 0.72;
            // Stone base (Ishigaki)
            ctx.beginPath();
            ctx.moveTo(drawKx - 60, basePy);
            ctx.lineTo(drawKx - 45, basePy - 60);
            ctx.lineTo(drawKx + 45, basePy - 60);
            ctx.lineTo(drawKx + 60, basePy);
            ctx.closePath();
            ctx.fill();

            // 3-Tier Castle Roofs
            ctx.fillRect(drawKx - 40, basePy - 80, 80, 20);
            ctx.fillRect(drawKx - 30, basePy - 100, 60, 20);
            ctx.fillRect(drawKx - 20, basePy - 120, 40, 20);

            // Curved Eaves
            ctx.beginPath();
            ctx.moveTo(drawKx - 52, basePy - 76);
            ctx.quadraticCurveTo(drawKx, basePy - 84, drawKx + 52, basePy - 76);
            ctx.lineTo(drawKx + 46, basePy - 72);
            ctx.quadraticCurveTo(drawKx, basePy - 80, drawKx - 46, basePy - 72);
            ctx.fill();
        }
        ctx.restore();
    }

    // Helper: Draw decorative bamboo leaf clusters
    drawBambooLeaves(ctx, x, y, color, sway) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.translate(x, y);

        const leaves = [
            { angle: -0.4 + sway * 0.05, length: 34, w: 6 },
            { angle: 0.15 + sway * 0.06, length: 42, w: 7 },
            { angle: 0.7 + sway * 0.04, length: 30, w: 5.5 }
        ];

        for (let l of leaves) {
            ctx.save();
            ctx.rotate(l.angle);
            ctx.beginPath();
            ctx.ellipse(l.length * 0.5, 0, l.length * 0.5, l.w * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }

    // Volumetric Ground Mist & Rolling Fog Layers
    drawVolumetricFog(ctx, w, h) {
        ctx.save();
        let fogColor1 = 'rgba(75, 120, 95, ';
        let fogColor2 = 'rgba(20, 40, 30, ';
        if (this.currentBiome === 'crimson_fortress') {
            fogColor1 = 'rgba(140, 30, 45, ';
            fogColor2 = 'rgba(40, 8, 15, ';
        } else if (this.currentBiome === 'shadow_cavern') {
            fogColor1 = 'rgba(20, 70, 110, ';
            fogColor2 = 'rgba(5, 18, 30, ';
        } else if (this.currentBiome === 'iron_citadel') {
            fogColor1 = 'rgba(60, 60, 110, ';
            fogColor2 = 'rgba(15, 15, 35, ';
        } else if (this.currentBiome === 'demon_abyss') {
            fogColor1 = 'rgba(130, 15, 45, ';
            fogColor2 = 'rgba(30, 5, 15, ';
        }

        const fogWave1 = Math.sin(this.fogTimer) * 22;
        const fogGrad1 = ctx.createLinearGradient(0, h * 0.48, 0, h);
        fogGrad1.addColorStop(0, `${fogColor1}0)`);
        fogGrad1.addColorStop(0.5, `${fogColor1}0.26)`);
        fogGrad1.addColorStop(1, `${fogColor2}0.62)`);
        ctx.fillStyle = fogGrad1;
        ctx.fillRect(0, h * 0.46 + fogWave1, w, h * 0.54);
        ctx.restore();
    }

    // ========================================================
    // 2. DRAW PLATFORMS & ORGANIC TERRAIN WITH RIM LIGHTING
    // ========================================================
    drawPlatforms(ctx, platforms, camera) {
        ctx.save();
        const camX = camera.drawX;
        const camY = camera.drawY;
        const wind = Math.sin(this.windTimer) * 3;

        // Biome Rim Light Accent Color
        let rimColor = 'rgba(0, 229, 255, 0.45)';
        if (this.currentBiome === 'crimson_fortress') rimColor = 'rgba(255, 60, 40, 0.55)';
        else if (this.currentBiome === 'shadow_cavern') rimColor = 'rgba(0, 240, 255, 0.65)';
        else if (this.currentBiome === 'iron_citadel') rimColor = 'rgba(160, 180, 255, 0.55)';
        else if (this.currentBiome === 'demon_abyss') rimColor = 'rgba(255, 30, 70, 0.65)';

        for (let p of platforms) {
            const sx = p.x - camX;
            const sy = p.y - camY;

            // Viewport culling
            if (sx + p.w < -120 || sx > camera.width + 120 ||
                sy + p.h < -120 || sy > camera.height + 120) {
                continue;
            }

            if (p.type === 'ground') {
                // High-Contrast Japanese Ink Ground Silhouette
                ctx.fillStyle = '#060709';
                ctx.fillRect(sx, sy, p.w, p.h);

                // Rocky cliff side vertical stone fractures
                ctx.strokeStyle = '#12141a';
                ctx.lineWidth = 2;
                const crags = Math.floor(p.w / 60);
                for (let c = 0; c < crags; c++) {
                    const cx = sx + 25 + c * 60;
                    ctx.beginPath();
                    ctx.moveTo(cx, sy + 15);
                    ctx.lineTo(cx + 6, sy + 70);
                    ctx.lineTo(cx - 4, sy + 140);
                    ctx.stroke();
                }

                // 2.5D Atmospheric Top Rim Light (Edge Light)
                ctx.strokeStyle = rimColor;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(sx + p.w, sy);
                ctx.stroke();

                // Lush Swaying Grass blades along top edge
                ctx.fillStyle = '#060709';
                const blades = Math.floor(p.w / 12);
                for (let b = 0; b < blades; b++) {
                    const gx = sx + b * 12;
                    const h1 = 8 + (b % 5) * 3;
                    const lean = (b % 2 === 0 ? 3 : -2) + wind * 0.8;
                    ctx.beginPath();
                    ctx.moveTo(gx, sy);
                    ctx.quadraticCurveTo(gx + lean * 0.5, sy - h1 * 0.6, gx + lean, sy - h1);
                    ctx.lineTo(gx + 6, sy);
                    ctx.closePath();
                    ctx.fill();
                }

                // Hanging roots & moss clinging to cliff sides over chasms
                const roots = Math.min(8, Math.floor(p.w / 70));
                for (let r = 0; r < roots; r++) {
                    const rx = sx + 20 + r * 70;
                    const rLen = 45 + (r % 4) * 25;
                    ctx.fillStyle = '#060709';
                    ctx.beginPath();
                    ctx.moveTo(rx, sy + 20);
                    ctx.quadraticCurveTo(rx + (r % 2 === 0 ? 8 : -8), sy + rLen * 0.6, rx + 4, sy + rLen);
                    ctx.lineTo(rx + 8, sy + 20);
                    ctx.closePath();
                    ctx.fill();
                }

                // Environmental Silhouette Props (Jizo, Lanterns, Sprouts)
                this.drawGroundProps(ctx, sx, sy, p.w, p.x);

            } else if (p.type === 'tower' || p.type === 'tower_roof') {
                // Pagoda Watchtower with Japanese Tile Eaves & Glowing Shoji Screen
                ctx.fillStyle = '#0a0b0f';
                ctx.fillRect(sx, sy, p.w, p.h);

                // Top rim highlight
                ctx.strokeStyle = rimColor;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(sx + p.w, sy);
                ctx.stroke();

                // Japanese Curved Pagoda Eaves (Sorizori)
                ctx.beginPath();
                ctx.moveTo(sx - 16, sy + 2);
                ctx.quadraticCurveTo(sx + p.w * 0.5, sy - 14, sx + p.w + 16, sy + 2);
                ctx.lineTo(sx + p.w + 10, sy + 8);
                ctx.quadraticCurveTo(sx + p.w * 0.5, sy - 4, sx - 10, sy + 8);
                ctx.closePath();
                ctx.fill();

                // Decorative Ridge Tiles
                ctx.fillRect(sx - 18, sy - 4, 8, 8);
                ctx.fillRect(sx + p.w + 10, sy - 4, 8, 8);

                // Shoji Paper Screen Window with Warm Amber Light
                const winW = Math.min(36, p.w - 20);
                const winH = 24;
                const winX = sx + p.w * 0.5 - winW * 0.5;
                const winY = sy + p.h * 0.5 - winH * 0.5;

                if (p.h >= 24 && p.w >= 40) {
                    ctx.fillStyle = 'rgba(255, 175, 75, 0.4)';
                    ctx.fillRect(winX, winY, winW, winH);

                    ctx.strokeStyle = '#0a0b0f';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(winX, winY, winW, winH);
                    ctx.beginPath();
                    ctx.moveTo(winX + winW * 0.5, winY);
                    ctx.lineTo(winX + winW * 0.5, winY + winH);
                    ctx.moveTo(winX, winY + winH * 0.5);
                    ctx.lineTo(winX + winW, winY + winH * 0.5);
                    ctx.stroke();

                    // Register window light
                    this.addLight(p.x + p.w * 0.5, p.y + p.h * 0.5, 75, '#ffaa33', 0.6);
                }

                // Hanging Red Paper Lantern with Pendulum Physics
                const lanternX = sx + 14;
                const lanternY = sy + p.h + 8;
                this.drawHangingLantern(ctx, lanternX, lanternY, p.x + 14, p.y + p.h + 8);

            } else {
                // Wooden / Bamboo Suspension Bridge Platform
                ctx.fillStyle = '#0f1015';
                ctx.beginPath();
                ctx.roundRect(sx, sy, p.w, p.h, 5);
                ctx.fill();

                // Top rim highlight
                ctx.strokeStyle = rimColor;
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(sx + p.w, sy);
                ctx.stroke();

                // Bamboo Plank Joints
                ctx.strokeStyle = '#050608';
                ctx.lineWidth = 2.5;
                const planks = Math.floor(p.w / 22);
                for (let pl = 1; pl < planks; pl++) {
                    ctx.beginPath();
                    ctx.moveTo(sx + pl * 22, sy);
                    ctx.lineTo(sx + pl * 22, sy + p.h);
                    ctx.stroke();
                }

                // Hemp Rope lashings on both ends
                ctx.strokeStyle = '#5a4628';
                ctx.lineWidth = 3;
                ctx.strokeRect(sx + 4, sy + 1, 8, p.h - 2);
                ctx.strokeRect(sx + p.w - 12, sy + 1, 8, p.h - 2);

                // Hanging Catenary Support Ropes
                ctx.strokeStyle = '#22232a';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(sx + 8, sy + p.h);
                ctx.quadraticCurveTo(sx + 2, sy + p.h + 20, sx + 4, sy + p.h + 38);
                ctx.moveTo(sx + p.w - 8, sy + p.h);
                ctx.quadraticCurveTo(sx + p.w - 2, sy + p.h + 20, sx + p.w - 4, sy + p.h + 38);
                ctx.stroke();

                // Fluttering white paper prayer talisman (Shide)
                const talismanWave = Math.sin(this.windTimer * 2) * 5;
                ctx.fillStyle = 'rgba(235, 230, 215, 0.75)';
                ctx.beginPath();
                ctx.moveTo(sx + p.w * 0.5, sy + p.h);
                ctx.lineTo(sx + p.w * 0.5 + 4 + talismanWave, sy + p.h + 16);
                ctx.lineTo(sx + p.w * 0.5 + talismanWave, sy + p.h + 24);
                ctx.lineTo(sx + p.w * 0.5 - 4 + talismanWave, sy + p.h + 16);
                ctx.closePath();
                ctx.fill();
            }
        }
        ctx.restore();
    }

    // Helper: Draw authentic Japanese ground props
    drawGroundProps(ctx, sx, sy, pw, worldX) {
        for (let gp of this.groundProps) {
            if (gp.worldX >= worldX && gp.worldX <= worldX + pw - 40) {
                const px = sx + (gp.worldX - worldX);
                const py = sy;

                if (gp.type === 'jizo') {
                    // Ancient Stone Jizo Statue
                    ctx.fillStyle = '#060709';
                    ctx.beginPath();
                    ctx.arc(px + 8, py - 18, 6, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillRect(px + 4, py - 12, 8, 12);
                    // Red bib
                    ctx.fillStyle = '#b8141b';
                    ctx.beginPath();
                    ctx.arc(px + 8, py - 12, 4.5, 0, Math.PI);
                    ctx.fill();

                } else if (gp.type === 'lantern') {
                    // Weathered Stone Toro Lantern with dynamic warm light
                    ctx.fillStyle = '#060709';
                    ctx.fillRect(px + 6, py - 22, 6, 22);
                    ctx.fillRect(px + 2, py - 26, 14, 5);
                    // Glowing lamp core
                    ctx.fillStyle = '#ffaa33';
                    ctx.fillRect(px + 6, py - 25, 6, 3);
                    // Cap roof
                    ctx.fillStyle = '#060709';
                    ctx.beginPath();
                    ctx.moveTo(px, py - 26);
                    ctx.lineTo(px + 9, py - 32);
                    ctx.lineTo(px + 18, py - 26);
                    ctx.closePath();
                    ctx.fill();

                    // Register lantern light in dynamic light engine
                    this.addLight(gp.worldX + 9, py - 24, 85, '#ffaa33', 0.75, 0.1);

                } else if (gp.type === 'sprout') {
                    // Young bamboo sprout
                    ctx.fillStyle = '#060709';
                    ctx.beginPath();
                    ctx.moveTo(px, py);
                    ctx.lineTo(px + 4, py - 16);
                    ctx.lineTo(px + 8, py);
                    ctx.closePath();
                    ctx.fill();
                }
            }
        }
    }

    // Japanese Red Hanging Paper Lantern with Pendulum Physics
    drawHangingLantern(ctx, x, y, worldX, worldY) {
        ctx.save();
        const swing = Math.sin(this.windTimer * 1.8 + worldX * 0.05) * 0.14;

        ctx.translate(x, y - 10);
        ctx.rotate(swing);

        // Rope
        ctx.strokeStyle = '#282828';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 10);
        ctx.stroke();

        // Lantern Body
        const flicker = Math.sin(this.lampFlicker) * 0.12 + 0.88;
        ctx.fillStyle = '#d41922';
        ctx.beginPath();
        ctx.ellipse(0, 20, 8, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Black Caps
        ctx.fillStyle = '#090a0d';
        ctx.fillRect(-6, 8, 12, 3);
        ctx.fillRect(-6, 29, 12, 3);

        // Hanging Tassel
        ctx.strokeStyle = '#d41922';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 32);
        ctx.lineTo(0, 42);
        ctx.stroke();

        ctx.restore();

        // Register lantern light
        this.addLight(worldX, worldY + 10, 110 * flicker, '#ff3322', 0.85, 0.12);
    }

    // ========================================================
    // 3. DYNAMIC 2D LIGHTING ENGINE (Ambient Darkness + Light Halos)
    // ========================================================
    drawLighting(ctx, camera) {
        if (this.graphicsQuality === 'low') return;

        const w = this.width;
        const h = this.height;
        const camX = camera.drawX;
        const camY = camera.drawY;

        // Ambient Darkness Tint based on Biome
        let ambientColor = 'rgba(4, 10, 8, 0.42)'; // Bamboo grove
        if (this.currentBiome === 'crimson_fortress') ambientColor = 'rgba(16, 4, 8, 0.48)';
        else if (this.currentBiome === 'shadow_cavern') ambientColor = 'rgba(2, 4, 8, 0.62)';
        else if (this.currentBiome === 'iron_citadel') ambientColor = 'rgba(5, 5, 16, 0.50)';
        else if (this.currentBiome === 'demon_abyss') ambientColor = 'rgba(10, 2, 7, 0.54)';

        // Lightning lifts the darkness for a moment
        if (this.lightningActive && this.lightningAlpha > 0) {
            ambientColor = `rgba(2, 2, 8, ${Math.max(0.05, 0.50 - this.lightningAlpha * 0.45)})`;
        }

        const lCtx = this.lightCtx;
        const ls = this.lightScale;
        lCtx.setTransform(ls, 0, 0, ls, 0, 0);
        lCtx.globalCompositeOperation = 'source-over';
        lCtx.globalAlpha = 1;
        lCtx.clearRect(0, 0, w, h);

        // 1. Fill darkness buffer
        lCtx.fillStyle = ambientColor;
        lCtx.fillRect(0, 0, w, h);

        // 2. Cut out light holes with 'destination-out'
        lCtx.globalCompositeOperation = 'destination-out';
        const visible = [];

        for (const l of this.lights) {
            const lx = l.x - camX;
            const ly = l.y - camY;

            // Viewport culling
            if (lx < -l.radius || lx > w + l.radius || ly < -l.radius || ly > h + l.radius) continue;

            // Each light flickers on its own phase instead of all pulsing in sync
            const phase = l.x * 0.013 + l.y * 0.007;
            const rad = l.radius * (1 + (l.flicker ? Math.sin(this.lampFlicker + phase) * l.flicker : 0));
            if (rad <= 0) continue;
            visible.push({ l, lx, ly });

            if (l.isCone) {
                // Directional cone
                lCtx.save();
                lCtx.translate(lx, ly);
                const baseAngle = Math.atan2(l.dirY, l.dirX);
                const grad = lCtx.createRadialGradient(0, 0, 5, 0, 0, rad);
                grad.addColorStop(0, `rgba(0, 0, 0, ${l.intensity})`);
                grad.addColorStop(0.7, `rgba(0, 0, 0, ${l.intensity * 0.4})`);
                grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                lCtx.fillStyle = grad;
                lCtx.beginPath();
                lCtx.moveTo(0, 0);
                lCtx.arc(0, 0, rad, baseAngle - l.coneAngle * 0.5, baseAngle + l.coneAngle * 0.5);
                lCtx.closePath();
                lCtx.fill();
                lCtx.restore();
            } else {
                lCtx.globalAlpha = Math.min(1, l.intensity);
                lCtx.drawImage(this.lightMaskSprite, lx - rad, ly - rad, rad * 2, rad * 2);
            }
        }
        lCtx.globalAlpha = 1;
        lCtx.globalCompositeOperation = 'source-over';

        // 3. Blit (upscaled) darkness mask to game canvas
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(this.lightCanvas, 0, 0, w, h);

        // 4. Additive Colored Bloom Halos
        if (this.graphicsQuality === 'ultra' || this.graphicsQuality === 'high') {
            ctx.globalCompositeOperation = 'screen';
            for (const { l, lx, ly } of visible) {
                if (!l.bloom) continue;
                const rad = l.radius * 0.65;
                ctx.drawImage(this.getBloomSprite(l.color), lx - rad, ly - rad, rad * 2, rad * 2);
            }
        }

        // 5. Lightning also washes over the foreground, not just the sky
        if (this.lightningActive && this.lightningAlpha > 0) {
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = 1;
            ctx.fillStyle = `rgba(190, 205, 255, ${this.lightningAlpha * 0.22})`;
            ctx.fillRect(0, 0, w, h);
        }
        ctx.restore();
    }

    // ========================================================
    // 4. DRAW DYNAMIC WEATHER FX (Rain, Lightning, Ripples, Embers)
    // ========================================================
    drawWeather(ctx, camera) {
        if (this.graphicsQuality === 'low') return;

        const w = this.width;
        const h = this.height;

        if (this.currentBiome === 'iron_citadel') {
            // Driving Thunderstorm Rain
            ctx.save();
            const windShift = Math.sin(this.windTimer * 0.5) * 4;
            ctx.strokeStyle = `rgba(215, 235, 255, ${0.45 + (this.lightningActive ? this.lightningAlpha * 0.4 : 0)})`;

            for (let r of this.rainDrops) {
                ctx.lineWidth = r.thickness;
                ctx.beginPath();
                ctx.moveTo(r.x, r.y);
                ctx.lineTo(r.x - (4 + windShift * 0.5), r.y + r.length);
                ctx.stroke();
            }
            ctx.restore();

        } else if (this.currentBiome === 'crimson_fortress' || this.currentBiome === 'demon_abyss') {
            // Swirling Volcanic Embers
            ctx.save();
            for (let e of this.embers) {
                const sx = Math.round(e.x - camera.drawX);
                const sy = Math.round(e.y - camera.drawY);
                if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;

                ctx.globalAlpha = Math.max(0, e.alpha);
                ctx.fillStyle = e.color;
                ctx.beginPath();
                ctx.arc(sx, sy, e.radius, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

        } else if (this.currentBiome === 'shadow_cavern') {
            // Bioluminescent Spores in Cavern
            ctx.save();
            for (let sp of this.caveSpores) {
                const sx = Math.round(sp.x - camera.drawX);
                const sy = Math.round(sp.y - camera.drawY);
                if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;

                const pulse = Math.sin(sp.pulse) * 0.35 + 0.65;
                ctx.globalAlpha = pulse;
                ctx.fillStyle = sp.color;
                ctx.beginPath();
                ctx.arc(sx, sy, sp.radius, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    // ========================================================
    // 5. CINEMATIC FOREGROUND BAMBOO (Fast 3D Parallax Pass)
    // ========================================================
    drawForeground(ctx, camera) {
        if (this.currentBiome === 'shadow_cavern') return; // no bamboo inside caverns

        ctx.save();
        const w = this.width;
        const h = this.height;
        const pFgSpeed = 1.18; // Moves faster than player for dramatic 3D depth!

        ctx.fillStyle = '#030406';
        for (let fb of this.fgBamboo) {
            const bx = fb.x - (camera.drawX * pFgSpeed);
            if (bx < -80 || bx > w + 80) continue;

            // Giant stalk in near view
            ctx.beginPath();
            ctx.rect(bx, -40, fb.thickness, h + 80);
            ctx.fill();

            // Joints
            ctx.fillStyle = '#000000';
            for (let j = 1; j <= fb.nodes; j++) {
                const nodeY = (h / fb.nodes) * j;
                ctx.fillRect(bx - 4, nodeY, fb.thickness + 8, 6);
            }

            // Foreground leaves dipping into view
            ctx.fillStyle = '#030406';
            const leafY = (fb.nodes * 40) % (h * 0.4);
            const dir = fb.side === 'left' ? 1 : -1;
            ctx.beginPath();
            ctx.ellipse(bx + dir * 40, leafY, 60, 16, dir * 0.2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    // ========================================================
    // 6. POST-PROCESSING VIGNETTE & JAPANESE INK-WASH GRADING
    // ========================================================
    drawPostProcessing(ctx) {
        ctx.save();
        const w = this.width;
        const h = this.height;

        // Cinematic Vignette around screen border
        const vigGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.32, w * 0.5, h * 0.5, w * 0.74);
        vigGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vigGrad.addColorStop(0.65, 'rgba(0, 0, 0, 0.20)');
        vigGrad.addColorStop(1, 'rgba(3, 5, 4, 0.85)');
        ctx.fillStyle = vigGrad;
        ctx.fillRect(0, 0, w, h);

        // Subtle Japanese Washi Paper Accent Borders (Letterbox framing)
        ctx.fillStyle = 'rgba(5, 7, 6, 0.55)';
        ctx.fillRect(0, 0, w, 6);
        ctx.fillRect(0, h - 6, w, 6);

        ctx.restore();
    }
}

window.WorldRenderer = WorldRenderer;
