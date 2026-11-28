// ==========================================
// LEVEL 10 SUPER BOSS: RYUJIN - THE BLOOD DRAGON EMPEROR (血龍帝 竜神)
// ==========================================

// 1. Dragon Blood Wave (Fast crimson crescent projectile)
class DragonBloodWave {
    constructor(x, y, facing, speed = 10.5, vy = 0) {
        this.x = x;
        this.y = y;
        this.facing = facing;
        this.speed = speed;
        this.vy = vy;
        this.width = 36;
        this.height = 46;
        this.life = 2.4;
        this.dead = false;
        this.animTimer = 0;
    }

    update(dt, player, platforms) {
        this.life -= dt;
        this.animTimer += dt * 16;
        if (this.life <= 0) {
            this.dead = true;
            return;
        }

        this.x += this.facing * this.speed;
        this.y += this.vy;

        if (window.Particles && Math.random() < 0.6) {
            window.Particles.spawnHellfireSparks(this.x + this.width / 2, this.y + this.height / 2, 2);
        }

        // Damage Player
        if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
            if (player.x + player.width > this.x && player.x < this.x + this.width &&
                player.y + player.height > this.y && player.y < this.y + this.height) {
                player.takeDamage(26);
                this.dead = true;
                if (window.Particles) {
                    window.Particles.spawnInkSplatter(this.x, this.y + this.height / 2, 16);
                }
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx + this.width / 2, sy + this.height / 2);
        ctx.scale(this.facing, 1);

        ctx.shadowColor = '#ff0033';
        ctx.shadowBlur = 18;

        // Outer Blood Crescent
        ctx.fillStyle = '#ff0033';
        ctx.beginPath();
        ctx.arc(0, 0, 22, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.quadraticCurveTo(8, 0, 0, -20);
        ctx.closePath();
        ctx.fill();

        // Inner Molten White/Gold Core
        ctx.fillStyle = '#fff0f5';
        ctx.beginPath();
        ctx.arc(4, 0, 14, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.quadraticCurveTo(8, 0, 4, -12);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }
}

// 2. Dragon Flame Beam (Continuous horizontal fiery dragon breath laser)
class DragonFlameBeam {
    constructor(x, y, facing, length = 1100) {
        this.x = x;
        this.y = y - 18;
        this.facing = facing;
        this.length = length;
        this.height = 42;
        this.warningTimer = 0.42; // Telegraph red target laser
        this.activeTimer = 0.65;  // Unleashes devastating stream
        this.dead = false;
        this.animTimer = 0;
        this.hasFiredSfx = false;
    }

    update(dt, player) {
        this.animTimer += dt * 20;

        if (this.warningTimer > 0) {
            this.warningTimer -= dt;
            if (this.warningTimer <= 0 && !this.hasFiredSfx) {
                this.hasFiredSfx = true;
                if (window.AudioMgr) window.AudioMgr.playFlameErupt();
                if (window.Camera) window.Camera.addTrauma(0.55);
            }
            return;
        }

        this.activeTimer -= dt;
        if (this.activeTimer <= 0) {
            this.dead = true;
            return;
        }

        // Damage Player during active firing
        const startX = this.facing > 0 ? this.x : this.x - this.length;
        const endX = this.facing > 0 ? this.x + this.length : this.x;

        if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
            if (player.x + player.width > startX && player.x < endX &&
                player.y + player.height > this.y && player.y < this.y + this.height) {
                player.takeDamage(34);
                if (window.Particles && Math.random() < 0.5) {
                    window.Particles.spawnHellfireSparks(player.x + player.width / 2, player.y + player.height / 2, 8);
                }
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;
        const startX = this.facing > 0 ? sx : sx - this.length;
        const drawLen = this.length;

        ctx.save();
        if (this.warningTimer > 0) {
            // Telegraph red targeting beam with pulsating dashed laser
            ctx.strokeStyle = `rgba(255, 0, 50, ${0.4 + (Math.sin(Date.now() * 0.03) + 1) * 0.3})`;
            ctx.lineWidth = 3;
            ctx.setLineDash([12, 8]);
            ctx.beginPath();
            ctx.moveTo(sx, sy + this.height / 2);
            ctx.lineTo(this.facing > 0 ? sx + drawLen : sx - drawLen, sy + this.height / 2);
            ctx.stroke();
            ctx.setLineDash([]);
        } else {
            // Devastating Dragon Flame Beam
            ctx.shadowColor = '#ff2200';
            ctx.shadowBlur = 25;

            // Outer blazing core
            const beamGrad = ctx.createLinearGradient(0, sy, 0, sy + this.height);
            beamGrad.addColorStop(0, '#ff1a00');
            beamGrad.addColorStop(0.5, '#ffffff');
            beamGrad.addColorStop(1, '#ff3300');

            ctx.fillStyle = beamGrad;
            ctx.fillRect(startX, sy, drawLen, this.height);

            // Energy tendrils
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let i = 0; i < drawLen; i += 60) {
                const py = sy + this.height / 2 + Math.sin(this.animTimer + i * 0.1) * 12;
                if (i === 0) ctx.moveTo(startX, py);
                else ctx.lineTo(startX + i, py);
            }
            ctx.stroke();
        }
        ctx.restore();
    }
}

// 3. Dragon Meteor (Blazing dragon blade summoned from heavens)
class DragonMeteor {
    constructor(targetX, groundY) {
        this.x = targetX - 16;
        this.y = -180;
        this.groundY = groundY;
        this.width = 32;
        this.height = 70;
        this.vy = 20;
        this.warningTimer = 0.45;
        this.dead = false;
        this.hasImpacted = false;
        this.animTimer = 0;
    }

    update(dt, player, platforms) {
        if (this.warningTimer > 0) {
            this.warningTimer -= dt;
            return;
        }

        this.animTimer += dt * 10;
        this.y += this.vy;

        if (window.Particles && Math.random() < 0.7) {
            window.Particles.spawnHellfireSparks(this.x + this.width / 2, this.y + this.height, 3);
        }

        // Impact on ground
        if (this.y + this.height >= this.groundY && !this.hasImpacted) {
            this.hasImpacted = true;
            this.dead = true;
            if (window.AudioMgr) window.AudioMgr.playBossSlam();
            if (window.Camera) window.Camera.addTrauma(0.5);
            if (window.Particles) {
                window.Particles.spawnShockwave(this.x + this.width / 2, this.groundY, 75, '#ff0044');
                window.Particles.spawnHellfireSparks(this.x + this.width / 2, this.groundY, 20);
            }

            // Explosion AoE Damage
            if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                const distToExplosion = Math.abs((player.x + player.width / 2) - (this.x + this.width / 2));
                if (distToExplosion < 75 && Math.abs(player.y - this.groundY) < 70) {
                    player.takeDamage(30);
                }
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;
        const sGroundY = this.groundY - camera.drawY;

        // Ground Warning Rune
        if (this.warningTimer > 0 || !this.hasImpacted) {
            ctx.save();
            const pulse = (Math.sin(Date.now() * 0.02) + 1) * 0.5;
            ctx.fillStyle = `rgba(255, 0, 50, ${0.35 + pulse * 0.45})`;
            ctx.shadowColor = '#ff0033';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.ellipse(sx + this.width / 2, sGroundY, 32, 10, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        if (this.warningTimer > 0 || this.hasImpacted) return;

        // Falling Flaming Katana
        ctx.save();
        ctx.translate(sx + this.width / 2, sy + this.height / 2);
        ctx.shadowColor = '#ff2200';
        ctx.shadowBlur = 18;

        // Blade
        ctx.fillStyle = '#ff1a40';
        ctx.beginPath();
        ctx.moveTo(0, 35);
        ctx.lineTo(-7, -20);
        ctx.lineTo(7, -20);
        ctx.closePath();
        ctx.fill();

        // Glowing center
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, 30);
        ctx.lineTo(-3, -15);
        ctx.lineTo(3, -15);
        ctx.closePath();
        ctx.fill();

        // Hilt
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(-10, -24, 20, 5);
        ctx.fillStyle = '#111';
        ctx.fillRect(-4, -36, 8, 12);

        ctx.restore();
    }
}

// 4. Dragon Void Vortex (Abyssal black hole that pulls the player)
class DragonVoidVortex {
    constructor(x, y, duration = 4.2) {
        this.x = x;
        this.y = y;
        this.duration = duration;
        this.radius = 48;
        this.dead = false;
        this.animTimer = 0;
    }

    update(dt, player) {
        this.animTimer += dt * 5;
        this.duration -= dt;
        if (this.duration <= 0) {
            this.dead = true;
            return;
        }

        // Gravitational suction on player
        const dx = this.x - (player.x + player.width / 2);
        const dy = this.y - (player.y + player.height / 2);
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 15 && dist < 680) {
            const pullForce = (1 - dist / 680) * 16.5;
            player.vx += (dx / dist) * pullForce * dt * 60;
        }

        // Singularity core damage
        if (dist < 46 && !player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
            player.takeDamage(22);
            if (window.Particles) {
                window.Particles.spawnInkSplatter(player.x + player.width / 2, player.y + player.height / 2, 12);
            }
        }

        // Ambient dark particles
        if (window.Particles && Math.random() < 0.45) {
            const angle = Math.random() * Math.PI * 2;
            const r = 30 + Math.random() * 45;
            window.Particles.spawnSparkle(this.x + Math.cos(angle) * r, this.y + Math.sin(angle) * r, '#9d00ff', 6);
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(this.animTimer);

        ctx.shadowColor = '#9d00ff';
        ctx.shadowBlur = 24;

        // Outer Dark Void Ring
        ctx.strokeStyle = '#ff0055';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + Math.sin(this.animTimer * 2) * 6, 0, Math.PI * 2);
        ctx.stroke();

        // Inner Abyssal Singularity
        const grad = ctx.createRadialGradient(0, 0, 5, 0, 0, this.radius);
        grad.addColorStop(0, '#000000');
        grad.addColorStop(0.6, '#3a005c');
        grad.addColorStop(1, 'rgba(255, 0, 85, 0.1)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Spiral Swirl Arms
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let a = 0; a < 3; a++) {
            ctx.rotate((Math.PI * 2) / 3);
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(24, 18, 44, 4);
        }
        ctx.stroke();

        ctx.restore();
    }
}

// 5. Dragon Clone (Aggressive phantom assassin)
class DragonClone {
    constructor(x, y, facing) {
        this.x = x;
        this.y = y;
        this.facing = facing;
        this.width = 60;
        this.height = 84;
        this.speed = 6.8;
        this.life = 1.3;
        this.dead = false;
        this.animTimer = 0;
        this.slashed = false;
    }

    update(dt, player, platforms) {
        this.life -= dt;
        this.animTimer += dt * 10;
        if (this.life <= 0) {
            this.dead = true;
            if (window.Particles) {
                window.Particles.spawnSmokePuff(this.x + this.width / 2, this.y + this.height / 2, 18, '#ff0033');
            }
            return;
        }

        this.x += this.facing * this.speed;

        // Proximity Slash
        const dist = Math.abs((player.x + player.width / 2) - (this.x + this.width / 2));
        if (dist < 60 && !this.slashed) {
            this.slashed = true;
            if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                player.takeDamage(20);
                if (window.AudioMgr) window.AudioMgr.playKatanaSlash(2);
                if (window.Particles) {
                    window.Particles.spawnInkSplatter(player.x, player.y + 30, 14);
                }
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx + this.width / 2, sy + this.height / 2);
        ctx.scale(this.facing, 1);
        ctx.globalAlpha = Math.min(1.0, this.life * 1.5);

        ctx.shadowColor = '#ff0033';
        ctx.shadowBlur = 14;

        // Shadow Phantom Silhouette
        ctx.fillStyle = '#100508';
        ctx.fillRect(-18, -26, 36, 52);

        // Dragon Horns
        ctx.fillStyle = '#ff0033';
        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.lineTo(-14, -46);
        ctx.lineTo(-8, -30);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.lineTo(14, -46);
        ctx.lineTo(8, -30);
        ctx.closePath();
        ctx.fill();

        // Glowing Crimson Eyes
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(4, -20, 6, 3);

        // Katana
        ctx.strokeStyle = '#ff0033';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(8, -4);
        ctx.lineTo(34, -28);
        ctx.stroke();

        ctx.restore();
    }
}

// ==========================================
// BOSS: RYUJIN - THE BLOOD DRAGON EMPEROR (血龍帝 竜神)
// ==========================================
class BossDragon extends EnemyBase {
    constructor(x, y, name = "RYUJIN - BLOOD DRAGON EMPEROR") {
        super(x, y, 0);
        this.isBoss = true;
        this.isDragon = true;
        this.name = name;
        this.width = 82;
        this.height = 106;
        this.maxHp = 90; // Formidable endgame boss (Level 10)
        this.hp = 90;
        this.phase = 1;  // 1: Awakening, 2: Infernal Wrath (<=58 HP), 3: Abyssal Apocalypse (<=27 HP)
        this.facing = -1;
        this.vy = 0;
        this.gravity = 0.65;
        this.onGround = true;

        this.state = 'INTRO';
        this.stateTimer = 1.6;
        this.hurtCooldown = 0;
        this.flashTimer = 0;
        this.enraged = false;
        this.apocalypse = false;
        this.cleavePhase = 0;

        // Sub-hazard and summon arrays
        this.bloodWaves = [];
        this.flameBeams = [];
        this.meteors = [];
        this.vortices = [];
        this.clones = [];
        this.shockwaves = [];

        this.deathTimer = 0;
        this.defeatHandled = false;
    }

    takeHit(dmg = 1) {
        if (this.dead || this.state === 'DEAD' || this.state === 'INTRO' || this.state === 'TELEPORT_OUT') return;
        if (this.hurtCooldown > 0) return;

        this.hp -= dmg;
        this.hurtCooldown = 0.14;
        this.flashTimer = 0.12;

        if (window.AudioMgr) window.AudioMgr.playSwordClash();
        if (window.Camera) window.Camera.addTrauma(0.35);
        if (window.Particles) {
            window.Particles.spawnInkSplatter(this.x + this.width / 2, this.y + this.height / 2, 26);
            window.Particles.spawnHellfireSparks(this.x + this.width / 2, this.y + this.height / 2, 10);
            window.Particles.spawnFloatingText(`-${dmg}`, this.x + this.width / 2, this.y - 18, '#ff0033', 24);
        }

        // --- PHASE 2 TRANSITION: INFERNAL DRAGON WRATH (HP <= 58) ---
        if (this.hp <= Math.round(this.maxHp * 0.645) && this.phase === 1) {
            this.phase = 2;
            this.enraged = true;
            this.state = 'PHASE_SHIFT';
            this.stateTimer = 1.4;

            if (window.AudioMgr) {
                window.AudioMgr.playBossRoar();
                window.AudioMgr.playBossThunder();
            }
            if (window.Camera) window.Camera.addTrauma(0.85);
            if (window.Particles) {
                window.Particles.spawnFloatingText('PHASE 2: INFERNAL DRAGON WRATH!', this.x + this.width / 2, this.y - 48, '#ff2200', 30);
                window.Particles.spawnShockwave(this.x + this.width / 2, this.y + this.height / 2, 110, '#ff1100');
            }
        }

        // --- PHASE 3 TRANSITION: ABYSSAL DRAGON APOCALYPSE (HP <= 27) ---
        if (this.hp <= Math.round(this.maxHp * 0.3) && this.phase === 2) {
            this.phase = 3;
            this.apocalypse = true;
            this.state = 'PHASE_SHIFT';
            this.stateTimer = 1.6;

            if (window.AudioMgr) {
                window.AudioMgr.playBossRoar();
                window.AudioMgr.playBossThunder();
            }
            if (window.Camera) window.Camera.addTrauma(1.0);
            if (window.Particles) {
                window.Particles.spawnFloatingText('PHASE 3: ABYSSAL APOCALYPSE!', this.x + this.width / 2, this.y - 52, '#9d00ff', 32);
                window.Particles.spawnShockwave(this.x + this.width / 2, this.y + this.height / 2, 130, '#9d00ff');
            }

            // Immediately spawn center void vortex
            this.vortices.push(new DragonVoidVortex(1050, 320, 5.0));
        }

        if (this.hp <= 0) {
            this.hp = 0;
            this.state = 'DEAD';
            this.deathTimer = 3.0;
            if (window.AudioMgr) window.AudioMgr.playBossDefeat();
            if (window.Camera) window.Camera.addTrauma(0.95);
        }
    }

    update(dt, player, platforms) {
        if (this.hurtCooldown > 0) this.hurtCooldown -= dt;
        if (this.flashTimer > 0) this.flashTimer -= dt;
        this.animTimer += dt * (this.apocalypse ? 16 : (this.enraged ? 12 : 8));

        // 1. Update Sub-hazards
        for (let i = this.bloodWaves.length - 1; i >= 0; i--) {
            const bw = this.bloodWaves[i];
            bw.update(dt, player, platforms);
            if (bw.dead) this.bloodWaves.splice(i, 1);
        }

        for (let i = this.flameBeams.length - 1; i >= 0; i--) {
            const fb = this.flameBeams[i];
            fb.update(dt, player);
            if (fb.dead) this.flameBeams.splice(i, 1);
        }

        for (let i = this.meteors.length - 1; i >= 0; i--) {
            const m = this.meteors[i];
            m.update(dt, player, platforms);
            if (m.dead) this.meteors.splice(i, 1);
        }

        for (let i = this.vortices.length - 1; i >= 0; i--) {
            const v = this.vortices[i];
            v.update(dt, player);
            if (v.dead) this.vortices.splice(i, 1);
        }

        for (let i = this.clones.length - 1; i >= 0; i--) {
            const c = this.clones[i];
            c.update(dt, player, platforms);
            if (c.dead) this.clones.splice(i, 1);
        }

        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
            const sw = this.shockwaves[i];
            sw.update(dt, player);
            if (sw.dead) this.shockwaves.splice(i, 1);
        }

        // Ambient Demonic Dragon Aura
        if (Math.random() < (this.apocalypse ? 0.95 : (this.enraged ? 0.75 : 0.4)) && window.Particles) {
            const flameColor = this.apocalypse ? '#9d00ff' : '#ff0033';
            window.Particles.spawnSparkle(this.x + Math.random() * this.width, this.y + Math.random() * this.height, flameColor, 12);
        }

        // Dead sequence
        if (this.state === 'DEAD') {
            this.deathTimer -= dt;
            if (Math.random() < 0.8 && window.Particles) {
                window.Particles.spawnInkSplatter(this.x + Math.random() * this.width, this.y + Math.random() * this.height, 16);
                window.Particles.spawnHellfireSparks(this.x + Math.random() * this.width, this.y + Math.random() * this.height, 8);
            }
            if (this.deathTimer <= 0 && !this.defeatHandled) {
                this.defeatHandled = true;
                this.dead = true;
                if (window.Game) {
                    for (let c = 0; c < 75; c++) {
                        const coin = new Coin(this.x + 20 + (Math.random() - 0.5) * 120, this.y + 40 + (Math.random() - 0.5) * 60);
                        coin.vy = -7 - Math.random() * 11;
                        window.Game.coins.push(coin);
                    }
                    for (let g = 0; g < 25; g++) {
                        const gem = new Gem(this.x + 20 + (Math.random() - 0.5) * 90, this.y + 30 + (Math.random() - 0.5) * 60);
                        gem.vy = -8 - Math.random() * 9;
                        window.Game.gems.push(gem);
                    }
                    if (window.Game.exitShrine) {
                        window.Game.exitShrine.locked = false;
                        if (window.Particles) {
                            window.Particles.spawnShockwave(window.Game.exitShrine.x + 38, window.Game.exitShrine.y + 48, 95, '#ffd700');
                            window.Particles.spawnFloatingText('CITADEL SHRINE UNSEALED!', window.Game.exitShrine.x + 38, window.Game.exitShrine.y - 25, '#ffd700', 26);
                        }
                    }
                }
            }
            return;
        }

        // Physics: Gravity & Platform Collision
        const prevY = this.y;
        this.vy += this.gravity;
        this.y += this.vy;
        this.onGround = false;
        for (let p of platforms) {
            if (this.x < p.x + p.w && this.x + this.width > p.x &&
                prevY + this.height <= p.y + 20 && this.y + this.height >= p.y && this.vy >= 0) {
                this.y = p.y - this.height;
                this.vy = 0;
                this.onGround = true;
                break;
            }
        }

        // Face player in normal states
        const dx = (player.x + player.width / 2) - (this.x + this.width / 2);
        const dist = Math.abs(dx);
        if (this.state !== 'SKY_PLUNGE_PREP' && this.state !== 'SKY_PLUNGE_FALL' && this.state !== 'TELEPORT_OUT') {
            this.facing = dx > 0 ? 1 : -1;
        }

        this.stateTimer -= dt;

        // State Machine
        switch (this.state) {
            case 'INTRO':
                if (this.stateTimer <= 0) {
                    if (window.AudioMgr) window.AudioMgr.playBossRoar();
                    if (window.Camera) window.Camera.addTrauma(0.5);
                    if (window.Particles) {
                        window.Particles.spawnFloatingText('DRAGON EMPEROR RYUJIN AWAKENS!', this.x + this.width / 2, this.y - 35, '#ff0033', 26);
                        window.Particles.spawnShockwave(this.x + this.width / 2, this.y + this.height, 85, '#ff0033');
                    }
                    this.state = 'IDLE';
                    this.stateTimer = 0.9;
                }
                break;

            case 'PHASE_SHIFT':
                if (this.stateTimer <= 0) {
                    this.state = 'IDLE';
                    this.stateTimer = 0.5;
                }
                break;

            case 'IDLE':
                if (this.stateTimer <= 0) {
                    this.decideNextMove(dist, player);
                }
                break;

            case 'CHASE':
                const chaseSpeed = this.apocalypse ? 6.2 : (this.enraged ? 5.2 : 4.0);
                this.x += this.facing * chaseSpeed;
                if (dist < 125) {
                    this.state = 'CLEAVE';
                    this.cleavePhase = 0;
                    this.stateTimer = this.apocalypse ? 0.12 : 0.22;
                } else if (this.stateTimer <= 0) {
                    this.decideNextMove(dist, player);
                }
                break;

            case 'CLEAVE':
                // Phase 0: Windup
                if (this.cleavePhase === 0 && this.stateTimer <= 0) {
                    this.cleavePhase = 1;
                    this.stateTimer = 0.22;
                    if (window.AudioMgr) window.AudioMgr.playKatanaSlash(3);
                    if (window.Camera) window.Camera.addTrauma(0.35);

                    // Cross Slash Hitbox Check
                    const hitDist = 135;
                    if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                        if (dist < hitDist && Math.abs(player.y - this.y) < 65) {
                            player.takeDamage(32);
                        }
                    }
                }
                // Phase 1 -> Twin Follow-up Slash
                else if (this.cleavePhase === 1 && this.stateTimer <= 0) {
                    this.cleavePhase = 2;
                    this.stateTimer = 0.18;
                    if (window.AudioMgr) window.AudioMgr.playKatanaSlash(2);
                    const hitDist = 145;
                    if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                        if (dist < hitDist && Math.abs(player.y - this.y) < 65) {
                            player.takeDamage(24);
                        }
                    }
                }
                // Cleave finished
                else if (this.cleavePhase === 2 && this.stateTimer <= 0) {
                    this.state = 'IDLE';
                    this.stateTimer = this.apocalypse ? 0.25 : 0.45;
                }
                break;

            case 'BLOOD_WAVES':
                if (this.stateTimer <= 0) {
                    if (window.AudioMgr) window.AudioMgr.playBossWave();
                    if (window.Camera) window.Camera.addTrauma(0.35);

                    const spawnX = this.x + (this.facing > 0 ? this.width + 10 : -35);
                    const spawnY = this.y + this.height * 0.35;
                    this.bloodWaves.push(new DragonBloodWave(spawnX, spawnY, this.facing, this.apocalypse ? 12.5 : 10.5));

                    // In Phase 2 & 3: Staggered second wave
                    if (this.enraged || this.apocalypse) {
                        setTimeout(() => {
                            if (this.state !== 'DEAD') {
                                this.bloodWaves.push(new DragonBloodWave(spawnX, spawnY - 16, this.facing, 11.5));
                            }
                        }, 160);
                    }
                    this.state = 'IDLE';
                    this.stateTimer = this.apocalypse ? 0.35 : 0.6;
                }
                break;

            case 'DRAGON_BEAM':
                if (this.stateTimer <= 0) {
                    const spawnX = this.x + (this.facing > 0 ? this.width + 5 : -5);
                    const spawnY = this.y + this.height * 0.4;
                    this.flameBeams.push(new DragonFlameBeam(spawnX, spawnY, this.facing, 1250));
                    this.state = 'IDLE';
                    this.stateTimer = this.apocalypse ? 0.5 : 0.85;
                }
                break;

            case 'METEOR_STORM':
                if (this.stateTimer <= 0) {
                    if (window.AudioMgr) window.AudioMgr.playBossThunder();
                    if (window.Camera) window.Camera.addTrauma(0.55);

                    const count = this.apocalypse ? 6 : (this.enraged ? 5 : 3);
                    const spread = 110;
                    for (let s = 0; s < count; s++) {
                        const offset = (s - Math.floor(count / 2)) * spread;
                        const targetX = Math.max(160, Math.min(2040, player.x + offset));
                        this.meteors.push(new DragonMeteor(targetX, 460));
                    }
                    this.state = 'IDLE';
                    this.stateTimer = this.apocalypse ? 0.45 : 0.8;
                }
                break;

            case 'VOID_VORTEX':
                if (this.stateTimer <= 0) {
                    if (window.AudioMgr) window.AudioMgr.playBossRoar();
                    if (window.Camera) window.Camera.addTrauma(0.6);
                    this.vortices.push(new DragonVoidVortex(player.x + (this.facing > 0 ? 120 : -120), 340, 4.2));
                    this.state = 'IDLE';
                    this.stateTimer = 0.5;
                }
                break;

            case 'CLONE_SUMMON':
                if (this.stateTimer <= 0) {
                    if (window.AudioMgr) window.AudioMgr.playCloneSummon();
                    if (window.Camera) window.Camera.addTrauma(0.35);
                    this.clones.push(new DragonClone(player.x - 220, player.y, 1));
                    this.clones.push(new DragonClone(player.x + 220, player.y, -1));
                    this.state = 'IDLE';
                    this.stateTimer = this.apocalypse ? 0.35 : 0.65;
                }
                break;

            case 'SKY_PLUNGE_PREP':
                if (this.stateTimer <= 0) {
                    this.state = 'SKY_PLUNGE_FALL';
                    this.x = player.x + (this.facing > 0 ? -25 : 25);
                    this.vy = 22.0; // Rapid downward plunge
                    this.stateTimer = 0.8;
                }
                break;

            case 'SKY_PLUNGE_FALL':
                if (this.onGround) {
                    if (window.AudioMgr) window.AudioMgr.playBossSlam();
                    if (window.Camera) window.Camera.addTrauma(0.65);
                    if (window.Particles) {
                        window.Particles.spawnShockwave(this.x + this.width / 2, this.y + this.height, 95, '#ff0033');
                        window.Particles.spawnHellfireSparks(this.x + this.width / 2, this.y + this.height, 25);
                    }
                    this.shockwaves.push(new BossShockwave(this.x + this.width / 2, this.y + this.height - 40, -1));
                    this.shockwaves.push(new BossShockwave(this.x + this.width / 2, this.y + this.height - 40, 1));

                    if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                        if (dist < 100 && Math.abs(player.y - this.y) < 60) {
                            player.takeDamage(35);
                        }
                    }
                    this.state = 'IDLE';
                    this.stateTimer = this.apocalypse ? 0.3 : 0.55;
                }
                break;

            case 'TELEPORT_OUT':
                if (this.stateTimer <= 0) {
                    if (window.Particles) {
                        window.Particles.spawnSmokePuff(this.x + this.width / 2, this.y + this.height / 2, 32, '#4a0011');
                    }
                    const behindX = player.x + (player.facing > 0 ? -100 : 100);
                    this.x = Math.max(160, Math.min(2040, behindX));
                    this.state = 'TELEPORT_IN';
                    this.stateTimer = 0.18;
                    if (window.Particles) {
                        window.Particles.spawnShockwave(this.x + this.width / 2, this.y + this.height / 2, 60, '#ff0033');
                    }
                }
                break;

            case 'TELEPORT_IN':
                if (this.stateTimer <= 0) {
                    this.state = 'CLEAVE';
                    this.cleavePhase = 0;
                    this.stateTimer = 0.12;
                }
                break;
        }
    }

    decideNextMove(dist, player) {
        const r = Math.random();

        // Phase 3: Abyssal Apocalypse Aggression
        if (this.apocalypse) {
            if (dist < 140) {
                if (r < 0.45) {
                    this.state = 'CLEAVE';
                    this.cleavePhase = 0;
                    this.stateTimer = 0.12;
                } else if (r < 0.75) {
                    this.state = 'DRAGON_BEAM';
                    this.stateTimer = 0.22;
                } else {
                    this.state = 'TELEPORT_OUT';
                    this.stateTimer = 0.15;
                }
            } else if (dist < 380) {
                if (r < 0.30) {
                    this.state = 'BLOOD_WAVES';
                    this.stateTimer = 0.18;
                } else if (r < 0.55) {
                    this.state = 'VOID_VORTEX';
                    this.stateTimer = 0.22;
                } else if (r < 0.80) {
                    this.state = 'METEOR_STORM';
                    this.stateTimer = 0.25;
                } else {
                    this.state = 'SKY_PLUNGE_PREP';
                    this.vy = -16.5;
                    this.stateTimer = 0.45;
                }
            } else {
                if (r < 0.40) {
                    this.state = 'TELEPORT_OUT';
                    this.stateTimer = 0.16;
                } else if (r < 0.70) {
                    this.state = 'METEOR_STORM';
                    this.stateTimer = 0.25;
                } else {
                    this.state = 'CHASE';
                    this.stateTimer = 1.2;
                }
            }
            return;
        }

        // Phase 2: Infernal Dragon Wrath
        if (this.enraged) {
            if (dist < 130) {
                if (r < 0.45) {
                    this.state = 'CLEAVE';
                    this.cleavePhase = 0;
                    this.stateTimer = 0.18;
                } else if (r < 0.75) {
                    this.state = 'DRAGON_BEAM';
                    this.stateTimer = 0.25;
                } else {
                    this.state = 'SKY_PLUNGE_PREP';
                    this.vy = -15.5;
                    this.stateTimer = 0.5;
                }
            } else if (dist < 360) {
                if (r < 0.30) {
                    this.state = 'BLOOD_WAVES';
                    this.stateTimer = 0.22;
                } else if (r < 0.55) {
                    this.state = 'CLONE_SUMMON';
                    this.stateTimer = 0.28;
                } else if (r < 0.80) {
                    this.state = 'METEOR_STORM';
                    this.stateTimer = 0.32;
                } else {
                    this.state = 'CHASE';
                    this.stateTimer = 1.4;
                }
            } else {
                if (r < 0.35) {
                    this.state = 'TELEPORT_OUT';
                    this.stateTimer = 0.22;
                } else if (r < 0.68) {
                    this.state = 'METEOR_STORM';
                    this.stateTimer = 0.32;
                } else {
                    this.state = 'CHASE';
                    this.stateTimer = 1.6;
                }
            }
            return;
        }

        // Phase 1: Awakening
        if (dist < 120) {
            if (r < 0.50) {
                this.state = 'CLEAVE';
                this.cleavePhase = 0;
                this.stateTimer = 0.24;
            } else if (r < 0.80) {
                this.state = 'SKY_PLUNGE_PREP';
                this.vy = -14.8;
                this.stateTimer = 0.55;
            } else {
                this.state = 'TELEPORT_OUT';
                this.stateTimer = 0.24;
            }
        } else if (dist < 340) {
            if (r < 0.40) {
                this.state = 'BLOOD_WAVES';
                this.stateTimer = 0.25;
            } else if (r < 0.70) {
                this.state = 'CHASE';
                this.stateTimer = 1.6;
            } else {
                this.state = 'SKY_PLUNGE_PREP';
                this.vy = -15.0;
                this.stateTimer = 0.55;
            }
        } else {
            if (r < 0.40) {
                this.state = 'BLOOD_WAVES';
                this.stateTimer = 0.26;
            } else if (r < 0.70) {
                this.state = 'TELEPORT_OUT';
                this.stateTimer = 0.25;
            } else {
                this.state = 'CHASE';
                this.stateTimer = 1.8;
            }
        }
    }

    draw(ctx, camera) {
        if (window.Game && window.Game.renderer && window.Game.renderer.addLight) {
            window.Game.renderer.addLight(this.x + this.width / 2, this.y + this.height / 2, 240, '#ff1a00', 0.95, 0.12);
        }

        // Draw sub-hazards
        for (let bw of this.bloodWaves) bw.draw(ctx, camera);
        for (let fb of this.flameBeams) fb.draw(ctx, camera);
        for (let m of this.meteors) m.draw(ctx, camera);
        for (let v of this.vortices) v.draw(ctx, camera);
        for (let c of this.clones) c.draw(ctx, camera);
        for (let sw of this.shockwaves) sw.draw(ctx, camera);

        if (this.state === 'TELEPORT_OUT') return;
        if (this.dead && this.deathTimer <= 0) return;

        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx + this.width / 2, sy + this.height / 2);
        ctx.scale(this.facing, 1);

        // Flash on damage
        if (this.flashTimer > 0) {
            ctx.filter = 'brightness(2.2) drop-shadow(0 0 16px #ff0033)';
        }

        // 1. Fiery Dragon Wings (Phases 2 & 3)
        if (this.enraged || this.apocalypse) {
            ctx.save();
            const wingFlap = Math.sin(this.animTimer * 2.5) * 8;
            ctx.fillStyle = this.apocalypse ? 'rgba(157, 0, 255, 0.45)' : 'rgba(255, 30, 0, 0.45)';
            ctx.shadowColor = this.apocalypse ? '#9d00ff' : '#ff0033';
            ctx.shadowBlur = 24;

            // Left Wing
            ctx.beginPath();
            ctx.moveTo(-16, -20);
            ctx.quadraticCurveTo(-65, -80 + wingFlap, -85, -40 + wingFlap);
            ctx.quadraticCurveTo(-60, -10, -20, 10);
            ctx.closePath();
            ctx.fill();

            // Right Wing
            ctx.beginPath();
            ctx.moveTo(16, -20);
            ctx.quadraticCurveTo(65, -80 + wingFlap, 85, -40 + wingFlap);
            ctx.quadraticCurveTo(60, -10, 20, 10);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        // 2. Imperial Dragon Cloak
        const capeWave = Math.sin(this.animTimer * 2.2) * 6;
        ctx.fillStyle = this.apocalypse ? '#1a0026' : (this.enraged ? '#3d050d' : '#140306');
        ctx.beginPath();
        ctx.moveTo(-16, -24);
        ctx.quadraticCurveTo(-46, -4 + capeWave, -58, 44 + capeWave);
        ctx.quadraticCurveTo(-26, 48, -12, 34);
        ctx.closePath();
        ctx.fill();

        // Gold & Crimson Cape Border
        ctx.strokeStyle = this.apocalypse ? '#9d00ff' : (this.enraged ? '#ff0033' : '#ffd700');
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-16, -24);
        ctx.quadraticCurveTo(-46, -4 + capeWave, -58, 44 + capeWave);
        ctx.stroke();

        // 3. Heavy Armored Greaves
        ctx.fillStyle = '#06070a';
        ctx.fillRect(-24, 18, 18, 35);
        ctx.fillRect(6, 18, 18, 35);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-24, 28, 18, 3.5);
        ctx.fillRect(6, 28, 18, 3.5);

        // 4. Dragon Scale Cuirass (Do Armor)
        ctx.fillStyle = '#0c0d12';
        ctx.fillRect(-26, -28, 52, 48);
        ctx.fillStyle = this.apocalypse ? '#58008a' : (this.enraged ? '#aa001e' : '#660b14');
        ctx.fillRect(-20, -22, 40, 20);

        // Imperial Golden Dragon Sash (Obi)
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-28, 14, 56, 7);

        // 5. Heavy Spiked Pauldrons (O-Sode)
        ctx.fillStyle = '#161822';
        ctx.fillRect(-36, -34, 16, 26);
        ctx.fillRect(20, -34, 16, 26);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-36, -34, 16, 4.5);
        ctx.fillRect(20, -34, 16, 4.5);

        // 6. Grand Dragon Kabuto Helmet
        ctx.fillStyle = '#08080e';
        ctx.beginPath();
        ctx.arc(0, -34, 22, Math.PI, 0);
        ctx.lineTo(22, -22);
        ctx.lineTo(-22, -22);
        ctx.closePath();
        ctx.fill();

        // Sweeping Crimson Dragon Horns
        ctx.fillStyle = this.apocalypse ? '#9d00ff' : '#ff0033';
        ctx.shadowColor = this.apocalypse ? '#9d00ff' : '#ff0033';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.moveTo(0, -36);
        ctx.quadraticCurveTo(32, -68, 46, -60);
        ctx.quadraticCurveTo(28, -48, 8, -36);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, -36);
        ctx.quadraticCurveTo(-32, -68, -46, -60);
        ctx.quadraticCurveTo(-28, -48, -8, -36);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;

        // Fierce Dragon Menpo Mask
        ctx.fillStyle = '#8a0014';
        ctx.fillRect(-16, -26, 32, 14);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-10, -15, 5, 5); // Fangs
        ctx.fillRect(5, -15, 5, 5);

        // Glowing Dragon Eyes
        ctx.fillStyle = this.apocalypse ? '#ffffff' : (this.enraged ? '#ffdd00' : '#ff1a40');
        ctx.shadowColor = this.apocalypse ? '#9d00ff' : '#ff0033';
        ctx.shadowBlur = 20;
        ctx.fillRect(5, -30, 9, 4);
        ctx.fillRect(-14, -30, 9, 4);
        ctx.shadowBlur = 0;

        // 7. Dual Katanas (Main-hand & Off-hand)
        // Main-hand Blade (Blood Dragon Fang)
        ctx.save();
        if (this.state === 'CLEAVE' && this.cleavePhase === 1) {
            ctx.rotate(0.7);
            ctx.translate(24, -8);
        } else if (this.state === 'DRAGON_BEAM' || this.state === 'METEOR_STORM') {
            ctx.rotate(-1.2);
            ctx.translate(-14, -22);
        }
        ctx.strokeStyle = this.apocalypse ? '#9d00ff' : '#ff0033';
        ctx.lineWidth = 5.2;
        ctx.shadowColor = this.apocalypse ? '#9d00ff' : '#ff0033';
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.moveTo(18, -12);
        ctx.lineTo(76, -54);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(18, -12);
        ctx.lineTo(73, -52);
        ctx.stroke();
        ctx.restore();

        // Off-hand Blade (Abyssal Void Fang)
        ctx.save();
        if (this.state === 'CLEAVE' && this.cleavePhase === 2) {
            ctx.rotate(-0.65);
            ctx.translate(-20, 10);
        }
        ctx.strokeStyle = this.apocalypse ? '#00f0ff' : '#9d00ff';
        ctx.lineWidth = 4.8;
        ctx.shadowColor = this.apocalypse ? '#00f0ff' : '#9d00ff';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.moveTo(-16, -10);
        ctx.lineTo(-64, -48);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-16, -10);
        ctx.lineTo(-62, -46);
        ctx.stroke();
        ctx.restore();

        ctx.restore();

        // Alert icon during heavy telegraphs
        if (this.state === 'CLEAVE' || this.state === 'DRAGON_BEAM' || this.state === 'METEOR_STORM' ||
            this.state === 'SKY_PLUNGE_FALL' || this.state === 'VOID_VORTEX') {
            this.drawAlertIcon(ctx, camera);
        }
    }
}

// Exports

window.BossDragon = BossDragon;
window.DragonBloodWave = DragonBloodWave;
window.DragonFlameBeam = DragonFlameBeam;
window.DragonMeteor = DragonMeteor;
window.DragonVoidVortex = DragonVoidVortex;
window.DragonClone = DragonClone;
