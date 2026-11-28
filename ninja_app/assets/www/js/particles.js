// ==========================================
// NINJA ARASHI - Advanced FX & Sumi-e Ink Engine (v7.0)
// Japanese Calligraphy Slashes, Fatal Strike Kanji Flashes,
// Neon Eye-Trail Ribbons, Dynamic Shockwaves & Sakura Gales
// ==========================================

class ParticleSystem {
    constructor() {
        this.particles = [];
        this.ghostTrails = [];
        this.ambientPetals = [];
        this.fireflies = [];
        this.slashArcs = [];
        this.shockwaves = [];
        this.floatingTexts = [];
        this.kanjiFlashes = [];
        this.ripples = [];
        this.graphicsQuality = 'ultra'; // 'ultra', 'high', 'medium', 'low'

        this.initAtmosphere();
    }

    setQuality(quality) {
        if (['ultra', 'high', 'medium', 'low'].includes(quality)) {
            this.graphicsQuality = quality;
        }
    }

    initAtmosphere() {
        // Drifting Japanese Sakura petals and bamboo willow leaves
        this.ambientPetals = [];
        for (let i = 0; i < 55; i++) {
            const isSakura = Math.random() > 0.45;
            this.ambientPetals.push({
                x: Math.random() * 4500,
                y: Math.random() * 800,
                vx: -0.6 - Math.random() * 1.2,
                vy: 0.35 + Math.random() * 0.7,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.08,
                flip: Math.random() * Math.PI * 2,
                flipSpeed: 0.03 + Math.random() * 0.04,
                size: isSakura ? 4.5 + Math.random() * 4.5 : 3.5 + Math.random() * 5.5,
                color: isSakura ? (Math.random() > 0.5 ? '#e84d63' : '#ff758f') : (Math.random() > 0.5 ? '#244834' : '#3a684b'),
                isSakura: isSakura,
                sway: Math.random() * Math.PI * 2,
                swaySpeed: 0.02 + Math.random() * 0.025
            });
        }

        // Floating mystic fireflies / spirit orbs
        this.fireflies = [];
        for (let i = 0; i < 28; i++) {
            this.fireflies.push({
                x: Math.random() * 4500,
                y: 150 + Math.random() * 500,
                baseY: 150 + Math.random() * 500,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.3,
                time: Math.random() * 10,
                pulseSpeed: 1.5 + Math.random() * 2,
                size: 2.2 + Math.random() * 2.2,
                color: Math.random() > 0.35 ? '#00f0ff' : '#ffe066'
            });
        }
    }

    // Spawn Fatal Strike Japanese Kanji Flash Watermark ("斬" - Zan, "滅" - Metsu, "影" - Kage)
    spawnFatalKanji(x, y, kanji = '斬', color = '#00f0ff') {
        if (this.graphicsQuality === 'low') return;
        this.kanjiFlashes.push({
            x, y,
            kanji: kanji,
            color: color,
            alpha: 1.0,
            scale: 0.55,
            targetScale: 1.6,
            decay: 0.038
        });

        // Also trigger dramatic shockwave ring
        this.spawnShockwave(x, y, 55, color);
    }

    // Spawn Japanese Sumi-e Calligraphy Brush Sword Slash
    spawnSlashArc(x, y, facing, length = 75, angle = 0, color = '#00f0ff') {
        this.slashArcs.push({
            x, y, facing, length, angle,
            color,
            alpha: 1.0,
            decay: 0.11,
            scale: 0.55,
            width: 13,
            inkSpots: [
                { offset: 0.2, r: 3.5 },
                { offset: 0.5, r: 5.0 },
                { offset: 0.75, r: 3.0 }
            ]
        });
    }

    // Spawn rich ink splatter and blood droplets upon enemy defeat
    spawnInkSplatter(x, y, count = 28) {
        const actualCount = this.graphicsQuality === 'low' ? 12 : count;
        for (let i = 0; i < actualCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 8.5;
            const isCrimson = Math.random() > 0.4;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2.5,
                radius: 2.5 + Math.random() * 6.5,
                color: isCrimson ? (Math.random() > 0.5 ? '#b80c1d' : '#e6192e') : '#08080a',
                alpha: 1.0,
                decay: 0.014 + Math.random() * 0.018,
                gravity: 0.22,
                isInk: true
            });
        }
    }

    // Spawn sparks during Katana Dash Slash
    spawnDashSparks(x, y, dir) {
        for (let i = 0; i < 22; i++) {
            const angle = (dir > 0 ? Math.PI : 0) + (Math.random() - 0.5) * 1.8;
            const speed = 4 + Math.random() * 11;
            this.particles.push({
                x: x + (Math.random() - 0.5) * 24,
                y: y + (Math.random() - 0.5) * 30,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.0,
                radius: 1.8 + Math.random() * 3.2,
                color: Math.random() > 0.3 ? '#00f0ff' : '#ffffff',
                alpha: 1.0,
                decay: 0.035 + Math.random() * 0.035,
                gravity: 0.06,
                glow: true
            });
        }
    }

    // Ghost trail for Katana Dash
    spawnGhostTrail(x, y, width, height, facing, alpha = 0.75, color = '#00e5ff') {
        this.ghostTrails.push({
            x, y, width, height, facing,
            alpha: alpha,
            decay: 0.075,
            color: color
        });
    }

    // Shockwave ring for double jump, landing impact, and explosions
    spawnShockwave(x, y, maxRadius = 45, color = 'rgba(0, 240, 255, 0.8)') {
        this.shockwaves.push({
            x, y,
            radius: 4,
            maxRadius: maxRadius,
            growth: (maxRadius - 4) * 0.12,
            color: color,
            alpha: 1.0,
            decay: 0.055
        });
    }

    // Smoke puff for disguise / landing
    spawnSmokePuff(x, y, count = 20, tint = '#dcdcdc') {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.6 + Math.random() * 4.2;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.2,
                radius: 5 + Math.random() * 11,
                color: tint,
                alpha: 0.85,
                decay: 0.02 + Math.random() * 0.025,
                gravity: -0.015,
                isSmoke: true
            });
        }
    }

    // Shards when breakable pot/urn is shattered
    spawnPotShards(x, y, count = 8) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 6;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2.5,
                radius: 3 + Math.random() * 4,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.3,
                color: Math.random() > 0.5 ? '#7c4827' : '#573017',
                alpha: 1.0,
                decay: 0.018,
                gravity: 0.28,
                isShard: true
            });
        }
    }

    // Friction sparks when ninja slides down vertical walls
    spawnWallSparks(x, y, dir = 1) {
        for (let i = 0; i < 4; i++) {
            this.particles.push({
                x: x,
                y: y + (Math.random() - 0.5) * 12,
                vx: dir * (1.5 + Math.random() * 3.5),
                vy: -Math.random() * 3.0,
                radius: 1.5 + Math.random() * 1.5,
                color: Math.random() > 0.4 ? '#ffcc00' : '#ffffff',
                alpha: 1.0,
                decay: 0.08,
                gravity: 0.2,
                glow: true,
                isStar: Math.random() > 0.5
            });
        }
    }

    // Glowing sparks when Cross-Fire Shuriken flies or clashes
    spawnCrossFireSparks(x, y, dir = 1) {
        for (let i = 0; i < 6; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: -dir * (2 + Math.random() * 3),
                vy: (Math.random() - 0.5) * 2.5,
                radius: 1.8 + Math.random() * 2,
                color: Math.random() > 0.5 ? '#00f0ff' : '#e6faff',
                alpha: 1.0,
                decay: 0.06,
                gravity: 0.04,
                glow: true,
                isStar: true
            });
        }
    }

    // Footstep & landing dust
    spawnDust(x, y, dir = 1) {
        for (let i = 0; i < 6; i++) {
            this.particles.push({
                x: x + (Math.random() - 0.5) * 14,
                y: y + 2,
                vx: -dir * (0.6 + Math.random() * 2.2),
                vy: -0.4 - Math.random() * 1.2,
                radius: 2.5 + Math.random() * 4,
                color: 'rgba(160, 175, 170, 0.5)',
                alpha: 0.7,
                decay: 0.045,
                gravity: 0.025
            });
        }
    }

    // Sparkle for coin or gem pickup
    spawnSparkle(x, y, color = '#ffd700', count = 16) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 5.5;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: 2.2 + Math.random() * 3.8,
                color: color,
                alpha: 1.0,
                decay: 0.028 + Math.random() * 0.022,
                gravity: 0.07,
                glow: true,
                isStar: Math.random() > 0.4
            });
        }
    }

    // Blue spirit flame torch embers
    spawnTorchFlame(x, y) {
        this.particles.push({
            x: x + (Math.random() - 0.5) * 10,
            y: y,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -1.4 - Math.random() * 1.6,
            radius: 2.2 + Math.random() * 4.0,
            color: Math.random() > 0.3 ? '#00f0ff' : '#4f9fff',
            alpha: 0.9,
            decay: 0.038,
            gravity: -0.06,
            glow: true
        });
    }

    // Dynamic Ninja Aura & Movement Trails
    spawnNinjaTrail(x, y, type = 'shadow') {
        if (type === 'flame') {
            this.particles.push({
                x: x + (Math.random() - 0.5) * 12,
                y: y + (Math.random() - 0.5) * 8,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -1.2 - Math.random() * 2.2,
                radius: 2.2 + Math.random() * 4.2,
                color: Math.random() > 0.4 ? '#ff3700' : '#ffea00',
                alpha: 0.85,
                decay: 0.05,
                gravity: -0.04,
                glow: true
            });
        } else if (type === 'lightning') {
            this.particles.push({
                x: x + (Math.random() - 0.5) * 10,
                y: y + (Math.random() - 0.5) * 8,
                vx: (Math.random() - 0.5) * 2.5,
                vy: (Math.random() - 0.5) * 2.5,
                radius: 1.8 + Math.random() * 3.0,
                color: Math.random() > 0.4 ? '#ffea00' : '#00f0ff',
                alpha: 0.95,
                decay: 0.07,
                gravity: 0,
                glow: true,
                isStar: true
            });
        } else if (type === 'poison') {
            this.particles.push({
                x: x + (Math.random() - 0.5) * 14,
                y: y + (Math.random() - 0.5) * 10,
                vx: (Math.random() - 0.5) * 0.8,
                vy: -0.8 - Math.random() * 1.5,
                radius: 2.8 + Math.random() * 4.5,
                color: Math.random() > 0.4 ? '#00ff66' : '#107a38',
                alpha: 0.8,
                decay: 0.04,
                gravity: -0.02,
                glow: true
            });
        } else if (type === 'titan') {
            this.particles.push({
                x: x + (Math.random() - 0.5) * 14,
                y: y + 2,
                vx: (Math.random() - 0.5) * 2.0,
                vy: -0.5 - Math.random() * 1.8,
                radius: 2.5 + Math.random() * 4.0,
                color: Math.random() > 0.5 ? '#d4af37' : '#ffd700',
                alpha: 0.8,
                decay: 0.045,
                gravity: 0.04,
                glow: true
            });
        } else if (type === 'void') {
            this.particles.push({
                x: x + (Math.random() - 0.5) * 14,
                y: y + (Math.random() - 0.5) * 12,
                vx: (Math.random() - 0.5) * 1.8,
                vy: -1.0 - Math.random() * 2.0,
                radius: 2.4 + Math.random() * 4.5,
                color: Math.random() > 0.5 ? '#c850ff' : '#00f0ff',
                alpha: 0.9,
                decay: 0.045,
                gravity: -0.03,
                glow: true,
                isStar: Math.random() > 0.5
            });
        } else {
            // Shadow default
            if (Math.random() < 0.3) {
                this.particles.push({
                    x: x + (Math.random() - 0.5) * 8,
                    y: y,
                    vx: (Math.random() - 0.5) * 0.8,
                    vy: -0.6 - Math.random() * 1.2,
                    radius: 2.0 + Math.random() * 3.0,
                    color: '#00f0ff',
                    alpha: 0.6,
                    decay: 0.05,
                    gravity: 0,
                    glow: true
                });
            }
        }
    }

    // Demonic flame & shadow smoke aura for Boss Orochi
    spawnBossDarkFlame(x, y, isEnraged = false) {
        const colors = isEnraged
            ? ['#ff0055', '#bf00ff', '#ff3300', '#220033']
            : ['#9d00ff', '#6600cc', '#ff1a40', '#0a0014'];
        const col = colors[Math.floor(Math.random() * colors.length)];
        this.particles.push({
            x: x + (Math.random() - 0.5) * 44,
            y: y + (Math.random() - 0.5) * 24,
            vx: (Math.random() - 0.5) * 2.0,
            vy: -2.0 - Math.random() * 3.0,
            radius: 3.5 + Math.random() * 7.5,
            color: col,
            alpha: 0.95,
            decay: 0.042,
            gravity: -0.06,
            glow: true
        });
    }

    // Burning hellfire embers on the ground from meteor swords / cursed slashes
    spawnHellfireSparks(x, y, count = 14) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.5 + Math.random() * 4.5;
            this.particles.push({
                x: x + (Math.random() - 0.5) * 28,
                y: y + (Math.random() - 0.5) * 12,
                vx: Math.cos(angle) * speed,
                vy: -Math.abs(Math.sin(angle)) * speed - 1.2,
                radius: 2.2 + Math.random() * 4.2,
                color: Math.random() > 0.4 ? '#ff1a35' : (Math.random() > 0.5 ? '#ffaa00' : '#9900ff'),
                alpha: 1.0,
                decay: 0.025 + Math.random() * 0.025,
                gravity: -0.04,
                glow: true
            });
        }
    }

    // Thunder lightning sparks when blood swords crash
    spawnThunderStrike(x, y) {
        for (let i = 0; i < 20; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 3 + Math.random() * 8;
            this.particles.push({
                x: x + (Math.random() - 0.5) * 16,
                y: y + (Math.random() - 0.5) * 20,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2,
                radius: 1.8 + Math.random() * 3.5,
                color: Math.random() > 0.3 ? '#ffffff' : '#bf00ff',
                alpha: 1.0,
                decay: 0.05 + Math.random() * 0.04,
                gravity: 0.02,
                glow: true,
                isStar: true
            });
        }
    }

    // Swirling dark ink cyclone particles for Shadow Tornado
    spawnWindVortex(x, y, radius = 55) {
        for (let i = 0; i < 8; i++) {
            const a = Math.random() * Math.PI * 2;
            const r = Math.random() * radius;
            this.particles.push({
                x: x + Math.cos(a) * r,
                y: y + Math.sin(a) * r * 0.5,
                vx: -Math.sin(a) * (3 + Math.random() * 5),
                vy: -2 - Math.random() * 3,
                radius: 2.5 + Math.random() * 5,
                color: Math.random() > 0.5 ? '#110022' : '#ff0055',
                alpha: 0.85,
                decay: 0.045,
                gravity: -0.03,
                glow: true
            });
        }
    }

    // Shadow clone ink puff on creation or destruction
    spawnCloneBurst(x, y) {
        for (let i = 0; i < 22; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.2 + Math.random() * 5.5;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.5,
                radius: 4 + Math.random() * 8,
                color: Math.random() > 0.35 ? '#0d001a' : '#ff1a40',
                alpha: 0.9,
                decay: 0.03,
                gravity: -0.02,
                isSmoke: true
            });
        }
    }

    // Floating combat/score text popup
    spawnFloatingText(text, x, y, color = '#ffd700', size = 18) {
        this.floatingTexts.push({
            text: text,
            x: x,
            y: y,
            vy: -1.6,
            color: color,
            alpha: 1.0,
            decay: 0.022,
            size: size
        });
    }

    update(dt, camera) {
        // Prevent particle memory bloat
        if (this.particles.length > 160) this.particles.splice(0, this.particles.length - 160);
        if (this.ghostTrails.length > 12) this.ghostTrails.splice(0, this.ghostTrails.length - 12);
        if (this.shockwaves.length > 10) this.shockwaves.splice(0, this.shockwaves.length - 10);
        if (this.slashArcs.length > 10) this.slashArcs.splice(0, this.slashArcs.length - 10);
        if (this.kanjiFlashes.length > 6) this.kanjiFlashes.splice(0, this.kanjiFlashes.length - 6);

        // 1. Update general particles (in-place compaction: O(n) instead of O(n^2) splices)
        let alive = 0;
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.gravity) p.vy += p.gravity;
            if (p.isSmoke) p.radius += 0.45;
            if (p.isShard) p.rot += p.rotSpeed;
            p.alpha -= p.decay;

            if (p.alpha > 0) this.particles[alive++] = p;
        }
        this.particles.length = alive;

        // 2. Update shockwaves
        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
            const sw = this.shockwaves[i];
            sw.radius += (sw.maxRadius - sw.radius) * 0.18;
            sw.alpha -= sw.decay;
            if (sw.alpha <= 0 || sw.radius >= sw.maxRadius - 1) {
                this.shockwaves.splice(i, 1);
            }
        }

        // 3. Update slash arcs
        for (let i = this.slashArcs.length - 1; i >= 0; i--) {
            const s = this.slashArcs[i];
            s.scale += 0.08;
            s.alpha -= s.decay;
            if (s.alpha <= 0) {
                this.slashArcs.splice(i, 1);
            }
        }

        // 4. Update ghost trails
        for (let i = this.ghostTrails.length - 1; i >= 0; i--) {
            const g = this.ghostTrails[i];
            g.alpha -= g.decay;
            if (g.alpha <= 0) {
                this.ghostTrails.splice(i, 1);
            }
        }

        // 5. Update Fatal Kanji Flashes
        for (let i = this.kanjiFlashes.length - 1; i >= 0; i--) {
            const k = this.kanjiFlashes[i];
            k.scale += (k.targetScale - k.scale) * 0.14;
            k.alpha -= k.decay;
            if (k.alpha <= 0) {
                this.kanjiFlashes.splice(i, 1);
            }
        }

        // 6. Update floating combat texts
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y += ft.vy;
            ft.vy *= 0.95;
            ft.alpha -= ft.decay;
            if (ft.alpha <= 0) {
                this.floatingTexts.splice(i, 1);
            }
        }

        // 7. Update fireflies
        for (let ff of this.fireflies) {
            ff.time += dt * ff.pulseSpeed;
            ff.x += ff.vx + Math.sin(ff.time * 0.8) * 0.6;
            ff.y = ff.baseY + Math.cos(ff.time * 0.6) * 16;
        }

        // 8. Update ambient petals & leaves
        const camLeft = camera.x - 300;
        const camRight = camera.x + camera.width + 300;
        const camTop = camera.y - 150;
        const camBottom = camera.y + camera.height + 150;

        for (let p of this.ambientPetals) {
            p.sway += p.swaySpeed;
            p.x += p.vx + Math.sin(p.sway) * 0.6;
            p.y += p.vy;
            p.rot += p.rotSpeed;
            p.flip += p.flipSpeed;

            if (p.x < camLeft) p.x = camRight;
            if (p.x > camRight) p.x = camLeft;
            if (p.y > camBottom) {
                p.y = camTop;
                p.x = camLeft + Math.random() * (camRight - camLeft);
            }
        }
    }

    draw(ctx, camera) {
        // 1. Draw Shockwave rings
        if (this.shockwaves.length > 0) {
            ctx.save();
            ctx.lineWidth = 3;
            for (let sw of this.shockwaves) {
                const sx = Math.round(sw.x - camera.drawX);
                const sy = Math.round(sw.y - camera.drawY);
                ctx.globalAlpha = Math.max(0, sw.alpha);
                ctx.strokeStyle = sw.color;
                ctx.beginPath();
                ctx.ellipse(sx, sy, sw.radius, sw.radius * 0.55, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.restore();
        }

        // 2. Draw Fatal Strike Calligraphy Kanji Flashes ("斬" / "滅" / "影")
        if (this.kanjiFlashes.length > 0) {
            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            for (let k of this.kanjiFlashes) {
                const sx = Math.round(k.x - camera.drawX);
                const sy = Math.round(k.y - camera.drawY);

                ctx.save();
                ctx.translate(sx, sy);
                ctx.scale(k.scale, k.scale);
                ctx.globalAlpha = Math.max(0, k.alpha);

                // Giant ink splatter background behind Kanji
                ctx.fillStyle = 'rgba(8, 8, 12, 0.72)';
                ctx.beginPath();
                ctx.arc(0, 0, 42, 0, Math.PI * 2);
                ctx.fill();

                // Luminous Neon Glow
                ctx.font = "900 64px 'Cinzel', 'Noto Serif JP', serif";
                ctx.fillStyle = k.color;
                ctx.shadowColor = k.color;
                ctx.shadowBlur = 24;
                ctx.fillText(k.kanji, 0, 0);

                // Crisp White Inner Core
                ctx.shadowBlur = 0;
                ctx.fillStyle = '#ffffff';
                ctx.fillText(k.kanji, 0, 0);

                ctx.restore();
            }
            ctx.restore();
        }

        // 3. Draw ghost trails (shadow dash silhouettes)
        if (this.ghostTrails.length > 0) {
            ctx.save();
            for (let g of this.ghostTrails) {
                ctx.globalAlpha = Math.max(0, g.alpha * 0.65);
                ctx.fillStyle = g.color || '#00f0ff';
                const screenX = Math.round(g.x - camera.drawX);
                const screenY = Math.round(g.y - camera.drawY);

                ctx.save();
                ctx.translate(screenX + g.width / 2, screenY + g.height / 2);
                ctx.scale(g.facing, 1);
                ctx.beginPath();
                ctx.ellipse(0, 0, g.width * 0.42, g.height * 0.46, 0, 0, Math.PI * 2);
                ctx.fill();

                // Head silhouette
                ctx.beginPath();
                ctx.arc(0, -g.height * 0.35, 12, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
            ctx.restore();
        }

        // 4. Draw Japanese Sumi-e Calligraphy Brush Sword Slash Arcs
        if (this.slashArcs.length > 0) {
            ctx.save();
            for (let sa of this.slashArcs) {
                const sx = Math.round(sa.x - camera.drawX);
                const sy = Math.round(sa.y - camera.drawY);
                ctx.save();
                ctx.globalAlpha = Math.max(0, sa.alpha);
                ctx.translate(sx, sy);
                ctx.scale(sa.facing * sa.scale, sa.scale);
                ctx.rotate(sa.angle);

                const arcLen = sa.length;
                const belly = sa.width || 12;

                // 1) Outer Sumi-e Ink Brush Silhouette Contour
                ctx.fillStyle = '#06070a';
                ctx.beginPath();
                ctx.moveTo(0, -arcLen);
                // Outer curve to tip
                ctx.quadraticCurveTo(belly * 2.2, 0, 0, arcLen);
                // Return inner blade edge curve
                ctx.quadraticCurveTo(belly * 0.5, 0, 0, -arcLen);
                ctx.closePath();
                ctx.fill();

                // 2) Radiant Elemental Neon Aura
                ctx.strokeStyle = sa.color;
                ctx.lineWidth = 4.5;
                ctx.beginPath();
                ctx.arc(0, 0, arcLen, -Math.PI / 3, Math.PI / 3, false);
                ctx.stroke();

                // 3) Razor-White Blade Edge Core
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.arc(0, 0, arcLen, -Math.PI / 3.8, Math.PI / 3.8, false);
                ctx.stroke();

                // 4) Ink Splatter droplets spinning off the edge
                ctx.fillStyle = sa.color;
                for (let isp of sa.inkSpots) {
                    const spotAngle = -Math.PI / 4 + isp.offset * (Math.PI / 2);
                    const spotDist = arcLen + 10;
                    ctx.beginPath();
                    ctx.arc(Math.cos(spotAngle) * spotDist, Math.sin(spotAngle) * spotDist, isp.r, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.restore();
            }
            ctx.restore();
        }

        // 5. Draw active particles (sparks, dust, ink, smoke, shards)
        if (this.particles.length > 0) {
            ctx.save();
            for (let p of this.particles) {
                const screenX = Math.round(p.x - camera.drawX);
                const screenY = Math.round(p.y - camera.drawY);

                if (screenX < -40 || screenX > camera.width + 40 || screenY < -40 || screenY > camera.height + 40) {
                    continue;
                }

                ctx.fillStyle = p.color;

                if (p.isShard) {
                    ctx.save();
                    ctx.globalAlpha = Math.max(0, p.alpha);
                    ctx.translate(screenX, screenY);
                    ctx.rotate(p.rot);
                    ctx.beginPath();
                    ctx.moveTo(-p.radius, -p.radius * 0.6);
                    ctx.lineTo(p.radius * 0.8, -p.radius * 0.8);
                    ctx.lineTo(p.radius, p.radius * 0.7);
                    ctx.closePath();
                    ctx.fill();
                    ctx.restore();
                } else if (p.isStar) {
                    ctx.save();
                    ctx.globalAlpha = Math.max(0, p.alpha);
                    ctx.translate(screenX, screenY);
                    ctx.beginPath();
                    const r = p.radius * 1.5;
                    ctx.moveTo(0, -r);
                    ctx.lineTo(r * 0.25, 0);
                    ctx.lineTo(r, 0);
                    ctx.lineTo(r * 0.25, r * 0.25);
                    ctx.lineTo(0, r);
                    ctx.lineTo(-r * 0.25, r * 0.25);
                    ctx.lineTo(-r, 0);
                    ctx.lineTo(-r * 0.25, -r * 0.25);
                    ctx.closePath();
                    ctx.fill();
                    ctx.restore();
                } else {
                    if (p.glow) {
                        ctx.globalAlpha = Math.max(0, p.alpha * 0.35);
                        ctx.beginPath();
                        ctx.arc(screenX, screenY, Math.max(1, p.radius * 2.2), 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.globalAlpha = Math.max(0, p.alpha);
                    ctx.beginPath();
                    ctx.arc(screenX, screenY, Math.max(0.5, p.radius), 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            ctx.restore();
        }

        // 6. Draw glowing fireflies / spirit orbs
        if (this.fireflies.length > 0) {
            ctx.save();
            for (let ff of this.fireflies) {
                const screenX = Math.round(ff.x - camera.drawX);
                const screenY = Math.round(ff.y - camera.drawY);

                if (screenX < -30 || screenX > camera.width + 30 || screenY < -30 || screenY > camera.height + 30) {
                    continue;
                }

                const pulse = Math.sin(ff.time) * 0.35 + 0.65;
                ctx.globalAlpha = pulse * 0.35;
                ctx.fillStyle = ff.color;
                ctx.beginPath();
                ctx.arc(screenX, screenY, ff.size * 3.2, 0, Math.PI * 2);
                ctx.fill();

                ctx.globalAlpha = pulse;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(screenX, screenY, Math.max(0.8, ff.size * 0.75), 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        // 7. Draw ambient Sakura petals & bamboo leaves
        if (this.ambientPetals.length > 0) {
            ctx.save();
            for (let p of this.ambientPetals) {
                const screenX = Math.round(p.x - camera.drawX);
                const screenY = Math.round(p.y - camera.drawY);

                if (screenX < -30 || screenX > camera.width + 30 || screenY < -30 || screenY > camera.height + 30) {
                    continue;
                }

                ctx.save();
                ctx.translate(screenX, screenY);
                ctx.rotate(p.rot);
                const flipScale = Math.sin(p.flip);
                ctx.scale(1, flipScale);

                ctx.fillStyle = p.color;
                if (p.isSakura) {
                    ctx.beginPath();
                    ctx.moveTo(0, -p.size);
                    ctx.quadraticCurveTo(p.size * 0.9, -p.size * 0.4, p.size * 0.6, p.size);
                    ctx.quadraticCurveTo(0, p.size * 0.6, -p.size * 0.6, p.size);
                    ctx.quadraticCurveTo(-p.size * 0.9, -p.size * 0.4, 0, -p.size);
                    ctx.closePath();
                    ctx.fill();
                } else {
                    ctx.beginPath();
                    ctx.ellipse(0, 0, p.size * 1.3, p.size * 0.4, 0, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            }
            ctx.restore();
        }

        // 8. Draw floating combat & notification texts
        if (this.floatingTexts.length > 0) {
            ctx.save();
            ctx.font = "900 16px 'Cinzel', 'Noto Serif JP', sans-serif";
            ctx.textAlign = 'center';
            for (let ft of this.floatingTexts) {
                const screenX = Math.round(ft.x - camera.drawX);
                const screenY = Math.round(ft.y - camera.drawY);

                ctx.globalAlpha = Math.max(0, ft.alpha);
                if (ft.size && ft.size !== 16) {
                    ctx.font = `900 ${ft.size}px 'Cinzel', 'Noto Serif JP', sans-serif`;
                }

                ctx.strokeStyle = '#050807';
                ctx.lineWidth = 2.5;
                ctx.strokeText(ft.text, screenX, screenY);

                ctx.fillStyle = ft.color;
                ctx.fillText(ft.text, screenX, screenY);
            }
            ctx.restore();
        }
    }
}

window.Particles = new ParticleSystem();
