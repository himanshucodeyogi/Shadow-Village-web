// ==========================================
// TRAPS & HAZARDS
// ==========================================

// 1. Static Spike Trap
class SpikeTrap {
    constructor(x, y, w = 60, h = 18) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
    }

    update(player) {
        if (player.dead || player.invincibleTimer > 0) return;
        if (player.x < this.x + this.w && player.x + player.width > this.x &&
            player.y + player.height > this.y + 6 && player.y < this.y + this.h) {
            player.takeDamage(1, true);
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.fillStyle = '#0a0a0f';
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 1;

        const count = Math.max(2, Math.floor(this.w / 12));
        const step = this.w / count;

        for (let i = 0; i < count; i++) {
            ctx.beginPath();
            ctx.moveTo(sx + i * step, sy + this.h);
            ctx.lineTo(sx + i * step + step / 2, sy);
            ctx.lineTo(sx + (i + 1) * step, sy + this.h);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Blood/Ink stain on tips
            ctx.fillStyle = '#8b0c16';
            ctx.beginPath();
            ctx.moveTo(sx + i * step + step * 0.3, sy + 6);
            ctx.lineTo(sx + i * step + step / 2, sy);
            ctx.lineTo(sx + i * step + step * 0.7, sy + 6);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#0a0a0f';
        }

        ctx.restore();
    }
}

// 2. Swinging Spiked Ball (Pendulum Physics)
class SwingingBall {
    constructor(anchorX, anchorY, length = 160, maxAngle = Math.PI / 3, speed = 2.2) {
        this.anchorX = anchorX;
        this.anchorY = anchorY;
        this.length = length;
        this.maxAngle = maxAngle;
        this.speed = speed;
        this.time = Math.random() * 10;
        this.ballRadius = 22;

        this.ballX = anchorX;
        this.ballY = anchorY + length;
    }

    update(dt, player) {
        this.time += dt * this.speed;
        const angle = Math.sin(this.time) * this.maxAngle;

        this.ballX = this.anchorX + Math.sin(angle) * this.length;
        this.ballY = this.anchorY + Math.cos(angle) * this.length;

        if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
            const dist = Math.hypot(
                (player.x + player.width / 2) - this.ballX,
                (player.y + player.height / 2) - this.ballY
            );
            if (dist < this.ballRadius + 14) {
                player.takeDamage(1);
            }
        }
    }

    draw(ctx, camera) {
        const sax = this.anchorX - camera.drawX;
        const say = this.anchorY - camera.drawY;
        const sbx = this.ballX - camera.drawX;
        const sby = this.ballY - camera.drawY;

        ctx.save();
        // Heavy Cast-Iron Chain with Oval Links
        ctx.strokeStyle = '#2b2b32';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sax, say);
        ctx.lineTo(sbx, sby);
        ctx.stroke();

        // Iron Anchor Ring
        ctx.fillStyle = '#16161c';
        ctx.beginPath();
        ctx.arc(sax, say, 7, 0, Math.PI * 2);
        ctx.fill();

        // Menacing Spiked Iron Flail Ball
        ctx.translate(sbx, sby);
        ctx.fillStyle = '#08080c';
        ctx.beginPath();
        ctx.arc(0, 0, this.ballRadius, 0, Math.PI * 2);
        ctx.fill();

        // Metallic reflection highlight
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-5, -5, this.ballRadius * 0.6, Math.PI * 0.8, Math.PI * 1.6);
        ctx.stroke();

        // 8 Wicked Cast-Iron Spikes
        const spikes = 8;
        ctx.fillStyle = '#08080c';
        for (let i = 0; i < spikes; i++) {
            const a = (i * Math.PI * 2) / spikes + this.time * 0.5;
            const r1 = this.ballRadius;
            const r2 = this.ballRadius + 12;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a - 0.22) * r1, Math.sin(a - 0.22) * r1);
            ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
            ctx.lineTo(Math.cos(a + 0.22) * r1, Math.sin(a + 0.22) * r1);
            ctx.closePath();
            ctx.fill();
        }

        ctx.restore();
    }
}

// 3. Retracting Spear Floor Trap
class SpearTrap {
    constructor(x, y, w = 50) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.state = 'RETRACTED';
        this.timer = Math.random() * 2;
        this.cycle = 3.0;
        this.extended = false;
    }

    update(dt, player) {
        this.timer += dt;
        const phase = this.timer % this.cycle;

        if (phase < 1.6) {
            this.state = 'RETRACTED';
            this.extended = false;
        } else if (phase < 2.0) {
            this.state = 'WARNING';
            this.extended = false;
            // Shaking warning dust
            if (Math.random() < 0.25) {
                window.Particles.spawnDust(this.x + Math.random() * this.w, this.y, 1);
            }
        } else {
            this.state = 'EXTENDED';
            this.extended = true;
        }

        if (this.extended && !player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
            if (player.x < this.x + this.w && player.x + player.width > this.x &&
                player.y + player.height > this.y - 34 && player.y < this.y) {
                player.takeDamage(1);
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        // Heavy Iron Grate Floor Plate
        ctx.fillStyle = '#1c1c22';
        ctx.fillRect(sx, sy - 4, this.w, 6);

        if (this.state === 'EXTENDED' || this.state === 'WARNING') {
            const spearH = this.state === 'EXTENDED' ? 38 : 10;
            ctx.fillStyle = '#c5ccd4';
            ctx.strokeStyle = '#111';
            ctx.lineWidth = 1;

            const count = Math.max(2, Math.floor(this.w / 14));
            const step = this.w / count;

            for (let i = 0; i < count; i++) {
                const px = sx + i * step + step / 2;
                ctx.beginPath();
                ctx.moveTo(px - 3.5, sy - 4);
                ctx.lineTo(px, sy - 4 - spearH);
                ctx.lineTo(px + 3.5, sy - 4);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Poisonous/Blood tip
                ctx.fillStyle = '#8b0c16';
                ctx.beginPath();
                ctx.moveTo(px - 1.5, sy - 4 - spearH + 8);
                ctx.lineTo(px, sy - 4 - spearH);
                ctx.lineTo(px + 1.5, sy - 4 - spearH + 8);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#c5ccd4';
            }
        }

        ctx.restore();
    }
}

// 4. Breakable Ancient Vase / Pot
class BreakablePot {
    constructor(x, y, reward = 'coin') {
        this.x = x;
        this.y = y;
        this.width = 24;
        this.height = 30;
        this.broken = false;
        this.reward = reward;
    }

    hit() {
        if (this.broken) return;
        this.broken = true;
        window.AudioMgr.playClick();
        window.Particles.spawnDust(this.x + 12, this.y + 15, 1);
        window.Particles.spawnPotShards(this.x + 12, this.y + 15, 10);

        if (this.reward === 'coin') {
            window.AudioMgr.playCoin();
            if (window.onCoinCollected) window.onCoinCollected(1);
            window.Particles.spawnSparkle(this.x + 12, this.y + 15, '#ffd700', 12);
            window.Particles.spawnFloatingText('+1 COIN', this.x + 12, this.y - 10, '#ffd700');
        } else {
            window.AudioMgr.playGem();
            if (window.onGemCollected) window.onGemCollected(1);
            window.Particles.spawnSparkle(this.x + 12, this.y + 15, '#00f0ff', 16);
            window.Particles.spawnFloatingText('+1 GEM', this.x + 12, this.y - 10, '#00f0ff');
        }
    }

    draw(ctx, camera) {
        if (this.broken) return;
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx + 12, sy + 15);

        // Ancient Terracotta Jar
        ctx.fillStyle = '#784323';
        ctx.strokeStyle = '#442211';
        ctx.lineWidth = 2.2;

        ctx.beginPath();
        ctx.ellipse(0, 2, 11, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rim Neck
        ctx.fillStyle = '#593018';
        ctx.fillRect(-7, -13, 14, 4);

        // Tied Hemp Cord
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-9, -4);
        ctx.lineTo(9, -4);
        ctx.stroke();

        ctx.restore();
    }
}

// ==========================================
// COLLECTIBLES & CHECKPOINTS
// ==========================================

// 1. 3D Rotating Gold Coin
class Coin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.collected = false;
        this.bobTimer = Math.random() * Math.PI * 2;
    }

    update(dt, player) {
        if (this.collected) return;
        this.bobTimer += dt * 4.2;

        if (Math.abs((player.x + player.width / 2) - (this.x + 10)) < 24 &&
            Math.abs((player.y + player.height / 2) - (this.y + 10)) < 30) {
            this.collected = true;
            window.AudioMgr.playCoin();
            window.Particles.spawnSparkle(this.x + 10, this.y + 10, '#ffd700', 14);
            window.Particles.spawnFloatingText('+1 COIN', this.x + 10, this.y - 12, '#ffd700', 16);
            if (window.onCoinCollected) window.onCoinCollected(1);
        }
    }

    draw(ctx, camera) {
        if (this.collected) return;
        if (window.Game && window.Game.renderer && window.Game.renderer.addLight) {
            window.Game.renderer.addLight(this.x + 10, this.y + 10, 45, '#ffd700', 0.4);
        }
        const sx = this.x - camera.drawX;
        const sy = this.y + Math.sin(this.bobTimer) * 4.5 - camera.drawY;

        ctx.save();
        ctx.translate(sx + 10, sy + 10);
        const spin = Math.cos(this.bobTimer);

        // Golden Aura Bloom
        ctx.shadowColor = '#ffe066';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#fdb813';

        ctx.beginPath();
        ctx.ellipse(0, 0, Math.max(1, Math.abs(spin) * 10), 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Outer rim
        ctx.strokeStyle = '#e09800';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Ancient Square Mon Coin Hole
        ctx.fillStyle = '#6b4300';
        ctx.shadowBlur = 0;
        ctx.fillRect(-2.5 * Math.abs(spin), -2.5, 5 * Math.abs(spin), 5);

        ctx.restore();
    }
}

// 2. Faceted Cyan Gem Diamond
class Gem {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.collected = false;
        this.bobTimer = Math.random() * Math.PI * 2;
        this.glintTimer = Math.random() * 2.4;
    }

    // Soft cyan halo shared by all gems (built once)
    static getHaloSprite() {
        if (!Gem.haloSprite) {
            const c = document.createElement('canvas');
            c.width = c.height = 64;
            const g = c.getContext('2d');
            const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
            grad.addColorStop(0, 'rgba(160, 250, 255, 0.9)');
            grad.addColorStop(0.35, 'rgba(0, 220, 255, 0.45)');
            grad.addColorStop(1, 'rgba(0, 180, 255, 0)');
            g.fillStyle = grad;
            g.fillRect(0, 0, 64, 64);
            Gem.haloSprite = c;
        }
        return Gem.haloSprite;
    }

    update(dt, player) {
        if (this.collected) return;
        this.bobTimer += dt * 3.6;
        this.glintTimer += dt;

        if (Math.abs((player.x + player.width / 2) - (this.x + 12)) < 26 &&
            Math.abs((player.y + player.height / 2) - (this.y + 12)) < 32) {
            this.collected = true;
            window.AudioMgr.playGem();
            window.Particles.spawnSparkle(this.x + 12, this.y + 12, '#00f0ff', 20);
            window.Particles.spawnFloatingText('+1 GEM', this.x + 12, this.y - 14, '#00f0ff', 18);
            if (window.onGemCollected) window.onGemCollected(1);
        }
    }

    draw(ctx, camera) {
        if (this.collected) return;
        const bob = Math.sin(this.bobTimer) * 5.5;
        const pulse = 0.5 + 0.5 * Math.sin(this.bobTimer * 1.7);
        const renderer = window.Game && window.Game.renderer;
        const fancy = !renderer || renderer.graphicsQuality === 'ultra' || renderer.graphicsQuality === 'high';

        // Light follows the bobbing gem and breathes with it. No bloom: the gem draws its own
        // halo, and a bloom pass on top would wash out the facets.
        if (renderer && renderer.addLight) {
            renderer.addLight(this.x + 12, this.y + 12 + bob, 62 + pulse * 10, '#00e5ff', 0.55 + pulse * 0.15,
                0, false, 1, 0, 0, false);
        }

        const sx = this.x - camera.drawX;
        const sy = this.y + bob - camera.drawY;

        ctx.save();
        ctx.translate(sx + 12, sy + 12);

        // Halo
        const haloSize = 46 + pulse * 8;
        ctx.globalAlpha = 0.35 + pulse * 0.25;
        ctx.drawImage(Gem.getHaloSprite(), -haloSize / 2, -haloSize / 2, haloSize, haloSize);
        ctx.globalAlpha = 1;

        const outline = () => {
            ctx.beginPath();
            ctx.moveTo(0, -12);
            ctx.lineTo(11, -2);
            ctx.lineTo(0, 12);
            ctx.lineTo(-11, -2);
            ctx.closePath();
        };
        const facet = (pts, color) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(pts[0], pts[1]);
            for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
            ctx.closePath();
            ctx.fill();
        };

        // Glow silhouette (shadowBlur is expensive, so only on high/ultra)
        if (fancy) {
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 10 + pulse * 8;
        }
        ctx.fillStyle = '#18d6f2';
        outline();
        ctx.fill();
        ctx.shadowBlur = 0;

        // Facets: light from top-left
        facet([0, -12, -11, -2, 0, -2], '#b8fdff');   // crown left
        facet([0, -12, 11, -2, 0, -2], '#2fd4ee');    // crown right
        facet([-11, -2, 0, 12, 0, -2], '#0b98c4');    // pavilion left
        facet([11, -2, 0, 12, 0, -2], '#075d8f');     // pavilion right

        // Table highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.moveTo(-1, -10);
        ctx.lineTo(-7, -3);
        ctx.lineTo(-1, -3);
        ctx.closePath();
        ctx.fill();

        // Edge outline
        ctx.strokeStyle = 'rgba(220, 255, 255, 0.7)';
        ctx.lineWidth = 1;
        outline();
        ctx.stroke();

        // Glint sweeping across the gem every 2.4s
        const cycle = this.glintTimer % 2.4;
        if (cycle < 0.45) {
            const t = cycle / 0.45;
            ctx.save();
            outline();
            ctx.clip();
            ctx.rotate(0.6);
            ctx.fillStyle = `rgba(255, 255, 255, ${0.75 * Math.sin(t * Math.PI)})`;
            ctx.fillRect(-18 + t * 36, -16, 4, 32);
            ctx.restore();
        }

        // Four-point twinkle right after the glint
        if (cycle > 0.3 && cycle < 0.75) {
            const s = Math.sin(((cycle - 0.3) / 0.45) * Math.PI) * 7;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(7, -9 - s);
            ctx.lineTo(8, -10);
            ctx.lineTo(7 + s, -9);
            ctx.lineTo(8, -8);
            ctx.lineTo(7, -9 + s);
            ctx.lineTo(6, -8);
            ctx.lineTo(7 - s, -9);
            ctx.lineTo(6, -10);
            ctx.closePath();
            ctx.fill();
        }

        ctx.restore();
    }
}

// 3. Secret Ancient Makimono Parchment Scroll
class SecretScroll {
    constructor(x, y, index) {
        this.x = x;
        this.y = y;
        this.index = index;
        this.collected = false;
        this.bobTimer = Math.random() * Math.PI * 2;
    }

    update(dt, player) {
        if (this.collected) return;
        this.bobTimer += dt * 3.2;

        if (Math.abs((player.x + player.width / 2) - (this.x + 16)) < 30 &&
            Math.abs((player.y + player.height / 2) - (this.y + 16)) < 36) {
            this.collected = true;
            window.AudioMgr.playScroll();
            window.Particles.spawnSparkle(this.x + 16, this.y + 16, '#ffd700', 30);
            window.Particles.spawnFloatingText('📜 SCROLL FOUND!', this.x + 16, this.y - 20, '#ffd700', 22);
            if (window.onScrollCollected) window.onScrollCollected(this.index);
        }
    }

    draw(ctx, camera) {
        if (this.collected) return;
        if (window.Game && window.Game.renderer && window.Game.renderer.addLight) {
            window.Game.renderer.addLight(this.x + 16, this.y + 16, 65, '#ffd700', 0.6);
        }
        const sx = this.x - camera.drawX;
        const sy = this.y + Math.sin(this.bobTimer) * 6 - camera.drawY;

        ctx.save();
        ctx.translate(sx + 16, sy + 16);

        // Radiant Golden Holy Aura
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 18;

        // Ancient Parchment Paper
        ctx.fillStyle = '#f7eed8';
        ctx.beginPath();
        ctx.roundRect(-13, -16, 26, 32, 4);
        ctx.fill();

        // Wooden roller rods with gold ends
        ctx.fillStyle = '#5a3414';
        ctx.fillRect(-17, -19, 34, 4.5);
        ctx.fillRect(-17, 14, 34, 4.5);
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(-18, -19, 3, 4.5);
        ctx.fillRect(15, -19, 3, 4.5);
        ctx.fillRect(-18, 14, 3, 4.5);
        ctx.fillRect(15, 14, 3, 4.5);

        // Crimson Silk Ribbon & Wax Seal
        ctx.fillStyle = '#c51d27';
        ctx.fillRect(-13, -2, 26, 4.5);
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

// 4. Checkpoint (Jizo Stone Lantern with Mystical Spirit Flame)
class Checkpoint {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.active = false;
        this.flameTimer = 0;
    }

    update(dt, player) {
        this.flameTimer += dt * 4;
        if (!this.active) {
            if (Math.abs((player.x + player.width / 2) - (this.x + 20)) < 38 &&
                Math.abs((player.y + player.height / 2) - (this.y + 30)) < 48) {
                this.active = true;
                player.checkpointX = this.x;
                player.checkpointY = this.y - 10;
                if (window.onCheckpointReached) window.onCheckpointReached(this);
                window.AudioMgr.playCheckpoint();
                window.Particles.spawnSparkle(this.x + 20, this.y, '#00e5ff', 28);
                window.Particles.spawnFloatingText('CHECKPOINT', this.x + 20, this.y - 28, '#00e5ff', 18);
            }
        } else {
            // Emit ambient blue spirit embers
            if (Math.random() < 0.45) {
                window.Particles.spawnTorchFlame(this.x + 20, this.y - 12);
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        // Ancient Stone Kasuga Lantern Base
        ctx.fillStyle = '#16171d';
        ctx.fillRect(sx + 14, sy + 14, 12, 38);
        ctx.fillRect(sx + 6, sy + 48, 28, 6);
        ctx.fillRect(sx + 4, sy + 8, 32, 6);

        // Curved Japanese Stone Roof
        ctx.beginPath();
        ctx.moveTo(sx + 20, sy - 9);
        ctx.quadraticCurveTo(sx + 38, sy + 2, sx + 42, sy + 8);
        ctx.lineTo(sx - 2, sy + 8);
        ctx.quadraticCurveTo(sx + 2, sy + 2, sx + 20, sy - 9);
        ctx.closePath();
        ctx.fill();

        // Mystical Kitsunebi (Blue Spirit Flame)
        if (this.active) {
            if (window.Game && window.Game.renderer && window.Game.renderer.addLight) {
                window.Game.renderer.addLight(this.x + 20, this.y - 2, 115, '#00e5ff', 0.9, 0.15);
            }

            const flicker = Math.sin(this.flameTimer) * 2;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 24;

            // Outer cyan flame
            ctx.fillStyle = '#00e5ff';
            ctx.beginPath();
            ctx.ellipse(sx + 20, sy - 2 + flicker * 0.4, 8, 13 + flicker, 0, 0, Math.PI * 2);
            ctx.fill();

            // Inner pure white soul core
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(sx + 20, sy - 1, 4, 8, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}

// 5. Grand Exit Shrine (Sacred Torii Gate & Swirling Ink Vortex)
class ExitShrine {
    constructor(x, y, locked = false) {
        this.x = x;
        this.y = y;
        this.width = 76;
        this.height = 96;
        this.completed = false;
        this.glowTimer = 0;
        this.locked = locked;
    }

    update(dt, player) {
        this.glowTimer += dt * 3.2;
        if (this.completed || this.locked) return;

        if (Math.abs((player.x + player.width / 2) - (this.x + this.width / 2)) < 38 &&
            Math.abs((player.y + player.height / 2) - (this.y + this.height / 2)) < 52) {
            this.completed = true;
            window.AudioMgr.playVictory();
            window.Particles.spawnSparkle(this.x + this.width / 2, this.y + 40, '#ffd700', 40);
            window.Particles.spawnFloatingText('STAGE CLEARED!', this.x + this.width / 2, this.y - 20, '#ffd700', 24);
            if (window.onLevelComplete) window.onLevelComplete();
        }
    }

    draw(ctx, camera) {
        if (window.Game && window.Game.renderer && window.Game.renderer.addLight) {
            window.Game.renderer.addLight(this.x + this.width / 2, this.y + 40, 160, this.locked ? '#ff0033' : '#ffd700', 0.9);
        }

        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        // Grand Crimson Torii Gate
        ctx.fillStyle = '#101117';

        // Two vertical pillars
        ctx.fillRect(sx + 8, sy + 14, 12, 78);
        ctx.fillRect(sx + 56, sy + 14, 12, 78);

        // Upper curved Kasagi beam with gold tips
        ctx.beginPath();
        ctx.moveTo(sx - 8, sy + 10);
        ctx.quadraticCurveTo(sx + 38, sy + 15, sx + 84, sy + 10);
        ctx.lineTo(sx + 82, sy + 1);
        ctx.quadraticCurveTo(sx + 38, sy + 6, sx - 6, sy + 1);
        ctx.closePath();
        ctx.fill();

        // Gold beam caps
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(sx - 8, sy + 2, 6, 8);
        ctx.fillRect(sx + 78, sy + 2, 6, 8);

        // Lower beam (Nuki)
        ctx.fillStyle = '#101117';
        ctx.fillRect(sx + 4, sy + 24, 68, 8);

        // Sacred Shimenawa Rope hanging across
        ctx.strokeStyle = '#c49a45';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(sx + 12, sy + 26);
        ctx.quadraticCurveTo(sx + 38, sy + 32, sx + 64, sy + 26);
        ctx.stroke();

        if (this.locked) {
            // Sealed demonic gate barrier
            const redGlow = Math.sin(this.glowTimer) * 0.2 + 0.8;
            ctx.shadowColor = '#ff0033';
            ctx.shadowBlur = 24 * redGlow;
            ctx.fillStyle = `rgba(180, 10, 30, ${0.45 * redGlow})`;

            ctx.beginPath();
            ctx.ellipse(sx + 38, sy + 58, 20, 32, 0, 0, Math.PI * 2);
            ctx.fill();

            // Seal Kanji (封印 = Sealed)
            ctx.fillStyle = '#ff2244';
            ctx.font = '900 16px "Noto Serif JP", serif';
            ctx.textAlign = 'center';
            ctx.fillText('封印', sx + 38, sy + 64);
        } else {
            // Mystical Portal Ink Vortex Swirl
            const glow = Math.sin(this.glowTimer) * 0.2 + 0.8;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 28 * glow;
            ctx.fillStyle = `rgba(0, 240, 255, ${0.45 * glow})`;

            ctx.beginPath();
            ctx.ellipse(sx + 38, sy + 58, 20, 32, 0, 0, Math.PI * 2);
            ctx.fill();

            // Inner glowing core
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            ctx.beginPath();
            ctx.ellipse(sx + 38, sy + 58, 8, 16, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}

window.SpikeTrap = SpikeTrap;
window.SwingingBall = SwingingBall;
window.SpearTrap = SpearTrap;
window.BreakablePot = BreakablePot;
window.Coin = Coin;
window.Gem = Gem;
window.SecretScroll = SecretScroll;
window.Checkpoint = Checkpoint;
window.ExitShrine = ExitShrine;
