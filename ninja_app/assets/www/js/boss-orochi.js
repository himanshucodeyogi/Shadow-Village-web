// ==========================================
// BOSS PROJECTILES & HAZARDS
// ==========================================

// 1. Boss Ground Shockwave (Erupts from Odachi Slam)
class BossShockwave {
    constructor(x, y, dir) {
        this.x = x;
        this.y = y;
        this.dir = dir; // 1 (right) or -1 (left)
        this.speed = 6.4 * dir;
        this.width = 38;
        this.height = 44;
        this.life = 1.8;
        this.dead = false;
        this.animTimer = 0;
    }

    update(dt, player) {
        this.x += this.speed;
        this.life -= dt;
        this.animTimer += dt * 10;
        if (this.life <= 0) this.dead = true;

        if (Math.random() < 0.45 && window.Particles) {
            window.Particles.spawnBossDarkFlame(this.x + this.width / 2, this.y + this.height - 4, true);
        }

        // Damage player if not dodging or sliding underneath
        if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
            if (player.x + player.width > this.x && player.x < this.x + this.width &&
                player.y + player.height > this.y && player.y < this.y + this.height) {
                if (!player.isSliding) {
                    player.takeDamage(25);
                }
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx + this.width / 2, sy + this.height);
        ctx.scale(this.dir, 1);

        // Surging Geyser of Demonic Dark Spikes
        ctx.shadowColor = '#ff0055';
        ctx.shadowBlur = 18;

        ctx.fillStyle = '#12001e';
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(-6, -38);
        ctx.lineTo(4, -18);
        ctx.lineTo(16, -44);
        ctx.lineTo(24, 0);
        ctx.closePath();
        ctx.fill();

        // Crimson and Purple Energy Filaments
        ctx.strokeStyle = '#ff1a40';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(-6, -38);
        ctx.moveTo(0, 0);
        ctx.lineTo(16, -44);
        ctx.stroke();

        ctx.restore();
    }
}

// 2. Boss Dark Crescent Wave Projectile
class BossDarkWave {
    constructor(x, y, dir, speed = 8.2) {
        this.x = x;
        this.y = y;
        this.dir = dir;
        this.speed = speed * dir;
        this.width = 44;
        this.height = 54;
        this.life = 2.4;
        this.dead = false;
        this.angle = 0;
    }

    update(dt, player, platforms) {
        this.x += this.speed;
        this.life -= dt;
        this.angle += dt * 5 * this.dir;
        if (this.life <= 0) this.dead = true;

        if (Math.random() < 0.4 && window.Particles) {
            window.Particles.spawnBossDarkFlame(this.x + this.width / 2, this.y + this.height / 2, false);
        }

        // Damage player or get deflected by player's Katana slash!
        if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
            if (player.x + player.width > this.x && player.x < this.x + this.width &&
                player.y + player.height > this.y && player.y < this.y + this.height) {
                if (player.isAttacking) {
                    // Katana cuts down and deflects dark wave!
                    this.dead = true;
                    if (window.AudioMgr) window.AudioMgr.playSwordClash();
                    if (window.Particles) {
                        window.Particles.spawnSparkle(this.x + 20, this.y + 25, '#ffffff', 14);
                        window.Particles.spawnFloatingText('BLADE PARRY!', this.x + 20, this.y - 12, '#00f0ff', 18);
                    }
                } else if (player.isSliding) {
                    // Slide underneath low-flying projectile
                } else {
                    player.takeDamage(25);
                    this.dead = true;
                }
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx + this.width / 2, sy + this.height / 2);
        ctx.scale(this.dir, 1);

        // Spinning Demonic Crescent Arc
        ctx.shadowColor = '#9d00ff';
        ctx.shadowBlur = 20;

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 26, -Math.PI / 2, Math.PI / 2);
        ctx.quadraticCurveTo(8, 0, 0, -26);
        ctx.fill();

        ctx.fillStyle = '#ff0055';
        ctx.beginPath();
        ctx.arc(-3, 0, 24, -Math.PI / 2, Math.PI / 2);
        ctx.quadraticCurveTo(5, 0, -3, -24);
        ctx.fill();

        ctx.restore();
    }
}

// 3. Boss Shadow Whirlwind (Swirling Blade Cyclone)
class BossWhirlwind {
    constructor(x, y, dir, speed = 5.4) {
        this.x = x;
        this.y = y;
        this.dir = dir;
        this.speed = speed * dir;
        this.width = 64;
        this.height = 100;
        this.life = 3.5;
        this.dead = false;
        this.animTimer = 0;
    }

    update(dt, player, platforms) {
        this.x += this.speed;
        this.life -= dt;
        this.animTimer += dt * 14;
        if (this.life <= 0) this.dead = true;

        if (window.Particles && Math.random() < 0.6) {
            window.Particles.spawnWindVortex(this.x + this.width / 2, this.y + this.height * 0.5, 45);
        }

        // Damage player if caught inside (slide underneath or jump above)
        if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
            if (player.x + player.width > this.x && player.x < this.x + this.width &&
                player.y + player.height > this.y && player.y < this.y + this.height) {
                if (!player.isSliding) {
                    player.takeDamage(25);
                    if (window.AudioMgr) window.AudioMgr.playSwordClash();
                    if (window.Camera) window.Camera.addTrauma(0.35);
                }
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx + this.width / 2, sy + this.height / 2);

        // Dark Swirling Blade Tornado
        ctx.shadowColor = '#ff0055';
        ctx.shadowBlur = 24;

        for (let i = 0; i < 4; i++) {
            const rot = this.animTimer + (i * Math.PI / 2);
            ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 0, 85, 0.85)' : 'rgba(157, 0, 255, 0.85)';
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.ellipse(0, Math.sin(rot) * 20, 28, 48, rot * 0.4, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Razor Blade Scythe Curves
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 3; i++) {
            const a = this.animTimer * 1.5 + (i * Math.PI * 2 / 3);
            ctx.beginPath();
            ctx.arc(Math.cos(a) * 22, Math.sin(a) * 35, 6, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}

// 4. Boss Hellfire Meteor Sword (Plunges from Sky with Warning Circle)
class BossMeteorSword {
    constructor(targetX, groundY) {
        this.targetX = targetX;
        this.groundY = groundY;
        this.x = targetX - 16;
        this.y = -140; // Starts high offscreen
        this.width = 32;
        this.height = 70;
        this.vy = 28; // Plunges down rapidly
        this.state = 'FALLING'; // 'FALLING', 'EMBEDDED', 'DEAD'
        this.warningTimer = 0.55; // Red warning marker before sword drops
        this.embeddedTimer = 2.2;
        this.dead = false;
        this.hasHitGround = false;
    }

    update(dt, player, platforms) {
        if (this.warningTimer > 0) {
            this.warningTimer -= dt;
            if (this.warningTimer <= 0) {
                if (window.AudioMgr) window.AudioMgr.playBossThunder();
                if (window.Camera) window.Camera.addTrauma(0.3);
            }
            return;
        }

        if (this.state === 'FALLING') {
            this.y += this.vy;
            if (this.y + this.height >= this.groundY) {
                this.y = this.groundY - this.height;
                this.state = 'EMBEDDED';
                this.hasHitGround = true;

                if (window.AudioMgr) {
                    window.AudioMgr.playBossSlam();
                    window.AudioMgr.playFlameErupt();
                }
                if (window.Camera) window.Camera.addTrauma(0.45);
                if (window.Particles) {
                    window.Particles.spawnThunderStrike(this.targetX, this.groundY);
                    window.Particles.spawnHellfireSparks(this.targetX, this.groundY, 24);
                    window.Particles.spawnShockwave(this.targetX, this.groundY, 55, '#ff0055');
                }

                // Direct impact damage check
                if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                    if (Math.abs((player.x + player.width / 2) - this.targetX) < 45 &&
                        Math.abs((player.y + player.height / 2) - this.groundY) < 60) {
                        player.takeDamage(35);
                    }
                }
            }
        } else if (this.state === 'EMBEDDED') {
            this.embeddedTimer -= dt;
            if (window.Particles && Math.random() < 0.35) {
                window.Particles.spawnHellfireSparks(this.targetX, this.groundY, 4);
            }

            // Burning zone damage while sword is embedded in ground
            if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                if (Math.abs((player.x + player.width / 2) - this.targetX) < 32 &&
                    Math.abs((player.y + player.height / 2) - (this.groundY - 30)) < 45) {
                    player.takeDamage(35);
                }
            }

            if (this.embeddedTimer <= 0) {
                this.state = 'DEAD';
                this.dead = true;
                if (window.Particles) {
                    window.Particles.spawnCloneBurst(this.targetX, this.groundY - 30);
                }
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.targetX - camera.drawX;
        const sy = this.groundY - camera.drawY;

        // 1. Telegraph Warning Glyph on Ground
        if (this.warningTimer > 0) {
            ctx.save();
            const pulse = (Math.sin(Date.now() * 0.018) + 1) * 0.5;
            ctx.shadowColor = '#ff0033';
            ctx.shadowBlur = 18;
            ctx.strokeStyle = `rgba(255, 20, 60, ${0.6 + pulse * 0.4})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(sx, sy, 38, 12, 0, 0, Math.PI * 2);
            ctx.stroke();

            // Inner flashing skull/cross marker
            ctx.fillStyle = '#ff1a40';
            ctx.beginPath();
            ctx.arc(sx, sy, 5 + pulse * 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            return;
        }

        const swordX = this.x - camera.drawX;
        const swordY = this.y - camera.drawY;

        ctx.save();
        ctx.translate(swordX + this.width / 2, swordY + this.height);

        // Giant Blood-Cursed Demonic Odachi
        ctx.shadowColor = '#ff0055';
        ctx.shadowBlur = 20;

        // Blade
        ctx.fillStyle = '#100018';
        ctx.fillRect(-6, -this.height, 12, this.height - 14);
        ctx.fillStyle = '#ff1a40';
        ctx.fillRect(-2, -this.height, 4, this.height - 14);

        // Pointed Tip
        ctx.beginPath();
        ctx.moveTo(-6, -14);
        ctx.lineTo(6, -14);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        // Golden demon guard & pommel
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-14, -this.height, 28, 5);
        ctx.fillStyle = '#111';
        ctx.fillRect(-4, -this.height - 20, 8, 20);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-6, -this.height - 22, 12, 4);

        ctx.restore();
    }
}

// 5. Boss Shadow Apparition / Clone (Summoned to flank the player)
class BossShadowClone {
    constructor(x, y, dir) {
        this.x = x;
        this.y = y;
        this.dir = dir;
        this.width = 44;
        this.height = 70;
        this.speed = 6.6 * dir;
        this.life = 2.4;
        this.dead = false;
        this.hasSlashed = false;
        this.animTimer = 0;
        this.hp = 1; // Can be dissipated in 1 strike!
    }

    takeHit(dmg = 1) {
        this.hp -= dmg;
        if (this.hp <= 0) {
            this.dead = true;
            if (window.AudioMgr) window.AudioMgr.playSwordClash();
            if (window.Particles) {
                window.Particles.spawnCloneBurst(this.x + this.width / 2, this.y + this.height / 2);
                window.Particles.spawnFloatingText('CLONE DISPELLED!', this.x + this.width / 2, this.y - 12, '#00f0ff', 16);
            }
        }
    }

    update(dt, player, platforms) {
        this.x += this.speed;
        this.life -= dt;
        this.animTimer += dt * 12;
        if (this.life <= 0) {
            this.dead = true;
            if (window.Particles) {
                window.Particles.spawnCloneBurst(this.x + this.width / 2, this.y + this.height / 2);
            }
            return;
        }

        // Check melee slash against player
        const dx = (player.x + player.width / 2) - (this.x + this.width / 2);
        if (Math.abs(dx) < 65 && !this.hasSlashed) {
            this.hasSlashed = true;
            if (window.AudioMgr) window.AudioMgr.playKatanaSlash(1);
            if (window.Particles) {
                window.Particles.spawnSlashArc(this.x + (this.dir > 0 ? this.width + 10 : -10), this.y + 35, this.dir, 80, 0, '#ff0055');
            }
            if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                player.takeDamage(20);
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx + this.width / 2, sy + this.height / 2);
        ctx.scale(this.dir, 1);

        // Ethereal Shadow Silhouette
        ctx.shadowColor = '#ff0055';
        ctx.shadowBlur = 16;
        ctx.fillStyle = 'rgba(14, 0, 24, 0.88)';
        ctx.fillRect(-14, -28, 28, 56);

        // Flowing Ink Haori Cape
        ctx.beginPath();
        ctx.moveTo(-12, -18);
        ctx.quadraticCurveTo(-26, 4, -30, 24);
        ctx.lineTo(-12, 26);
        ctx.closePath();
        ctx.fill();

        // Glowing Crimson Shadow Eyes
        ctx.fillStyle = '#ff1a40';
        ctx.fillRect(4, -18, 6, 3);

        // Shadow Katana
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(8, -8);
        ctx.lineTo(28, -26);
        ctx.stroke();

        ctx.restore();
    }
}

// 6. Boss Cursed Flame Pillar (Erupts from ground)
class BossFlamePillar {
    constructor(x, groundY) {
        this.x = x - 22;
        this.groundY = groundY;
        this.width = 44;
        this.height = 140;
        this.y = groundY - this.height;
        this.warningTimer = 0.45; // Telegraph
        this.activeTimer = 0.8;
        this.dead = false;
        this.animTimer = 0;
    }

    update(dt, player) {
        if (this.warningTimer > 0) {
            this.warningTimer -= dt;
            if (this.warningTimer <= 0) {
                if (window.AudioMgr) window.AudioMgr.playFlameErupt();
                if (window.Camera) window.Camera.addTrauma(0.35);
                if (window.Particles) {
                    window.Particles.spawnHellfireSparks(this.x + this.width / 2, this.groundY, 18);
                }
            }
            return;
        }

        this.animTimer += dt * 14;
        this.activeTimer -= dt;
        if (this.activeTimer <= 0) {
            this.dead = true;
            return;
        }

        // Damage player in flame column
        if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
            if (player.x + player.width > this.x && player.x < this.x + this.width &&
                player.y + player.height > this.y && player.y < this.groundY) {
                player.takeDamage(30);
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.groundY - camera.drawY;

        if (this.warningTimer > 0) {
            ctx.save();
            const pulse = (Math.sin(Date.now() * 0.02) + 1) * 0.5;
            ctx.shadowColor = '#ff2200';
            ctx.shadowBlur = 14;
            ctx.fillStyle = `rgba(255, 60, 0, ${0.4 + pulse * 0.5})`;
            ctx.beginPath();
            ctx.ellipse(sx + this.width / 2, sy, 28, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            return;
        }

        ctx.save();
        ctx.translate(sx + this.width / 2, sy);

        // Blazing Geyser Column
        ctx.shadowColor = '#ff0044';
        ctx.shadowBlur = 24;

        // Outer Flame Core
        const flicker = Math.sin(this.animTimer) * 6;
        ctx.fillStyle = '#ff1a35';
        ctx.beginPath();
        ctx.moveTo(-18 + flicker, 0);
        ctx.quadraticCurveTo(-24, -this.height * 0.5, 0, -this.height);
        ctx.quadraticCurveTo(24, -this.height * 0.5, 18 - flicker, 0);
        ctx.closePath();
        ctx.fill();

        // Inner White-Hot Plasma Core
        ctx.fillStyle = '#fff4cc';
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.quadraticCurveTo(-10, -this.height * 0.4, 0, -this.height * 0.85);
        ctx.quadraticCurveTo(10, -this.height * 0.4, 8, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }
}

// ==========================================
// BOSS: OROCHI - THE SHADOW DEMON SHOGUN (鬼影将軍 オロチ)
// ==========================================
class Boss extends EnemyBase {
    constructor(x, y, name = "OROCHI - SHADOW DEMON SHOGUN") {
        super(x, y, 0);
        this.isBoss = true;
        this.name = name;
        this.width = 74;
        this.height = 98;
        this.maxHp = 50; // Boosted power & durability!
        this.hp = 50;
        this.phase = 1;
        this.facing = -1;
        this.vy = 0;
        this.gravity = 0.65;
        this.onGround = true;

        // State machine:
        // 'INTRO', 'IDLE', 'CHASE', 'CLEAVE', 'SLAM_PREP', 'SLAM_FALL',
        // 'TELEPORT_OUT', 'TELEPORT_IN', 'DARK_WAVE', 'WHIRLWIND_SPIN',
        // 'METEOR_SUMMON', 'CLONE_SUMMON', 'FLAME_ERUPT', 'DEMON_ROAR', 'DEAD'
        this.state = 'INTRO';
        this.stateTimer = 1.4;
        this.hurtCooldown = 0;
        this.flashTimer = 0;
        this.enraged = false;
        this.cleavePhase = 0;
        this.roarPushed = false;

        // Sub-hazard and summon arrays
        this.projectiles = [];
        this.shockwaves = [];
        this.whirlwinds = [];
        this.meteorSwords = [];
        this.clones = [];
        this.flamePillars = [];

        this.deathTimer = 0;
        this.defeatHandled = false;
    }

    takeHit(dmg = 1) {
        if (this.dead || this.state === 'DEAD' || this.state === 'INTRO' || this.state === 'TELEPORT_OUT') return;
        if (this.hurtCooldown > 0) return;

        this.hp -= dmg;
        this.hurtCooldown = 0.15;
        this.flashTimer = 0.12;

        if (window.AudioMgr) window.AudioMgr.playSwordClash();
        if (window.Camera) window.Camera.addTrauma(0.3);
        if (window.Particles) {
            window.Particles.spawnInkSplatter(this.x + this.width / 2, this.y + this.height / 2, 24);
            window.Particles.spawnDashSparks(this.x + this.width / 2, this.y + this.height / 2, -this.facing);
            window.Particles.spawnFloatingText(`-${dmg}`, this.x + this.width / 2, this.y - 14, '#ff2244', 22);
        }

        // --- PHASE 2 TRANSITION: ONI AWAKENING (HP <= 50%) ---
        if (this.hp <= Math.floor(this.maxHp / 2) && !this.enraged) {
            this.enraged = true;
            this.phase = 2;
            this.state = 'DEMON_ROAR';
            this.stateTimer = 1.2;
            this.roarPushed = false;

            if (window.AudioMgr) {
                window.AudioMgr.playBossRoar();
                window.AudioMgr.playBossThunder();
            }
            if (window.Camera) window.Camera.addTrauma(0.75);
            if (window.Particles) {
                window.Particles.spawnFloatingText('PHASE 2: ONI AWAKENING!', this.x + this.width / 2, this.y - 45, '#ff0055', 28);
                window.Particles.spawnShockwave(this.x + this.width / 2, this.y + this.height / 2, 85, '#ff0055');
                window.Particles.spawnHellfireSparks(this.x + this.width / 2, this.y + this.height, 35);
            }

            // Erupt initial flame pillars across arena
            this.flamePillars.push(new BossFlamePillar(this.x - 120, 460));
            this.flamePillars.push(new BossFlamePillar(this.x + 120, 460));
        }

        if (this.hp <= 0) {
            this.hp = 0;
            this.state = 'DEAD';
            this.deathTimer = 2.6;
            if (window.AudioMgr) window.AudioMgr.playBossDefeat();
            if (window.Camera) window.Camera.addTrauma(0.85);
        }
    }

    update(dt, player, platforms) {
        if (this.hurtCooldown > 0) this.hurtCooldown -= dt;
        if (this.flashTimer > 0) this.flashTimer -= dt;
        this.animTimer += dt * (this.enraged ? 12 : 7.5);

        // 1. Update Projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.update(dt, player, platforms);
            if (p.dead) this.projectiles.splice(i, 1);
        }

        // 2. Update Ground Shockwaves
        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
            const sw = this.shockwaves[i];
            sw.update(dt, player);
            if (sw.dead) this.shockwaves.splice(i, 1);
        }

        // 3. Update Whirlwinds (Blade Cyclones)
        for (let i = this.whirlwinds.length - 1; i >= 0; i--) {
            const ww = this.whirlwinds[i];
            ww.update(dt, player, platforms);
            if (ww.dead) this.whirlwinds.splice(i, 1);
        }

        // 4. Update Meteor Swords (Sword Rain)
        for (let i = this.meteorSwords.length - 1; i >= 0; i--) {
            const ms = this.meteorSwords[i];
            ms.update(dt, player, platforms);
            if (ms.dead) this.meteorSwords.splice(i, 1);
        }

        // 5. Update Shadow Clones
        for (let i = this.clones.length - 1; i >= 0; i--) {
            const cl = this.clones[i];
            cl.update(dt, player, platforms);
            if (cl.dead) this.clones.splice(i, 1);
        }

        // 6. Update Cursed Flame Pillars
        for (let i = this.flamePillars.length - 1; i >= 0; i--) {
            const fp = this.flamePillars[i];
            fp.update(dt, player);
            if (fp.dead) this.flamePillars.splice(i, 1);
        }

        // Ambient Demonic Hellfire Aura
        if (Math.random() < (this.enraged ? 0.9 : 0.45) && window.Particles) {
            window.Particles.spawnBossDarkFlame(this.x + this.width / 2, this.y + this.height * 0.55, this.enraged);
            if (this.enraged && Math.random() < 0.3) {
                window.Particles.spawnHellfireSparks(this.x + this.width / 2, this.y + this.height - 4, 3);
            }
        }

        // Dead sequence
        if (this.state === 'DEAD') {
            this.deathTimer -= dt;
            if (Math.random() < 0.7 && window.Particles) {
                window.Particles.spawnInkSplatter(this.x + Math.random() * this.width, this.y + Math.random() * this.height, 12);
                window.Particles.spawnSparkle(this.x + Math.random() * this.width, this.y + Math.random() * this.height, '#ff0055', 10);
            }
            if (this.deathTimer <= 0 && !this.defeatHandled) {
                this.defeatHandled = true;
                this.dead = true;
                // Erupt massive coin & gem explosion!
                if (window.Game) {
                    for (let c = 0; c < 45; c++) {
                        const coin = new Coin(this.x + 20 + (Math.random() - 0.5) * 90, this.y + 40 + (Math.random() - 0.5) * 40);
                        coin.vy = -6 - Math.random() * 9;
                        window.Game.coins.push(coin);
                    }
                    for (let g = 0; g < 15; g++) {
                        const gem = new Gem(this.x + 20 + (Math.random() - 0.5) * 70, this.y + 30 + (Math.random() - 0.5) * 40);
                        gem.vy = -7 - Math.random() * 8;
                        window.Game.gems.push(gem);
                    }
                    if (window.Game.exitShrine) {
                        window.Game.exitShrine.locked = false;
                        if (window.Particles) {
                            window.Particles.spawnShockwave(window.Game.exitShrine.x + 38, window.Game.exitShrine.y + 48, 85, '#00f0ff');
                            window.Particles.spawnFloatingText('SHRINE UNSEALED!', window.Game.exitShrine.x + 38, window.Game.exitShrine.y - 20, '#ffd700', 24);
                        }
                    }
                }
            }
            return;
        }

        // Physics: Gravity & Platform Collision (Tunneling prevention)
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
        if (this.state !== 'SLAM_PREP' && this.state !== 'SLAM_FALL' && this.state !== 'TELEPORT_OUT' && this.state !== 'WHIRLWIND_SPIN') {
            this.facing = dx > 0 ? 1 : -1;
        }

        this.stateTimer -= dt;

        // State Machine Processing
        switch (this.state) {
            case 'INTRO':
                if (this.stateTimer <= 0) {
                    if (window.AudioMgr) window.AudioMgr.playBossRoar();
                    if (window.Camera) window.Camera.addTrauma(0.4);
                    if (window.Particles) {
                        window.Particles.spawnFloatingText('DEMON SHOGUN AWAKENS!', this.x + this.width / 2, this.y - 30, '#ff1a40', 24);
                        window.Particles.spawnShockwave(this.x + this.width / 2, this.y + this.height, 70, '#9d00ff');
                    }
                    this.state = 'IDLE';
                    this.stateTimer = 1.0;
                }
                break;

            case 'IDLE':
                if (this.stateTimer <= 0) {
                    this.decideNextMove(dist, player);
                }
                break;

            case 'CHASE':
                const chaseSpeed = this.enraged ? 5.2 : 3.8;
                this.x += this.facing * chaseSpeed;
                if (dist < 110) {
                    this.state = 'CLEAVE';
                    this.cleavePhase = 0;
                    this.stateTimer = this.enraged ? 0.18 : 0.32; // Quick windup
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
                    const arcX = this.x + (this.facing > 0 ? this.width + 25 : -25);
                    const arcY = this.y + this.height * 0.45;
                    if (window.Particles) {
                        window.Particles.spawnSlashArc(arcX, arcY, this.facing, 110, 0, this.enraged ? '#ff0055' : '#9d00ff');
                        window.Particles.spawnShockwave(arcX, arcY, 48, '#ff1a40');
                    }
                    // Melee damage check
                    if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                        if (dist < 120 && Math.abs(player.y - this.y) < 65) {
                            player.takeDamage(25);
                        }
                    }
                } else if (this.cleavePhase === 1 && this.stateTimer <= 0) {
                    // Followup Combo Slice
                    this.cleavePhase = 2;
                    this.stateTimer = 0.20;
                    if (window.AudioMgr) window.AudioMgr.playKatanaSlash(2);
                    const arcX = this.x + (this.facing > 0 ? this.width + 30 : -30);
                    const arcY = this.y + this.height * 0.4;
                    if (window.Particles) {
                        window.Particles.spawnSlashArc(arcX, arcY, this.facing, 120, -0.4, '#ff1a40');
                    }
                    if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                        if (dist < 125 && Math.abs(player.y - this.y) < 65) {
                            player.takeDamage(25);
                        }
                    }
                } else if (this.cleavePhase === 2 && this.stateTimer <= 0) {
                    if (this.enraged) {
                        // Enraged Phase 2: 3rd Overhead Execution Cleave + Ground Fire!
                        this.cleavePhase = 3;
                        this.stateTimer = 0.22;
                        if (window.AudioMgr) {
                            window.AudioMgr.playKatanaSlash(3);
                            window.AudioMgr.playFlameErupt();
                        }
                        if (window.Camera) window.Camera.addTrauma(0.45);
                        const arcX = this.x + (this.facing > 0 ? this.width + 35 : -35);
                        const arcY = this.y + this.height * 0.55;
                        if (window.Particles) {
                            window.Particles.spawnSlashArc(arcX, arcY, this.facing, 135, 0.3, '#ffffff');
                            window.Particles.spawnHellfireSparks(arcX, this.y + this.height, 20);
                        }
                        if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                            if (dist < 135 && Math.abs(player.y - this.y) < 65) {
                                player.takeDamage(40);
                            }
                        }
                    } else {
                        this.state = 'IDLE';
                        this.stateTimer = 0.55;
                    }
                } else if (this.cleavePhase === 3 && this.stateTimer <= 0) {
                    this.state = 'IDLE';
                    this.stateTimer = 0.4;
                }
                break;

            case 'SLAM_PREP':
                // Leap high towards player
                this.x += this.facing * (this.enraged ? 6.0 : 4.2);
                if (this.vy > 0 || this.stateTimer <= 0) {
                    this.state = 'SLAM_FALL';
                    this.vy = 26; // Rapid downward smash
                }
                break;

            case 'SLAM_FALL':
                if (this.onGround) {
                    if (window.AudioMgr) {
                        window.AudioMgr.playBossSlam();
                        if (this.enraged) window.AudioMgr.playFlameErupt();
                    }
                    if (window.Camera) window.Camera.addTrauma(0.65);
                    if (window.Particles) {
                        window.Particles.spawnShockwave(this.x + this.width / 2, this.y + this.height, 85, '#ff0055');
                        window.Particles.spawnDust(this.x + this.width / 2, this.y + this.height, 1);
                        window.Particles.spawnDust(this.x + this.width / 2, this.y + this.height, -1);
                        window.Particles.spawnHellfireSparks(this.x + this.width / 2, this.y + this.height, 25);
                    }
                    // Spawn left and right shockwaves
                    this.shockwaves.push(new BossShockwave(this.x + this.width / 2, this.y + this.height - 40, -1));
                    this.shockwaves.push(new BossShockwave(this.x + this.width / 2, this.y + this.height - 40, 1));

                    // In Phase 2: Also spawn 2 flame pillars!
                    if (this.enraged) {
                        this.flamePillars.push(new BossFlamePillar(this.x - 140, 460));
                        this.flamePillars.push(new BossFlamePillar(this.x + 140, 460));
                    }

                    // Direct stomp damage
                    if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                        if (dist < 90 && Math.abs(player.y - this.y) < 55) {
                            player.takeDamage(35);
                        }
                    }
                    this.state = 'IDLE';
                    this.stateTimer = this.enraged ? 0.38 : 0.65;
                }
                break;

            case 'TELEPORT_OUT':
                if (this.stateTimer <= 0) {
                    if (window.Particles) {
                        window.Particles.spawnSmokePuff(this.x + this.width / 2, this.y + this.height / 2, 28, '#220033');
                    }
                    // Reappear directly behind player or flank
                    const arenaMin = 180;
                    const arenaMax = 1800;
                    const behindX = player.x + (player.facing > 0 ? -95 : 95);
                    const targetX = Math.max(arenaMin, Math.min(arenaMax, behindX));
                    this.x = targetX;
                    this.state = 'TELEPORT_IN';
                    this.stateTimer = 0.22;
                    if (window.Particles) {
                        window.Particles.spawnShockwave(this.x + this.width / 2, this.y + this.height / 2, 55, '#9d00ff');
                        window.Particles.spawnDashSparks(this.x + this.width / 2, this.y + this.height / 2, this.facing);
                    }
                }
                break;

            case 'TELEPORT_IN':
                if (this.stateTimer <= 0) {
                    // Instant ambush strike
                    if (dist < 135) {
                        this.state = 'CLEAVE';
                        this.cleavePhase = 0;
                        this.stateTimer = 0.15;
                    } else {
                        this.state = 'DARK_WAVE';
                        this.stateTimer = 0.18;
                    }
                }
                break;

            case 'DARK_WAVE':
                if (this.stateTimer <= 0) {
                    if (window.AudioMgr) window.AudioMgr.playBossWave();
                    if (window.Camera) window.Camera.addTrauma(0.32);
                    const spawnX = this.x + (this.facing > 0 ? this.width + 10 : -35);
                    const spawnY = this.y + this.height * 0.35;
                    this.projectiles.push(new BossDarkWave(spawnX, spawnY, this.facing, this.enraged ? 9.8 : 8.2));

                    if (this.enraged) {
                        // Phase 2: Fan spread staggered waves
                        setTimeout(() => {
                            if (this.state !== 'DEAD') {
                                this.projectiles.push(new BossDarkWave(spawnX, spawnY - 18, this.facing, 8.8));
                                this.projectiles.push(new BossDarkWave(spawnX, spawnY + 16, this.facing, 9.2));
                            }
                        }, 180);
                    }
                    this.state = 'IDLE';
                    this.stateTimer = this.enraged ? 0.45 : 0.75;
                }
                break;

            // --- NEW POWER 1: SHADOW BLADE CYCLONE (WHIRLWIND) ---
            case 'WHIRLWIND_SPIN':
                if (this.stateTimer <= 0) {
                    if (window.AudioMgr) window.AudioMgr.playBossWhirlwind();
                    if (window.Camera) window.Camera.addTrauma(0.4);
                    const spawnX = this.x + (this.facing > 0 ? this.width + 15 : -65);
                    const spawnY = this.y - 10;
                    this.whirlwinds.push(new BossWhirlwind(spawnX, spawnY, this.facing, this.enraged ? 7.2 : 5.4));

                    if (this.enraged) {
                        // In Phase 2: Spawn twin whirlwind behind as well!
                        this.whirlwinds.push(new BossWhirlwind(this.x + (-this.facing > 0 ? this.width + 15 : -65), spawnY, -this.facing, 6.0));
                    }
                    this.state = 'IDLE';
                    this.stateTimer = this.enraged ? 0.5 : 0.85;
                }
                break;

            // --- NEW POWER 2: HELLFIRE METEOR SWORD RAIN ---
            case 'METEOR_SUMMON':
                if (this.stateTimer <= 0) {
                    if (window.AudioMgr) window.AudioMgr.playBossThunder();
                    if (window.Camera) window.Camera.addTrauma(0.5);

                    // Target positions surrounding the player
                    const swordCount = this.enraged ? 5 : 3;
                    const spread = this.enraged ? 100 : 130;
                    for (let s = 0; s < swordCount; s++) {
                        const offset = (s - Math.floor(swordCount / 2)) * spread;
                        const targetX = Math.max(160, Math.min(1840, player.x + offset));
                        this.meteorSwords.push(new BossMeteorSword(targetX, 460));
                    }
                    this.state = 'IDLE';
                    this.stateTimer = this.enraged ? 0.6 : 0.95;
                }
                break;

            // --- NEW POWER 3: SHADOW CLONES AMBUSH ---
            case 'CLONE_SUMMON':
                if (this.stateTimer <= 0) {
                    if (window.AudioMgr) window.AudioMgr.playCloneSummon();
                    if (window.Camera) window.Camera.addTrauma(0.35);

                    // Spawn 2 shadow apparitions rushing from both sides
                    this.clones.push(new BossShadowClone(player.x - 220, player.y, 1));
                    this.clones.push(new BossShadowClone(player.x + 220, player.y, -1));

                    if (window.Particles) {
                        window.Particles.spawnCloneBurst(player.x - 220, player.y + 35);
                        window.Particles.spawnCloneBurst(player.x + 220, player.y + 35);
                    }
                    this.state = 'IDLE';
                    this.stateTimer = this.enraged ? 0.45 : 0.8;
                }
                break;

            // --- NEW POWER 4: CURSED FLAME GEYSERS ---
            case 'FLAME_ERUPT':
                if (this.stateTimer <= 0) {
                    if (window.AudioMgr) window.AudioMgr.playFlameErupt();
                    if (window.Camera) window.Camera.addTrauma(0.42);

                    // Sequential flame pillars under player path
                    const pDir = player.facing;
                    this.flamePillars.push(new BossFlamePillar(player.x, 460));
                    this.flamePillars.push(new BossFlamePillar(player.x + pDir * 90, 460));
                    this.flamePillars.push(new BossFlamePillar(player.x + pDir * 180, 460));

                    this.state = 'IDLE';
                    this.stateTimer = this.enraged ? 0.5 : 0.85;
                }
                break;

            // --- NEW POWER 5: DEMONIC ROAR SHOCKWAVE ---
            case 'DEMON_ROAR':
                if (!this.roarPushed && this.stateTimer < 0.9) {
                    this.roarPushed = true;
                    // Knockback player away from boss
                    const pushDir = player.x > this.x ? 1 : -1;
                    player.vx = pushDir * 10.5;
                    player.vy = -5.0;

                    if (window.AudioMgr) window.AudioMgr.playBossRoar();
                    if (window.Camera) window.Camera.addTrauma(0.65);
                    if (window.Particles) {
                        window.Particles.spawnShockwave(this.x + this.width / 2, this.y + this.height * 0.4, 95, '#ff0055');
                    }
                }
                if (this.stateTimer <= 0) {
                    this.state = 'IDLE';
                    this.stateTimer = 0.6;
                }
                break;
        }
    }

    decideNextMove(dist, player) {
        if (dist < 120) {
            // Close Range Attacks
            const r = Math.random();
            if (r < 0.40) {
                this.state = 'CLEAVE';
                this.cleavePhase = 0;
                this.stateTimer = this.enraged ? 0.16 : 0.30;
            } else if (r < 0.65) {
                this.state = 'WHIRLWIND_SPIN';
                this.stateTimer = this.enraged ? 0.25 : 0.45;
            } else if (r < 0.85) {
                this.state = 'SLAM_PREP';
                this.vy = -14.2;
                this.stateTimer = 0.55;
            } else {
                this.state = 'FLAME_ERUPT';
                this.stateTimer = 0.3;
            }
        } else if (dist < 340) {
            // Mid Range Attacks
            const r = Math.random();
            if (r < 0.25) {
                this.state = 'DARK_WAVE';
                this.stateTimer = 0.22;
            } else if (r < 0.48) {
                this.state = 'CLONE_SUMMON';
                this.stateTimer = 0.35;
            } else if (r < 0.70) {
                this.state = 'METEOR_SUMMON';
                this.stateTimer = 0.38;
            } else if (r < 0.88) {
                this.state = 'CHASE';
                this.stateTimer = 1.6;
            } else {
                this.state = 'SLAM_PREP';
                this.vy = -14.8;
                this.stateTimer = 0.6;
            }
        } else {
            // Long Range Attacks
            const r = Math.random();
            if (r < 0.32) {
                this.state = 'TELEPORT_OUT';
                this.stateTimer = 0.28;
            } else if (r < 0.60) {
                this.state = 'METEOR_SUMMON';
                this.stateTimer = 0.38;
            } else if (r < 0.82) {
                this.state = 'WHIRLWIND_SPIN';
                this.stateTimer = 0.35;
            } else {
                this.state = 'CHASE';
                this.stateTimer = 2.0;
            }
        }
    }

    draw(ctx, camera) {
        if (window.Game && window.Game.renderer && window.Game.renderer.addLight) {
            window.Game.renderer.addLight(this.x + this.width / 2, this.y + this.height / 2, 210, this.enraged ? '#ff0044' : '#a000ff', 0.9, 0.1);
        }

        // 1. Draw sub-hazards and projectiles
        for (let fp of this.flamePillars) fp.draw(ctx, camera);
        for (let ms of this.meteorSwords) ms.draw(ctx, camera);
        for (let ww of this.whirlwinds) ww.draw(ctx, camera);
        for (let cl of this.clones) cl.draw(ctx, camera);
        for (let p of this.projectiles) p.draw(ctx, camera);
        for (let sw of this.shockwaves) sw.draw(ctx, camera);

        if (this.state === 'TELEPORT_OUT') return;
        if (this.dead && this.deathTimer <= 0) return;

        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx + this.width / 2, sy + this.height / 2);
        ctx.scale(this.facing, 1);

        // Flash white on hit
        if (this.flashTimer > 0) {
            ctx.filter = 'brightness(3.5) contrast(2)';
        }

        // Enraged Demonic Pulsing Aura
        if (this.enraged) {
            ctx.shadowColor = '#ff0055';
            ctx.shadowBlur = 28 + Math.sin(this.animTimer) * 12;
        } else {
            ctx.shadowColor = '#6600cc';
            ctx.shadowBlur = 16;
        }

        // 1. Billowing Demonic Battle Cape (Haori)
        const capeWave = Math.sin(this.animTimer) * (this.enraged ? 11 : 8);
        ctx.fillStyle = this.enraged ? '#3d0012' : '#140822';
        ctx.beginPath();
        ctx.moveTo(-16, -24);
        ctx.quadraticCurveTo(-40, -6 + capeWave, -54, 38 + capeWave);
        ctx.lineTo(-20, 40);
        ctx.quadraticCurveTo(-14, 10, -14, -20);
        ctx.closePath();
        ctx.fill();

        // Cape gold embroidery edge
        ctx.strokeStyle = this.enraged ? '#ff0055' : '#d4af37';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-16, -24);
        ctx.quadraticCurveTo(-40, -6 + capeWave, -54, 38 + capeWave);
        ctx.stroke();

        // 2. Heavy Armored Legs & Greaves (Suneate)
        ctx.fillStyle = '#08090d';
        ctx.fillRect(-22, 16, 16, 32);
        ctx.fillRect(4, 16, 16, 32);
        // Gold armor bands
        ctx.fillStyle = this.enraged ? '#ff0055' : '#d4af37';
        ctx.fillRect(-22, 26, 16, 3);
        ctx.fillRect(4, 26, 16, 3);

        // 3. Demonic Samurai Torso (Do Armor)
        ctx.fillStyle = '#0d0d14';
        ctx.fillRect(-24, -26, 48, 44);
        // Crimson Crest plate
        ctx.fillStyle = this.enraged ? '#ff0044' : '#881122';
        ctx.fillRect(-18, -20, 36, 16);
        // Golden Samurai Belt (Obi & Kusazuri tassets)
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(-26, 12, 52, 6);

        // 4. Heavy Shoulder Pauldrons (O-Sode)
        ctx.fillStyle = '#171922';
        ctx.fillRect(-32, -32, 14, 24);
        ctx.fillRect(18, -32, 14, 24);
        ctx.fillStyle = this.enraged ? '#ff1a40' : '#c49a37';
        ctx.fillRect(-32, -32, 14, 4);
        ctx.fillRect(18, -32, 14, 4);

        // 5. Giant Horned Demon Kabuto Helmet
        ctx.fillStyle = '#0a0a10';
        ctx.beginPath();
        ctx.arc(0, -32, 20, Math.PI, 0);
        ctx.lineTo(20, -22);
        ctx.lineTo(-20, -22);
        ctx.closePath();
        ctx.fill();

        // Golden Crescent Kuwagata Horns (Phase 2 Burning Flame Horns!)
        ctx.fillStyle = this.enraged ? '#ff0055' : '#ffd700';
        ctx.shadowColor = this.enraged ? '#ff0055' : '#ffd700';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.quadraticCurveTo(26, -60, 38, -54);
        ctx.quadraticCurveTo(24, -44, 6, -34);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.quadraticCurveTo(-26, -60, -38, -54);
        ctx.quadraticCurveTo(-24, -44, -6, -34);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;

        // Crimson Demon Menpo Mask with Fangs
        ctx.fillStyle = '#aa1122';
        ctx.fillRect(-14, -24, 28, 12);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-8, -14, 4, 4);
        ctx.fillRect(4, -14, 4, 4);

        // Glowing Demonic Crimson/Violet Eyes
        ctx.fillStyle = this.enraged ? '#ffffff' : '#ff1a30';
        ctx.shadowColor = this.enraged ? '#ff0055' : '#ff1a30';
        ctx.shadowBlur = 18;
        ctx.fillRect(4, -28, 8, 3.5);
        ctx.fillRect(-12, -28, 8, 3.5);
        ctx.shadowBlur = 0;

        // 6. Massive Cursed Odachi Greatsword (76px Blade)
        ctx.save();
        if (this.state === 'CLEAVE' && (this.cleavePhase === 1 || this.cleavePhase === 3)) {
            ctx.rotate(0.65);
            ctx.translate(22, -10);
        } else if (this.state === 'SLAM_PREP' || this.state === 'METEOR_SUMMON') {
            ctx.rotate(-1.25);
            ctx.translate(-12, -22);
        } else if (this.state === 'WHIRLWIND_SPIN') {
            ctx.rotate(this.animTimer * 2.5);
        }

        // Sword Hilt & Tsuba guard
        ctx.fillStyle = '#111';
        ctx.fillRect(14, -12, 6, 24);
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(10, -14, 14, 4);

        // Cursed Dark Steel Blade with Runes (Flames in Phase 2!)
        ctx.strokeStyle = this.enraged ? '#ff0055' : '#d0d8e0';
        ctx.lineWidth = 5.0;
        ctx.shadowColor = this.enraged ? '#ff0055' : '#9d00ff';
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.moveTo(17, -14);
        ctx.lineTo(70, -50);
        ctx.stroke();

        // Inner glowing core
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(17, -14);
        ctx.lineTo(67, -48);
        ctx.stroke();
        ctx.restore();

        ctx.restore();

        // Alert icon during heavy attacks
        if (this.state === 'CLEAVE' || this.state === 'DARK_WAVE' || this.state === 'SLAM_FALL' ||
            this.state === 'WHIRLWIND_SPIN' || this.state === 'METEOR_SUMMON' || this.state === 'FLAME_ERUPT') {
            this.drawAlertIcon(ctx, camera);
        }
    }
}

window.Boss = Boss;
window.BossShockwave = BossShockwave;
window.BossDarkWave = BossDarkWave;
window.BossWhirlwind = BossWhirlwind;
window.BossMeteorSword = BossMeteorSword;
window.BossShadowClone = BossShadowClone;
window.BossFlamePillar = BossFlamePillar;
