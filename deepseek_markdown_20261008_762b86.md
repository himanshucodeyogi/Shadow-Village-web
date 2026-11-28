# PRD: Ninja Arashi Clone (2D Action Platformer)

**Document Version:** 1.0  
**Date:** 2026-10-08  
**Product Name:** Ninja Arashi Clone (Working Title: Shadow Blade)  
**Platform:** Android (Primary), iOS, Windows, WebGL (Secondary)  
**Engine:** Unity 6 LTS / Unity 2022.3 LTS (2D URP)  
**Status:** Draft  
**Owner:** Game Development Team

---

## 1. Executive Summary

Ninja Arashi Clone एक 2D Action Platformer / Hack & Slash / Stealth game है।  
Player एक Ninja को control करता है जो dangerous platforms, traps और enemies से भरे level को पार करता है।  
Core loop: Run → Jump → Evade Traps → Kill Enemies → Collect Coins/Gems/Scrolls → Reach Exit Shrine.

Visual Style: Japanese Ink-Wash, high-contrast silhouette, bamboo forest, fog, misty mountains, red/blue accents.

---

## 2. Goals & Success Metrics

### Product Goals
- 1 complete playable level के साथ MVP launch करना।
- Mobile पर smooth 60 FPS performance देना।
- Ninja Arashi जैसा atmospheric action platformer experience देना।
- Long-term में multiple levels, bosses और skins add करना।

### Success Metrics
- Crash-free sessions > 99%
- Level 1 completion rate > 60%
- D1 retention > 30%
- Average session length > 8 minutes
- 60 FPS on mid-range Android devices (Snapdragon 660+)
- APK size < 100 MB

---

## 3. Target Audience & Platforms

### Target Audience
- Age: 12+
- Action platformer fans
- Mobile gamers
- Ninja Arashi, Shadow Fight, Dead Cells जैसे games पसंद करने वाले

### Platforms
- **Primary:** Android
- **Secondary:** iOS, Windows, WebGL
- **Controls:** Touch + Keyboard

---

## 4. Game Overview

### Genre
2D Action Platformer / Hack & Slash / Stealth

### Core Loop
1. Run, jump और traverse करना
2. Traps से बचना
3. Enemies को ninja skills से मारना
4. Coins, Gems, Secret Scrolls collect करना
5. Stage exit shrine तक पहुँचना

### Visual Style
- Japanese Ink-Wash
- Black silhouette foreground
- Layered bamboo forest
- Atmospheric fog
- Red/Blue accents
- High contrast

### Camera
- 2D side-scrolling
- Smooth follow with parallax layers
- Camera bounds per level

---

## 5. Scope

### MVP Scope
- 1 Level
- 1 Player (Ninja) with 3 skills
- 3 Enemy types
- 5 Trap types
- 3 Secret Scrolls + Coins + Gems
- Checkpoint system
- Title, Level Select, Settings, HUD, Pause, Game Over
- Save system
- Mobile + Keyboard controls
- 1 BGM + 8+ SFX
- Android APK build

### Post-MVP Scope
- More levels (2, 3, 4...)
- Boss enemy
- New skills
- Skins / Cosmetics
- Daily challenges
- Leaderboard
- Ads / IAP
- iOS + WebGL builds

---

## 6. Functional Requirements

### 6.1 Player Mechanics

#### Movement
- Horizontal acceleration and friction
- Max run speed
- Gravity and fall speed
- Ground check using OverlapCircle / Raycast
- Coyote Time: 50ms after leaving edge
- Jump Buffering: 100ms before landing
- Variable jump height (hold jump = higher)

#### Jump
- Single Jump
- Double Jump (mid-air flip)
- Jump animation and SFX

#### State Machine
States: `IDLE`, `RUN`, `JUMP`, `FALL`, `DOUBLE_JUMP`, `DASH`, `DISGUISE`, `HURT`, `DEAD`

#### Health & Lives
- 3 Lives per level attempt
- One enemy hit = lose 1 life
- Instant death traps = lose 1 life
- Respawn at last checkpoint
- Invincibility frames after hit: 1 second

#### Skills
1. **Shuriken Throw**
   - Projectile with spin animation
   - Particle trail
   - Cooldown: 1 second
   - Damage: kills unshielded enemies
   - Can hit switches

2. **Katana Dash Slash**
   - Forward horizontal dash
   - Invincibility frames: 0.3 seconds
   - Motion blur ghosts
   - Lightning spark FX
   - Cooldown: 2 seconds

3. **Disguise / Camouflage**
   - Player becomes wooden log
   - Enemy AI detection disabled
   - Duration: 3 seconds
   - Cooldown: 5 seconds

#### Animations
Idle, Run, Jump, Fall, Double Jump, Dash, Disguise, Hurt, Death

---

### 6.2 Combat System

- Hitbox and Hurtbox system
- Damage resolution
- Knockback on hit
- Enemy death animation
- Ink splatter particle on enemy death
- Screen shake on heavy hits and death

---

### 6.3 Enemies

#### Enemy Base
State Machine: `PATROL`, `ALERT`, `ATTACK`, `HURT`, `DEAD`

#### Enemy Types
1. **Bamboo Spearman**
   - Patrols platform
   - Stabs when player in range
   - Medium health

2. **Shadow Swordsman**
   - Patrols horizontally
   - Chases player when detected
   - Slash attack
   - Higher health

3. **Gunner / Dart Thrower**
   - Stationary on tower
   - Shoots projectiles
   - Low health

#### Vision Cone
- 2D Raycast / CircleCast
- Detection range and angle
- Disguise disables detection
- Alert state triggers chase/attack

---

### 6.4 Traps & Hazards

1. **Static Spikes** — instant death on contact
2. **Death Pits** — fall below Y threshold = death
3. **Swinging Spiked Balls** — physics joint, damage on contact
4. **Retracting Spear Traps** — extend/retract animation, damage
5. **Rolling Stones** — kinematic hazard (Post-MVP optional)

---

### 6.5 Collectibles

1. **Gold Coins**
   - Common
   - Bobbing + shining animation
   - Adds to coin counter

2. **Gems (Diamonds)**
   - Rare
   - Hidden in secret areas
   - Adds to gem counter

3. **Secret Scrolls**
   - 3 per level
   - Required for 3-star mastery
   - Persist in save data

---

### 6.6 Level Design

- Level 1 tilemap using Unity Tilemap Editor
- Platforms, chasms, vertical towers
- Checkpoints: blue flame torches
- Level bounds and death zone
- Exit shrine to complete level
- Secret areas with gems/scrolls

---

### 6.7 UI / UX

#### Title Screen
- Splatter-ink Ninja art
- Animated PLAY button
- Settings
- Credits

#### Level Select Lobby
- Stage carousel
- Level buttons (1, 2 unlocked, 3+ locked)
- Total scrolls counter (e.g., 3/45)
- Coins and Gems counter
- Settings button
- Remove Ads button (optional)

#### Settings Popup
- Rate Us
- Music On/Off
- Sound On/Off
- Privacy Policy
- Back

#### HUD
- Lives (3 hearts)
- Coins counter
- Gems counter
- Scrolls counter
- Skill cooldown buttons: Jump, Dash, Shuriken, Disguise
- Pause button

#### Pause Overlay
- Resume
- Restart
- Settings
- Quit

#### Game Over Screen
- Retry
- Level Select

#### Touch Controls
- Left side: Left/Right directional buttons
- Right side: Jump, Dash Slash, Shuriken, Disguise

#### Keyboard Controls
- Move: A/D or Left/Right Arrows
- Jump: Space
- Dash: J
- Shuriken: K
- Disguise: L
- Pause: Esc

---

### 6.8 Progression & Save System

- Unlock next level after completing current
- Stars: 1 star per scroll collected
- Save data:
  - Unlocked levels
  - Stars per level
  - Scrolls collected
  - Coins
  - Gems
  - Settings (music, sound)
  - Last checkpoint
- Format: JSON + PlayerPrefs
- Auto-save on checkpoint and level complete

---

### 6.9 Audio

- BGM: Japanese instruments (Koto, Shakuhachi, Taiko drums)
- SFX:
  - Jump whoosh
  - Sword swoosh
  - Shuriken throw
  - Coin clink
  - Hit impact
  - Death
  - Checkpoint activation
- AudioMixer: Master, Music, SFX
- Mute toggles in settings

---

### 6.10 Camera & Parallax

- 3-layer parallax:
  1. Distant misty mountains (0.1x speed)
  2. Bamboo silhouettes (0.3x speed)
  3. Fog particle overlay (foreground)
- Smooth camera follow with damping
- Look-ahead based on player velocity
- Camera bounds per level

---

### 6.11 Particles & Polish

- Ink splatter on enemy death
- Dust on landing
- Sparks on dash slash
- Coin sparkle
- Screen shake on heavy hits and death
- Post-processing: Bloom, Vignette, Color Grading
- Scene transitions: fade in/out

---

## 7. Non-Functional Requirements

| Requirement | Target |
| :--- | :--- |
| Performance | 60 FPS on mid-range Android, 30 FPS minimum on low-end |
| Load Time | < 5 seconds on mid-range device |
| Build Size | < 100 MB Android APK |
| Compatibility | Android 8.0+, iOS 12+, Windows 10+, modern browsers |
| Battery | Optimized for mobile |
| Security | No sensitive user data collected |
| Accessibility | Colorblind-friendly UI, adjustable audio |
| Localization | English + Hindi (Post-MVP) |

---

## 8. Technical Architecture

### Engine & Packages
- Unity 6 LTS / Unity 2022.3 LTS
- 2D URP Template
- Input System
- Cinemachine
- 2D Tilemap Editor
- 2D Animation
- TextMeshPro
- Post Processing
- Addressables (Post-MVP)

### Folder Structure
Assets/
├── Scenes/
├── Scripts/
│   ├── Core/
│   ├── Player/
│   ├── Enemies/
│   ├── Traps/
│   ├── Collectibles/
│   ├── Checkpoints/
│   ├── Camera/
│   ├── Parallax/
│   └── UI/
├── Prefabs/
├── Sprites/
├── Animations/
├── Audio/
├── ScriptableObjects/
├── Tilemaps/
├── Materials/
└── Settings/

### Key Scripts
- GameManager.cs
- InputManager.cs
- AudioManager.cs
- SaveManager.cs
- SceneLoader.cs
- PlayerController.cs
- PlayerStateMachine.cs
- PlayerSkills.cs
- PlayerHealth.cs
- EnemyBase.cs
- EnemyVision.cs
- Spearman.cs
- Swordsman.cs
- Gunner.cs
- SpikeTrap.cs
- SwingingBall.cs
- Coin.cs
- Gem.cs
- Scroll.cs
- Checkpoint.cs
- ParallaxLayer.cs
- CameraFollow.cs
- HUDController.cs
- PauseMenu.cs
- TouchControls.cs
- TitleMenu.cs
- LevelSelectUI.cs

### Data Persistence
- JSON for game progress
- PlayerPrefs for simple settings
- Auto-save on checkpoint and level complete

### Performance Optimization
- Object pooling for projectiles and particles
- Sprite Atlas
- Texture compression
- Culling
- Fixed update for physics

---

## 9. Art & Audio Requirements

### Art
- Style: Japanese Ink-Wash, high-contrast silhouette
- Base Resolution: 1920x1080
- Mobile Resolution: 1280x720
- Sprite Sheets: Player, Enemies, Traps, UI
- Animations: 8–12 frames per action
- Fonts: Stylized Japanese brush font

### Audio
- 1 BGM loop (Japanese instruments)
- 10+ SFX
- AudioMixer groups: Master, Music, SFX
- Format: OGG / WAV

---

## 10. Monetization (Optional)

- Free with ads
- Remove Ads IAP
- Rewarded ads for extra lives/coins
- No pay-to-win
- No forced ads during gameplay

---

## 11. Analytics & KPIs

### Events to Track
- Level Start
- Level Complete
- Death
- Checkpoint Reached
- Skill Usage
- Collectible Pickup
- Session Length
- Retention (D1, D7)

### KPIs
- D1 Retention > 30%
- Level 1 Completion > 60%
- Crash-free > 99%
- Average Session > 8 minutes

---

## 12. Milestones & Timeline

| Phase | Task | Duration | Deliverable |
| :--- | :--- | :--- | :--- |
| 0 | Project Setup | 1 day | Blank Unity project |
| 1 | Parallax + Camera | 3 days | Scrolling background |
| 2 | Player Physics | 6 days | Run, Jump, Double Jump |
| 3 | Ninja Skills | 7 days | Shuriken, Dash, Disguise |
| 4 | Level + Traps | 7 days | Level 1 playable |
| 5 | Enemy AI | 8 days | Enemies + Combat |
| 6 | UI + Save | 8 days | Menus + HUD |
| 7 | Audio + Polish | 5 days | Atmosphere + FX |
| 8 | Testing | 5 days | Stable build |
| 9 | Build + Deploy | 2+ days | APK + WebGL |
| 10 | Post-Launch | Ongoing | More levels + features |

**Total:** ~50 days part-time  
**Full-time:** 3–4 weeks for playable MVP

---

## 13. Risks & Mitigation

| Risk | Mitigation |
| :--- | :--- |
| Art assets not ready | Use placeholder shapes, replace later |
| Physics bugs | Simple velocity + raycast approach |
| Mobile touch issues | Early device testing |
| Scope creep | MVP first, features later |
| Time shortage | Daily commits, phase-wise work |
| Build size too large | Sprite Atlas + compression |
| Performance drop | Object pooling, culling |
| Save corruption | JSON backup + versioning |

---

## 14. Acceptance Criteria / Definition of Done

- [ ] Player can run, jump, double jump smoothly
- [ ] Coyote Time and Jump Buffer work correctly
- [ ] Dash Slash gives i-frames
- [ ] Disguise disables enemy detection
- [ ] Shuriken kills unshielded enemies
- [ ] Enemies patrol, detect, attack, and die
- [ ] Traps kill player instantly
- [ ] Checkpoint respawn works
- [ ] Coins, Gems, Scrolls collect and save
- [ ] UI navigable on mobile and keyboard
- [ ] 60 FPS on target device
- [ ] APK builds and installs
- [ ] No critical bugs
- [ ] Level 1 can be completed from start to finish

---

## 15. Future Scope

- More levels (2, 3, 4, 5...)
- Boss enemy
- New skills (Wall Cling, Smoke Bomb, Grappling Hook)
- Skins / Cosmetics
- Daily challenges
- Leaderboard
- Achievements
- Localization (Hindi, Japanese, etc.)
- Multiplayer (long-term)

---

## 16. Appendix

### Glossary
- **MVP:** Minimum Viable Product
- **URP:** Universal Render Pipeline
- **HUD:** Heads-Up Display
- **i-frames:** Invincibility Frames
- **PRD:** Product Requirements Document

### References
- Ninja Arashi (Original Game)
- Unity 2D Documentation
- Cinemachine Documentation
- Input System Documentation

---

**End of PRD**