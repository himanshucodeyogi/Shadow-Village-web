// ==========================================
// PLAYER (Ninja Arashi)
// Dynamic Scarf Physics, Fluid Katana Slashing,
// Glowing Neon Eyes, Double-Jump Air Ripple
// ==========================================
class Player {
    constructor(x, y) {
        this.spawnX = x;
        this.spawnY = y;
        this.checkpointX = x;
        this.checkpointY = y;

        this.x = x;
        this.y = y;
        this.width = 32;
        this.height = 54;
        this.vx = 0;
        this.vy = 0;

        // Movement constants
        this.speed = 5.4;
        this.accel = 0.85;
        this.friction = 0.72;
        this.gravity = 0.58;
        this.jumpForce = -12.4;
        this.doubleJumpForce = -11.0;
        this.maxFallSpeed = 13.5;

        // State & flags
        this.facing = 1; // 1 = right, -1 = left
        this.onGround = false;
        this.canDoubleJump = true;
        this.isDoubleJumping = false;
        this.coyoteTimer = 0;
        this.animTimer = 0;
        this.flipAngle = 0;

        // Health & lives
        this.maxLives = 3;
        this.lives = 3;
        this.bossMaxHp = 100; // Duel Health Bar pool per heart
        this.bossHp = 100;
        this.invincibleTimer = 0;
        this.dead = false;

        // --- Weapons & Combat Skills ---
        // 0. Primary Weapon: Katana Melee Slash & 3-Hit Combo
        this.isAttacking = false;
        this.attackTimer = 0;
        this.attackDuration = 0.22;
        this.attackCombo = 0; // 0 = horizontal slash, 1 = rising crescent, 2 = 360 spinning cleave
        this.comboResetTimer = 0;
        this.attackCooldown = 0;
        this.bladeGlintTimer = 0;

        // 1. Cross-Fire Shuriken Throw (Rapid firing & aerial angle)
        this.shurikenCooldown = 0;
        this.shurikenMaxCooldown = 0.24; // Rapid 4-star cross fire

        // 2. Katana Dash Slash (Shadow teleport slice)
        this.isDashing = false;
        this.dashTimer = 0;
        this.dashDuration = 0.22;
        this.dashCooldown = 0;
        this.dashMaxCooldown = 1.8;
        this.dashSpeed = 19;

        // 3. Ninja Ground Slide / Roll (Dodge & trip)
        this.isSliding = false;
        this.slideTimer = 0;
        this.slideDuration = 0.32;
        this.slideCooldown = 0;

        // 4. Ninja Wall Cling & Wall Jump (Shinobi vertical agility)
        this.isWallSliding = false;
        this.wallDir = 0; // -1 = left wall, 1 = right wall

        // 5. Disguise (Wooden Log)
        this.isDisguised = false;
        this.disguiseTimer = 0;
        this.disguiseDuration = 3.0;
        this.disguiseCooldown = 0;
        this.disguiseMaxCooldown = 4.0;

        // Projectiles array reference
        this.shurikens = [];

        // Dynamic multi-segment scarf physics (5 joints)
        this.scarfJoints = [];
        for (let i = 0; i < 5; i++) {
            this.scarfJoints.push({ x: x - i * 6, y: y + 16 });
        }

        // Eye trail history for neon trail
        this.eyeTrail = [];

        // Apply Equipped Ninja Config & Custom Combat Stats from Shop
        const savedId = (window.Game && window.Game.saveData && window.Game.saveData.equippedNinja) || 'shadow';
        const defaultCfg = (window.NINJA_ROSTER && window.NINJA_ROSTER[savedId]) || {
            id: 'shadow',
            speed: 5.4,
            accel: 0.85,
            jumpForce: -12.4,
            dashCooldown: 1.8,
            dashSpeed: 19,
            katanaDamage: 25,
            maxLives: 3,
            bodyColor: '#08080b',
            bodyStroke: '#161922',
            beltColor: '#00f0ff',
            beltGlow: '#00f0ff',
            scarfColor: '#c41926',
            scarfGlow: '#e62433',
            eyeColor: '#00f0ff',
            eyeGlow: '#00f0ff',
            katanaGlow: '#00f0ff',
            slashColor: '#00f0ff',
            hatType: 'kasa',
            hatColor: '#060608',
            hatBead: '#cba348',
            trailType: 'shadow'
        };
        this.applyNinjaConfig(defaultCfg);
    }

    applyNinjaConfig(cfg) {
        if (!cfg) return;
        this.ninjaConfig = cfg;
        this.speed = cfg.speed || 5.4;
        this.accel = cfg.accel || 0.85;
        this.jumpForce = cfg.jumpForce || -12.4;
        this.dashMaxCooldown = cfg.dashCooldown || 1.8;
        this.dashSpeed = cfg.dashSpeed || 19;
        this.katanaDamage = cfg.katanaDamage || 25;
        const prevMax = this.maxLives;
        this.maxLives = cfg.maxLives || 3;
        if (this.lives === prevMax || this.lives > this.maxLives) {
            this.lives = this.maxLives;
        }
    }

    resetToCheckpoint() {
        this.x = this.checkpointX;
        this.y = this.checkpointY;
        this.vx = 0;
        this.vy = 0;
        this.bossHp = this.bossMaxHp;
        this.isDashing = false;
        this.isAttacking = false;
        this.isSliding = false;
        this.isWallSliding = false;
        this.isDisguised = false;
        this.dead = false;
        this.invincibleTimer = 1.5;
        this.canDoubleJump = true;

        // Reset scarf joints
        for (let i = 0; i < this.scarfJoints.length; i++) {
            this.scarfJoints[i].x = this.x - this.facing * i * 6;
            this.scarfJoints[i].y = this.y + 16;
        }
    }

    takeDamage(amount = 25, deathZone = false) {
        if (!deathZone && (this.invincibleTimer > 0 || this.isDashing || this.dead)) return;
        if (this.dead) return;

        const isBossFight = Boolean(window.Game && window.Game.boss && !window.Game.boss.dead);

        if (deathZone) {
            this.lives -= 1;
            if (isBossFight) this.bossHp = this.bossMaxHp;
            if (window.Game) window.Game.updateHUD();
            window.AudioMgr.playHurt();
            if (window.Camera) window.Camera.addTrauma(0.55);
            if (this.lives <= 0) {
                this.dead = true;
            } else {
                this.resetToCheckpoint();
            }
            return;
        }

        if (isBossFight) {
            // Boss Battle: Custom Duel Health Bar per Heart
            const baseDmg = amount > 5 ? amount : (amount === 1 ? 25 : amount * 25);
            const diffMult = (window.Game && window.Game.getDifficulty) ? window.Game.getDifficulty().bossDamageMult : 1;
            const dmg = Math.max(1, Math.round(baseDmg * diffMult));
            this.bossHp = Math.max(0, this.bossHp - dmg);

            window.AudioMgr.playHurt();
            if (window.Camera) window.Camera.addTrauma(0.45);
            window.Particles.spawnInkSplatter(this.x + this.width / 2, this.y + this.height / 2, 22);
            window.Particles.spawnFloatingText(`-${dmg} HP`, this.x + this.width / 2, this.y - 18, '#ff3344', 20);

            if (this.bossHp <= 0) {
                // Current Heart Health Bar depleted -> Lose 1 Heart!
                this.lives -= 1;
                window.Particles.spawnFloatingText('HEART LOST! ❤️', this.x + this.width / 2, this.y - 42, '#ff0033', 26);
                window.Particles.spawnShockwave(this.x + this.width / 2, this.y + this.height / 2, 75, '#ff0033');

                if (this.lives <= 0) {
                    this.dead = true;
                } else {
                    // Refill Health Bar for the next heart!
                    this.bossHp = this.bossMaxHp;
                    this.invincibleTimer = 1.2;
                    this.vy = -6;
                    this.vx = -this.facing * 5.0;
                }
            } else {
                this.invincibleTimer = 0.35; // Fluid combat i-frames
                this.vy = -4.2;
                this.vx = -this.facing * 3.5;
            }

            if (window.Game) window.Game.updateHUD();
        } else {
            // Normal Platforming Stages (1 hit = 1 heart)
            this.lives -= (amount > 5 ? 1 : amount);
            if (window.Game) window.Game.updateHUD();
            window.AudioMgr.playHurt();
            if (window.Camera) window.Camera.addTrauma(0.55);
            window.Particles.spawnInkSplatter(this.x + this.width / 2, this.y + this.height / 2, 22);

            if (this.lives <= 0) {
                this.dead = true;
            } else {
                this.invincibleTimer = 1.2;
                this.vy = -6;
                this.vx = -this.facing * 4.5;
            }
        }
    }

    update(dt, platforms, enemies) {
        // Cooldown tickers (Strictly clamped to 0 to prevent negative float bugs)
        if (this.shurikenCooldown > 0) this.shurikenCooldown = Math.max(0, this.shurikenCooldown - dt);
        if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
        if (this.disguiseCooldown > 0) this.disguiseCooldown = Math.max(0, this.disguiseCooldown - dt);
        if (this.invincibleTimer > 0) this.invincibleTimer = Math.max(0, this.invincibleTimer - dt);
        if (this.attackCooldown > 0) this.attackCooldown = Math.max(0, this.attackCooldown - dt);
        if (this.slideCooldown > 0) this.slideCooldown = Math.max(0, this.slideCooldown - dt);

        // Attack & Combo Timers
        if (this.attackTimer > 0) {
            this.attackTimer -= dt;
            if (this.attackTimer <= 0) {
                this.isAttacking = false;
            }
        }
        if (this.comboResetTimer > 0) {
            this.comboResetTimer -= dt;
            if (this.comboResetTimer <= 0) {
                this.attackCombo = 0;
            }
        }

        // Slide Timer
        if (this.slideTimer > 0) {
            this.slideTimer -= dt;
            if (this.slideTimer <= 0) {
                this.isSliding = false;
            }
        }

        // Handle Disguise Timer
        if (this.isDisguised) {
            this.disguiseTimer -= dt;
            if (this.disguiseTimer <= 0) {
                this.breakDisguise();
            }
            if (window.Input.moveLeft || window.Input.moveRight || window.Input.jump ||
                window.Input.dash || window.Input.shuriken || window.Input.attack || window.Input.slide) {
                this.breakDisguise();
            }
            this.vx = 0;
            this.applyGravityAndCollide(platforms);
            return;
        }

        // Handle Dash Slash State
        if (this.isDashing) {
            this.dashTimer -= dt;
            this.vx = this.facing * this.dashSpeed;
            this.vy = 0;

            // Spawn cyan ghost silhouettes and electric sparks
            window.Particles.spawnGhostTrail(this.x, this.y, this.width, this.height, this.facing);
            if (Math.random() < 0.75) {
                window.Particles.spawnDashSparks(this.x + this.width / 2, this.y + this.height / 2, this.facing);
            }

            // Slice through enemies in dash path
            this.checkDashEnemiesCollision(enemies);

            this.moveX(platforms);

            if (this.dashTimer <= 0) {
                this.isDashing = false;
                this.vx = this.facing * 3.5;
            }

            this.updateScarfPhysics(dt);
            return;
        }

        // Handle Ground Slide State
        if (this.isSliding) {
            this.vx = this.facing * 8.6;
            this.moveX(platforms);
            this.applyGravityAndCollide(platforms);

            if (Math.random() < 0.45 && window.Particles) {
                window.Particles.spawnDust(this.x + this.width / 2, this.y + this.height, this.facing);
                window.Particles.spawnWallSparks(this.x + this.width / 2, this.y + this.height - 4, this.facing);
            }

            // Slice/trip enemies during slide
            if (enemies) {
                for (let e of enemies) {
                    if (e.dead) continue;
                    if (this.x < e.x + e.width && this.x + this.width > e.x &&
                        this.y < e.y + e.height && this.y + this.height > e.y) {
                        e.takeHit(1);
                        if (window.AudioMgr) window.AudioMgr.playSwordClash();
                        if (window.Particles) {
                            window.Particles.spawnDashSparks(e.x + e.width / 2, e.y + e.height / 2, this.facing);
                            window.Particles.spawnFloatingText('SLIDE TRIP!', e.x + e.width / 2, e.y - 12, '#00f0ff', 15);
                        }
                    }
                }
            }

            this.updateScarfPhysics(dt);
            return;
        }

        // 1. Horizontal Movement
        let moveDir = 0;
        if (window.Input.moveLeft) moveDir -= 1;
        if (window.Input.moveRight) moveDir += 1;

        if (moveDir !== 0) {
            this.facing = moveDir;
            // Quick-turn responsive braking: if reversing direction, boost acceleration to eliminate slippery lag
            const isReversing = (moveDir > 0 && this.vx < 0) || (moveDir < 0 && this.vx > 0);
            const appliedAccel = isReversing ? this.accel * 2.8 : this.accel;
            this.vx += moveDir * appliedAccel;
            if (Math.abs(this.vx) > this.speed) {
                this.vx = moveDir * this.speed;
            }
            this.animTimer += dt * 14;

            // Footstep dust & Ninja Aura Trail
            if (this.onGround && Math.random() < 0.35) {
                window.Particles.spawnDust(this.x + this.width / 2, this.y + this.height, moveDir);
                if (this.ninjaConfig && this.ninjaConfig.trailType) {
                    window.Particles.spawnNinjaTrail(this.x + this.width / 2, this.y + this.height - 6, this.ninjaConfig.trailType);
                }
            }
        } else {
            this.vx *= this.friction;
            if (Math.abs(this.vx) < 0.2) this.vx = 0;
            this.animTimer += dt * 3;
        }

        // Airborne Ninja Aura Trail
        if (!this.onGround && Math.random() < 0.25 && window.Particles && this.ninjaConfig && this.ninjaConfig.trailType) {
            window.Particles.spawnNinjaTrail(this.x + this.width / 2, this.y + this.height * 0.6, this.ninjaConfig.trailType);
        }

        // Coyote Time (Forgiving jump window after running off ledge)
        if (this.onGround) {
            this.coyoteTimer = 0.15;
            this.canDoubleJump = true;
            this.isDoubleJumping = false;
            this.flipAngle = 0;
            this.isWallSliding = false;
        } else {
            this.coyoteTimer -= dt;
        }

        // 2. Wall Sliding Check (Shinobi Wall Cling)
        this.isWallSliding = false;
        this.wallDir = 0;
        if (!this.onGround && !this.isDashing && this.vy > 0 && moveDir !== 0) {
            const checkDist = 6;
            for (let p of platforms) {
                if (p.type === 'wood' || p.type === 'secret' || p.type === 'tower_roof') continue;
                // Check right wall
                if (moveDir > 0 && this.x + this.width >= p.x - checkDist && this.x + this.width <= p.x + 8 &&
                    this.y + this.height > p.y + 12 && this.y < p.y + p.h - 12) {
                    this.isWallSliding = true;
                    this.wallDir = 1;
                    break;
                }
                // Check left wall
                if (moveDir < 0 && this.x <= p.x + p.w + checkDist && this.x >= p.x + p.w - 8 &&
                    this.y + this.height > p.y + 12 && this.y < p.y + p.h - 12) {
                    this.isWallSliding = true;
                    this.wallDir = -1;
                    break;
                }
            }

            if (this.isWallSliding) {
                // Smooth deceleration down to slide speed instead of abrupt snap
                if (this.vy > 2.2) {
                    this.vy += (2.2 - this.vy) * 0.28;
                } else {
                    this.vy = Math.min(this.vy, 2.2);
                }
                this.canDoubleJump = true; // Wall kick is ready
                if (Math.random() < 0.45 && window.Particles) {
                    const wallX = this.wallDir > 0 ? this.x + this.width : this.x;
                    window.Particles.spawnWallSparks(wallX, this.y + 24, -this.wallDir);
                }
            }
        }

        // 3. Jump, Double Jump & Wall Kick
        if (window.Input.jumpBuffered) {
            if (this.isWallSliding) {
                // Wall Kick Jump
                this.vy = -12.4;
                this.vx = -this.wallDir * 7.2;
                this.facing = -this.wallDir;
                this.isWallSliding = false;
                window.Input.consumeJumpBuffer();
                if (window.AudioMgr) window.AudioMgr.playJump();
                if (window.Particles) {
                    window.Particles.spawnDust(this.x + this.width / 2, this.y + 20, -this.wallDir);
                    window.Particles.spawnShockwave(this.x + this.width / 2, this.y + 20, 32, '#00f0ff');
                }
            } else if (this.coyoteTimer > 0) {
                // First Jump
                this.vy = this.jumpForce;
                this.onGround = false;
                this.coyoteTimer = 0;
                window.Input.consumeJumpBuffer();
                window.AudioMgr.playJump();
                window.Particles.spawnDust(this.x + this.width / 2, this.y + this.height, this.facing);
            } else if (this.canDoubleJump) {
                // Double Jump Somersault
                this.vy = this.doubleJumpForce;
                this.canDoubleJump = false;
                this.isDoubleJumping = true;
                this.flipAngle = 0;
                window.Input.consumeJumpBuffer();
                window.AudioMgr.playDoubleJump();
                window.Particles.spawnShockwave(this.x + this.width / 2, this.y + this.height * 0.6, 42, '#00f0ff');
                window.Particles.spawnSmokePuff(this.x + this.width / 2, this.y + this.height * 0.6, 12, '#4df2ff');
            }
        }

        // Variable jump height
        if (!window.Input.jump && this.vy < -4) {
            this.vy *= 0.65;
        }

        // 4. Combat & Skill Triggers
        const wantsAttack = window.Input.isActionJustPressed('attack') || (window.Input.attack && this.attackCooldown <= 0 && !this.isAttacking);
        if (wantsAttack && this.attackCooldown <= 0) {
            this.triggerAttack(enemies, window.Game ? window.Game.breakables : null);
        }

        const wantsShuriken = window.Input.isActionJustPressed('shuriken') || (window.Input.shuriken && this.shurikenCooldown <= 0);
        if (wantsShuriken && this.shurikenCooldown <= 0) {
            this.triggerShuriken();
        }

        if (window.Input.isActionJustPressed('dash') && this.dashCooldown <= 0) {
            this.triggerDash();
        }

        const wantsSlide = window.Input.isActionJustPressed('slide') || (window.Input.slide && !this.isSliding);
        if (wantsSlide && this.slideCooldown <= 0 && this.onGround) {
            this.triggerSlide();
        }

        if (window.Input.isActionJustPressed('disguise') && this.disguiseCooldown <= 0) {
            this.triggerDisguise();
        }

        // Double jump flip rotation
        if (this.isDoubleJumping) {
            this.flipAngle += this.facing * 18 * dt;
            if (Math.abs(this.flipAngle) >= Math.PI * 2) {
                this.flipAngle = 0;
                this.isDoubleJumping = false;
            }
        }

        // 5. Physics & Collision
        this.moveX(platforms);
        this.applyGravityAndCollide(platforms);

        // 6. Scarf Physics
        this.updateScarfPhysics(dt);

        // Update active shurikens
        for (let i = this.shurikens.length - 1; i >= 0; i--) {
            const sh = this.shurikens[i];
            sh.update(dt, platforms);
            if (sh.dead) {
                this.shurikens.splice(i, 1);
            }
        }
    }

    // Katana Melee Slash 3-Hit Combo
    triggerAttack(enemies, breakables) {
        if (this.isDisguised) this.breakDisguise();
        if (this.attackCooldown > 0 || this.dead) return;

        // Advance combo if pressed within window
        if (this.comboResetTimer > 0) {
            this.attackCombo = (this.attackCombo + 1) % 3;
        } else {
            this.attackCombo = 0;
        }

        this.isAttacking = true;
        this.attackTimer = this.attackDuration;
        this.comboResetTimer = 0.55;
        this.attackCooldown = 0.16; // Fluid attack cadence

        // Small forward momentum step on melee slash
        if (this.onGround) {
            this.vx += this.facing * (this.attackCombo === 2 ? 3.6 : 2.2);
        }

        // Sound effect
        if (window.AudioMgr) {
            window.AudioMgr.playKatanaSlash(this.attackCombo + 1);
        }

        // Screen trauma
        if (window.Camera) {
            window.Camera.addTrauma(this.attackCombo === 2 ? 0.28 : 0.16);
        }

        // Spawn visual sword slash arc
        if (window.Particles) {
            const arcX = this.x + (this.facing > 0 ? this.width + 12 : -12);
            const arcY = this.y + this.height * 0.45;
            const slashCol = (this.ninjaConfig && this.ninjaConfig.slashColor) || '#00f0ff';
            if (this.attackCombo === 0) {
                // Horizontal cleave
                window.Particles.spawnSlashArc(arcX, arcY, this.facing, 68, 0, slashCol);
            } else if (this.attackCombo === 1) {
                // Upward rising slice
                window.Particles.spawnSlashArc(arcX, arcY - 6, this.facing, 74, -0.35, slashCol);
            } else {
                // Spinning full cleave finisher
                window.Particles.spawnSlashArc(arcX, arcY, this.facing, 86, 0, '#ffffff');
                window.Particles.spawnShockwave(arcX, arcY, 36, slashCol);
            }
            window.Particles.spawnSparkle(arcX, arcY, slashCol, 8);
        }

        // Damage enemies within melee blade reach
        if (enemies) {
            const hitBox = {
                x: this.facing > 0 ? this.x + 8 : this.x - 58,
                y: this.y - 12,
                w: 78,
                h: this.height + 22
            };

            for (let e of enemies) {
                if (e.dead) continue;
                if (hitBox.x < e.x + e.width && hitBox.x + hitBox.w > e.x &&
                    hitBox.y < e.y + e.height && hitBox.y + hitBox.h > e.y) {
                    const baseDmg = (this.ninjaConfig && this.ninjaConfig.katanaDamage >= 40) ? 3 : ((this.ninjaConfig && this.ninjaConfig.katanaDamage >= 30) ? 2 : 1);
                    const dmg = this.attackCombo === 2 ? (baseDmg + 1) : baseDmg;
                    e.takeHit(dmg);
                    if (window.AudioMgr) window.AudioMgr.playSwordClash();
                    if (window.Particles) {
                        const slashCol = (this.ninjaConfig && this.ninjaConfig.slashColor) || '#00f0ff';
                        window.Particles.spawnInkSplatter(e.x + e.width / 2, e.y + e.height / 2, 18);
                        window.Particles.spawnDashSparks(e.x + e.width / 2, e.y + e.height / 2, this.facing);
                        const label = this.attackCombo === 2 ? `HEAVY CLEAVE -${dmg}!` : (this.attackCombo === 1 ? `UPWARD SLICE -${dmg}!` : `SLASH -${dmg}!`);
                        window.Particles.spawnFloatingText(label, e.x + e.width / 2, e.y - 12, slashCol, 17);
                    }
                }
            }
        }

        // Smash breakable pots/boxes within melee reach
        if (breakables) {
            const hitBox = {
                x: this.facing > 0 ? this.x + 8 : this.x - 48,
                y: this.y,
                w: 68,
                h: this.height
            };
            for (let b of breakables) {
                if (b.broken) continue;
                if (hitBox.x < b.x + 24 && hitBox.x + hitBox.w > b.x &&
                    hitBox.y < b.y + 30 && hitBox.y + hitBox.h > b.y) {
                    b.hit();
                }
            }
        }
    }

    // Ninja Ground Slide / Roll
    triggerSlide() {
        if (!this.onGround || this.isSliding || this.slideCooldown > 0 || this.dead) return;
        this.isSliding = true;
        this.slideTimer = this.slideDuration;
        this.slideCooldown = 0.55;
        this.vx = this.facing * 8.8;
        if (window.AudioMgr) window.AudioMgr.playWallSlide();
        if (window.Particles) {
            window.Particles.spawnDust(this.x + this.width / 2, this.y + this.height, this.facing);
            window.Particles.spawnDashSparks(this.x + this.width / 2, this.y + this.height - 4, this.facing);
        }
    }

    triggerDash() {
        this.isDashing = true;
        this.dashTimer = this.dashDuration;
        this.dashCooldown = this.dashMaxCooldown;
        window.AudioMgr.playDashSlash();
        window.Camera.addTrauma(0.38);

        // Spawn crescent katana blade arc
        window.Particles.spawnSlashArc(this.x + (this.facing > 0 ? 32 : -10), this.y + this.height * 0.45, this.facing, 75, 0, '#00f0ff');
        window.Particles.spawnDashSparks(this.x + this.width / 2, this.y + this.height / 2, this.facing);
    }

    triggerShuriken() {
        if (this.isDisguised) this.breakDisguise();
        if (this.dead) return;
        this.shurikenCooldown = this.shurikenMaxCooldown;

        const spawnX = this.x + (this.facing > 0 ? this.width + 8 : -20);
        const spawnY = this.y + (this.isSliding ? this.height * 0.7 : this.height * 0.38);

        // In air: downward angled throw towards ground enemies
        const vy = !this.onGround ? 2.5 : 0;
        this.shurikens.push(new Shuriken(spawnX, spawnY, this.facing, vy));

        if (window.AudioMgr) window.AudioMgr.playShurikenThrow();
        if (window.Particles) {
            window.Particles.spawnCrossFireSparks(spawnX, spawnY, this.facing);
            window.Particles.spawnSparkle(spawnX, spawnY, '#00f0ff', 6);
        }
    }

    triggerDisguise() {
        this.isDisguised = true;
        this.disguiseTimer = this.disguiseDuration;
        this.disguiseCooldown = this.disguiseMaxCooldown;
        window.AudioMgr.playDisguise();
        window.Particles.spawnSmokePuff(this.x + this.width / 2, this.y + this.height / 2, 24, '#e0e0e0');
    }

    breakDisguise() {
        if (!this.isDisguised) return;
        this.isDisguised = false;
        window.AudioMgr.playDisguise();
        window.Particles.spawnSmokePuff(this.x + this.width / 2, this.y + this.height / 2, 16, '#cccccc');
    }

    // Dynamic Multi-Segment Scarf Verlet Physics (5 joints) & Eye Ribbon Trails
    updateScarfPhysics(dt) {
        // Anchor point at neck behind head
        const neckX = this.x + (this.facing > 0 ? 8 : this.width - 8);
        const neckY = this.y + 14;

        this.scarfJoints[0].x = neckX;
        this.scarfJoints[0].y = neckY;

        const wind = Math.sin(Date.now() * 0.004) * 2;
        const dragX = -this.facing * (Math.abs(this.vx) * 1.8 + 8) + wind;
        const dragY = -this.vy * 0.4 + 2;

        for (let i = 1; i < this.scarfJoints.length; i++) {
            const prev = this.scarfJoints[i - 1];
            const curr = this.scarfJoints[i];

            // Target position lagging behind previous joint
            const targetX = prev.x + (dragX / this.scarfJoints.length);
            const targetY = prev.y + (dragY / this.scarfJoints.length);

            curr.x += (targetX - curr.x) * 0.45;
            curr.y += (targetY - curr.y) * 0.45;

            // Maintain distance constraint (segment length ~ 8px)
            const dx = curr.x - prev.x;
            const dy = curr.y - prev.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 9) {
                curr.x = prev.x + (dx / dist) * 9;
                curr.y = prev.y + (dy / dist) * 9;
            }
        }
    }

    moveX(platforms) {
        this.x += this.vx;
        for (let p of platforms) {
            if (p.type === 'wood' || p.type === 'secret' || p.type === 'tower_roof') continue;

            if (this.x < p.x + p.w && this.x + this.width > p.x &&
                this.y < p.y + p.h && this.y + this.height > p.y) {
                if (this.vx > 0) {
                    this.x = p.x - this.width;
                    this.vx = 0;
                } else if (this.vx < 0) {
                    this.x = p.x + p.w;
                    this.vx = 0;
                }
            }
        }
    }

    applyGravityAndCollide(platforms) {
        this.vy += this.gravity;
        if (this.vy > this.maxFallSpeed) this.vy = this.maxFallSpeed;

        const prevY = this.y;
        this.y += this.vy;
        this.onGround = false;

        for (let p of platforms) {
            const isOneWay = (p.type === 'wood' || p.type === 'secret' || p.type === 'tower_roof');

            if (isOneWay) {
                if (this.vy > 0 &&
                    this.x + this.width > p.x + 6 && this.x < p.x + p.w - 6 &&
                    prevY + this.height <= p.y + 14 &&
                    this.y + this.height >= p.y) {
                    this.y = p.y - this.height;
                    this.vy = 0;
                    this.onGround = true;
                }
            } else {
                if (this.x < p.x + p.w && this.x + this.width > p.x &&
                    this.y < p.y + p.h && this.y + this.height > p.y) {
                    if (this.vy > 0) {
                        this.y = p.y - this.height;
                        this.vy = 0;
                        this.onGround = true;
                    } else if (this.vy < 0) {
                        this.y = p.y + p.h;
                        this.vy = 0;
                    }
                }
            }
        }
    }

    checkDashEnemiesCollision(enemies) {
        for (let e of enemies) {
            if (e.dead) continue;
            if (this.x < e.x + e.width && this.x + this.width > e.x &&
                this.y < e.y + e.height && this.y + this.height > e.y) {
                const dmg = e.isBoss ? 3 : 99;
                e.takeHit(dmg);
                window.Particles.spawnDashSparks(e.x + e.width / 2, e.y + e.height / 2, this.facing);
                if (window.Particles && window.Particles.spawnFatalKanji) {
                    window.Particles.spawnFatalKanji(e.x + e.width / 2, e.y + e.height / 2, '斬', '#00f0ff');
                }
                const txt = e.isBoss ? 'BOSS CRUSH -3!' : 'SLASH KILL!';
                window.Particles.spawnFloatingText(txt, e.x + e.width / 2, e.y - 12, '#00f0ff', 18);
                if (window.Camera) window.Camera.addTrauma(0.42);
            }
        }
    }

    draw(ctx, camera) {
        for (let sh of this.shurikens) {
            sh.draw(ctx, camera);
        }

        // Floating Overhead Combat Health Bar (Active in Boss Battles)
        if (window.Game && window.Game.boss && !window.Game.boss.dead && !this.dead) {
            const barW = 44;
            const barH = 5;
            const barX = (this.x - camera.drawX) + (this.width - barW) / 2;
            const barY = (this.y - camera.drawY) - 34;

            ctx.save();
            ctx.fillStyle = 'rgba(6, 10, 16, 0.88)';
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(barX, barY, barW, barH, 2);
            ctx.fill();
            ctx.stroke();

            const hpPct = Math.max(0, Math.min(1, this.bossHp / this.bossMaxHp));
            const fillW = Math.max(0, (barW - 2) * hpPct);

            let fillColor = '#00f0ff';
            if (hpPct < 0.25) fillColor = '#ff2244';
            else if (hpPct < 0.5) fillColor = '#ffaa00';

            ctx.fillStyle = fillColor;
            ctx.shadowColor = fillColor;
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.roundRect(barX + 1, barY + 1, fillW, barH - 2, 1.5);
            ctx.fill();

            // Heart counter indicator
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#ff2244';
            ctx.font = 'bold 9px sans-serif';
            ctx.fillText(`❤️x${Math.max(0, this.lives)}`, barX - 18, barY + 5);

            ctx.restore();
        }

        if (this.invincibleTimer > 0 && Math.floor(Date.now() / 80) % 2 === 0) {
            return;
        }

        const sx = this.x - camera.drawX;
        const sy = this.y - camera.drawY;

        ctx.save();

        // 1. Draw Disguised Log
        if (this.isDisguised) {
            ctx.translate(sx + this.width / 2, sy + this.height / 2);
            // Mossy log body
            ctx.fillStyle = '#4a301c';
            ctx.beginPath();
            ctx.roundRect(-20, -15, 40, 30, 6);
            ctx.fill();

            // Tree annual growth rings
            ctx.strokeStyle = '#29170a';
            ctx.lineWidth = 2.5;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(-8, 0, 7, 0, Math.PI * 2);
            ctx.stroke();

            // Lush green moss on top
            ctx.fillStyle = '#3a6e35';
            ctx.beginPath();
            ctx.ellipse(0, -15, 16, 5, 0, 0, Math.PI * 2);
            ctx.fill();

            // Cute leafy green sprout
            ctx.strokeStyle = '#5bb852';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(4, -18);
            ctx.quadraticCurveTo(8, -26, 12, -24);
            ctx.stroke();

            // Ninja glowing cyan eyes peeking through bark knot!
            ctx.fillStyle = '#00f0ff';
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 8;
            ctx.fillRect(-4, -2, 3, 2);
            ctx.fillRect(2, -2, 3, 2);

            ctx.restore();
            return;
        }

        // 2. Draw Dynamic Flowing Scarf (Drawn before body)
        const cfg = this.ninjaConfig || (window.NINJA_ROSTER && window.NINJA_ROSTER.shadow) || {
            bodyColor: '#08080b',
            beltColor: '#00f0ff',
            beltGlow: '#00f0ff',
            scarfColor: '#c41926',
            scarfGlow: '#e62433',
            eyeColor: '#00f0ff',
            eyeGlow: '#00f0ff',
            katanaGlow: '#00f0ff',
            hatType: 'kasa',
            hatColor: '#060608',
            hatBead: '#cba348'
        };

        if (!this.isDoubleJumping) {
            ctx.save();
            ctx.fillStyle = cfg.scarfColor || '#c41926';
            ctx.shadowColor = cfg.scarfGlow || '#e62433';
            ctx.shadowBlur = 7;

            const pts = this.scarfJoints;
            ctx.beginPath();
            const startX = pts[0].x - camera.drawX;
            const startY = pts[0].y - camera.drawY - 4;
            ctx.moveTo(startX, startY);

            // Upper smooth bezier contour
            for (let i = 1; i < pts.length; i++) {
                const w = Math.max(2, 6 - i * 0.85);
                const prevX = pts[i - 1].x - camera.drawX;
                const prevY = pts[i - 1].y - camera.drawY - w;
                const currX = pts[i].x - camera.drawX;
                const currY = pts[i].y - camera.drawY - w;
                const midX = (prevX + currX) / 2;
                const midY = (prevY + currY) / 2;
                ctx.quadraticCurveTo(prevX, prevY, midX, midY);
            }
            const last = pts[pts.length - 1];
            ctx.lineTo(last.x - camera.drawX - 5, last.y - camera.drawY + 4);

            // Lower smooth bezier contour returning to neck
            for (let i = pts.length - 1; i >= 1; i--) {
                const w = Math.max(2, 6 - i * 0.85);
                const currX = pts[i].x - camera.drawX;
                const currY = pts[i].y - camera.drawY + w;
                const prevX = pts[i - 1].x - camera.drawX;
                const prevY = pts[i - 1].y - camera.drawY + w;
                const midX = (currX + prevX) / 2;
                const midY = (currY + prevY) / 2;
                ctx.quadraticCurveTo(currX, currY, midX, midY);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        // 3. Position and rotate ninja
        ctx.translate(sx + this.width / 2, sy + this.height / 2);

        if (this.isDoubleJumping) {
            ctx.rotate(this.flipAngle);
        } else {
            ctx.scale(this.facing, 1);
        }

        // --- NINJA ARASHI SILHOUETTE ---
        // Crossed Katana Scabbards on back
        ctx.strokeStyle = '#18191f';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-6, -4);
        ctx.lineTo(-22, -24);
        ctx.moveTo(-4, -2);
        ctx.lineTo(-20, -22);
        ctx.stroke();

        // Golden Katana Hilts & Tsuba
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(-24, -26, 4, 3);
        ctx.fillRect(-22, -24, 4, 3);

        // Legs (Running / Jumping / Stance / Slide / Wall Slide)
        ctx.fillStyle = cfg.bodyColor || '#08080b';
        ctx.strokeStyle = cfg.bodyColor || '#08080b';
        ctx.lineWidth = 5.5;

        if (this.isSliding) {
            // Low ground slide posture (skimming ground)
            ctx.beginPath();
            ctx.moveTo(-6, 6);
            ctx.lineTo(-14, 18);
            ctx.lineTo(-24, 25);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(4, 6);
            ctx.lineTo(16, 18);
            ctx.lineTo(26, 24);
            ctx.stroke();
        } else if (this.isWallSliding) {
            // Wall slide cling posture
            ctx.beginPath();
            ctx.moveTo(-4, 6);
            ctx.lineTo(-10, 16);
            ctx.lineTo(-4, 25);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(4, 6);
            ctx.lineTo(12, 14);
            ctx.lineTo(18, 22);
            ctx.stroke();
        } else if (this.onGround && Math.abs(this.vx) > 0.5) {
            const step = Math.sin(this.animTimer);
            // Front leg
            ctx.beginPath();
            ctx.moveTo(-3, 6);
            ctx.lineTo(-6 + step * 9, 22);
            ctx.lineTo(-11 + step * 9, 26);
            ctx.stroke();

            // Back leg
            ctx.beginPath();
            ctx.moveTo(3, 6);
            ctx.lineTo(6 - step * 9, 22);
            ctx.lineTo(11 - step * 9, 26);
            ctx.stroke();
        } else if (!this.onGround) {
            // Airborne tuck
            ctx.beginPath();
            ctx.moveTo(-4, 6);
            ctx.lineTo(-9, 16);
            ctx.lineTo(-4, 23);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(4, 6);
            ctx.lineTo(8, 17);
            ctx.lineTo(13, 24);
            ctx.stroke();
        } else {
            // Idle ready stance
            ctx.beginPath();
            ctx.moveTo(-5, 6);
            ctx.lineTo(-7, 26);
            ctx.moveTo(5, 6);
            ctx.lineTo(7, 26);
            ctx.stroke();
        }

        // Torso Silhouette
        ctx.beginPath();
        ctx.ellipse(0, 0, 11.5, 15.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Glowing Custom Shinobi Sash / Belt
        ctx.fillStyle = cfg.beltColor || '#00f0ff';
        ctx.shadowColor = cfg.beltGlow || '#00f0ff';
        ctx.shadowBlur = 8;
        ctx.fillRect(-9, 3, 18, 3);
        ctx.shadowBlur = 0;

        // --- DRAW WEAPON: LEGENDARY JAPANESE STEEL KATANA IN HAND ---
        const drawKatana = (handX, handY, angle, bladeLength = 35, glow = true) => {
            ctx.save();
            ctx.translate(handX, handY);
            ctx.rotate(angle);

            // Tsuka Handle (Dark Cord Wrap)
            ctx.fillStyle = '#11141a';
            ctx.fillRect(-11, -2, 11, 4);

            // Golden Kashira Pommel Cap
            ctx.fillStyle = '#d4af37';
            ctx.fillRect(-13, -2.5, 2.5, 5);

            // Golden Tsuba Handguard Disc
            ctx.fillRect(-1, -4.5, 3, 9);

            // Spiritual Energy Aura
            if (glow) {
                ctx.shadowColor = cfg.katanaGlow || '#00f0ff';
                ctx.shadowBlur = 10;
            }

            // Katana Steel Blade (Nagasa)
            ctx.beginPath();
            ctx.moveTo(2, -1.8);
            ctx.lineTo(bladeLength - 6, -1.8);
            ctx.quadraticCurveTo(bladeLength, -0.6, bladeLength + 2, 0); // Kissaki tip
            ctx.lineTo(bladeLength - 6, 1.8);
            ctx.lineTo(2, 1.8);
            ctx.closePath();

            // Metallic gradient: Razor White cutting edge, Platinum core, Steel spine
            const bladeGrad = ctx.createLinearGradient(0, -2, 0, 2);
            bladeGrad.addColorStop(0, '#ffffff');
            bladeGrad.addColorStop(0.4, '#e2ecf5');
            bladeGrad.addColorStop(1, '#8295a6');
            ctx.fillStyle = bladeGrad;
            ctx.fill();

            // Wavy Hamon Temper Line along cutting edge
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(2, -1.2);
            for (let hx = 6; hx < bladeLength; hx += 5) {
                ctx.lineTo(hx, -1.2 + (hx % 10 === 0 ? 0.5 : -0.2));
            }
            ctx.stroke();

            // Periodic Blade Tip Sparkle Glint
            if (Math.sin(Date.now() * 0.005) > 0.8) {
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = '#ffffff';
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(bladeLength, 0, 2.2, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        };

        // Render Arms & Katana according to combat stance:
        ctx.strokeStyle = cfg.bodyColor || '#08080b';
        ctx.lineWidth = 4.8;

        if (this.isAttacking) {
            // Dynamic Melee 3-Hit Combo Sword Slash Pose!
            const p = Math.max(0, Math.min(1, 1 - (this.attackTimer / this.attackDuration)));

            if (this.attackCombo === 0) {
                // Combo 1: Horizontal Cleave
                const armEndX = -2 + p * 22;
                const armEndY = -4 + p * 8;
                ctx.beginPath();
                ctx.moveTo(-4, -6);
                ctx.lineTo(armEndX, armEndY);
                ctx.stroke();

                const swordAngle = -0.7 + p * 1.8;
                drawKatana(armEndX, armEndY, swordAngle, 38, true);
            } else if (this.attackCombo === 1) {
                // Combo 2: Rising Upward Crescent Slice
                const armEndX = 2 + p * 18;
                const armEndY = 8 - p * 20;
                ctx.beginPath();
                ctx.moveTo(-4, -6);
                ctx.lineTo(armEndX, armEndY);
                ctx.stroke();

                const swordAngle = 0.8 - p * 2.2;
                drawKatana(armEndX, armEndY, swordAngle, 40, true);
            } else {
                // Combo 3: 360-Degree Heavy Spinning Cleave Finisher
                const armEndX = 8 + Math.cos(p * Math.PI * 2) * 12;
                const armEndY = 0 + Math.sin(p * Math.PI * 2) * 8;
                ctx.beginPath();
                ctx.moveTo(-4, -6);
                ctx.lineTo(armEndX, armEndY);
                ctx.stroke();

                const swordAngle = -Math.PI * 0.4 + p * Math.PI * 2;
                drawKatana(armEndX, armEndY, swordAngle, 44, true);
            }
        } else if (this.isDashing) {
            // Forward thrust slash pose
            ctx.beginPath();
            ctx.moveTo(0, -4);
            ctx.lineTo(24, 0);
            ctx.stroke();

            drawKatana(24, 0, 0, 44, true);
        } else if (this.isWallSliding) {
            // Plunge Katana into the wall as friction brake
            ctx.beginPath();
            ctx.moveTo(-2, -5);
            ctx.lineTo(14, 10);
            ctx.stroke();

            drawKatana(14, 10, Math.PI * 0.42, 34, true);
        } else if (this.isSliding) {
            // Low ankle-slice skimming the ground
            ctx.beginPath();
            ctx.moveTo(0, 4);
            ctx.lineTo(18, 14);
            ctx.stroke();

            drawKatana(18, 14, 0.12, 36, true);
        } else if (this.onGround && Math.abs(this.vx) > 0.5) {
            // Ninja Sprint: Katana drawn back in aerodynamic reverse sprint grip!
            const sway = Math.sin(this.animTimer) * 0.22;
            // Left arm forward
            ctx.beginPath();
            ctx.moveTo(-4, -6);
            ctx.lineTo(8, -2);
            ctx.stroke();

            // Right arm carrying drawn Katana backward
            ctx.beginPath();
            ctx.moveTo(0, -4);
            ctx.lineTo(-10, 4);
            ctx.stroke();

            drawKatana(-10, 4, -0.65 + sway, 35, true);
        } else if (!this.onGround) {
            // Airborne Combat Guard: Katana raised ready to strike
            ctx.beginPath();
            ctx.moveTo(-4, -6);
            ctx.lineTo(12, 4);
            ctx.stroke();

            drawKatana(12, 4, 0.38, 35, true);
        } else {
            // Idle Shinobi Stance: Ready stance with gleaming Katana held forward!
            const breath = Math.sin(Date.now() * 0.003) * 0.06;
            ctx.beginPath();
            ctx.moveTo(-4, -6);
            ctx.lineTo(8, 2);
            ctx.stroke();

            drawKatana(8, 2, 0.32 + breath, 35, true);
        }

        // Head Silhouette
        ctx.fillStyle = cfg.bodyColor || '#08080b';
        ctx.beginPath();
        ctx.arc(0, -15, 7.5, 0, Math.PI * 2);
        ctx.fill();

        // Custom Headwear per Ninja Skin
        if (cfg.hatType === 'oni_horns') {
            // Demon Oni Horns & Crimson Headband
            ctx.fillStyle = '#ff1a1a';
            ctx.shadowColor = '#ff3300';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.moveTo(-5, -18);
            ctx.quadraticCurveTo(-11, -29, -15, -33);
            ctx.quadraticCurveTo(-7, -24, -1, -18);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(5, -18);
            ctx.quadraticCurveTo(11, -29, 15, -33);
            ctx.quadraticCurveTo(7, -24, 1, -18);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;

            // Gold Headband
            ctx.fillStyle = '#ffaa00';
            ctx.fillRect(-7, -19, 14, 3);
        } else if (cfg.hatType === 'kabuto') {
            // Samurai Kabuto Helmet
            ctx.fillStyle = cfg.hatColor || '#0c1626';
            ctx.beginPath();
            ctx.ellipse(0, -18, 12, 7, 0, Math.PI, Math.PI * 2);
            ctx.fill();

            // Golden Crescent Thunder Crest
            ctx.fillStyle = cfg.hatBead || '#ffea00';
            ctx.shadowColor = '#ffea00';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.moveTo(-8, -27);
            ctx.quadraticCurveTo(0, -21, 8, -27);
            ctx.quadraticCurveTo(0, -18, -8, -27);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;
        } else if (cfg.hatType === 'hood') {
            // Stealth Assassin Cowl Hood
            ctx.fillStyle = cfg.hatColor || '#0a1e12';
            ctx.beginPath();
            ctx.moveTo(0, -25);
            ctx.lineTo(-12, -14);
            ctx.lineTo(12, -14);
            ctx.closePath();
            ctx.fill();

            // Viper Green Mask Plate
            ctx.fillStyle = cfg.hatBead || '#00ff66';
            ctx.fillRect(-5, -13, 10, 3.5);
        } else if (cfg.hatType === 'titan_mask') {
            // Heavy Iron Warlord Helmet with Giant Horns
            ctx.fillStyle = cfg.hatColor || '#241b14';
            ctx.beginPath();
            ctx.ellipse(0, -18, 13, 8, 0, Math.PI, Math.PI * 2);
            ctx.fill();

            // Heavy Golden Horns
            ctx.fillStyle = '#d4af37';
            ctx.beginPath();
            ctx.moveTo(-5, -19);
            ctx.lineTo(-16, -30);
            ctx.lineTo(-12, -21);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(5, -19);
            ctx.lineTo(16, -30);
            ctx.lineTo(12, -21);
            ctx.closePath();
            ctx.fill();

            // Iron Face Grille
            ctx.fillStyle = '#111';
            ctx.fillRect(-5, -13, 10, 4);
        } else if (cfg.hatType === 'ghost_flame') {
            // Floating Ethereal Spectral Orb Flame Crown
            ctx.fillStyle = cfg.eyeColor || '#ff33bb';
            ctx.shadowColor = cfg.eyeColor || '#ff33bb';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(0, -27, 4.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, -27, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        } else {
            // Iconic Conical Straw Hat (Kasa) with woven rim
            ctx.fillStyle = cfg.hatColor || '#060608';
            ctx.beginPath();
            ctx.moveTo(0, -28);
            ctx.lineTo(-22, -17);
            ctx.lineTo(22, -17);
            ctx.closePath();
            ctx.fill();

            // Kasa Gold Cap Bead & Chin Ties
            ctx.fillStyle = cfg.hatBead || '#cba348';
            ctx.fillRect(-2, -29, 4, 3);

            ctx.strokeStyle = '#8a1820';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-10, -17);
            ctx.lineTo(-6, -9);
            ctx.moveTo(10, -17);
            ctx.lineTo(6, -9);
            ctx.stroke();
        }

        // Custom Glowing Piercing Eyes!
        ctx.fillStyle = cfg.eyeColor || '#00f0ff';
        ctx.shadowColor = cfg.eyeGlow || '#00f0ff';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(4.5, -15, 4, 1.7, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.restore();
    }
}

window.Player = Player;
