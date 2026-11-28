// ==========================================
// NINJA ARASHI - Level Designs
// Platforms, Enemies, Traps, Collectibles & Secrets
// ==========================================

const LEVELS = {
    1: {
        id: 1,
        title: "Bamboo Grove - Path of Shadow",
        bounds: { minX: 0, maxX: 4000, minY: -300, maxY: 750 },
        playerStart: { x: 80, y: 380 },
        platforms: [
            // Starting ground
            { x: 0, y: 460, w: 600, h: 300, type: 'ground' },

            // Chasm 1 (600 to 760) with spikes below

            // Platform 2
            { x: 760, y: 460, w: 450, h: 300, type: 'ground' },

            // High stepping stones over chasm
            { x: 620, y: 340, w: 100, h: 22, type: 'wood' },

            // Lookout Tower 1
            { x: 1050, y: 280, w: 130, h: 20, type: 'tower' },
            { x: 1080, y: 160, w: 120, h: 20, type: 'tower_roof' },

            // Chasm 2 (1210 to 1380) with swinging spiked ball!
            { x: 1380, y: 460, w: 650, h: 300, type: 'ground' },

            // Floating bamboo platforms
            { x: 1250, y: 330, w: 100, h: 22, type: 'wood' },
            { x: 1480, y: 350, w: 130, h: 22, type: 'wood' },
            { x: 1680, y: 260, w: 140, h: 22, type: 'wood' },

            // High secret canopy branch (for Scroll #2)
            { x: 1540, y: 140, w: 220, h: 22, type: 'secret' },

            // Chasm 3 (2030 to 2250) with retracting spears
            { x: 2250, y: 460, w: 750, h: 300, type: 'ground' },

            // Stepping platforms with spear trap
            { x: 2080, y: 360, w: 120, h: 22, type: 'wood' },
            { x: 2380, y: 340, w: 140, h: 22, type: 'wood' },
            { x: 2580, y: 240, w: 130, h: 22, type: 'wood' },

            // High Tower 2 (Gunner tower)
            { x: 2780, y: 300, w: 160, h: 22, type: 'tower' },
            { x: 2820, y: 180, w: 120, h: 20, type: 'tower_roof' },

            // Chasm 4 (3000 to 3180)
            { x: 3180, y: 460, w: 820, h: 300, type: 'ground' },

            // Final Shrine approach platforms
            { x: 3040, y: 350, w: 100, h: 22, type: 'wood' },
            { x: 3350, y: 360, w: 150, h: 22, type: 'wood' }
        ],

        // Traps & Hazards
        traps: [
            // Static spikes in Chasm 1 pit
            { type: 'spike', x: 600, y: 560, w: 160, h: 30 },

            // Swinging spiked ball hanging over chasm 2
            { type: 'swinging', anchorX: 1300, anchorY: 100, length: 220, maxAngle: Math.PI / 3, speed: 2.4 },

            // Static spikes in Chasm 2
            { type: 'spike', x: 1210, y: 560, w: 170, h: 30 },

            // Retracting spear floor trap on platform 2
            { type: 'spear_floor', x: 1750, y: 460, w: 90 },

            // Swinging spiked ball over Chasm 3
            { type: 'swinging', anchorX: 2160, anchorY: 120, length: 200, maxAngle: Math.PI / 3.2, speed: 2.6 },

            // Static spikes in Chasm 3
            { type: 'spike', x: 2030, y: 560, w: 220, h: 30 },

            // Retracting spears on ground near tower 2
            { type: 'spear_floor', x: 2450, y: 460, w: 80 },

            // Static spikes in Chasm 4
            { type: 'spike', x: 3000, y: 560, w: 180, h: 30 }
        ],

        // Enemies
        enemies: [
            // Spearman patrolling first ground
            { type: 'spearman', x: 360, y: 406, patrolDist: 110 },

            // Gunner on Tower 1
            { type: 'gunner', x: 1120, y: 106 },

            // Spearman on Ground 2
            { type: 'spearman', x: 1560, y: 406, patrolDist: 100 },

            // Shadow Swordsman on Ground 2
            { type: 'swordsman', x: 1880, y: 406, patrolDist: 130 },

            // Spearman on Ground 3
            { type: 'spearman', x: 2340, y: 406, patrolDist: 90 },

            // Gunner on Tower 2
            { type: 'gunner', x: 2860, y: 126 },

            // Shadow Swordsman guarding Shrine approach
            { type: 'swordsman', x: 2720, y: 406, patrolDist: 120 },

            // Final Spearman near exit
            { type: 'spearman', x: 3500, y: 406, patrolDist: 140 }
        ],

        // Breakable Pots (hide coins & gems)
        breakables: [
            { x: 480, y: 430, reward: 'coin' },
            { x: 1150, y: 250, reward: 'gem' },
            { x: 1620, y: 430, reward: 'coin' },
            { x: 2620, y: 210, reward: 'coin' },
            { x: 3390, y: 330, reward: 'gem' }
        ],

        // Collectibles: Coins
        coins: [
            { x: 220, y: 420 },
            { x: 260, y: 420 },
            { x: 650, y: 300 },
            { x: 880, y: 420 },
            { x: 920, y: 420 },
            { x: 1280, y: 290 },
            { x: 1510, y: 310 },
            { x: 1710, y: 220 },
            { x: 2110, y: 320 },
            { x: 2420, y: 300 },
            { x: 2610, y: 200 },
            { x: 3070, y: 310 },
            { x: 3650, y: 420 },
            { x: 3700, y: 420 }
        ],

        // Collectibles: Gems (Diamonds)
        gems: [
            { x: 660, y: 240 },   // High above first chasm
            { x: 1720, y: 100 },  // Secret treetop
            { x: 2870, y: 80 }    // Atop gunner tower
        ],

        // Secret Scrolls (Exactly 3 for 3-star rating!)
        scrolls: [
            { x: 1090, y: 120, index: 0 },  // Scroll 1: High above lookout tower 1
            { x: 1630, y: 90, index: 1 },   // Scroll 2: Hidden high bamboo branch
            { x: 3380, y: 310, index: 2 }   // Scroll 3: Guarded platform before exit shrine
        ],

        // Checkpoints (Blue spirit flame lanterns)
        checkpoints: [
            { x: 1420, y: 400 }, // Checkpoint 1 (Midway)
            { x: 2320, y: 400 }  // Checkpoint 2 (Before dangerous tower)
        ],

        // Exit Shrine (Level Goal)
        exitShrine: { x: 3820, y: 370 }
    },

    2: {
        id: 2,
        title: "Crimson Peak - The Shadow Fortress",
        bounds: { minX: 0, maxX: 4500, minY: -300, maxY: 750 },
        playerStart: { x: 80, y: 380 },
        platforms: [
            { x: 0, y: 460, w: 500, h: 300, type: 'ground' },
            { x: 650, y: 460, w: 450, h: 300, type: 'ground' },
            { x: 520, y: 350, w: 100, h: 22, type: 'wood' },
            { x: 850, y: 320, w: 120, h: 22, type: 'wood' },
            { x: 1000, y: 200, w: 140, h: 22, type: 'tower' },
            { x: 1250, y: 460, w: 700, h: 300, type: 'ground' },
            { x: 1140, y: 330, w: 90, h: 22, type: 'wood' },
            { x: 1400, y: 340, w: 130, h: 22, type: 'wood' },
            { x: 1600, y: 220, w: 150, h: 22, type: 'wood' },
            { x: 1800, y: 120, w: 150, h: 22, type: 'secret' },
            { x: 2100, y: 460, w: 800, h: 300, type: 'ground' },
            { x: 1980, y: 350, w: 90, h: 22, type: 'wood' },
            { x: 2350, y: 320, w: 140, h: 22, type: 'wood' },
            { x: 2550, y: 210, w: 140, h: 22, type: 'tower' },
            { x: 2700, y: 120, w: 120, h: 20, type: 'tower_roof' },
            { x: 3050, y: 460, w: 1400, h: 300, type: 'ground' },
            { x: 2930, y: 350, w: 90, h: 22, type: 'wood' },
            { x: 3300, y: 340, w: 150, h: 22, type: 'wood' }
        ],
        traps: [
            { type: 'spike', x: 500, y: 560, w: 150, h: 30 },
            { type: 'swinging', anchorX: 1180, anchorY: 90, length: 220, maxAngle: Math.PI / 2.8, speed: 2.8 },
            { type: 'spike', x: 1100, y: 560, w: 150, h: 30 },
            { type: 'spear_floor', x: 1550, y: 460, w: 100 },
            { type: 'swinging', anchorX: 2040, anchorY: 100, length: 230, maxAngle: Math.PI / 3, speed: 2.5 },
            { type: 'spike', x: 1950, y: 560, w: 150, h: 30 },
            { type: 'spear_floor', x: 2480, y: 460, w: 90 },
            { type: 'spike', x: 2900, y: 560, w: 150, h: 30 }
        ],
        enemies: [
            { type: 'spearman', x: 300, y: 406, patrolDist: 80 },
            { type: 'swordsman', x: 800, y: 406, patrolDist: 100 },
            { type: 'gunner', x: 1040, y: 146 },
            { type: 'spearman', x: 1450, y: 406, patrolDist: 90 },
            { type: 'swordsman', x: 1720, y: 406, patrolDist: 120 },
            { type: 'gunner', x: 2600, y: 156 },
            { type: 'swordsman', x: 2400, y: 406, patrolDist: 110 },
            { type: 'swordsman', x: 3400, y: 406, patrolDist: 130 },
            { type: 'spearman', x: 3700, y: 406, patrolDist: 140 }
        ],
        breakables: [
            { x: 380, y: 430, reward: 'coin' },
            { x: 890, y: 290, reward: 'gem' },
            { x: 1460, y: 310, reward: 'coin' },
            { x: 2400, y: 290, reward: 'coin' },
            { x: 3340, y: 310, reward: 'gem' }
        ],
        coins: [
            { x: 180, y: 420 },
            { x: 550, y: 310 },
            { x: 720, y: 420 },
            { x: 1170, y: 290 },
            { x: 1360, y: 420 },
            { x: 1640, y: 180 },
            { x: 2020, y: 310 },
            { x: 2240, y: 420 },
            { x: 2960, y: 310 },
            { x: 3500, y: 420 },
            { x: 3800, y: 420 }
        ],
        gems: [
            { x: 1030, y: 70 },
            { x: 1850, y: 70 },
            { x: 2740, y: 70 }
        ],
        scrolls: [
            { x: 900, y: 280, index: 0 },
            { x: 1860, y: 70, index: 1 },
            { x: 3350, y: 300, index: 2 }
        ],
        checkpoints: [
            { x: 1300, y: 400 },
            { x: 2200, y: 400 }
        ],
        exitShrine: { x: 4100, y: 370 }
    },

    3: {
        id: 3,
        title: "Shadow Cavern - Underground Labyrinth",
        bounds: { minX: 0, maxX: 4600, minY: -350, maxY: 750 },
        playerStart: { x: 80, y: 380 },
        platforms: [
            { x: 0, y: 460, w: 550, h: 300, type: 'ground' },
            { x: 720, y: 460, w: 500, h: 300, type: 'ground' },
            { x: 570, y: 340, w: 110, h: 22, type: 'wood' },
            { x: 1050, y: 160, w: 40, h: 240, type: 'ground' },
            { x: 1180, y: 160, w: 40, h: 240, type: 'ground' },
            { x: 1050, y: 140, w: 170, h: 20, type: 'secret' },
            { x: 1350, y: 460, w: 680, h: 300, type: 'ground' },
            { x: 1240, y: 350, w: 90, h: 22, type: 'wood' },
            { x: 1500, y: 340, w: 130, h: 22, type: 'wood' },
            { x: 1720, y: 240, w: 140, h: 22, type: 'wood' },
            { x: 1900, y: 180, w: 180, h: 22, type: 'tower' },
            { x: 2200, y: 460, w: 750, h: 300, type: 'ground' },
            { x: 2080, y: 350, w: 100, h: 22, type: 'wood' },
            { x: 2420, y: 330, w: 140, h: 22, type: 'wood' },
            { x: 2650, y: 220, w: 140, h: 22, type: 'wood' },
            { x: 2850, y: 200, w: 40, h: 200, type: 'ground' },
            { x: 2970, y: 200, w: 40, h: 200, type: 'ground' },
            { x: 2850, y: 180, w: 160, h: 20, type: 'secret' },
            { x: 3100, y: 460, w: 1400, h: 300, type: 'ground' },
            { x: 3020, y: 340, w: 90, h: 22, type: 'wood' },
            { x: 3400, y: 340, w: 150, h: 22, type: 'wood' },
            { x: 3650, y: 240, w: 140, h: 22, type: 'wood' }
        ],
        traps: [
            { type: 'spike', x: 550, y: 560, w: 170, h: 30 },
            { type: 'swinging', anchorX: 1280, anchorY: 90, length: 220, maxAngle: Math.PI / 2.7, speed: 2.9 },
            { type: 'spike', x: 1220, y: 560, w: 130, h: 30 },
            { type: 'spear_floor', x: 1650, y: 460, w: 100 },
            { type: 'swinging', anchorX: 2130, anchorY: 100, length: 210, maxAngle: Math.PI / 3, speed: 2.7 },
            { type: 'spike', x: 2030, y: 560, w: 170, h: 30 },
            { type: 'spear_floor', x: 2540, y: 460, w: 110 },
            { type: 'swinging', anchorX: 3050, anchorY: 90, length: 220, maxAngle: Math.PI / 2.8, speed: 2.8 },
            { type: 'spike', x: 2950, y: 560, w: 150, h: 30 }
        ],
        enemies: [
            { type: 'spearman', x: 320, y: 406, patrolDist: 90 },
            { type: 'swordsman', x: 840, y: 406, patrolDist: 100 },
            { type: 'gunner', x: 1940, y: 126 },
            { type: 'spearman', x: 1550, y: 406, patrolDist: 90 },
            { type: 'swordsman', x: 1800, y: 406, patrolDist: 120 },
            { type: 'spearman', x: 2360, y: 406, patrolDist: 100 },
            { type: 'swordsman', x: 2750, y: 406, patrolDist: 110 },
            { type: 'gunner', x: 3450, y: 286 },
            { type: 'swordsman', x: 3550, y: 406, patrolDist: 120 },
            { type: 'spearman', x: 3850, y: 406, patrolDist: 140 }
        ],
        breakables: [
            { x: 420, y: 430, reward: 'coin' },
            { x: 920, y: 430, reward: 'gem' },
            { x: 1540, y: 310, reward: 'coin' },
            { x: 2460, y: 300, reward: 'coin' },
            { x: 3700, y: 210, reward: 'gem' }
        ],
        coins: [
            { x: 200, y: 420 },
            { x: 600, y: 300 },
            { x: 790, y: 420 },
            { x: 1100, y: 100 },
            { x: 1390, y: 420 },
            { x: 1750, y: 200 },
            { x: 2110, y: 310 },
            { x: 2450, y: 290 },
            { x: 2900, y: 140 },
            { x: 3350, y: 420 },
            { x: 3700, y: 420 },
            { x: 4000, y: 420 }
        ],
        gems: [
            { x: 1110, y: 70 },
            { x: 1960, y: 70 },
            { x: 2910, y: 70 }
        ],
        scrolls: [
            { x: 1110, y: 90, index: 0 },
            { x: 1950, y: 80, index: 1 },
            { x: 2910, y: 80, index: 2 }
        ],
        checkpoints: [
            { x: 1400, y: 400 },
            { x: 2300, y: 400 }
        ],
        exitShrine: { x: 4250, y: 370 }
    },

    4: {
        id: 4,
        title: "Iron Citadel - Rooftops of Pagoda",
        bounds: { minX: 0, maxX: 4800, minY: -350, maxY: 750 },
        playerStart: { x: 80, y: 380 },
        platforms: [
            { x: 0, y: 460, w: 480, h: 300, type: 'ground' },
            { x: 620, y: 460, w: 450, h: 300, type: 'ground' },
            { x: 500, y: 350, w: 100, h: 22, type: 'wood' },
            { x: 820, y: 340, w: 140, h: 22, type: 'tower' },
            { x: 840, y: 230, w: 160, h: 22, type: 'tower' },
            { x: 860, y: 120, w: 140, h: 20, type: 'tower_roof' },
            { x: 1220, y: 460, w: 720, h: 300, type: 'ground' },
            { x: 1100, y: 340, w: 100, h: 22, type: 'wood' },
            { x: 1380, y: 330, w: 130, h: 22, type: 'wood' },
            { x: 1580, y: 220, w: 140, h: 22, type: 'wood' },
            { x: 1780, y: 120, w: 160, h: 22, type: 'secret' },
            { x: 2100, y: 460, w: 850, h: 300, type: 'ground' },
            { x: 1980, y: 340, w: 100, h: 22, type: 'wood' },
            { x: 2320, y: 330, w: 130, h: 22, type: 'wood' },
            { x: 2550, y: 300, w: 150, h: 22, type: 'tower' },
            { x: 2580, y: 190, w: 140, h: 22, type: 'tower' },
            { x: 2600, y: 90, w: 140, h: 20, type: 'tower_roof' },
            { x: 3100, y: 460, w: 1600, h: 300, type: 'ground' },
            { x: 2980, y: 340, w: 100, h: 22, type: 'wood' },
            { x: 3300, y: 330, w: 140, h: 22, type: 'wood' },
            { x: 3520, y: 230, w: 150, h: 22, type: 'wood' },
            { x: 3750, y: 140, w: 160, h: 22, type: 'secret' }
        ],
        traps: [
            { type: 'spike', x: 480, y: 560, w: 140, h: 30 },
            { type: 'swinging', anchorX: 1150, anchorY: 90, length: 220, maxAngle: Math.PI / 2.6, speed: 3.0 },
            { type: 'spike', x: 1070, y: 560, w: 150, h: 30 },
            { type: 'spear_floor', x: 1520, y: 460, w: 110 },
            { type: 'swinging', anchorX: 2040, anchorY: 90, length: 230, maxAngle: Math.PI / 2.8, speed: 2.8 },
            { type: 'spike', x: 1940, y: 560, w: 160, h: 30 },
            { type: 'spear_floor', x: 2420, y: 460, w: 110 },
            { type: 'swinging', anchorX: 3040, anchorY: 90, length: 220, maxAngle: Math.PI / 2.7, speed: 3.1 },
            { type: 'spike', x: 2950, y: 560, w: 150, h: 30 }
        ],
        enemies: [
            { type: 'spearman', x: 300, y: 406, patrolDist: 80 },
            { type: 'swordsman', x: 740, y: 406, patrolDist: 90 },
            { type: 'gunner', x: 890, y: 66 },
            { type: 'spearman', x: 1400, y: 406, patrolDist: 100 },
            { type: 'swordsman', x: 1700, y: 406, patrolDist: 120 },
            { type: 'gunner', x: 2630, y: 36 },
            { type: 'swordsman', x: 2360, y: 406, patrolDist: 110 },
            { type: 'gunner', x: 3350, y: 276 },
            { type: 'swordsman', x: 3600, y: 406, patrolDist: 130 },
            { type: 'spearman', x: 3950, y: 406, patrolDist: 140 }
        ],
        breakables: [
            { x: 380, y: 430, reward: 'coin' },
            { x: 920, y: 200, reward: 'gem' },
            { x: 1480, y: 430, reward: 'coin' },
            { x: 2480, y: 430, reward: 'coin' },
            { x: 3580, y: 200, reward: 'gem' }
        ],
        coins: [
            { x: 200, y: 420 },
            { x: 530, y: 310 },
            { x: 700, y: 420 },
            { x: 880, y: 190 },
            { x: 1320, y: 420 },
            { x: 1610, y: 180 },
            { x: 2020, y: 300 },
            { x: 2250, y: 420 },
            { x: 2620, y: 150 },
            { x: 3200, y: 420 },
            { x: 3550, y: 190 },
            { x: 4100, y: 420 }
        ],
        gems: [
            { x: 920, y: 60 },
            { x: 1820, y: 60 },
            { x: 2640, y: 30 }
        ],
        scrolls: [
            { x: 910, y: 70, index: 0 },
            { x: 1820, y: 70, index: 1 },
            { x: 3800, y: 90, index: 2 }
        ],
        checkpoints: [
            { x: 1300, y: 400 },
            { x: 2200, y: 400 }
        ],
        exitShrine: { x: 4400, y: 370 }
    },

    5: {
        id: 5,
        title: "Demon Gate - Boss Arena (Orochi's Lair)",
        bounds: { minX: 0, maxX: 2000, minY: -300, maxY: 750 },
        playerStart: { x: 140, y: 380 },
        platforms: [
            // Left Arena Wall (encloses the fight)
            { x: 0, y: 0, w: 90, h: 720, type: 'ground' },

            // Main Arena Floor
            { x: 90, y: 460, w: 1820, h: 300, type: 'ground' },

            // Right Arena Wall
            { x: 1910, y: 0, w: 90, h: 720, type: 'ground' },

            // Left Battle Pillar / Battlement (Tactical wall kick & high ground)
            { x: 260, y: 320, w: 160, h: 22, type: 'wood' },

            // Center Grand Pagoda Eave (Center high tactical ledge)
            { x: 880, y: 220, w: 240, h: 22, type: 'wood' },

            // Right Battle Pillar / Battlement
            { x: 1560, y: 320, w: 160, h: 22, type: 'wood' }
        ],
        traps: [],
        enemies: [],
        boss: {
            x: 1250,
            y: 364,
            name: "OROCHI - SHADOW DEMON SHOGUN"
        },
        breakables: [
            { x: 280, y: 290, reward: 'coin' },
            { x: 980, y: 190, reward: 'gem' },
            { x: 1620, y: 290, reward: 'coin' }
        ],
        coins: [
            { x: 300, y: 280 },
            { x: 340, y: 280 },
            { x: 920, y: 180 },
            { x: 1000, y: 180 },
            { x: 1080, y: 180 },
            { x: 1600, y: 280 },
            { x: 1640, y: 280 }
        ],
        gems: [
            { x: 320, y: 240 },
            { x: 1000, y: 130 },
            { x: 1620, y: 240 }
        ],
        scrolls: [
            { x: 320, y: 270, index: 0 },
            { x: 1000, y: 160, index: 1 },
            { x: 1620, y: 270, index: 2 }
        ],
        checkpoints: [
            { x: 200, y: 400 }
        ],
        exitShrine: { x: 1000, y: 370, locked: true }
    },

    6: {
        id: 6,
        title: "Crimson Bamboo Forest - Path of Blood Mist",
        bounds: { minX: 0, maxX: 4200, minY: -300, maxY: 750 },
        playerStart: { x: 80, y: 380 },
        platforms: [
            { x: 0, y: 460, w: 620, h: 300, type: 'ground' },
            { x: 650, y: 350, w: 110, h: 22, type: 'wood' },
            { x: 820, y: 460, w: 680, h: 300, type: 'ground' },
            { x: 1150, y: 280, w: 140, h: 20, type: 'tower' },
            { x: 1180, y: 160, w: 120, h: 20, type: 'tower_roof' },
            { x: 1540, y: 340, w: 120, h: 22, type: 'wood' },
            { x: 1720, y: 250, w: 130, h: 22, type: 'wood' },
            { x: 1600, y: 130, w: 200, h: 22, type: 'secret' },
            { x: 1900, y: 460, w: 850, h: 300, type: 'ground' },
            { x: 2350, y: 300, w: 150, h: 22, type: 'tower' },
            { x: 2380, y: 180, w: 120, h: 20, type: 'tower_roof' },
            { x: 2800, y: 360, w: 120, h: 22, type: 'wood' },
            { x: 2980, y: 270, w: 110, h: 22, type: 'wood' },
            { x: 3150, y: 460, w: 1050, h: 300, type: 'ground' },
            { x: 3750, y: 350, w: 140, h: 22, type: 'wood' }
        ],
        traps: [
            { type: 'spike', x: 620, y: 560, w: 200, h: 30 },
            { type: 'swinging', anchorX: 1620, anchorY: 100, length: 220, maxAngle: Math.PI / 3, speed: 2.5 },
            { type: 'spike', x: 1500, y: 560, w: 400, h: 30 },
            { type: 'spear_floor', x: 1020, y: 460, w: 90 },
            { type: 'swinging', anchorX: 2890, anchorY: 110, length: 210, maxAngle: Math.PI / 3.2, speed: 2.7 },
            { type: 'spike', x: 2750, y: 560, w: 400, h: 30 },
            { type: 'spear_floor', x: 2150, y: 460, w: 90 },
            { type: 'spear_floor', x: 3450, y: 460, w: 90 }
        ],
        enemies: [
            { type: 'spearman', x: 380, y: 406, patrolDist: 110 },
            { type: 'gunner', x: 1220, y: 106 },
            { type: 'swordsman', x: 1020, y: 406, patrolDist: 120 },
            { type: 'spearman', x: 1600, y: 406, patrolDist: 100 },
            { type: 'gunner', x: 2420, y: 126 },
            { type: 'swordsman', x: 2120, y: 406, patrolDist: 130 },
            { type: 'spearman', x: 2500, y: 406, patrolDist: 110 },
            { type: 'swordsman', x: 3400, y: 406, patrolDist: 140 },
            { type: 'gunner', x: 3790, y: 296 }
        ],
        breakables: [
            { x: 420, y: 430, reward: 'coin' },
            { x: 1240, y: 250, reward: 'gem' },
            { x: 1660, y: 100, reward: 'gem' },
            { x: 2180, y: 430, reward: 'coin' },
            { x: 3500, y: 430, reward: 'coin' }
        ],
        coins: [
            { x: 220, y: 420 },
            { x: 680, y: 310 },
            { x: 920, y: 420 },
            { x: 1180, y: 190 },
            { x: 1560, y: 300 },
            { x: 1740, y: 210 },
            { x: 2050, y: 420 },
            { x: 2400, y: 210 },
            { x: 2840, y: 320 },
            { x: 3300, y: 420 },
            { x: 3800, y: 310 }
        ],
        gems: [
            { x: 1220, y: 70 },
            { x: 1680, y: 60 },
            { x: 2420, y: 90 }
        ],
        scrolls: [
            { x: 1220, y: 110, index: 0 },
            { x: 1680, y: 80, index: 1 },
            { x: 3800, y: 110, index: 2 }
        ],
        checkpoints: [
            { x: 1300, y: 400 },
            { x: 2600, y: 400 }
        ],
        exitShrine: { x: 4000, y: 370 }
    },

    7: {
        id: 7,
        title: "The Cursed Waterfall Caverns",
        bounds: { minX: 0, maxX: 4400, minY: -300, maxY: 750 },
        playerStart: { x: 80, y: 380 },
        platforms: [
            { x: 0, y: 460, w: 550, h: 300, type: 'ground' },
            { x: 590, y: 350, w: 100, h: 22, type: 'wood' },
            { x: 740, y: 260, w: 110, h: 22, type: 'wood' },
            { x: 900, y: 460, w: 750, h: 300, type: 'ground' },
            { x: 1250, y: 290, w: 140, h: 22, type: 'tower' },
            { x: 1280, y: 170, w: 120, h: 20, type: 'tower_roof' },
            { x: 1450, y: 110, w: 220, h: 22, type: 'secret' },
            { x: 1700, y: 370, w: 90, h: 22, type: 'wood' },
            { x: 1850, y: 280, w: 100, h: 22, type: 'wood' },
            { x: 2000, y: 370, w: 90, h: 22, type: 'wood' },
            { x: 2150, y: 460, w: 850, h: 300, type: 'ground' },
            { x: 2550, y: 310, w: 150, h: 22, type: 'tower' },
            { x: 2580, y: 190, w: 120, h: 20, type: 'tower_roof' },
            { x: 3050, y: 340, w: 120, h: 22, type: 'wood' },
            { x: 3230, y: 240, w: 130, h: 22, type: 'wood' },
            { x: 3400, y: 460, w: 1000, h: 300, type: 'ground' }
        ],
        traps: [
            { type: 'spike', x: 550, y: 560, w: 350, h: 30 },
            { type: 'swinging', anchorX: 720, anchorY: 90, length: 220, maxAngle: Math.PI / 3, speed: 2.6 },
            { type: 'spike', x: 1650, y: 560, w: 500, h: 30 },
            { type: 'swinging', anchorX: 1850, anchorY: 100, length: 230, maxAngle: Math.PI / 2.8, speed: 2.8 },
            { type: 'spear_floor', x: 1100, y: 460, w: 100 },
            { type: 'spear_floor', x: 2350, y: 460, w: 100 },
            { type: 'spike', x: 3000, y: 560, w: 400, h: 30 },
            { type: 'swinging', anchorX: 3140, anchorY: 100, length: 210, maxAngle: Math.PI / 3, speed: 2.7 },
            { type: 'spear_floor', x: 3650, y: 460, w: 100 }
        ],
        enemies: [
            { type: 'spearman', x: 350, y: 406, patrolDist: 100 },
            { type: 'gunner', x: 1320, y: 116 },
            { type: 'swordsman', x: 1050, y: 406, patrolDist: 120 },
            { type: 'swordsman', x: 1450, y: 406, patrolDist: 110 },
            { type: 'gunner', x: 2620, y: 136 },
            { type: 'spearman', x: 2300, y: 406, patrolDist: 120 },
            { type: 'swordsman', x: 2750, y: 406, patrolDist: 130 },
            { type: 'spearman', x: 3600, y: 406, patrolDist: 120 },
            { type: 'gunner', x: 3850, y: 406 }
        ],
        breakables: [
            { x: 400, y: 430, reward: 'coin' },
            { x: 1300, y: 260, reward: 'gem' },
            { x: 1500, y: 80, reward: 'gem' },
            { x: 2400, y: 430, reward: 'coin' },
            { x: 3700, y: 430, reward: 'coin' }
        ],
        coins: [
            { x: 200, y: 420 },
            { x: 620, y: 310 },
            { x: 770, y: 220 },
            { x: 1000, y: 420 },
            { x: 1320, y: 210 },
            { x: 1720, y: 330 },
            { x: 1870, y: 240 },
            { x: 2250, y: 420 },
            { x: 2600, y: 230 },
            { x: 3100, y: 300 },
            { x: 3500, y: 420 }
        ],
        gems: [
            { x: 1320, y: 70 },
            { x: 1520, y: 50 },
            { x: 2620, y: 100 }
        ],
        scrolls: [
            { x: 1320, y: 120, index: 0 },
            { x: 1520, y: 70, index: 1 },
            { x: 4000, y: 110, index: 2 }
        ],
        checkpoints: [
            { x: 1350, y: 400 },
            { x: 2700, y: 400 }
        ],
        exitShrine: { x: 4200, y: 370 }
    },

    8: {
        id: 8,
        title: "The Burning Temple Rooftops",
        bounds: { minX: 0, maxX: 4600, minY: -300, maxY: 750 },
        playerStart: { x: 80, y: 380 },
        platforms: [
            { x: 0, y: 460, w: 500, h: 300, type: 'ground' },
            { x: 540, y: 340, w: 150, h: 22, type: 'wood' },
            { x: 720, y: 240, w: 140, h: 22, type: 'wood' },
            { x: 900, y: 270, w: 160, h: 22, type: 'tower' },
            { x: 930, y: 150, w: 130, h: 20, type: 'tower_roof' },
            { x: 910, y: 30, w: 180, h: 20, type: 'secret' },
            { x: 1100, y: 460, w: 750, h: 300, type: 'ground' },
            { x: 1900, y: 360, w: 120, h: 22, type: 'wood' },
            { x: 2080, y: 260, w: 130, h: 22, type: 'wood' },
            { x: 2250, y: 280, w: 160, h: 22, type: 'tower' },
            { x: 2280, y: 160, w: 130, h: 20, type: 'tower_roof' },
            { x: 2450, y: 460, w: 850, h: 300, type: 'ground' },
            { x: 3350, y: 330, w: 140, h: 22, type: 'wood' },
            { x: 3550, y: 220, w: 150, h: 22, type: 'wood' },
            { x: 3750, y: 460, w: 850, h: 300, type: 'ground' }
        ],
        traps: [
            { type: 'spike', x: 500, y: 560, w: 600, h: 30 },
            { type: 'swinging', anchorX: 630, anchorY: 90, length: 220, maxAngle: Math.PI / 3, speed: 2.7 },
            { type: 'spear_floor', x: 1300, y: 460, w: 110 },
            { type: 'spike', x: 1850, y: 560, w: 600, h: 30 },
            { type: 'swinging', anchorX: 2000, anchorY: 100, length: 220, maxAngle: Math.PI / 3.2, speed: 2.9 },
            { type: 'spear_floor', x: 2700, y: 460, w: 110 },
            { type: 'spike', x: 3300, y: 560, w: 450, h: 30 },
            { type: 'swinging', anchorX: 3450, anchorY: 90, length: 210, maxAngle: Math.PI / 3, speed: 2.8 },
            { type: 'spear_floor', x: 3950, y: 460, w: 110 }
        ],
        enemies: [
            { type: 'spearman', x: 320, y: 406, patrolDist: 100 },
            { type: 'gunner', x: 980, y: 96 },
            { type: 'swordsman', x: 1280, y: 406, patrolDist: 130 },
            { type: 'gunner', x: 1650, y: 406 },
            { type: 'gunner', x: 2330, y: 106 },
            { type: 'swordsman', x: 2600, y: 406, patrolDist: 120 },
            { type: 'spearman', x: 2950, y: 406, patrolDist: 130 },
            { type: 'gunner', x: 3600, y: 166 },
            { type: 'swordsman', x: 4050, y: 406, patrolDist: 140 }
        ],
        breakables: [
            { x: 350, y: 430, reward: 'coin' },
            { x: 960, y: 240, reward: 'gem' },
            { x: 960, y: 0, reward: 'gem' },
            { x: 2550, y: 430, reward: 'coin' },
            { x: 3850, y: 430, reward: 'gem' }
        ],
        coins: [
            { x: 180, y: 420 },
            { x: 580, y: 300 },
            { x: 760, y: 200 },
            { x: 1200, y: 420 },
            { x: 1500, y: 420 },
            { x: 1950, y: 320 },
            { x: 2120, y: 220 },
            { x: 2550, y: 420 },
            { x: 2850, y: 420 },
            { x: 3400, y: 290 },
            { x: 3600, y: 180 }
        ],
        gems: [
            { x: 980, y: 50 },
            { x: 2330, y: 70 },
            { x: 3620, y: 120 }
        ],
        scrolls: [
            { x: 980, y: 100, index: 0 },
            { x: 2330, y: 110, index: 1 },
            { x: 4200, y: 110, index: 2 }
        ],
        checkpoints: [
            { x: 1400, y: 400 },
            { x: 2800, y: 400 }
        ],
        exitShrine: { x: 4400, y: 370 }
    },

    9: {
        id: 9,
        title: "The Gate of the Dragon Abyss",
        bounds: { minX: 0, maxX: 4800, minY: -300, maxY: 750 },
        playerStart: { x: 80, y: 380 },
        platforms: [
            { x: 0, y: 460, w: 520, h: 300, type: 'ground' },
            { x: 560, y: 340, w: 130, h: 22, type: 'wood' },
            { x: 730, y: 230, w: 140, h: 22, type: 'wood' },
            { x: 920, y: 270, w: 160, h: 22, type: 'tower' },
            { x: 950, y: 150, w: 130, h: 20, type: 'tower_roof' },
            { x: 1120, y: 460, w: 800, h: 300, type: 'ground' },
            { x: 1400, y: 90, w: 200, h: 20, type: 'secret' },
            { x: 1960, y: 350, w: 120, h: 22, type: 'wood' },
            { x: 2140, y: 250, w: 130, h: 22, type: 'wood' },
            { x: 2320, y: 460, w: 880, h: 300, type: 'ground' },
            { x: 2700, y: 280, w: 170, h: 22, type: 'tower' },
            { x: 2730, y: 160, w: 140, h: 20, type: 'tower_roof' },
            { x: 3250, y: 340, w: 130, h: 22, type: 'wood' },
            { x: 3440, y: 230, w: 140, h: 22, type: 'wood' },
            { x: 3640, y: 340, w: 130, h: 22, type: 'wood' },
            { x: 3820, y: 460, w: 980, h: 300, type: 'ground' }
        ],
        traps: [
            { type: 'spike', x: 520, y: 560, w: 600, h: 30 },
            { type: 'swinging', anchorX: 650, anchorY: 90, length: 220, maxAngle: Math.PI / 3, speed: 2.8 },
            { type: 'spear_floor', x: 1350, y: 460, w: 110 },
            { type: 'spike', x: 1920, y: 560, w: 400, h: 30 },
            { type: 'swinging', anchorX: 2050, anchorY: 90, length: 220, maxAngle: Math.PI / 3.2, speed: 3.0 },
            { type: 'spear_floor', x: 2550, y: 460, w: 110 },
            { type: 'spike', x: 3200, y: 560, w: 620, h: 30 },
            { type: 'swinging', anchorX: 3350, anchorY: 90, length: 220, maxAngle: Math.PI / 3, speed: 2.9 },
            { type: 'swinging', anchorX: 3550, anchorY: 90, length: 220, maxAngle: Math.PI / 3.2, speed: 3.1 },
            { type: 'spear_floor', x: 4100, y: 460, w: 120 }
        ],
        enemies: [
            { type: 'spearman', x: 300, y: 406, patrolDist: 100 },
            { type: 'gunner', x: 1000, y: 96 },
            { type: 'swordsman', x: 1300, y: 406, patrolDist: 120 },
            { type: 'swordsman', x: 1650, y: 406, patrolDist: 120 },
            { type: 'gunner', x: 2780, y: 106 },
            { type: 'spearman', x: 2450, y: 406, patrolDist: 110 },
            { type: 'swordsman', x: 2900, y: 406, patrolDist: 140 },
            { type: 'gunner', x: 3500, y: 176 },
            { type: 'swordsman', x: 4150, y: 406, patrolDist: 140 },
            { type: 'spearman', x: 4450, y: 406, patrolDist: 120 }
        ],
        breakables: [
            { x: 360, y: 430, reward: 'coin' },
            { x: 980, y: 240, reward: 'gem' },
            { x: 1450, y: 60, reward: 'gem' },
            { x: 2600, y: 430, reward: 'coin' },
            { x: 4200, y: 430, reward: 'gem' }
        ],
        coins: [
            { x: 200, y: 420 },
            { x: 600, y: 300 },
            { x: 780, y: 190 },
            { x: 1250, y: 420 },
            { x: 1550, y: 420 },
            { x: 2000, y: 310 },
            { x: 2180, y: 210 },
            { x: 2500, y: 420 },
            { x: 2800, y: 420 },
            { x: 3300, y: 300 },
            { x: 3500, y: 190 },
            { x: 3700, y: 300 }
        ],
        gems: [
            { x: 1000, y: 50 },
            { x: 1460, y: 30 },
            { x: 2800, y: 70 }
        ],
        scrolls: [
            { x: 1000, y: 100, index: 0 },
            { x: 1460, y: 40, index: 1 },
            { x: 4400, y: 110, index: 2 }
        ],
        checkpoints: [
            { x: 1450, y: 400 },
            { x: 2900, y: 400 }
        ],
        exitShrine: { x: 4600, y: 370 }
    },

    10: {
        id: 10,
        title: "The Dragon Emperor's Citadel - FINAL BATTLE",
        bounds: { minX: 0, maxX: 2200, minY: -300, maxY: 750 },
        playerStart: { x: 140, y: 380 },
        platforms: [
            // Left Arena Wall (encloses the final duel)
            { x: 0, y: 0, w: 90, h: 720, type: 'ground' },

            // Main Arena Floor
            { x: 90, y: 460, w: 2020, h: 300, type: 'ground' },

            // Right Arena Wall
            { x: 2110, y: 0, w: 90, h: 720, type: 'ground' },

            // Left Battle Battlement (Wall jump & tactical ledge)
            { x: 280, y: 320, w: 180, h: 22, type: 'wood' },

            // Center Grand Imperial Dragon Throne (Center high platform)
            { x: 940, y: 210, w: 280, h: 22, type: 'wood' },

            // Right Battle Battlement
            { x: 1720, y: 320, w: 180, h: 22, type: 'wood' },

            // Floating Imperial Beams
            { x: 620, y: 280, w: 150, h: 22, type: 'wood' },
            { x: 1420, y: 280, w: 150, h: 22, type: 'wood' }
        ],
        traps: [],
        enemies: [],
        boss: {
            x: 1400,
            y: 354,
            name: "RYUJIN - BLOOD DRAGON EMPEROR",
            type: "dragon"
        },
        breakables: [
            { x: 300, y: 290, reward: 'gem' },
            { x: 1040, y: 180, reward: 'gem' },
            { x: 1780, y: 290, reward: 'gem' }
        ],
        coins: [
            { x: 320, y: 280 },
            { x: 360, y: 280 },
            { x: 670, y: 240 },
            { x: 980, y: 170 },
            { x: 1060, y: 170 },
            { x: 1140, y: 170 },
            { x: 1470, y: 240 },
            { x: 1760, y: 280 },
            { x: 1800, y: 280 }
        ],
        gems: [
            { x: 340, y: 240 },
            { x: 1060, y: 120 },
            { x: 1780, y: 240 }
        ],
        scrolls: [
            { x: 340, y: 270, index: 0 },
            { x: 1060, y: 150, index: 1 },
            { x: 1780, y: 270, index: 2 }
        ],
        checkpoints: [
            { x: 200, y: 400 }
        ],
        exitShrine: { x: 1080, y: 370, locked: true }
    }
};

window.LEVELS = LEVELS;
