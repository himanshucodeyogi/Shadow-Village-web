// ==========================================
// NINJA ARASHI - SHOP SYSTEM & NINJA ROSTER
// Custom Shinobi Skins, Special Abilities,
// Distinct Stats & Visual Effects
// ==========================================

const NINJA_ROSTER = {
    shadow: {
        id: 'shadow',
        name: 'SHADOW ARASHI',
        hindiName: 'छाया अरशी',
        tag: 'क्लासिक शिनोबी',
        subtitle: 'The Legendary Master of Shadows',
        desc: 'संतुलित गति, दोहरी छलांग और घातक कटान का क्लासिक निंजा योद्धा।',
        cost: 0, // Default Free Starter
        // Visual Styling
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
        hatType: 'kasa', // Classic conical straw hat
        hatColor: '#060608',
        hatBead: '#cba348',
        trailType: 'shadow',
        // Combat Stats
        speed: 5.4,
        accel: 0.85,
        jumpForce: -12.4,
        dashCooldown: 1.8,
        dashSpeed: 19,
        katanaDamage: 25,
        maxLives: 3,
        passive: 'संतुलित गति & क्रास-शुरिकेन',
        stats: { speed: 70, attack: 65, agility: 75, health: 75 }
    },

    flame: {
        id: 'flame',
        name: 'FLAME ONI',
        hindiName: 'ज्वाला रोनिन',
        tag: '🔥 भारी हमला (+52% DMG)',
        subtitle: 'Wielder of the Cursed Hellfire',
        desc: 'धधकती आग की तलवार और 38 Damage का प्रचंड वार! दौड़ते समय अग्नि के अंगारे निकलते हैं।',
        cost: 350,
        // Visual Styling
        bodyColor: '#1c0909',
        bodyStroke: '#ff2200',
        beltColor: '#ff5500',
        beltGlow: '#ff3300',
        scarfColor: '#ff3700',
        scarfGlow: '#ff8800',
        eyeColor: '#ff2200',
        eyeGlow: '#ff5500',
        katanaGlow: '#ff3300',
        slashColor: '#ff2a00',
        hatType: 'oni_horns', // Demon Oni Horns & Headband
        hatColor: '#2b0404',
        hatBead: '#ffaa00',
        trailType: 'flame',
        // Combat Stats
        speed: 5.6,
        accel: 0.88,
        jumpForce: -12.4,
        dashCooldown: 1.6,
        dashSpeed: 20,
        katanaDamage: 38, // Heavy damage against boss & enemies!
        maxLives: 3,
        passive: '+52% तलवार डैमेज (38 DMG) & अग्नि स्पार्क',
        stats: { speed: 75, attack: 95, agility: 80, health: 75 }
    },

    raijin: {
        id: 'raijin',
        name: 'RAIJIN BLADE',
        hindiName: 'विद्युत रायजिन',
        tag: '⚡ बिजली गति (1.1s DASH)',
        subtitle: 'The Storm Lord of Lightning',
        desc: 'बिजली जैसी तीव्र चाल (6.4 Speed) और 1.1 सेकंड का सुपर-फास्ट डैश!',
        cost: 650,
        // Visual Styling
        bodyColor: '#0a101f',
        bodyStroke: '#ffea00',
        beltColor: '#ffea00',
        beltGlow: '#ffdd00',
        scarfColor: '#d4af37',
        scarfGlow: '#ffee55',
        eyeColor: '#00f0ff',
        eyeGlow: '#ffea00',
        katanaGlow: '#ffea00',
        slashColor: '#ffe600',
        hatType: 'kabuto', // Electric Crest Samurai Helmet
        hatColor: '#0c1626',
        hatBead: '#ffea00',
        trailType: 'lightning',
        // Combat Stats
        speed: 6.4, // Ultra Fast!
        accel: 0.95,
        jumpForce: -12.8,
        dashCooldown: 1.1, // Rapid Dash!
        dashSpeed: 23,
        katanaDamage: 28,
        maxLives: 3,
        passive: 'बिजली की गति (6.4 SPD) & 1.1s डैश',
        stats: { speed: 100, attack: 72, agility: 100, health: 75 }
    },

    viper: {
        id: 'viper',
        name: 'VIPER SHINOBI',
        hindiName: 'ज़हर वाइपर',
        tag: '🐍 विषैला वार (32 DMG)',
        subtitle: 'Master of Toxic Shadows',
        desc: 'हरा विषैला नकाब, 32 Katana Damage, और जहरीले धुएं की रहस्यमयी गति।',
        cost: 950,
        // Visual Styling
        bodyColor: '#08170d',
        bodyStroke: '#00ff66',
        beltColor: '#00ff66',
        beltGlow: '#00ff88',
        scarfColor: '#0d8038',
        scarfGlow: '#00ff77',
        eyeColor: '#00ff66',
        eyeGlow: '#00ff88',
        katanaGlow: '#00ff66',
        slashColor: '#00ff88',
        hatType: 'hood', // Stealth Assassin Hood & Mask
        hatColor: '#0a1e12',
        hatBead: '#00ff66',
        trailType: 'poison',
        // Combat Stats
        speed: 5.9,
        accel: 0.90,
        jumpForce: -12.5,
        dashCooldown: 1.3,
        dashSpeed: 21,
        katanaDamage: 32,
        maxLives: 3,
        passive: 'विषैला वार (32 DMG) & विषैला धुआं',
        stats: { speed: 85, attack: 85, agility: 90, health: 75 }
    },

    titan: {
        id: 'titan',
        name: 'IRON TITAN',
        hindiName: 'लौह शोगुन',
        tag: '🛡️ +1 दिल (4 HEARTS / 48 DMG)',
        subtitle: 'The Unbreakable Steel Warlord',
        desc: 'कवचधारी शोगुन: +1 अतिरिक्त दिल (4 Hearts), और 48 का सबसे भारी वार!',
        cost: 1350,
        // Visual Styling
        bodyColor: '#191512',
        bodyStroke: '#d4af37',
        beltColor: '#c41926',
        beltGlow: '#d4af37',
        scarfColor: '#8a1820',
        scarfGlow: '#b8141b',
        eyeColor: '#ffd700',
        eyeGlow: '#ffd700',
        katanaGlow: '#ffd700',
        slashColor: '#ffd700',
        hatType: 'titan_mask', // Iron Oni Heavy War Mask
        hatColor: '#241b14',
        hatBead: '#d4af37',
        trailType: 'titan',
        // Combat Stats
        speed: 5.0,
        accel: 0.80,
        jumpForce: -12.2,
        dashCooldown: 1.8,
        dashSpeed: 18,
        katanaDamage: 48, // Monster Melee Damage!
        maxLives: 4, // 4 LIVES!
        passive: '+1 अतिरिक्त दिल (4 LIVES) & 48 DMG',
        stats: { speed: 60, attack: 100, agility: 65, health: 100 }
    },

    ghost: {
        id: 'ghost',
        name: 'GHOST REVENANT',
        hindiName: 'अमर छाया',
        tag: '🔮 अमर शक्ति (4 LIVES & 1.0s DASH)',
        subtitle: 'The Divine Spirit of the Void',
        desc: 'अदृश्य आत्मा का दिव्य रूप: 44 Damage, 4 Hearts, 1.0s Dash और शून्य की शक्ति!',
        cost: 2000,
        // Visual Styling
        bodyColor: '#120b1f',
        bodyStroke: '#c850ff',
        beltColor: '#c850ff',
        beltGlow: '#e080ff',
        scarfColor: '#7b00cc',
        scarfGlow: '#b300ff',
        eyeColor: '#ff33bb',
        eyeGlow: '#ff66ff',
        katanaGlow: '#c850ff',
        slashColor: '#d944ff',
        hatType: 'ghost_flame', // Floating Spectral Crown
        hatColor: '#1c1033',
        hatBead: '#c850ff',
        trailType: 'void',
        // Combat Stats
        speed: 6.2,
        accel: 0.95,
        jumpForce: -12.7,
        dashCooldown: 1.0,
        dashSpeed: 23,
        katanaDamage: 44,
        maxLives: 4, // 4 LIVES!
        passive: 'अमर शक्ति: 4 Hearts, 1.0s Dash & Void Trail',
        stats: { speed: 98, attack: 96, agility: 100, health: 100 }
    }
};

window.NINJA_ROSTER = NINJA_ROSTER;

// ==========================================
// SHOP MANAGER CLASS
// ==========================================
class ShopManager {
    constructor() {
        this.selectedId = 'shadow';
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        this.initialized = true;

        const btnBack = document.getElementById('btnShopBack');
        if (btnBack) {
            btnBack.addEventListener('click', () => {
                if (window.AudioMgr) window.AudioMgr.playClick();
                if (window.Game) {
                    const returnState = (window.Game.previousState === 'PAUSED' || window.Game.previousState === 'PLAYING')
                        ? 'PAUSED' : 'LOBBY';
                    window.Game.setState(returnState);
                }
            });
        }
    }

    openShop() {
        this.init();
        if (window.Game) {
            window.Game.setState('SHOP');
        }
    }

    generateNinjaSvg(ninja) {
        // Generates an interactive SVG illustration matching ninja's custom visual elements
        let headwearSvg = '';
        if (ninja.hatType === 'kasa') {
            headwearSvg = `
                <polygon points="60,28 14,54 106,54" fill="${ninja.hatColor}" stroke="${ninja.bodyStroke}" stroke-width="1.5"/>
                <circle cx="60" cy="26" r="3.5" fill="${ninja.hatBead}"/>
                <line x1="42" y1="54" x2="48" y2="70" stroke="#8a1820" stroke-width="2"/>
                <line x1="78" y1="54" x2="72" y2="70" stroke="#8a1820" stroke-width="2"/>
            `;
        } else if (ninja.hatType === 'oni_horns') {
            headwearSvg = `
                <!-- Oni Demon Horns -->
                <path d="M 46,45 Q 36,20 28,12 Q 38,24 50,42 Z" fill="#ff1a1a" filter="drop-shadow(0 0 4px #ff3300)"/>
                <path d="M 74,45 Q 84,20 92,12 Q 82,24 70,42 Z" fill="#ff1a1a" filter="drop-shadow(0 0 4px #ff3300)"/>
                <!-- Demon Gold Forehead Band -->
                <rect x="42" y="44" width="36" height="6" fill="#ffaa00" rx="2"/>
                <circle cx="60" cy="47" r="2.5" fill="#ffffff"/>
            `;
        } else if (ninja.hatType === 'kabuto') {
            headwearSvg = `
                <!-- Samurai Kabuto Helmet -->
                <ellipse cx="60" cy="44" rx="24" ry="14" fill="${ninja.hatColor}" stroke="${ninja.hatBead}" stroke-width="1.8"/>
                <!-- Golden Crescent Moon Crest (Maedate) -->
                <path d="M 50,22 Q 60,34 70,22 Q 64,40 50,22 Z" fill="${ninja.hatBead}" filter="drop-shadow(0 0 6px ${ninja.hatBead})"/>
                <!-- Armored Neck Guards (Shikoro) -->
                <path d="M 36,46 L 28,62 L 40,60 Z" fill="#060c16"/>
                <path d="M 84,46 L 92,62 L 80,60 Z" fill="#060c16"/>
            `;
        } else if (ninja.hatType === 'hood') {
            headwearSvg = `
                <!-- Stealth Shinobi Assassin Hood -->
                <path d="M 36,54 Q 38,28 60,26 Q 82,28 84,54 Z" fill="${ninja.hatColor}" stroke="${ninja.bodyStroke}" stroke-width="2"/>
                <!-- Viper Serpent Crest -->
                <polygon points="60,32 54,42 66,42" fill="${ninja.hatBead}" filter="drop-shadow(0 0 4px ${ninja.hatBead})"/>
                <!-- Face Mask Veil -->
                <path d="M 44,52 L 76,52 L 68,66 L 52,66 Z" fill="#051009"/>
            `;
        } else if (ninja.hatType === 'titan_mask') {
            headwearSvg = `
                <!-- Iron Titan Heavy War Kabuto -->
                <path d="M 34,50 Q 36,22 60,20 Q 84,22 86,50 Z" fill="${ninja.hatColor}" stroke="${ninja.bodyStroke}" stroke-width="2.2"/>
                <!-- Heavy Golden Battle Horns -->
                <path d="M 40,40 Q 22,24 16,16 Q 30,28 44,36 Z" fill="${ninja.hatBead}" filter="drop-shadow(0 0 5px ${ninja.hatBead})"/>
                <path d="M 80,40 Q 98,24 104,16 Q 90,28 76,36 Z" fill="${ninja.hatBead}" filter="drop-shadow(0 0 5px ${ninja.hatBead})"/>
                <!-- Iron Faceplate Grille -->
                <rect x="46" y="52" width="28" height="12" fill="#140f0c" stroke="${ninja.hatBead}" stroke-width="1.2" rx="2"/>
            `;
        } else if (ninja.hatType === 'ghost_flame') {
            headwearSvg = `
                <!-- Ethereal Spirit Flame & Crown -->
                <ellipse cx="60" cy="46" rx="20" ry="12" fill="${ninja.hatColor}" stroke="${ninja.bodyStroke}" stroke-width="1.5"/>
                <!-- Floating Spirit Orb Flame above head -->
                <path d="M 60,10 Q 52,24 60,30 Q 68,24 60,10 Z" fill="${ninja.eyeColor}" filter="drop-shadow(0 0 8px ${ninja.eyeColor})"/>
                <circle cx="60" cy="24" r="3" fill="#ffffff"/>
            `;
        }

        return `
            <svg viewBox="0 0 120 140" class="ninja-preview-svg">
                <!-- Glowing Energy Aura -->
                <circle cx="60" cy="70" r="44" fill="${ninja.slashColor}" opacity="0.12" filter="blur(8px)"/>

                <!-- Dynamic Scarf (Flowing back) -->
                <path d="M 52,66 Q 25,60 10,75 Q 4,88 12,98 Q 28,78 64,72 Z" 
                      fill="${ninja.scarfColor}" 
                      filter="drop-shadow(0 0 6px ${ninja.scarfGlow})"/>

                <!-- Silhouette Legs -->
                <path d="M 48,102 L 40,126 L 32,130" stroke="${ninja.bodyColor}" stroke-width="7" stroke-linecap="round"/>
                <path d="M 72,102 L 80,126 L 88,130" stroke="${ninja.bodyColor}" stroke-width="7" stroke-linecap="round"/>

                <!-- Body Torso -->
                <ellipse cx="60" cy="86" rx="16" ry="20" fill="${ninja.bodyColor}"/>

                <!-- Glowing Sash/Belt -->
                <rect x="46" y="90" width="28" height="5" fill="${ninja.beltColor}" rx="2" 
                      filter="drop-shadow(0 0 6px ${ninja.beltGlow})"/>

                <!-- Left Drawn Katana in Hand -->
                <line x1="72" y1="84" x2="108" y2="106" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"
                      filter="drop-shadow(0 0 6px ${ninja.katanaGlow})"/>
                <rect x="70" y="82" width="6" height="4" fill="#d4af37" rx="1"/>

                <!-- Arms -->
                <path d="M 46,76 L 34,92 L 44,96" stroke="${ninja.bodyColor}" stroke-width="6" stroke-linecap="round"/>
                <path d="M 74,76 L 86,88 L 74,94" stroke="${ninja.bodyColor}" stroke-width="6" stroke-linecap="round"/>

                <!-- Head -->
                <circle cx="60" cy="56" r="14" fill="${ninja.bodyColor}"/>

                <!-- Headwear -->
                ${headwearSvg}

                <!-- Glowing Piercing Eyes -->
                <ellipse cx="54" cy="55" rx="3.5" ry="1.8" fill="${ninja.eyeColor}" filter="drop-shadow(0 0 5px ${ninja.eyeGlow})"/>
                <ellipse cx="66" cy="55" rx="3.5" ry="1.8" fill="${ninja.eyeColor}" filter="drop-shadow(0 0 5px ${ninja.eyeGlow})"/>
            </svg>
        `;
    }

    renderShop() {
        const grid = document.getElementById('shopRosterGrid');
        if (!grid) return;

        const game = window.Game;
        const saveData = game ? game.saveData : { totalCoins: 839, unlockedNinjas: ['shadow'], equippedNinja: 'shadow' };
        if (!saveData.unlockedNinjas) saveData.unlockedNinjas = ['shadow'];
        if (!saveData.equippedNinja) saveData.equippedNinja = 'shadow';

        // Update currency display
        this.updateCurrency();

        let html = '';
        for (let key in NINJA_ROSTER) {
            const ninja = NINJA_ROSTER[key];
            const isUnlocked = saveData.unlockedNinjas.includes(ninja.id);
            const isEquipped = saveData.equippedNinja === ninja.id;
            const canAfford = saveData.totalCoins >= ninja.cost;

            let actionBtnHtml = '';
            if (isEquipped) {
                actionBtnHtml = `<button class="shop-card-btn equipped" disabled><span class="btn-check">✓</span> EQUIPPED (सक्रिय)</button>`;
            } else if (isUnlocked) {
                actionBtnHtml = `<button class="shop-card-btn equip" onclick="window.Shop.equipNinja('${ninja.id}')">EQUIP (पहनें)</button>`;
            } else {
                actionBtnHtml = `
                    <button class="shop-card-btn buy ${canAfford ? '' : 'disabled'}" 
                            onclick="window.Shop.buyNinja('${ninja.id}')"
                            ${canAfford ? '' : 'disabled'}>
                        <span class="coin-icon">🪙</span> ${ninja.cost} UNLOCK (खरीदें)
                    </button>
                `;
            }

            html += `
                <div class="ninja-shop-card ${isEquipped ? 'active-equipped' : ''} ${isUnlocked ? 'unlocked' : 'locked'}" id="card-${ninja.id}">
                    <!-- Card Top Header -->
                    <div class="card-header">
                        <div class="card-tag">${ninja.tag}</div>
                        <div class="card-status-badge ${isEquipped ? 'equipped' : (isUnlocked ? 'owned' : 'locked')}">
                            ${isEquipped ? 'EQUIPPED' : (isUnlocked ? 'OWNED' : 'LOCKED')}
                        </div>
                    </div>

                    <!-- Character SVG Preview Display -->
                    <div class="ninja-card-preview">
                        ${this.generateNinjaSvg(ninja)}
                    </div>

                    <!-- Ninja Name & Titles -->
                    <div class="ninja-card-info">
                        <h3 class="ninja-name">${ninja.name}</h3>
                        <div class="ninja-hindi-title">${ninja.hindiName}</div>
                        <p class="ninja-desc">${ninja.desc}</p>
                    </div>

                    <!-- Mini Stat Bars -->
                    <div class="ninja-stat-bars">
                        <div class="stat-row">
                            <span class="stat-label">⚡ गति (Speed)</span>
                            <div class="stat-bar-track"><div class="stat-bar-fill speed" style="width: ${ninja.stats.speed}%;"></div></div>
                        </div>
                        <div class="stat-row">
                            <span class="stat-label">⚔️ हमला (Attack)</span>
                            <div class="stat-bar-track"><div class="stat-bar-fill attack" style="width: ${ninja.stats.attack}%;"></div></div>
                        </div>
                        <div class="stat-row">
                            <span class="stat-label">🌀 डैश (Agility)</span>
                            <div class="stat-bar-track"><div class="stat-bar-fill agility" style="width: ${ninja.stats.agility}%;"></div></div>
                        </div>
                        <div class="stat-row">
                            <span class="stat-label">❤️ जीवन (Health)</span>
                            <div class="stat-bar-track"><div class="stat-bar-fill health" style="width: ${ninja.stats.health}%;"></div></div>
                        </div>
                    </div>

                    <!-- Passive Perk Banner -->
                    <div class="ninja-perk-badge">
                        <span class="perk-icon">✨</span>
                        <span class="perk-text">${ninja.passive}</span>
                    </div>

                    <!-- Action Button (Equipped / Equip / Buy) -->
                    <div class="card-action-wrap">
                        ${actionBtnHtml}
                    </div>
                </div>
            `;
        }

        grid.innerHTML = html;

        // Update footer label
        const currentNinja = NINJA_ROSTER[saveData.equippedNinja] || NINJA_ROSTER.shadow;
        const footerName = document.getElementById('shopEquippedName');
        if (footerName) {
            footerName.textContent = `${currentNinja.name} (${currentNinja.hindiName})`;
            footerName.style.color = currentNinja.eyeColor;
        }
    }

    buyNinja(id) {
        const ninja = NINJA_ROSTER[id];
        if (!ninja || !window.Game) return;

        const saveData = window.Game.saveData;
        if (saveData.totalCoins < ninja.cost) {
            if (window.AudioMgr) window.AudioMgr.playError();
            if (window.Particles) {
                window.Particles.spawnFloatingText('NOT ENOUGH COINS! 🪙', window.innerWidth / 2, window.innerHeight / 2, '#ff3344', 24);
            }
            return;
        }

        // Deduct Coins & Unlock
        saveData.totalCoins -= ninja.cost;
        if (!saveData.unlockedNinjas.includes(id)) {
            saveData.unlockedNinjas.push(id);
        }
        saveData.equippedNinja = id;
        window.Game.saveCurrentProgress();

        // Audio & Visual celebratory fanfare
        if (window.AudioMgr) window.AudioMgr.playBuySuccess();
        if (window.Particles) {
            window.Particles.spawnSparkle(window.innerWidth / 2, window.innerHeight / 2, ninja.slashColor, 35);
            window.Particles.spawnFloatingText(`${ninja.name} UNLOCKED & EQUIPPED!`, window.innerWidth / 2, window.innerHeight / 2 - 30, '#ffd700', 26);
        }

        // Apply immediately to current player instance if game is active
        if (window.Game.player) {
            window.Game.player.applyNinjaConfig(ninja);
        }

        // Re-render UI
        this.renderShop();
        if (window.Game.updateHUD) window.Game.updateHUD();
        if (window.Game.updateLobbyUI) window.Game.updateLobbyUI();
    }

    equipNinja(id) {
        const ninja = NINJA_ROSTER[id];
        if (!ninja || !window.Game) return;

        const saveData = window.Game.saveData;
        if (!saveData.unlockedNinjas.includes(id)) return;

        saveData.equippedNinja = id;
        window.Game.saveCurrentProgress();

        if (window.AudioMgr) window.AudioMgr.playEquip();
        if (window.Particles) {
            window.Particles.spawnFloatingText(`${ninja.name} EQUIPPED!`, window.innerWidth / 2, window.innerHeight / 2 - 30, ninja.eyeColor, 24);
        }

        // Apply immediately to current player instance
        if (window.Game.player) {
            window.Game.player.applyNinjaConfig(ninja);
        }

        // Re-render UI
        this.renderShop();
        if (window.Game.updateHUD) window.Game.updateHUD();
        if (window.Game.updateLobbyUI) window.Game.updateLobbyUI();
    }

    updateCurrency() {
        if (!window.Game) return;
        const coinsEl = document.getElementById('shopCoins');
        const gemsEl = document.getElementById('shopGems');
        if (coinsEl) coinsEl.textContent = window.Game.saveData.totalCoins;
        if (gemsEl) gemsEl.textContent = window.Game.saveData.totalGems;
    }
}

window.Shop = new ShopManager();
