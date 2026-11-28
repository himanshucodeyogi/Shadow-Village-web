// ==========================================
// NINJA ARASHI - Projectiles: Player Shuriken & Enemy Darts
// ==========================================

// --- Projectile: Cross-Fire Shuriken Star ---
class Shuriken {
    constructor(x, y, dir, vy = 0) {
        this.x = x;
        this.y = y;
        this.width = 22;
        this.height = 22;
        this.dir = dir; // 1 (right) or -1 (left)
        this.speed = 17.5 * dir;
        this.vy = vy;
        this.angle = 0;
        this.rotSpeed = 0.82 * dir;
        this.life = 1.8;
        this.dead = false;
        this.trailTimer = 0;
    }

    update(dt, platforms) {
        this.x += this.speed;
        this.y += this.vy;
        this.angle += this.rotSpeed;
        this.life -= dt;
        if (this.life <= 0) this.dead = true;

        // Blazing cyan cross-fire sparks & motion trail
        this.trailTimer += dt;
        if (this.trailTimer > 0.035) {
            this.trailTimer = 0;
            if (window.Particles) {
                window.Particles.spawnCrossFireSparks(this.x, this.y, this.dir);
            }
        }

        // Check platform collision
        for (let p of platforms) {
            if (this.x > p.x && this.x < p.x + p.w &&
                this.y > p.y && this.y < p.y + p.h) {
                this.dead = true;
                if (window.Particles) {
                    window.Particles.spawnSparkle(this.x, this.y, '#ffffff', 8);
                    window.Particles.spawnWallSparks(this.x, this.y, -this.dir);
                }
                if (window.AudioMgr) window.AudioMgr.playShurikenHit();
                break;
            }
        }
    }

    draw(ctx, camera) {
        if (window.Game && window.Game.renderer) {
            window.Game.renderer.addLight(this.x, this.y, 80, '#00f0ff', 0.85);
        }

        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(this.angle);

        // 1. Spinning Razor Disc Blur
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.stroke();

        // 2. Luminous Cyan Cross-Fire Spiritual Aura
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 16;

        // 3. 4-Point Beveled Razor Cross-Fire Star Blades
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2;
            const aRight = a + Math.PI / 4;
            ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
            ctx.lineTo(Math.cos(aRight) * 4.2, Math.sin(aRight) * 4.2);
        }
        ctx.closePath();
        ctx.fill();

        // Steel Bevel Shadows on alternating blade faces
        ctx.fillStyle = '#6ed5f0';
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2;
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
            ctx.lineTo(Math.cos(a + Math.PI / 4) * 4.2, Math.sin(a + Math.PI / 4) * 4.2);
            ctx.closePath();
        }
        ctx.fill();

        // 4. Center Golden Hub with Dark Iron Ring
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#d4af37';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#05070a';
        ctx.beginPath();
        ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
        ctx.fill();

        // Center Cross Flare Glint
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-6, 0); ctx.lineTo(6, 0);
        ctx.moveTo(0, -6); ctx.lineTo(0, 6);
        ctx.stroke();

        ctx.restore();
    }
}

// --- Enemy Dart Projectile ---
class EnemyDart {
    constructor(x, y, vx, vy) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.width = 14;
        this.height = 8;
        this.dead = false;
        this.life = 2.6;
    }

    update(dt, platforms) {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= dt;
        if (this.life <= 0) this.dead = true;

        for (let p of platforms) {
            if (this.x > p.x && this.x < p.x + p.w &&
                this.y > p.y && this.y < p.y + p.h) {
                this.dead = true;
                break;
            }
        }
    }

    draw(ctx, camera) {
        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();
        ctx.translate(sx, sy);
        const angle = Math.atan2(this.vy, this.vx);
        ctx.rotate(angle);

        // Toxic Crimson / Purple glowing dart
        ctx.shadowColor = '#ff2b2b';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#ff2639';

        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(-7, -3.5);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-7, 3.5);
        ctx.closePath();
        ctx.fill();

        // Poison tip glow
        ctx.fillStyle = '#8000ff';
        ctx.fillRect(4, -1, 4, 2);

        ctx.restore();
    }
}
