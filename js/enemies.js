// ==========================================
// ENEMIES (Ashigaru Spearman, Ronin Swordsman, Tower Gunner)
// ==========================================
class EnemyBase {
    constructor(x, y, patrolDist = 120) {
        this.x = x;
        this.y = y;
        this.startX = x;
        this.patrolDist = patrolDist;
        this.width = 34;
        this.height = 54;
        this.facing = -1;
        this.vx = 0;
        this.speed = 1.6;

        this.hp = 1;
        this.dead = false;
        this.state = 'PATROL';
        this.alertTimer = 0;
        this.animTimer = 0;
        this.visionRange = 190;
    }

    takeHit(dmg = 1) {
        if (this.dead) return;
        this.hp -= dmg;
        if (this.hp <= 0) {
            this.dead = true;
            window.AudioMgr.playEnemyDeath();
            window.Particles.spawnInkSplatter(this.x + this.width / 2, this.y + this.height / 2, 28);
            if (window.onEnemyKilled) window.onEnemyKilled(this.x + this.width / 2, this.y);
        }
    }

    checkVision(player) {
        if (player.isDisguised || player.dead) return false;
        const dx = (player.x + player.width / 2) - (this.x + this.width / 2);
        const dy = Math.abs((player.y + player.height / 2) - (this.y + this.height / 2));
        const inFront = (this.facing > 0 && dx > 0) || (this.facing < 0 && dx < 0);
        return inFront && Math.abs(dx) < this.visionRange && dy < 60;
    }

    drawAlertIcon(ctx, camera) {
        if (this.state === 'ALERT' || this.state === 'ATTACK') {
            const sx = this.x + this.width / 2 - camera.drawX;
            const sy = this.y - 20 - camera.drawY;
            ctx.save();
            ctx.fillStyle = '#ff2639';
            ctx.shadowColor = '#ff2639';
            ctx.shadowBlur = 10;
            ctx.font = '900 20px "Cinzel", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('!', sx, sy);
            ctx.restore();
        }
    }
}

// 1. Ashigaru Bamboo Spearman
class Spearman extends EnemyBase {
    constructor(x, y, patrolDist = 140) {
        super(x, y, patrolDist);
        this.hp = 1;
        this.attackCooldown = 0;
        this.isLunge = false;
    }

    update(dt, player, platforms) {
        if (this.dead) return;
        this.animTimer += dt * 6;
        if (this.attackCooldown > 0) this.attackCooldown -= dt;

        const seesPlayer = this.checkVision(player);

        if (seesPlayer) {
            this.state = 'ALERT';
            const dist = Math.abs(player.x - this.x);
            if (dist < 85 && this.attackCooldown <= 0) {
                this.state = 'ATTACK';
                this.isLunge = true;
                this.attackCooldown = 1.8;
                this.vx = this.facing * 5.6;
            } else {
                this.isLunge = false;
                this.vx = this.facing * 2.3;
            }
        } else {
            this.state = 'PATROL';
            this.isLunge = false;
            if (this.facing > 0 && this.x > this.startX + this.patrolDist) {
                this.facing = -1;
            } else if (this.facing < 0 && this.x < this.startX - this.patrolDist) {
                this.facing = 1;
            }
            this.vx = this.facing * this.speed;
        }

        this.x += this.vx;

        if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
            const hitDist = this.isLunge ? 50 : 28;
            if (Math.abs(player.x - this.x) < hitDist && Math.abs(player.y - this.y) < 40) {
                player.takeDamage(1);
            }
        }
    }

    draw(ctx, camera) {
        if (this.dead) return;
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx + this.width / 2, sy + this.height / 2);
        ctx.scale(this.facing, 1);

        // Body Silhouette
        ctx.fillStyle = '#0f1014';
        ctx.fillRect(-10, -18, 20, 36);

        // Conical Jingasa War Hat with clan crest
        ctx.fillStyle = '#171820';
        ctx.beginPath();
        ctx.moveTo(0, -27);
        ctx.lineTo(-20, -17);
        ctx.lineTo(20, -17);
        ctx.closePath();
        ctx.fill();

        // Red Glowing Eye
        ctx.fillStyle = '#ff2233';
        ctx.shadowColor = '#ff2233';
        ctx.shadowBlur = 8;
        ctx.fillRect(4, -15, 3.5, 2);
        ctx.shadowBlur = 0;

        // Long Bamboo Yari Spear with Red Tassel
        ctx.strokeStyle = '#8f6f40';
        ctx.lineWidth = 3.8;
        const spearOffset = this.isLunge ? 24 : 8;
        ctx.beginPath();
        ctx.moveTo(-12, 4);
        ctx.lineTo(spearOffset + 34, -4);
        ctx.stroke();

        // Red Spear Tassel
        ctx.fillStyle = '#d41922';
        ctx.beginPath();
        ctx.arc(spearOffset + 32, -4, 4, 0, Math.PI * 2);
        ctx.fill();

        // Polished Steel Spearhead Blade
        ctx.fillStyle = '#e8ecf0';
        ctx.beginPath();
        ctx.moveTo(spearOffset + 34, -8);
        ctx.lineTo(spearOffset + 50, -4);
        ctx.lineTo(spearOffset + 34, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
        this.drawAlertIcon(ctx, camera);
    }
}

// 2. Ronin Shadow Swordsman
class Swordsman extends EnemyBase {
    constructor(x, y, patrolDist = 160) {
        super(x, y, patrolDist);
        this.hp = 2;
        this.slashTimer = 0;
    }

    update(dt, player, platforms) {
        if (this.dead) return;
        this.animTimer += dt * 8;
        if (this.slashTimer > 0) this.slashTimer -= dt;

        const seesPlayer = this.checkVision(player);

        if (seesPlayer) {
            this.state = 'ALERT';
            const dx = player.x - this.x;
            this.facing = dx > 0 ? 1 : -1;
            const dist = Math.abs(dx);

            if (dist < 48) {
                this.state = 'ATTACK';
                this.vx = 0;
                if (this.slashTimer <= 0) {
                    this.slashTimer = 1.0;
                    if (!player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                        player.takeDamage(1);
                    }
                }
            } else {
                this.vx = this.facing * 3.8;
            }
        } else {
            this.state = 'PATROL';
            if (this.facing > 0 && this.x > this.startX + this.patrolDist) {
                this.facing = -1;
            } else if (this.facing < 0 && this.x < this.startX - this.patrolDist) {
                this.facing = 1;
            }
            this.vx = this.facing * 1.8;
        }

        this.x += this.vx;
    }

    draw(ctx, camera) {
        if (this.dead) return;
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx + this.width / 2, sy + this.height / 2);
        ctx.scale(this.facing, 1);

        // Body Silhouette with Ronin Cape
        ctx.fillStyle = '#0a0a0e';
        ctx.fillRect(-11, -19, 22, 38);

        // Fluttering Crimson Headband
        ctx.fillStyle = '#e61928';
        ctx.fillRect(-12, -18, 24, 3.5);

        // Flowing Ronin Haori cloak
        const haoriWave = Math.sin(this.animTimer) * 4;
        ctx.beginPath();
        ctx.moveTo(-10, -10);
        ctx.quadraticCurveTo(-18, -4 + haoriWave, -24, 14 + haoriWave);
        ctx.lineTo(-11, 16);
        ctx.closePath();
        ctx.fill();

        // Glowing Red Ronin Eyes
        ctx.fillStyle = '#ff1a1a';
        ctx.shadowColor = '#ff1a1a';
        ctx.shadowBlur = 8;
        ctx.fillRect(3, -14, 4, 2);
        ctx.shadowBlur = 0;

        // Katana Blade
        ctx.strokeStyle = '#e0e5eb';
        ctx.lineWidth = 3.2;
        if (this.state === 'ATTACK') {
            // Slashing crimson arc trail
            ctx.shadowColor = '#ff2b2b';
            ctx.shadowBlur = 10;
            ctx.strokeStyle = '#ff3344';
            ctx.beginPath();
            ctx.arc(10, -5, 28, -Math.PI / 4, Math.PI / 3);
            ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.moveTo(2, 4);
            ctx.lineTo(26, -14);
            ctx.stroke();
        }

        ctx.restore();
        this.drawAlertIcon(ctx, camera);
    }
}

// 3. Tower Gunner / Sniper (with Red Laser Targeting Line!)
class Gunner extends EnemyBase {
    constructor(x, y) {
        super(x, y, 0);
        this.hp = 1;
        this.shootTimer = 0;
        this.shootInterval = 2.4;
        this.darts = [];
        this.visionRange = 460;
    }

    update(dt, player, platforms) {
        if (this.dead) return;
        this.shootTimer += dt;

        const dx = (player.x + player.width / 2) - (this.x + this.width / 2);
        this.facing = dx > 0 ? 1 : -1;

        if (this.shootTimer >= this.shootInterval && !player.isDisguised && !player.dead) {
            this.shootTimer = 0;
            const dy = (player.y + player.height / 2) - (this.y + 12);
            const dist = Math.hypot(dx, dy);
            if (dist < this.visionRange) {
                const speed = 7.8;
                const vx = (dx / dist) * speed;
                const vy = (dy / dist) * speed;
                this.darts.push(new EnemyDart(this.x + (this.facing > 0 ? 28 : -8), this.y + 12, vx, vy));
            }
        }

        for (let i = this.darts.length - 1; i >= 0; i--) {
            const dart = this.darts[i];
            dart.update(dt, platforms);

            if (!dart.dead && !player.dead && player.invincibleTimer <= 0 && !player.isDashing) {
                if (Math.abs(dart.x - (player.x + player.width / 2)) < 26 &&
                    Math.abs(dart.y - (player.y + player.height / 2)) < 28) {
                    if (player.isAttacking) {
                        // Katana cuts down or deflects dart!
                        dart.dead = true;
                        if (window.AudioMgr) window.AudioMgr.playSwordClash();
                        if (window.Particles) {
                            window.Particles.spawnSparkle(dart.x, dart.y, '#ffffff', 10);
                            window.Particles.spawnFloatingText('DEFLECT!', dart.x, dart.y - 12, '#00f0ff', 16);
                        }
                    } else if (player.isSliding) {
                        // Sliding underneath the high dart projectile
                    } else {
                        player.takeDamage(1);
                        dart.dead = true;
                    }
                }
            }

            if (dart.dead) {
                this.darts.splice(i, 1);
            }
        }
    }

    draw(ctx, camera) {
        for (let d of this.darts) {
            d.draw(ctx, camera);
        }

        if (this.dead) return;
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        // Dramatic Red Aiming Laser Guide Line when readying shot!
        if (this.shootTimer > this.shootInterval * 0.55 && window.Game && window.Game.player) {
            const p = window.Game.player;
            if (!p.isDisguised && !p.dead) {
                ctx.save();
                const aimProgress = (this.shootTimer - this.shootInterval * 0.55) / (this.shootInterval * 0.45);
                ctx.strokeStyle = `rgba(255, 30, 40, ${aimProgress * 0.65})`;
                ctx.lineWidth = 1.5;
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                ctx.moveTo(sx + (this.facing > 0 ? 28 : -6), sy + 12);
                ctx.lineTo(p.x + p.width / 2 - camera.drawX, p.y + p.height / 2 - camera.drawY);
                ctx.stroke();
                if (window.Game && window.Game.renderer && window.Game.renderer.addLight) {
                    window.Game.renderer.addLight(p.x + p.width / 2, p.y + p.height / 2, 45, '#ff2233', 0.85);
                }
                ctx.restore();
            }
        }

        if (window.Game && window.Game.renderer && window.Game.renderer.addLight) {
            window.Game.renderer.addLight(this.x + this.width / 2, this.y + 10, 60, '#ff3344', 0.45);
        }

        ctx.save();
        ctx.translate(sx + this.width / 2, sy + this.height / 2);
        ctx.scale(this.facing, 1);

        // Silhouette
        ctx.fillStyle = '#0d0d12';
        ctx.fillRect(-10, -18, 20, 36);

        // Straw hat
        ctx.beginPath();
        ctx.moveTo(0, -27);
        ctx.lineTo(-17, -18);
        ctx.lineTo(17, -18);
        ctx.closePath();
        ctx.fill();

        // Aimed Long Musket / Blowgun
        ctx.strokeStyle = '#6e5436';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(-4, -4);
        ctx.lineTo(28, -2);
        ctx.stroke();

        ctx.restore();
    }
}

window.Spearman = Spearman;
window.Swordsman = Swordsman;
window.Gunner = Gunner;
