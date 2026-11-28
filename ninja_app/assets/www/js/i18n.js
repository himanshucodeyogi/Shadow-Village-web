// ==========================================
// NINJA ARASHI - Localization (English / Hindi)
// Static UI uses data-i18n="key"; dynamic text uses I18N.t(key, vars)
// ==========================================

const I18N_STRINGS = {
    en: {
        play: 'PLAY',
        shop: 'NINJA SHOP',
        resume: 'RESUME',
        retry: 'RETRY',
        retryStage: 'RETRY STAGE',
        settings: 'SETTINGS',
        levelSelect: 'LEVEL SELECT',
        paused: 'GAME PAUSED',
        shadowFallen: 'SHADOW FALLEN',
        stageCleared: 'STAGE CLEARED',
        nextStage: 'NEXT STAGE',
        back: 'Back',
        lobbyPlay: 'Play',
        continueRevive: '❤️ CONTINUE (💎 {cost})',
        continueReviveNoGems: '❤️ CONTINUE (need 💎 {cost})',
        continueRun: '⟳ Continue Level {lvl}',
        continueRunSub: 'from last checkpoint',
        music: 'Music : {state}',
        sound: 'Sound : {state}',
        on: 'On',
        off: 'Off',
        gfx_ultra: 'Graphics : Ultra ✨',
        gfx_high: 'Graphics : High ⚡',
        gfx_medium: 'Graphics : Medium 🍃',
        gfx_low: 'Graphics : Low 🔋',
        diff_easy: 'Difficulty : Easy 🌸',
        diff_normal: 'Difficulty : Normal ⚔️',
        diff_hard: 'Difficulty : Hard 👹',
        btnSize_auto: 'Buttons : Auto',
        btnSize_s: 'Buttons : Small',
        btnSize_m: 'Buttons : Medium',
        btnSize_l: 'Buttons : Large',
        language: 'Language : English',
        tutorialReset: 'Replay Tutorial',
        tutorialResetDone: 'Tutorial will play in Level 1',
        settingsTip: 'Tip: [Esc] Pause • [L/Shift] Dash • [U] Disguise • [S] Slide',
        bestTime: 'Best: {time}',
        timeLabel: '⏱ {time}',
        newRecord: 'NEW RECORD!',
        dailyTitle: '📅 DAILY CHALLENGE',
        dailyReward: 'Reward: 💎 {gems}',
        dailyDone: '✅ Completed today!',
        dailyComplete: 'DAILY CHALLENGE COMPLETE! +{gems} 💎',
        daily_nodamage: 'Clear Level {lvl} without losing a heart',
        daily_scrolls: 'Find all 3 scrolls in Level {lvl}',
        daily_coins: 'Collect {n}+ coins in Level {lvl}',
        daily_speed: 'Clear Level {lvl} in under {time}',
        tut_move_key: 'Move with A / D or ◄ ►',
        tut_move_touch: 'Hold ◄ ► to move',
        tut_jump_key: 'Press SPACE to jump',
        tut_jump_touch: 'Tap 🥷 JUMP to jump',
        tut_double_key: 'Press SPACE again in the air to double jump',
        tut_double_touch: 'Tap JUMP again in the air to double jump',
        tut_attack_key: 'Press J or Left-Click to slash',
        tut_attack_touch: 'Tap SLASH to swing your katana',
        tut_shuriken_key: 'Press K or Right-Click to throw a shuriken',
        tut_shuriken_touch: 'Tap CROSS to throw a shuriken',
        tut_dash_key: 'Press L or Shift to dash (invincible!)',
        tut_dash_touch: 'Tap ⚡ DASH to dash (invincible!)',
        tut_done: 'Well done, shinobi! Reach the exit shrine ⛩️',
        autoPaused: 'Game paused'
    },
    hi: {
        play: 'खेलें',
        shop: 'निंजा दुकान',
        resume: 'जारी रखें',
        retry: 'फिर से',
        retryStage: 'स्टेज फिर से',
        settings: 'सेटिंग्स',
        levelSelect: 'लेवल चुनें',
        paused: 'गेम रुका है',
        shadowFallen: 'आप हार गए',
        stageCleared: 'स्टेज पूरा!',
        nextStage: 'अगला स्टेज',
        back: 'वापस',
        lobbyPlay: 'खेलें',
        continueRevive: '❤️ जारी रखें (💎 {cost})',
        continueReviveNoGems: '❤️ जारी रखें (💎 {cost} चाहिए)',
        continueRun: '⟳ लेवल {lvl} जारी रखें',
        continueRunSub: 'आखिरी चेकपॉइंट से',
        music: 'संगीत : {state}',
        sound: 'आवाज़ : {state}',
        on: 'चालू',
        off: 'बंद',
        gfx_ultra: 'ग्राफिक्स : अल्ट्रा ✨',
        gfx_high: 'ग्राफिक्स : हाई ⚡',
        gfx_medium: 'ग्राफिक्स : मीडियम 🍃',
        gfx_low: 'ग्राफिक्स : लो 🔋',
        diff_easy: 'कठिनाई : आसान 🌸',
        diff_normal: 'कठिनाई : सामान्य ⚔️',
        diff_hard: 'कठिनाई : कठिन 👹',
        btnSize_auto: 'बटन : ऑटो',
        btnSize_s: 'बटन : छोटे',
        btnSize_m: 'बटन : मध्यम',
        btnSize_l: 'बटन : बड़े',
        language: 'भाषा : हिंदी',
        tutorialReset: 'ट्यूटोरियल फिर से',
        tutorialResetDone: 'ट्यूटोरियल लेवल 1 में चलेगा',
        settingsTip: 'टिप: [Esc] रोकें • [L/Shift] डैश • [U] छुपें • [S] स्लाइड',
        bestTime: 'बेस्ट: {time}',
        timeLabel: '⏱ {time}',
        newRecord: 'नया रिकॉर्ड!',
        dailyTitle: '📅 आज का चैलेंज',
        dailyReward: 'इनाम: 💎 {gems}',
        dailyDone: '✅ आज पूरा हो गया!',
        dailyComplete: 'डेली चैलेंज पूरा! +{gems} 💎',
        daily_nodamage: 'लेवल {lvl} बिना दिल खोए पूरा करें',
        daily_scrolls: 'लेवल {lvl} में तीनों स्क्रॉल ढूंढें',
        daily_coins: 'लेवल {lvl} में {n}+ सिक्के जमा करें',
        daily_speed: 'लेवल {lvl} को {time} से कम में पूरा करें',
        tut_move_key: 'A / D या ◄ ► से चलें',
        tut_move_touch: '◄ ► दबाकर चलें',
        tut_jump_key: 'कूदने के लिए SPACE दबाएं',
        tut_jump_touch: 'कूदने के लिए 🥷 JUMP दबाएं',
        tut_double_key: 'हवा में फिर SPACE दबाएं - डबल जंप',
        tut_double_touch: 'हवा में फिर JUMP दबाएं - डबल जंप',
        tut_attack_key: 'तलवार चलाने के लिए J या लेफ्ट-क्लिक',
        tut_attack_touch: 'तलवार चलाने के लिए SLASH दबाएं',
        tut_shuriken_key: 'शुरिकेन फेंकने के लिए K या राइट-क्लिक',
        tut_shuriken_touch: 'शुरिकेन फेंकने के लिए CROSS दबाएं',
        tut_dash_key: 'डैश के लिए L या Shift (अजेय!)',
        tut_dash_touch: 'डैश के लिए ⚡ DASH दबाएं (अजेय!)',
        tut_done: 'शाबाश निंजा! अब मंदिर ⛩️ तक पहुंचें',
        autoPaused: 'गेम रुका'
    }
};

class Localizer {
    constructor() {
        let saved = null;
        try { saved = localStorage.getItem('ninja_language'); } catch (e) { }
        this.lang = I18N_STRINGS[saved] ? saved : 'en';
    }

    t(key, vars) {
        const table = I18N_STRINGS[this.lang] || I18N_STRINGS.en;
        let str = table[key] !== undefined ? table[key] : (I18N_STRINGS.en[key] !== undefined ? I18N_STRINGS.en[key] : key);
        if (vars) {
            for (const k in vars) str = str.split(`{${k}}`).join(vars[k]);
        }
        return str;
    }

    setLanguage(lang) {
        if (!I18N_STRINGS[lang]) return;
        this.lang = lang;
        try { localStorage.setItem('ninja_language', lang); } catch (e) { }
        this.apply();
    }

    toggle() {
        this.setLanguage(this.lang === 'en' ? 'hi' : 'en');
    }

    // Translate every static element tagged with data-i18n
    apply(root = document) {
        root.querySelectorAll('[data-i18n]').forEach(el => {
            el.textContent = this.t(el.getAttribute('data-i18n'));
        });
        document.documentElement.lang = this.lang;
    }
}

window.I18N = new Localizer();
