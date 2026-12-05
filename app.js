// ─────────────────────────────────────────────
// GAME CONFIG — tweak balance here, not scattered in code
// ─────────────────────────────────────────────
const CONFIG = {
    // Economy
    STARTING_CASH_USD:        1000000000,        // modal awal $1 miliar USD
    STARTING_CASH_IDR:        20000000000000,    // modal awal 20 triliun Rupiah
    BANKRUPTCY_THRESHOLD_USD: 10000000,
    BANKRUPTCY_THRESHOLD_IDR: 200000000000,
    BANKRUPTCY_BAILOUT_USD:   100000000,
    BANKRUPTCY_BAILOUT_IDR:   2000000000000,
    IDR_PER_USD:              20000,             // Kurs 1 USD = Rp 20.000
    SPECIAL_ORDER_BASE:       50000000,
    SPECIAL_ORDER_PER_RANK:   20000000,

    // Progression
    MAX_STARS:              10,     // bintang untuk naik rank
    STREAK_BONUS_AT:        3,      // win-streak trigger bonus
    STREAK_STAR_BONUS:      3,      // bintang bonus dari win-streak
    PLACEMENT_STEPS:        7,      // jumlah pembeli berturut-turut untuk Mythic Immortal
    MAX_RANK_INDEX:         5,      // rank terakhir sebelum Mythic (0-indexed)

    // Timers (ms)
    MARKET_EVENT_INTERVAL:  90000,  // seberapa sering event pasar bergulir
    SPECIAL_ORDER_INTERVAL: 60000,  // seberapa sering cek special order baru
    TOOLTIP_DELAY:          700,    // delay tooltip muncul (ms)
    BANNER_HIDE_DELAY:      3500,   // durasi banner notifikasi (ms)

    // Editor
    ROT_STEP:               30,     // derajat rotasi per klik tombol

    // Negotiation
    PATIENCE_EASY:          5,      // turns pembeli Easy
    PATIENCE_MEDIUM:        3,      // turns pembeli Medium
    PATIENCE_HARD:          2,      // turns pembeli Hard

    // AI Advisor
    ADVISOR_HIGH_SCORE:     5,      // skor minimum untuk badge "Sangat Cocok"

    // Special Order trigger chance
    SPECIAL_ORDER_CHANCE:   0.35,   // probabilitas special order saat roll (0–1)
};

// ─── CURRENCY & CASH FORMATTER ───
function getStartingCash(lang = (typeof currentLang !== 'undefined' ? currentLang : 'id')) {
    return lang === 'id' ? CONFIG.STARTING_CASH_IDR : CONFIG.STARTING_CASH_USD;
}

function getBankruptcyThreshold(lang = (typeof currentLang !== 'undefined' ? currentLang : 'id')) {
    return lang === 'id' ? CONFIG.BANKRUPTCY_THRESHOLD_IDR : CONFIG.BANKRUPTCY_THRESHOLD_USD;
}

function getBankruptcyBailout(lang = (typeof currentLang !== 'undefined' ? currentLang : 'id')) {
    return lang === 'id' ? CONFIG.BANKRUPTCY_BAILOUT_IDR : CONFIG.BANKRUPTCY_BAILOUT_USD;
}

function formatCash(amount) {
    const num = Number(amount) || 0;
    const isId = (typeof currentLang !== 'undefined' && currentLang === 'id');
    if (isId) {
        // If amount is in USD scale (e.g. catalog car price or component price <= 1B and < 20T/1000)
        const idrVal = (num <= 1000000000 && num < (CONFIG.STARTING_CASH_IDR / 1000)) ? Math.round(num * CONFIG.IDR_PER_USD) : Math.round(num);
        return "Rp " + idrVal.toLocaleString("id-ID");
    } else {
        // USD scale
        const usdVal = (num >= (CONFIG.STARTING_CASH_IDR / 2)) ? Math.round(num / CONFIG.IDR_PER_USD) : Math.round(num);
        return "$" + usdVal.toLocaleString("en-US");
    }
}


// 7 Rule-Based Simulation Buyers
const AI_BUYERS = [
    {
        id: "tambang",
        name: "🤠 Bos Tambang",
        desc: "Keras, pragmatis, hanya peduli ketahanan sasis dan fungsi nyata.",
        storyGoal: "Mengejar target armada tahan banting di jalur tambang Kalimantan sebelum musim hujan.",
        preferredStat: "defense",
        difficulty: "Hard",
        likes: ["wheel-monster", "wheel-tank", "front-ram", "pickup", "offroad", "military", "wheel-at-offroad", "wheel-mt-mud", "engine-v8"],
        hates: ["color-pink", "color-neon", "engine-electric", "neon-blue", "neon-pink", "neon-green"],
        patience: CONFIG.PATIENCE_HARD,
        persuadeArg: "Ban monster dan bumper pelindung baja ini sangat tangguh untuk melibas batu tambang Anda!"
    },
    {
        id: "eksekutif",
        name: "👔 Eksekutif Korporat",
        desc: "Kaku, elitis, mengedepankan prestise, kenyamanan profesional, dan status ramah lingkungan.",
        storyGoal: "Memenuhi standar emisi rendah perusahaan sambil menyaingi armada direksi kompetitor.",
        preferredStat: "eco",
        difficulty: "Medium",
        likes: ["sedan", "limo", "roof-solar", "color-black", "color-white", "engine-electric"],
        hates: ["exhaust-straight", "roof-siren", "color-neon", "color-pink", "suspension-ceper"],
        patience: CONFIG.PATIENCE_MEDIUM,
        persuadeArg: "Ini adalah kemewahan masa depan yang tenang dengan motor listrik dan panel surya untuk kenyamanan kerja."
    },
    {
        id: "sultan",
        name: "🎮 Sultan Millennial",
        desc: "Impulsif, suka viralitas, aktif sosmed, menyukai keunikan ekstrim bernilai flex.",
        storyGoal: "Mencari mobil paling mencolok untuk acara car meet & konten video akhir pekan.",
        preferredStat: "flex",
        difficulty: "Easy",
        likes: ["color-neon", "color-pink", "tabung-nos", "wheel-chrome-luxury", "roof-siren", "sports", "supercar", "hypercar", "neon-blue", "neon-pink", "neon-green", "suspension-ceper"],
        hates: ["color-black", "color-white", "van", "kei"],
        patience: CONFIG.PATIENCE_EASY,
        persuadeArg: "Rancangan ceper dengan neon kolong menyala dan Nitro NOS ini dijamin langsung viral dan trending topik 1 di seluruh media sosial!"
    },
    {
        id: "kolektor",
        name: "👴 Kolektor Tua",
        desc: "Sangat teliti, menghargai sejarah, keaslian klasik, dan rapi.",
        storyGoal: "Melengkapi sayap pameran bersejarah di museum pribadinya sebelum pensiun.",
        preferredStat: "flex",
        difficulty: "Hard",
        likes: ["classic", "sedan", "convertible", "color-white", "wheel-jdm-classic", "engine-rotary"],
        hates: ["tabung-nos", "engine-electric", "color-neon", "neon-blue", "neon-pink", "neon-green"],
        patience: CONFIG.PATIENCE_HARD,
        persuadeArg: "Ini adalah sasis restorasi orisinal bernuansa retro klasik dengan pengerjaan vintage."
    },
    {
        id: "sirkus",
        name: "🤡 Sirkus Manager",
        desc: "Penuh kejutan, tidak logis, menyukai mobil paling absurd dan aneh.",
        storyGoal: "Menyiapkan kendaraan utama yang tak terlupakan untuk tur karnaval kota berikutnya.",
        preferredStat: "flex",
        difficulty: "Easy",
        likes: ["extra-android", "roof-siren", "neon-pink", "color-pink"],
        hates: ["sedan", "hatchback", "color-black", "color-white"],
        patience: 4,
        persuadeArg: "Perpaduan warna pink menyala dengan sirine dan aksesoris maskot ini adalah pertunjukan berjalan terlucu!"
    },
    {
        id: "ibu",
        name: "👩 Ibu Komplek",
        desc: "Peduli keselamatan keluarga, kepraktisan, bagasi luas, ramah lingkungan, dan hemat.",
        storyGoal: "Mengutamakan keselamatan keluarga untuk antar-jemput sekolah dan efisiensi harian.",
        preferredStat: "eco",
        difficulty: "Medium",
        likes: ["hatchback", "mpv", "wagon", "van", "roof-solar", "color-white", "Cheapest", "engine-electric"],
        hates: ["exhaust-straight", "tabung-nos", "suspension-ceper", "color-pink", "color-neon"],
        patience: CONFIG.PATIENCE_MEDIUM,
        persuadeArg: "Sangat aman, hemat bahan bakar berkat motor listrik dan panel surya, serta bagasinya luas untuk belanjaan."
    },
    {
        id: "pembalap",
        name: "🏁 Pembalap Liar",
        desc: "Terobsesi kecepatan murni, spoiler karbon, nitro pendorong, sasis ceper, dan drift.",
        storyGoal: "Memecahkan rekor catatan waktu sirkuit malam dan merebut gelar juara lokal.",
        preferredStat: "speed",
        difficulty: "Medium",
        likes: ["sports", "supercar", "hypercar", "drift", "spoiler-carbon", "tabung-nos", "color-neon", "color-black", "wheel-slick-racing", "wheel-drift-hard", "suspension-ceper"],
        hates: ["wheel-tank", "van", "mpv", "military"],
        patience: CONFIG.PATIENCE_MEDIUM,
        persuadeArg: "Dengan spoiler serat karbon, coilovers ceper, dan tabung NOS, mobil ini akan melesat bagai anak panah di trek!"
    }
];

const RANKS = [
    { name: "Chassis Scrub", class: "rank-scrub" },
    { name: "Street Tuner", class: "rank-tuner" },
    { name: "Pro Customizer", class: "rank-customizer" },
    { name: "Master Designer", class: "rank-master" },
    { name: "Elite Builder", class: "rank-elite" },
    { name: "Automotive Legend", class: "rank-legend" },
    { name: "Mythic Immortal", class: "rank-immortal" }
];

// --- GAME STATE ---
let gameState = {
    cash: CONFIG.STARTING_CASH_IDR,
    rank: 0, // index in RANKS
    stars: 0, // 0 - 10
    winStreak: 0,
    loseStreak: 0,
    totalSales: 0,
    buyerTrust: {}, // { [buyerId]: completedDealsCount }
    onboardingDismissed: false,
    partsInventory: {}, // { [partId]: count }
    slots: [
        { occupied: false, car: null },
        { occupied: false, car: null },
        { occupied: false, car: null }
    ],
    // Mythic Placement
    inPlacement: false,
    placementProgress: 0, // 0 to 7. If hits 7, becomes Mythic Immortal.
    placementStreak: [], // array of booleans/strings
    placementBuyers: [], // array of distinct buyer IDs completed in active placement run
    // Special Order
    activeOrder: null, // order object or null
    orderTimerId: null,
    isPaused: false
};

// Editor temporary variables
let activeSlotIndex = null;
let currentChassis = 'sedan';
let carColor = '#ff0055';
let placedParts = [];
let selectedPartIndex = null;
let viewInteriorActive = false;
let partIdCounter = 0;
let activeStudioTab = 'wheels';

// Negotiation session variables
let negoSession = {
    car: null,
    buyer: null,
    initialBid: 0,
    currentBid: 0,
    patience: 0,
    maxPatience: 0,
    counterCount: 0,
    persuaded: false,
    isPlacementDeal: false,
    isSpecialOrder: false
};

// Global timers
let marketEventTimer = null;
let specialOrderTriggerTimer = null;
let activeMarketEvent = null; // { type: 'trend'|'crash', catId: '...', label: '...' }

// --- LANGUAGE & TRANSLATION SYSTEM ---
const CATEGORY_NAMES_EN = {
    sedan: "Sedan",
    hatchback: "Hatchback",
    wagon: "Station Wagon",
    mpv: "MPV / Minivan",
    suv: "SUV",
    crossover: "Crossover (CUV)",
    offroad: "Off-Road / 4x4",
    pickup: "Pickup Truck",
    sports: "Sports Car / Coupe",
    convertible: "Convertible / Roadster",
    supercar: "Supercar",
    hypercar: "Hypercar",
    drift: "Drift Car (JDM)",
    muscle: "Muscle Car",
    van: "Van / Cargo Van",
    ev: "Electric Car (EV)",
    kei: "Micro / Kei Car",
    limo: "Limousine",
    campervan: "Campervan",
    military: "Armored / Military",
    ev_niaga: "Commercial EV / EV Pickup",
    pickup_bensin: "Premium Gas Pickup",
    kolektor_langka: "Rare Collector Car",
    supercar_ev: "Electric Supercar (EV)",
    mercedes: "Mercedes-Benz Spec",
    bmw: "BMW Motorsport",
    subaru: "Subaru Performance",
    toyota: "Toyota Legend",
    honda: "Honda Type R",
    lamborghini: "Lamborghini Bull",
    ferrari: "Ferrari Maranello",
    porsche: "Porsche Stuttgart"
};

const VARIANT_NAMES_EN = {
    Cheapest: "Most Affordable",
    BestSeller: "Best Seller",
    MostExpensive: "Luxury Elite",
    Classic: "Old-School Classic"
};

function getCategoryName(catId) {
    if (currentLang === 'en' && CATEGORY_NAMES_EN[catId]) {
        return CATEGORY_NAMES_EN[catId];
    }
    const cat = (typeof VEHICLE_CATEGORIES !== 'undefined') && VEHICLE_CATEGORIES.find(c => c.id === catId);
    return cat ? cat.name : catId;
}

function getVariantLabel(variantKey) {
    if (currentLang === 'en' && VARIANT_NAMES_EN[variantKey]) {
        return VARIANT_NAMES_EN[variantKey];
    }
    const meta = (typeof VARIANT_METADATA !== 'undefined') && VARIANT_METADATA[variantKey];
    return meta ? meta.label : variantKey;
}

const LANG = {
    id: {
        modalKas: 'MODAL KAS',
        winStreak: 'WIN STREAK',
        gameSpeed: 'GAME SPEED',
        language: 'BAHASA',
        intro_sub: 'Buat Akun Studio Anda',
        intro_account_title: 'Daftarkan Bengkel Anda',
        label_username: 'Nama Pengguna (Username)',
        label_studioname: 'Nama Studio / Bengkel',
        btn_start: 'Mulai Bermain!',
        bankruptcy_msg: 'Kebangkrutan! Modal Anda habis. Anda menerima bantuan talangan darurat sebesar Rp 2.000.000.000.000 namun reputasi Anda dipotong (-2 Bintang).',
        min_parts_msg: 'Mobil belum selesai dirancang! Pasang minimal 3 komponen di Studio Desain sebelum menjual.',
        workspace_full_msg: 'Workspace Penuh! Selesaikan atau ganti mobil di slot lain terlebih dahulu.',
        not_enough_cash: 'Uang kas tidak cukup!',
        confirm_replace_chassis: 'Mengubah sasis di slot aktif akan menghapus komponen terpasang. Investasi akan HANGUS! Yakin?',
        dealer_title: 'Dealer Katalog — 128 Sasis Mobil',
        filter_all: 'Semua Varian',
        filter_cheapest: 'Paling Murah',
        filter_bestseller: 'Paling Laris',
        filter_mostexpensive: 'Paling Mahal',
        filter_classic: 'Paling Lama (Klasik)',
        dealer_search_ph: 'Cari sasis mobil... (misal: Camry, Hilux, Mustang)',
        workspace_title: 'Workspace Desain (Maksimal 3 Slot)',
        workspace_desc: 'Pilih slot untuk merancang sasis baru atau melanjutkan rancangan yang ada.',
        slot_empty_title: 'Mulai Rancang Baru',
        slot_empty_desc: 'Pilih sasis mobil dari katalog untuk mulai merancang',
        slot_btn_dealer: 'Buka Dealer Katalog',
        slot_btn_design: 'Desain',
        slot_btn_launch: 'Luncurkan',
        slot_parts: 'Komponen',
        slot_invest: 'Investasi',
        challenge_title: 'MYTHIC PLACEMENT',
        challenge_desc: 'Jual mobil kepada 7 buyer berturut-turut untuk membuka <strong>Rank Mythic Immortal</strong>!',
        challenge_waiting: 'Menunggu transaksi pertama...',
        advisor_title: 'AI Advisor',
        advisor_sub: 'Ceritakan mobil impianmu',
        advisor_ph: 'Contoh: mobil kencang untuk balap, gaya JDM, hemat, warna gelap...',
        advisor_btn: 'Rekomendasikan Komponen',
        special_order_badge: 'MISI MASUK',
        special_order_title: 'Pesanan Khusus Masuk',
        special_order_client: 'Klien',
        special_order_timer: 'Sisa Waktu',
        special_order_criteria: 'Kriteria',
        special_order_reward: 'Reward',
        special_order_btn: 'Rakit Mobil Ini',
        tips_title: 'Info Rank & Bintang',
        btn_reset: 'Hapus Data & Reset Game',
        btn_hub: 'Hub',
        btn_sell_car: 'Jual Mobil',
        btn_test_drive: 'Uji Coba Mobil',
        studio_cash: 'Kas',
        canvas_alert: 'Klik komponen di kiri untuk preview 3D & coba warna cat sebelum membeli. Putar 3D untuk cek detail.',
        rot_horizontal: 'Horizontal',
        rot_vertical: 'Vertikal',
        rot_reset: 'Reset',
        rot_interior_off: 'Interior: OFF',
        rot_interior_on: 'Interior: ON',
        color_paint_label: 'Pilihan Cat Body:',
        custom_grad_label: 'Gradasi Custom:',
        btn_apply_grad: 'Pakai',
        editor_actions: 'Aksi Editor:',
        btn_clear_canvas: 'Lepas Semua ke Gudang',
        confirm_clear: 'Lepas semua komponen terpasang dan simpan ke Gudang Anda?',
        spec_price_lbl: 'INVESTASI DESAIN',
        analyst_title: 'ANALIS DESAIN:',
        installed_parts_title: 'KOMPONEN TERPASANG:',
        btn_store_part: 'Simpan ke Gudang',
        btn_del_part: 'Jual 50%',
        preview_modal_title: 'Konfirmasi Pembelian Mobil',
        preview_modal_buy: 'Beli Sasis Sekarang',
        preview_modal_cancel: 'Batal',
        preview_modal_price_sub: 'Harga Sasis:',
        preview_modal_wallet_sub: 'Saldo Kas Kamu:',
        part_preview_modal_title: 'Konfirmasi Pembelian Komponen',
        part_preview_modal_buy: 'Beli Komponen Sekarang',
        part_preview_price_sub: 'Harga Komponen:',
        tab_ai: 'AI Auto',
        tab_inventory: 'Gudang',
        tab_wheels: 'Roda',
        tab_spoilers: 'Spoiler',
        tab_engines: 'Mesin',
        tab_exhausts: 'Knalpot',
        tab_neon: 'Neon',
        tab_suspension: 'Ceper',
        tab_roof: 'Atap',
        tab_front: 'Depan',
        tab_extras: 'Aksesoris',
        tab_stickers: 'Stiker',
        tab_interior: 'Interior',
        term_accept: 'Terima',
        term_counter: 'Tawar',
        term_persuade: 'Rayu',
        term_skip: 'Lewati',
        term_prompt_ph: 'Ketik perintah (misal: /tawar 65000, /terima, /lewati)...',
        showroom_title: 'SHOWROOM PRESTIS'
    },
    en: {
        modalKas: 'CASH FUNDS',
        winStreak: 'WIN STREAK',
        gameSpeed: 'GAME SPEED',
        language: 'LANGUAGE',
        intro_sub: 'Create Your Studio Account',
        intro_account_title: 'Register Your Workshop',
        label_username: 'Username',
        label_studioname: 'Studio / Workshop Name',
        btn_start: 'Start Playing!',
        bankruptcy_msg: 'Bankruptcy! Your funds ran out. You received an emergency bailout of $100,000,000 but lost 2 Reputation Stars.',
        min_parts_msg: 'Car is not finished! Install at least 3 components in the Design Studio before selling.',
        workspace_full_msg: 'Workspace Full! Finish or replace a car in another slot first.',
        not_enough_cash: 'Not enough cash funds!',
        confirm_replace_chassis: 'Changing the chassis in an active slot will clear all installed components. Investment will be LOST! Proceed?',
        dealer_title: 'Dealer Catalog — 128 Car Chassis',
        filter_all: 'All Variants',
        filter_cheapest: 'Most Affordable',
        filter_bestseller: 'Best Seller',
        filter_mostexpensive: 'Luxury Elite',
        filter_classic: 'Old-School Classic',
        dealer_search_ph: 'Search car chassis... (e.g., Camry, Hilux, Mustang)',
        workspace_title: 'Design Workspace (Up to 3 Slots)',
        workspace_desc: 'Select a slot to build a new chassis or continue an existing project.',
        slot_empty_title: 'Start New Project',
        slot_empty_desc: 'Pick a car chassis from the catalog to start building',
        slot_btn_dealer: 'Open Dealer Catalog',
        slot_btn_design: 'Design',
        slot_btn_launch: 'Launch & Sell',
        slot_parts: 'Parts',
        slot_invest: 'Investment',
        challenge_title: 'MYTHIC PLACEMENT',
        challenge_desc: 'Sell cars to 7 consecutive buyers without walking out to unlock <strong>Mythic Immortal Rank</strong>!',
        challenge_waiting: 'Awaiting first transaction...',
        advisor_title: 'AI Advisor',
        advisor_sub: 'Describe your dream build',
        advisor_ph: 'Example: fast track racer, JDM drift, fuel eco, dark sleek theme...',
        advisor_btn: 'Recommend Components',
        special_order_badge: 'SPECIAL MISSION',
        special_order_title: 'Special Client Order Inbound',
        special_order_client: 'Client',
        special_order_timer: 'Time Left',
        special_order_criteria: 'Criteria',
        special_order_reward: 'Reward',
        special_order_btn: 'Build This Car',
        tips_title: 'Rank & Reputation Info',
        btn_reset: 'Wipe Data & Reset Game',
        btn_hub: 'Hub',
        btn_sell_car: 'Sell Car',
        btn_test_drive: 'Test Drive',
        studio_cash: 'Cash',
        canvas_alert: 'Click any part on the left to preview in 3D & test paint colors before buying. Drag to orbit.',
        rot_horizontal: 'Horizontal',
        rot_vertical: 'Vertical',
        rot_reset: 'Reset',
        rot_interior_off: 'Interior: OFF',
        rot_interior_on: 'Interior: ON',
        color_paint_label: 'Body Paint Swatches:',
        custom_grad_label: 'Custom Gradient:',
        btn_apply_grad: 'Apply',
        editor_actions: 'Editor Actions:',
        btn_clear_canvas: 'Move All to Warehouse',
        confirm_clear: 'Move all installed components into your Warehouse?',
        spec_price_lbl: 'DESIGN INVESTMENT',
        analyst_title: 'DESIGN ANALYSIS:',
        installed_parts_title: 'INSTALLED COMPONENTS:',
        btn_store_part: 'Store in Warehouse',
        btn_del_part: 'Sell 50%',
        preview_modal_title: 'Confirm Car Chassis Purchase',
        preview_modal_buy: 'Buy Chassis Now',
        preview_modal_cancel: 'Cancel',
        preview_modal_price_sub: 'Chassis Price:',
        preview_modal_wallet_sub: 'Your Cash Balance:',
        part_preview_modal_title: 'Confirm Component Purchase',
        part_preview_modal_buy: 'Buy Component Now',
        part_preview_price_sub: 'Component Price:',
        tab_ai: 'AI Auto',
        tab_inventory: 'Warehouse',
        tab_wheels: 'Wheels',
        tab_spoilers: 'Spoilers',
        tab_engines: 'Engines',
        tab_exhausts: 'Exhaust',
        tab_neon: 'Neon',
        tab_suspension: 'Drop',
        tab_roof: 'Roof',
        tab_front: 'Front',
        tab_extras: 'Extras',
        tab_stickers: 'Stickers',
        tab_interior: 'Interior',
        term_accept: 'Accept',
        term_counter: 'Counter',
        term_persuade: 'Persuade',
        term_skip: 'Skip',
        term_prompt_ph: 'Type a command (e.g., /tawar 65000, /terima, /lewati)...',
        showroom_title: 'PRESTIGE SHOWROOM'
    }
};

let currentLang = 'id';
let accountData = null;

function setLanguage(lang) {
    const prevLang = currentLang;
    currentLang = lang;
    if (accountData) {
        accountData.lang = lang;
        try { localStorage.setItem('car_lab_account', JSON.stringify(accountData)); } catch(e) {}
    }
    // Re-adjust baseline cash if unchanged from starting funds
    if (prevLang !== lang) {
        const prevBaseline = (prevLang === 'id') ? CONFIG.STARTING_CASH_IDR : CONFIG.STARTING_CASH_USD;
        if (gameState.cash === prevBaseline) {
            gameState.cash = getStartingCash(lang);
            saveGameData();
        }
    }
    applyAllTranslations();
    updateHUD();
    renderDashboardSlots();
    const studioScreen = document.getElementById('studio-screen');
    if (studioScreen && studioScreen.classList.contains('active') && activeSlotIndex !== null) {
        renderPlacedParts();
        renderPartsDrawer(activeStudioTab);
        if (pendingPurchasePart) startLivePartPreview(pendingPurchasePart);
        updateStats();
    }
    if (typeof updateProfileModalLangUI === 'function') updateProfileModalLangUI();
    if (typeof updateProfileModalPauseUI === 'function') updateProfileModalPauseUI();
}

function applyAllTranslations() {
    const t = LANG[currentLang] || LANG.id;

    // Element text mappings by selector
    const textBySelector = [
        ['#lbl-modal-kas', t.modalKas],
        ['#lbl-win-streak', t.winStreak],
        ['#intro-sub-account', t.intro_sub],
        ['#label-username', t.label_username],
        ['#label-studioname', t.label_studioname],
        ['#btn-start-label', t.btn_start],
        ['.workspace-area .section-title .section-desc', t.workspace_desc],
        ['.ai-advisor-card .advisor-title', t.advisor_title],
        ['.ai-advisor-card .advisor-sub', t.advisor_sub],
        ['.special-order-card .order-title', t.special_order_title],
        ['#btn-accept-order', t.special_order_btn],
        ['.stats-summary-card h4', t.tips_title],
        ['#btn-reset-game', currentLang === 'id' ? 'Hapus Akun & Reset Seluruh Data' : 'Delete Account & Reset All Data'],
        ['#btn-export-save-url', currentLang === 'id' ? 'Ekspor Tautan Save (Bagikan Progres)' : 'Export Save Link (Share Progress)'],
        ['#dealer-modal-title', t.dealer_title],
        ['.variant-filters button[data-filter="all"]', t.filter_all],
        ['.variant-filters button[data-filter="Cheapest"] span', t.filter_cheapest],
        ['.variant-filters button[data-filter="BestSeller"] span', t.filter_bestseller],
        ['.variant-filters button[data-filter="MostExpensive"] span', t.filter_mostexpensive],
        ['.variant-filters button[data-filter="Classic"] span', t.filter_classic],
        ['.price-display-container .price-label', t.spec_price_lbl],
        ['.review-box h4', t.analyst_title],
        ['#transform-panel h4', t.installed_parts_title],
        ['#lbl-chassis-preview-price-sub', t.preview_modal_price_sub],
        ['#lbl-chassis-preview-wallet-sub', t.preview_modal_wallet_sub],
        ['#lbl-part-preview-price-sub', t.part_preview_price_sub],
        ['#lbl-part-preview-wallet-sub', t.preview_modal_wallet_sub],
        ['.showroom-header h2', t.showroom_title],
        ['#onboarding-title', `<i class="fa-solid fa-compass"></i> ${currentLang === 'id' ? 'Panduan Transaksi Pertama' : 'First Transaction Guide'}`]
    ];
    textBySelector.forEach(([sel, val]) => {
        const el = document.querySelector(sel);
        if (!el) return;
        if (sel === '#onboarding-title') el.innerHTML = val;
        else el.innerText = val;
    });

    // Elements requiring icon markup
    const htmlBySelector = [
        ['#intro-account-title', `<i class="fa-solid fa-user-gear"></i> ${t.intro_account_title}`],
        ['.workspace-area .section-title h3', `<i class="fa-solid fa-industry"></i> ${t.workspace_title}`],
        ['#btn-ask-advisor', `<i class="fa-solid fa-wand-magic-sparkles"></i> ${t.advisor_btn}`],
        ['.special-order-card .order-alert-badge', `<i class="fa-solid fa-circle-exclamation"></i> ${t.special_order_badge}`],
        ['.challenge-card .challenge-title', `<i class="fa-solid fa-trophy text-orange"></i> ${t.challenge_title}`],
        ['#btn-back-to-dashboard', `<i class="fa-solid fa-arrow-left"></i> ${t.btn_hub}`],
        ['#btn-launch-sell', `<i class="fa-solid fa-rocket"></i> ${t.btn_sell_car}`],
        ['#btn-studio-test-drive', `<i class="fa-solid fa-gauge-high"></i> ${t.btn_test_drive}`],
        ['.canvas-alert', `<i class="fa-solid fa-info-circle"></i> ${t.canvas_alert}`],
        ['#rot-reset', `<i class="fa-solid fa-undo"></i> ${t.rot_reset}`],
        ['#btn-toggle-interior', `<i class="fa-solid fa-couch"></i> ${viewInteriorActive ? t.rot_interior_on : t.rot_interior_off}`],
        ['.custom-gradient-label', `<i class="fa-solid fa-palette"></i> ${t.custom_grad_label}`],
        ['#btn-apply-custom-grad', `<i class="fa-solid fa-wand-magic-sparkles"></i> ${t.btn_apply_grad}`],
        ['#btn-clear-canvas', `<i class="fa-solid fa-box-archive"></i> ${t.btn_clear_canvas}`],
        ['#transform-store', `<i class="fa-solid fa-box-archive"></i> ${t.btn_store_part}`],
        ['#transform-delete', `<i class="fa-solid fa-coins"></i> ${t.btn_del_part}`],
        ['#chassis-preview-title', `<i class="fa-solid fa-car-side"></i> ${t.preview_modal_title}`],
        ['#btn-cancel-chassis-preview', `<i class="fa-solid fa-xmark"></i> ${t.preview_modal_cancel}`],
        ['#part-preview-title', `<i class="fa-solid fa-puzzle-piece"></i> ${t.part_preview_modal_title}`],
        ['#btn-cancel-part-preview', `<i class="fa-solid fa-xmark"></i> ${t.preview_modal_cancel}`],
        ['#btn-term-accept', `<span class="term-key">[Enter]</span><i class="fa-solid fa-handshake"></i> ${t.term_accept}`],
        ['#btn-term-counter', `<span class="term-key">[T]</span><i class="fa-solid fa-calculator"></i> ${t.term_counter}`],
        ['#btn-term-persuade', `<span class="term-key">[R]</span><i class="fa-solid fa-face-smile-wink"></i> ${t.term_persuade}`],
        ['#btn-term-skip', `<span class="term-key">[Esc]</span><i class="fa-solid fa-forward"></i> ${t.term_skip}`]
    ];
    htmlBySelector.forEach(([sel, html]) => {
        const el = document.querySelector(sel);
        if (el) el.innerHTML = html;
    });

    // Multi-element translations & placeholders
    document.querySelectorAll('.slot-content-empty h4').forEach(el => el.innerText = t.slot_empty_title);
    document.querySelectorAll('.slot-empty-desc').forEach(el => el.innerText = t.slot_empty_desc);
    document.querySelectorAll('.btn-open-dealer').forEach(el => {
        el.innerHTML = `<i class="fa-solid fa-store"></i> ${t.slot_btn_dealer} <i class="fa-solid fa-arrow-right"></i>`;
    });
    document.querySelectorAll('.btn-edit-slot').forEach(el => el.innerHTML = `<i class="fa-solid fa-pen-ruler"></i> ${t.slot_btn_design}`);
    document.querySelectorAll('.btn-sell-slot').forEach(el => el.innerHTML = `<i class="fa-solid fa-rocket"></i> ${t.slot_btn_launch}`);

    const advInput = document.getElementById('advisor-input');
    if (advInput) advInput.placeholder = t.advisor_ph;
    const dealerSearchEl = document.getElementById('dealer-search');
    if (dealerSearchEl) dealerSearchEl.placeholder = t.dealer_search_ph;
    const termInput = document.getElementById('terminal-cli-input');
    if (termInput) termInput.placeholder = t.term_prompt_ph;

    const chDesc = document.querySelector('.challenge-card .challenge-desc');
    const chStatus = document.getElementById('placement-status-text');
    if (chDesc) chDesc.innerHTML = t.challenge_desc;
    if (chStatus && !gameState.inPlacement) chStatus.innerText = t.challenge_waiting;

    const studioWalletInd = document.querySelector('.studio-wallet-indicator');
    if (studioWalletInd && studioWalletInd.childNodes[0]) studioWalletInd.childNodes[0].nodeValue = `${t.studio_cash}: `;

    const rotLabels = document.querySelectorAll('.rotation-label');
    if (rotLabels[0]) rotLabels[0].innerHTML = `<i class="fa-solid fa-arrows-left-right"></i> ${t.rot_horizontal}`;
    if (rotLabels[1]) rotLabels[1].innerHTML = `<i class="fa-solid fa-arrows-up-down"></i> ${t.rot_vertical}`;
    const controlLabels = document.querySelectorAll('.canvas-controls .control-label');
    if (controlLabels[0]) controlLabels[0].innerText = t.color_paint_label;
    if (controlLabels[1]) controlLabels[1].innerText = t.editor_actions;

    const tabMap = {
        ai_rec: t.tab_ai, inventory: t.tab_inventory, wheels: t.tab_wheels, spoilers: t.tab_spoilers,
        engines: t.tab_engines, exhausts: t.tab_exhausts, neon: t.tab_neon,
        suspension: t.tab_suspension, roof: t.tab_roof, front: t.tab_front,
        extras: t.tab_extras, stickers: t.tab_stickers, interior: t.tab_interior
    };
    document.querySelectorAll('.tabs-container .tab-btn').forEach(btn => {
        const span = btn.querySelector('span');
        if (span && tabMap[btn.dataset.tab]) span.innerText = tabMap[btn.dataset.tab];
    });

    if (dealerModal && !dealerModal.classList.contains('hidden')) {
        renderCategoryTabs();
    }
    if (typeof specialOrderCard !== 'undefined' && specialOrderCard && gameState.activeOrder) {
        renderSpecialOrder();
    }
}

function selectLanguage(lang) {
    setLanguage(lang);
    // Transition to step 2 in intro
    const step1 = document.getElementById('intro-step-lang');
    const step2 = document.getElementById('intro-step-account');
    if (step1 && step2) {
        step1.style.opacity = '0';
        step1.style.transform = 'translateY(-20px)';
        setTimeout(() => {
            step1.classList.add('hidden');
            step2.classList.remove('hidden');
            step2.style.animation = 'fadeInUp 0.5s ease both';
        }, 300);
    }
}

function createAccount() {
    try {
        const username = document.getElementById('input-username').value.trim();
        const studioName = document.getElementById('input-studioname').value.trim();
        if (!username || !studioName) {
            alert(currentLang === 'id' ? 'Nama pengguna dan nama studio tidak boleh kosong!' : 'Username and studio name cannot be empty!');
            return;
        }
        accountData = { username, studioName, lang: currentLang, missionFreq: 'standard' };
        localStorage.setItem('car_lab_account', JSON.stringify(accountData));
        gameState.cash = getStartingCash(currentLang);
        gameState.missionFrequency = 'standard';
        saveGameData();
        startGame();
    } catch (err) {
        console.error("Error in createAccount:", err);
        alert(currentLang === 'id' ? "Gagal membuat akun. Silakan coba lagi." : "Failed to create account. Please try again.");
    }
}

function startGame() {
    try {
        applyAllTranslations();
        // Update HUD avatar & studio name
        const avatar = document.getElementById('hud-avatar');
        const studioEl = document.getElementById('hud-studio-name');
        if (avatar && accountData) {
            syncHUDAvatarDisplay();
            studioEl.innerText = accountData.studioName;
        }
        // Switch screen
        document.getElementById('intro-screen').classList.remove('active');
        document.getElementById('dashboard-screen').classList.add('active');
        loadGameData();
        updateHUD();
        renderDashboardSlots();
        renderSpecialOrder();
        dispatchMythicPlacementMissionIfReady();
        startMarketEventsTicker();
        startSpecialOrderTriggers();
        // Initial parts drawer
        renderPartsDrawer('wheels');
    } catch (err) {
        console.error("Error in startGame:", err);
        alert(currentLang === 'id' ? "Terjadi kesalahan saat memulai game. Coba muat ulang halaman." : "An error occurred starting the game. Please refresh the page.");
    }
}

// --- THREE.JS 3D REALISTIC SYSTEM ---
let studio3D = {
    renderer: null,
    scene: null,
    camera: null,
    controls: null,
    carGroup: null,
    wheels: [],
    smokeSystem: null,
    smokeParticles: [],
    animationId: null,
    clock: null
};

let showroom3D = {
    renderer: null,
    scene: null,
    camera: null,
    controls: null,
    carGroup: null,
    wheels: [],
    smokeSystem: null,
    smokeParticles: [],
    animationId: null,
    clock: null
};

// Gradient Presets Map
const GRADIENT_PALETTES = {
    'gradient-sunset':    { col1: '#ffaa00', col2: '#ff0055', hex1: 0xffaa00, hex2: 0xff0055 },
    'gradient-chameleon': { col1: '#00ffcc', col2: '#9900ff', hex1: 0x00ffcc, hex2: 0x9900ff },
    'gradient-cyberpunk': { col1: '#ff00ff', col2: '#00ffff', hex1: 0xff00ff, hex2: 0x00ffff },
    'gradient-forest':    { col1: '#006600', col2: '#ffff00', hex1: 0x006600, hex2: 0xffff00 },
    'gradient-aurora':    { col1: '#0000ff', col2: '#00ffaa', hex1: 0x0000ff, hex2: 0x00ffaa },
    'gradient-midnight':  { col1: '#111111', col2: '#444444', hex1: 0x111111, hex2: 0x444444 }
};

// Generates procedural canvas texture for smooth 3D gradients
function createProceduralGradientTexture(gradKey) {
    let col1 = '#ffaa00', col2 = '#ff0055';
    if (gradKey && gradKey.startsWith('custom-grad:')) {
        const parts = gradKey.split(':');
        col1 = parts[1] || '#ff0055';
        col2 = parts[2] || '#00ffcc';
    } else {
        const pal = GRADIENT_PALETTES[gradKey];
        if (!pal) return null;
        col1 = pal.col1;
        col2 = pal.col2;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    // Diagonal linear gradient across canvas
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, col1);
    grad.addColorStop(1, col2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    return texture;
}

// Procedural Highly-Realistic 3D Car Model Builder
function create3DCarGroup(chassisType, colorHex, parts, wheelsArrayRef, smokeParticlesArrayRef, smokeGroup) {
    const group = new THREE.Group();
    
    // Clear array references
    if (wheelsArrayRef) wheelsArrayRef.length = 0;
    if (smokeParticlesArrayRef) smokeParticlesArrayRef.length = 0;

    // Premium Realistic Car Paint Material (MeshPhysicalMaterial with Gradient support)
    const isGradient = colorHex && (colorHex.startsWith('gradient-') || colorHex.startsWith('custom-grad:'));
    const pal = (isGradient && GRADIENT_PALETTES[colorHex]) ? GRADIENT_PALETTES[colorHex] : null;
    const gradTexture = isGradient ? createProceduralGradientTexture(colorHex) : null;

    let baseColor = 0xffffff;
    if (!isGradient) {
        if (typeof colorHex === 'string' && colorHex.startsWith('#')) {
            baseColor = colorHex;
        } else if (typeof colorHex === 'number') {
            baseColor = colorHex;
        } else {
            baseColor = 0xff0055;
        }
    }

    // In Three.js r128, MeshPhysicalMaterial sheen MUST be a THREE.Color or null/undefined (NOT a Number 1.0)
    // Setting a Number caused Three.js uniform3fv to copy undefined RGB values (NaN), breaking WebGL and turning mesh invisible!
    const sheenColor = (isGradient && pal) ? new THREE.Color(pal.hex2) : (isGradient ? new THREE.Color(0x00ffcc) : null);

    const bodyMaterial = new THREE.MeshPhysicalMaterial({
        color: isGradient ? 0xffffff : new THREE.Color(baseColor),
        map: gradTexture || null,
        metalness: isGradient ? 0.65 : 0.85,
        roughness: isGradient ? 0.15 : 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        reflectivity: 1.0,
        sheen: sheenColor
    });

    // Dark Tinted Realistic Glass Material
    const isViewingInterior = (typeof viewInteriorActive !== 'undefined') && viewInteriorActive;
    const glassMaterial = new THREE.MeshPhysicalMaterial({
        color: isViewingInterior ? 0x00ffcc : 0x0a0a0d,
        metalness: 0.9,
        roughness: 0.05,
        transmission: isViewingInterior ? 0.98 : 0.4,
        transparent: true,
        opacity: isViewingInterior ? 0.05 : 0.85
    });

    // Realistic Rubber Tire Material
    const tireMaterial = new THREE.MeshStandardMaterial({
        color: 0x161616,
        roughness: 0.9
    });
    
    // Shiny Alloy/Chrome Rim Material
    const rimMaterial = new THREE.MeshStandardMaterial({
        color: 0xefefef,
        metalness: 1.0,
        roughness: 0.12
    });

    // Brake Caliper Red Material
    const caliperMaterial = new THREE.MeshStandardMaterial({
        color: 0xd91a1a,
        metalness: 0.8,
        roughness: 0.2
    });

    // Carbon Fiber / Trim Material
    const carbonMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        roughness: 0.7,
        metalness: 0.2
    });

    // Black Matte Material
    const blackMaterial = new THREE.MeshStandardMaterial({
        color: 0x151515,
        roughness: 0.85,
        metalness: 0.1
    });

    // Gold Trim Material
    const goldMaterial = new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 0.95,
        roughness: 0.15
    });

    // Titanium Burnt Blue Material
    const burntTitaniumMaterial = new THREE.MeshStandardMaterial({
        color: 0x0088ff,
        metalness: 0.9,
        roughness: 0.15
    });

    // Chrome Trim
    const chromeMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 1.0,
        roughness: 0.05
    });

    // 0. SUSPENSION TUNING HEIGHT & OFFSET
    let isCeper = parts.some(p => p.templateId === "suspension-ceper");
    let isAirSuspension = parts.some(p => p.templateId === "suspension-air");
    let isLiftkit = parts.some(p => p.templateId === "suspension-liftkit");

    let yOffset = 0.0;
    if (isCeper) {
        yOffset = -0.16; // Lowered aggressive stance
    } else if (isAirSuspension) {
        yOffset = -0.12; // Slammed luxury air suspension
    } else if (isLiftkit) {
        yOffset = +0.20; // High ground clearance offroad stance
    }

    // 1. CAR BODY SHAPES (Procedural Detailed)
    let bodyLower, cabin;
    
    // Decal sticker checks
    const hasCarbonHood = parts.some(p => p.templateId === "sticker-carbon-hood");
    const hasRacingStripes = parts.some(p => p.templateId === "sticker-racing-stripes");
    const hasFlameDecal = parts.some(p => p.templateId === "sticker-flame");
    const hasSakuraDecal = parts.some(p => p.templateId === "sticker-sakura");
    const hasSponsorDecals = parts.some(p => p.templateId === "sticker-sponsor");

    const activeBodyMat = bodyMaterial;

    if (chassisType === 'sedan') {
        // Lower bodi
        bodyLower = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.5, 1.8), activeBodyMat);
        bodyLower.position.set(0, 0.4 + yOffset, 0);
        group.add(bodyLower);

        // Kabin
        cabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 1.55), glassMaterial);
        cabin.position.set(-0.25, 0.9 + yOffset, 0);
        group.add(cabin);

        // Pillar bodi tipis di kabin untuk realisme
        if (!isViewingInterior) {
            const pillarFront = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 1.57), carbonMaterial);
            pillarFront.position.set(0.75, 0.9 + yOffset, 0);
            const pillarRear = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 1.57), carbonMaterial);
            pillarRear.position.set(-1.25, 0.9 + yOffset, 0);
            group.add(pillarFront, pillarRear);
        }
    } else if (chassisType === 'suv') {
        bodyLower = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.75, 1.85), activeBodyMat);
        bodyLower.position.set(0, 0.55 + yOffset, 0);
        group.add(bodyLower);

        cabin = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.7, 1.65), glassMaterial);
        cabin.position.set(-0.1, 1.25 + yOffset, 0);
        group.add(cabin);

        // SUV Pillars
        if (!isViewingInterior) {
            const pillarB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 1.67), carbonMaterial);
            pillarB.position.set(-0.1, 1.25 + yOffset, 0);
            group.add(pillarB);
        }
    } else if (chassisType === 'hatchback') {
        bodyLower = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.6, 1.75), activeBodyMat);
        bodyLower.position.set(0, 0.45 + yOffset, 0);
        group.add(bodyLower);

        cabin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 1.55), glassMaterial);
        cabin.position.set(-0.2, 1.05 + yOffset, 0);
        group.add(cabin);
    } else if (chassisType === 'sports') {
        bodyLower = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.38, 1.95), activeBodyMat);
        bodyLower.position.set(0, 0.3 + yOffset, 0);
        group.add(bodyLower);

        cabin = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.48, 1.6), glassMaterial);
        cabin.position.set(-0.2, 0.7 + yOffset, 0);
        group.add(cabin);
    } else if (chassisType === 'pickup') {
        bodyLower = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.6, 1.8), activeBodyMat);
        bodyLower.position.set(0, 0.45 + yOffset, 0);
        group.add(bodyLower);

        cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 1.6), glassMaterial);
        cabin.position.set(0.4, 1.1 + yOffset, 0);
        group.add(cabin);

        // Bak belakang pickup
        const bedL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.08), activeBodyMat);
        bedL.position.set(-1.1, 0.7 + yOffset, 0.86);
        const bedR = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.08), activeBodyMat);
        bedR.position.set(-1.1, 0.7 + yOffset, -0.86);
        const bedBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 1.8), activeBodyMat);
        bedBack.position.set(-2.2, 0.7 + yOffset, 0);
        group.add(bedL, bedR, bedBack);
    } else {
        bodyLower = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.5, 1.8), activeBodyMat);
        bodyLower.position.set(0, 0.4 + yOffset, 0);
        group.add(bodyLower);
    }

    // Underchassis details (Knalpot kolong, drive shaft, fuel tank, engine oil pan)
    const exhaustUnder = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5), chromeMaterial);
    exhaustUnder.rotation.z = Math.PI / 2;
    exhaustUnder.position.set(-0.5, 0.12 + yOffset, 0.15); // knalpot kolong

    const driveShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.8), rimMaterial);
    driveShaft.rotation.z = Math.PI / 2;
    driveShaft.position.set(-0.3, 0.12 + yOffset, -0.15); // shaft transfer daya

    const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.22, 1.2), carbonMaterial);
    fuelTank.position.set(-1.4, 0.16 + yOffset, 0); // tangki bensin belakang

    const enginePan = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.15, 1.3), rimMaterial);
    enginePan.position.set(1.4, 0.15 + yOffset, 0); // oil pan depan

    group.add(exhaustUnder, driveShaft, fuelTank, enginePan);

    // 2. STICKER DECALS (3D Mesh Layering with realistic car body alignment)
    if (hasCarbonHood && bodyLower) {
        // Kap depan hitam bermaterial serat karbon 5D dengan texture grid
        const hoodCarbon = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.02, 1.55), carbonMaterial);
        let hoodY = chassisType === 'suv' ? 0.95 : chassisType === 'sports' ? 0.52 : chassisType === 'pickup' ? 0.78 : 0.67;
        hoodCarbon.position.set(1.35, hoodY + yOffset, 0);
        group.add(hoodCarbon);
    }
    if (hasRacingStripes) {
        // Dua garis balap putih di kap mesin, atap, dan bagasi belakang
        const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 });
        let hoodLen = chassisType === 'suv' ? 4.1 : chassisType === 'hatchback' ? 3.8 : 4.4;
        let stripeY = chassisType === 'suv' ? 0.94 : chassisType === 'sports' ? 0.51 : 0.67;
        const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(hoodLen, 0.02, 0.14), stripeMat);
        stripe1.position.set(0, stripeY + yOffset, 0.16);
        const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(hoodLen, 0.02, 0.14), stripeMat);
        stripe2.position.set(0, stripeY + yOffset, -0.16);
        group.add(stripe1, stripe2);
    }
    if (hasFlameDecal) {
        // Decal api di samping pintu kiri & kanan (Gradasi api merah ke emas)
        const flameMatRed = new THREE.MeshBasicMaterial({ color: 0xff2200, transparent: true, opacity: 0.95 });
        const flameMatGold = new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.95 });
        const zSide = chassisType === 'suv' ? 0.94 : 0.92;
        let sideY = chassisType === 'suv' ? 0.65 : 0.48;

        const flameL1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.22, 0.02), flameMatRed);
        flameL1.position.set(-0.2, sideY + yOffset, zSide);
        const flameL2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.022), flameMatGold);
        flameL2.position.set(-0.1, sideY - 0.03 + yOffset, zSide + 0.002);

        const flameR1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.22, 0.02), flameMatRed);
        flameR1.position.set(-0.2, sideY + yOffset, -zSide);
        const flameR2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.022), flameMatGold);
        flameR2.position.set(-0.1, sideY - 0.03 + yOffset, -zSide - 0.002);

        group.add(flameL1, flameL2, flameR1, flameR2);
    }
    if (hasSakuraDecal) {
        // Grafis bunga sakura mekar di kedua sisi bodi
        const sakuraMatPink = new THREE.MeshBasicMaterial({ color: 0xffa3be, transparent: true, opacity: 0.9 });
        const sakuraMatWhite = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
        const zSide = chassisType === 'suv' ? 0.94 : 0.92;
        let sideY = chassisType === 'suv' ? 0.65 : 0.48;

        const sakuraL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 0.02), sakuraMatPink);
        sakuraL.position.set(0.1, sideY + yOffset, zSide);
        const petlL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.022), sakuraMatWhite);
        petlL.position.set(0.5, sideY + 0.08 + yOffset, zSide + 0.002);

        const sakuraR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 0.02), sakuraMatPink);
        sakuraR.position.set(0.1, sideY + yOffset, -zSide);
        const petlR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.022), sakuraMatWhite);
        petlR.position.set(0.5, sideY + 0.08 + yOffset, -zSide - 0.002);

        group.add(sakuraL, petlL, sakuraR, petlR);
    }
    if (hasSponsorDecals) {
        // Paket stiker sponsor balap motorsport profesional
        const sponsorMat = new THREE.MeshBasicMaterial({ color: 0xf5f5f5, transparent: true, opacity: 0.95 });
        const sponsorMatCyan = new THREE.MeshBasicMaterial({ color: 0x00ffcc, transparent: true, opacity: 0.95 });
        const zSide = chassisType === 'suv' ? 0.94 : 0.92;
        let sideY = chassisType === 'suv' ? 0.45 : 0.30;

        const spL1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.10, 0.02), sponsorMat);
        spL1.position.set(-0.3, sideY + yOffset, zSide);
        const spL2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.022), sponsorMatCyan);
        spL2.position.set(0.5, sideY + yOffset, zSide + 0.002);

        const spR1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.10, 0.02), sponsorMat);
        spR1.position.set(-0.3, sideY + yOffset, -zSide);
        const spR2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.022), sponsorMatCyan);
        spR2.position.set(0.5, sideY + yOffset, -zSide - 0.002);

        group.add(spL1, spL2, spR1, spR2);
    }

    // 3. INTERIOR DETAILS
    const hasSparcoSeat = parts.some(p => p.templateId === "interior-seat-sparco");
    const hasMomoWheel = parts.some(p => p.templateId === "interior-wheel-momo");
    const hasRollcage = parts.some(p => p.templateId === "interior-rollcage");
    const hasLedNeon = parts.some(p => p.templateId === "interior-led-neon");

    // Seat Material
    const seatColor = hasSparcoSeat ? 0xff1100 : 0x111111;
    const seatMat = new THREE.MeshStandardMaterial({ 
        color: seatColor, 
        roughness: 0.7,
        metalness: hasSparcoSeat ? 0.3 : 0.0
    });
    
    const seat1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.45), seatMat);
    seat1.position.set(0.1, 0.65 + yOffset, 0.35);
    const seat2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.45), seatMat);
    seat2.position.set(0.1, 0.65 + yOffset, -0.35);
    group.add(seat1, seat2);

    // Steering Wheel Material
    const wheelMat = hasMomoWheel ? 
        new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.3, metalness: 0.9 }) : 
        carbonMaterial;
    const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 8, 16), wheelMat);
    steeringWheel.position.set(0.45, 0.78 + yOffset, 0.35);
    steeringWheel.rotation.y = Math.PI / 2;
    steeringWheel.rotation.x = 0.2;
    group.add(steeringWheel);

    // Rollcage
    if (hasRollcage) {
        const rollCageGroup = new THREE.Group();
        const cageMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, metalness: 0.9, roughness: 0.1 });
        
        const barLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4), cageMat);
        barLeft.position.set(0, 0.9 + yOffset, 0.65);
        barLeft.rotation.x = 0.2;
        
        const barRight = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4), cageMat);
        barRight.position.set(0, 0.9 + yOffset, -0.65);
        barRight.rotation.x = -0.2;
        
        const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3), cageMat);
        crossBar.position.set(-0.5, 0.8 + yOffset, 0);
        crossBar.rotation.x = Math.PI / 2;
        
        rollCageGroup.add(barLeft, barRight, crossBar);
        group.add(rollCageGroup);
    }

    // Dashboard Neon
    if (hasLedNeon) {
        const neonBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 1.2), new THREE.MeshBasicMaterial({ color: 0x00ffcc }));
        neonBar.position.set(0.65, 0.78 + yOffset, 0);
        group.add(neonBar);
        
        const neonLED = new THREE.PointLight(0x00ffcc, 1.8, 2.5);
        neonLED.position.set(0.65, 0.8 + yOffset, 0);
        group.add(neonLED);
    }

    // 4. DETAIL LAMPU (LED/Headlight)
    const headlightGlass = new THREE.MeshPhysicalMaterial({ color: 0xffffee, transmission: 0.9, opacity: 0.9, transparent: true });
    const headlightL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.28), headlightGlass);
    headlightL.position.set(2.15, 0.45 + yOffset, 0.62);
    const headlightR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.28), headlightGlass);
    headlightR.position.set(2.15, 0.45 + yOffset, -0.62);
    group.add(headlightL, headlightR);

    // Taillight
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1111 });
    const taillightL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.38), taillightMat);
    taillightL.position.set(-2.15, 0.48 + yOffset, 0.6);
    const taillightR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.38), taillightMat);
    taillightR.position.set(-2.15, 0.48 + yOffset, -0.6);
    group.add(taillightL, taillightR);

    // Grill Depan Chrome
    const grill = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.25, 0.90), chromeMaterial);
    grill.position.set(2.16, 0.36 + yOffset, 0);
    group.add(grill);

    // 5. WHEELS & CALIPERS (Realistic)
    let wRadius = 0.44;
    let wThickness = 0.30;

    const monsterWheel = parts.find(p => p.templateId === "wheel-monster");
    const tankWheel = parts.find(p => p.templateId === "wheel-tank");
    const slickWheel = parts.find(p => p.templateId === "wheel-slick-racing");
    const chromeWheel = parts.find(p => p.templateId === "wheel-chrome-luxury");
    const alloyWheel = parts.find(p => p.templateId === "wheel-alloy-sport" || p.templateId === "wheel-jdm-classic");
    const steelieWheel = parts.find(p => p.templateId === "wheel-steelie");
    const mudWheel = parts.find(p => p.templateId === "wheel-mt-mud" || p.templateId === "wheel-at-offroad");

    let activeTireMat = tireMaterial;
    let activeRimMat = rimMaterial;

    if (chromeWheel) {
        activeRimMat = chromeMaterial;
        wRadius = 0.48;
    } else if (alloyWheel) {
        activeRimMat = alloyWheel.templateId.includes("classic") ? new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.95, roughness: 0.15 }) : rimMaterial;
        wRadius = 0.45;
    } else if (steelieWheel) {
        activeRimMat = blackMaterial;
        wRadius = 0.40;
    } else if (slickWheel) {
        activeTireMat = new THREE.MeshStandardMaterial({ color: 0x080808, roughness: 0.2 });
        wRadius = 0.44;
    } else if (monsterWheel) {
        wRadius = 0.75;
        wThickness = 0.6;
    } else if (mudWheel) {
        wRadius = 0.52;
        wThickness = 0.42;
    }

    function addWheelModel(x, z) {
        const wGroup = new THREE.Group();
        
        // Ban Karet
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(wRadius, wRadius, wThickness, 24), activeTireMat);
        tire.rotateX(Math.PI / 2);
        wGroup.add(tire);

        // Jari-jari Velg Detail
        const rimGroup = new THREE.Group();
        const rimBase = new THREE.Mesh(new THREE.CylinderGeometry(wRadius * 0.7, wRadius * 0.7, wThickness + 0.02, 16), activeRimMat);
        rimBase.rotateX(Math.PI / 2);
        rimGroup.add(rimBase);

        // Palang-palang Velg (Spokes)
        const spokeGeo = new THREE.BoxGeometry(wRadius * 0.65, 0.04, 0.04);
        for (let i = 0; i < 5; i++) {
            const spoke = new THREE.Mesh(spokeGeo, activeRimMat);
            spoke.rotation.z = (Math.PI / 180) * (i * 72);
            rimGroup.add(spoke);
        }
        wGroup.add(rimGroup);

        // Brake Caliper & Disc
        const brakeCaliperGroup = new THREE.Group();
        const disk = new THREE.Mesh(new THREE.CylinderGeometry(wRadius * 0.45, wRadius * 0.45, 0.06, 12), chromeMaterial);
        disk.rotateX(Math.PI / 2);
        const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, wThickness - 0.04), caliperMaterial);
        caliper.position.set(wRadius * 0.22, wRadius * 0.22, 0);
        brakeCaliperGroup.add(disk, caliper);
        brakeCaliperGroup.position.set(x, wRadius - 0.1, z * 0.9);
        group.add(brakeCaliperGroup);

        // Suspensi Coilover Spring & Damper Visual
        const strutGroup = new THREE.Group();
        const springMat = isCeper ? new THREE.MeshStandardMaterial({ color: 0xff3300, metalness: 0.8, roughness: 0.2 }) :
                          isAirSuspension ? new THREE.MeshStandardMaterial({ color: 0x00ffff, metalness: 0.9, roughness: 0.1 }) :
                          isLiftkit ? new THREE.MeshStandardMaterial({ color: 0xffaa00, metalness: 0.8, roughness: 0.3 }) :
                          new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.7, roughness: 0.4 });
        
        const shockPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45 + Math.abs(yOffset)), chromeMaterial);
        const shockSpring = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.35 + Math.abs(yOffset), 12, 1, true), springMat);
        strutGroup.add(shockPiston, shockSpring);
        strutGroup.position.set(x, wRadius + 0.12 + yOffset * 0.5, z * 0.78);
        group.add(strutGroup);

        wGroup.position.set(x, wRadius - 0.1, z);
        
        if (wheelsArrayRef) wheelsArrayRef.push(wGroup);
        group.add(wGroup);
    }

    if (tankWheel) {
        // Tank tracks
        const trackL = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.78, 0.35), carbonMaterial);
        trackL.position.set(0, 0.28, 0.95);
        const trackR = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.78, 0.35), carbonMaterial);
        trackR.position.set(0, 0.28, -0.95);
        group.add(trackL, trackR);
    } else {
        let zPos = chassisType === 'suv' ? 0.95 : 0.9;
        let xFront = 1.35;
        let xRear = -1.35;
        addWheelModel(xFront, zPos);
        addWheelModel(xFront, -zPos);
        addWheelModel(xRear, zPos);
        addWheelModel(xRear, -zPos);
    }

    // 6. DYNAMIC EXTRAS / PARTS
    parts.forEach(part => {
        if (part.templateId.startsWith('wheel-') || part.templateId.startsWith('suspension-') || part.templateId.startsWith('sticker-')) return;

        const partMeshGroup = new THREE.Group();

        if (part.templateId.includes('spoiler')) {
            let xPos = chassisType === 'suv' || chassisType === 'hatchback' ? -1.75 : -2.0;
            let yPos = chassisType === 'suv' ? 1.52 : chassisType === 'hatchback' ? 1.2 : 0.65;
            
            if (part.templateId === 'spoiler-carbon') {
                const blade = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.04, 1.8), carbonMaterial);
                const supportL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.08), carbonMaterial);
                supportL.position.set(0, -0.125, 0.55);
                const supportR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.08), carbonMaterial);
                supportR.position.set(0, -0.125, -0.55);
                partMeshGroup.add(blade, supportL, supportR);
            } else if (part.templateId === 'spoiler-biplane') {
                const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.04, 1.7), carbonMaterial);
                blade1.position.set(0, 0.16, 0);
                const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.04, 1.7), carbonMaterial);
                const supportL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.08), carbonMaterial);
                supportL.position.set(0, -0.1, 0.5);
                const supportR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.08), carbonMaterial);
                supportR.position.set(0, -0.1, -0.5);
                partMeshGroup.add(blade1, blade2, supportL, supportR);
            } else {
                const ducktail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 1.65), carbonMaterial);
                ducktail.rotation.z = -0.3;
                partMeshGroup.add(ducktail);
            }
            partMeshGroup.position.set(xPos, yPos + yOffset, 0);
        }
        
        else if (part.templateId.includes('front-')) {
            if (part.templateId === 'front-ram') {
                const ram = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.75, 1.65), carbonMaterial);
                partMeshGroup.add(ram);
            } else if (part.templateId === 'front-winch') {
                const block = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.45), carbonMaterial);
                const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.35), chromeMaterial);
                spool.rotation.z = Math.PI / 2;
                partMeshGroup.add(block, spool);
            }
            partMeshGroup.position.set(2.22, 0.35 + yOffset, 0);
        }
        
        else if (part.templateId.includes('roof-') || part.templateId.includes('solar')) {
            let yPos = chassisType === 'suv' ? 1.65 : chassisType === 'hatchback' ? 1.38 : 1.2;
            
            if (part.templateId === 'roof-siren') {
                const stand = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.65), carbonMaterial);
                const blueL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.24), new THREE.MeshBasicMaterial({ color: 0x0055ff }));
                blueL.position.set(0, 0.08, 0.16);
                const redR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.24), new THREE.MeshBasicMaterial({ color: 0xff2222 }));
                redR.position.set(0, 0.08, -0.16);
                partMeshGroup.add(stand, blueL, redR);

                // Add small PointLight sources to siren for real blinking in loop
                const blueLight = new THREE.PointLight(0x0055ff, 2.0, 3.0);
                blueLight.position.set(0, 0.5, 0.5);
                const redLight = new THREE.PointLight(0xff2222, 2.0, 3.0);
                redLight.position.set(0, 0.5, -0.5);
                partMeshGroup.add(blueLight, redLight);
            } else if (part.templateId === 'roof-solar' || part.templateId === 'solar') {
                const cell = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 1.15), new THREE.MeshStandardMaterial({ color: 0x0c1f38, metalness: 0.95, roughness: 0.08 }));
                partMeshGroup.add(cell);
            }
            partMeshGroup.position.set(0, yPos + yOffset, 0);
        }

        else if (part.templateId.includes('neon-')) {
            let neonColor = 0x00ffcc;
            if (part.templateId.includes('pink')) neonColor = 0xff00cc;
            if (part.templateId.includes('green')) neonColor = 0x00ff00;
            
            const light = new THREE.PointLight(neonColor, 3.0, 2.8);
            light.position.set(0, -0.2, 0);
            partMeshGroup.add(light);
        }
        
        else if (part.templateId.includes('exhaust-')) {
            const exhaustGroup = new THREE.Group();
            let exhaustZ = 0.55;
            let exhaustTipMat = chromeMaterial;
            let tipRadius = 0.08;
            let tipLength = 0.45;

            if (part.templateId === 'exhaust-straight') {
                // Straight pipe: raw steel, single angled large bore pipe
                tipRadius = 0.095;
                const straightPipe = new THREE.Mesh(new THREE.CylinderGeometry(tipRadius, tipRadius, 0.55, 16), chromeMaterial);
                straightPipe.rotation.z = Math.PI / 2 + 0.12; // Slight upward raw drift tilt
                straightPipe.rotation.y = -0.08;
                exhaustGroup.add(straightPipe);
            } else if (part.templateId === 'exhaust-dual-sport') {
                // Dual exit cat-back: two chrome tips side-by-side
                const tipL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.45, 16), chromeMaterial);
                tipL.rotation.z = Math.PI / 2;
                tipL.position.set(0, 0, 0.10);
                const tipR = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.45, 16), chromeMaterial);
                tipR.rotation.z = Math.PI / 2;
                tipR.position.set(0, 0, -0.10);
                exhaustGroup.add(tipL, tipR);
            } else if (part.templateId === 'exhaust-titanium') {
                // Akrapovic Titanium: dual large burnt-blue titanium tips with carbon mufflers
                exhaustTipMat = burntTitaniumMaterial;
                tipRadius = 0.085;
                const tip1 = new THREE.Mesh(new THREE.CylinderGeometry(tipRadius, tipRadius, 0.5, 16), burntTitaniumMaterial);
                tip1.rotation.z = Math.PI / 2;
                tip1.position.set(0, 0, 0.11);
                const tip2 = new THREE.Mesh(new THREE.CylinderGeometry(tipRadius, tipRadius, 0.5, 16), burntTitaniumMaterial);
                tip2.rotation.z = Math.PI / 2;
                tip2.position.set(0, 0, -0.11);
                const can = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.5), carbonMaterial);
                can.position.set(0.2, 0, 0);
                exhaustGroup.add(tip1, tip2, can);
            } else {
                // Standard OEM muffler & small chrome tip
                const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.42, 16), chromeMaterial);
                tip.rotation.z = Math.PI / 2;
                exhaustGroup.add(tip);
            }

            partMeshGroup.add(exhaustGroup);
            partMeshGroup.position.set(-2.18, 0.22 + yOffset, exhaustZ);

            // Exhaust Smoke Particle System (Local Emitter)
            if (smokeParticlesArrayRef && smokeGroup) {
                for (let i = 0; i < 20; i++) {
                    const smokeGeo = new THREE.SphereGeometry(0.02 + Math.random() * 0.04, 8, 8);
                    const smokeMat = new THREE.MeshBasicMaterial({ color: 0xcccccc, transparent: true, opacity: 0.0 });
                    const sMesh = new THREE.Mesh(smokeGeo, smokeMat);
                    // Spawn behind exhaust tip
                    sMesh.position.set(-2.3 - Math.random() * 0.2, 0.22 + yOffset, exhaustZ);
                    
                    // Custom state
                    sMesh.userData = {
                        life: Math.random() * 1.5,
                        maxLife: 1.5,
                        speedX: -0.8 - Math.random() * 0.6,
                        speedY: 0.1 + Math.random() * 0.3,
                        speedZ: (Math.random() - 0.5) * 0.2,
                        exhaustX: -2.3,
                        exhaustY: 0.22 + yOffset,
                        exhaustZ: exhaustZ
                    };
                    
                    smokeParticlesArrayRef.push(sMesh);
                    smokeGroup.add(sMesh);
                }
            }
        }

        // Offsets & sizing from customization
        const partScale = part.scale || 1;
        partMeshGroup.scale.set(partScale, partScale, partScale);
        partMeshGroup.rotation.y += (part.rotation || 0) * (Math.PI / 180);
        if (part.flipped) {
            partMeshGroup.scale.x *= -1;
        }

        group.add(partMeshGroup);
    });

    return group;
}

// Shared Three.js Stage Builder & Smoke Updater
function createThreeStageContext(targetState, container, options) {
    if (typeof THREE === 'undefined') return null;
    if (!targetState.clock) targetState.clock = new THREE.Clock();

    if (targetState.renderer) {
        cancelAnimationFrame(targetState.animationId);
        if (targetState.renderer.domElement && targetState.renderer.domElement.parentNode === container) {
            container.removeChild(targetState.renderer.domElement);
        }
        targetState.renderer.dispose();
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(options.bgColor);
    scene.fog = new THREE.FogExp2(options.bgColor, options.fogDensity);

    const w = container.clientWidth || options.fallbackW;
    const h = container.clientHeight || options.fallbackH;

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.set(options.camX, options.camY, options.camZ);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(w, h);
    if (options.enableShadow) {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    }
    container.appendChild(renderer.domElement);

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI - 0.05;
    controls.minDistance = options.minDistance;
    controls.maxDistance = options.maxDistance;
    if (options.autoRotate) {
        controls.autoRotate = true;
        controls.autoRotateSpeed = options.autoRotateSpeed || 3.5;
    }

    const smokeGroup = new THREE.Group();
    scene.add(smokeGroup);

    targetState.scene = scene;
    targetState.camera = camera;
    targetState.renderer = renderer;
    targetState.controls = controls;
    targetState.smokeSystem = smokeGroup;

    return { scene, camera, renderer, controls };
}

function updateSmokeParticles(smokeParticles, dt) {
    smokeParticles.forEach(p => {
        p.userData.life += dt;
        if (p.userData.life >= p.userData.maxLife) {
            p.userData.life = 0;
            p.position.set(p.userData.exhaustX, p.userData.exhaustY, p.userData.exhaustZ);
            p.material.opacity = 0.0;
        } else {
            p.position.x += p.userData.speedX * dt;
            p.position.y += p.userData.speedY * dt;
            p.position.z += p.userData.speedZ * dt;
            const ratio = p.userData.life / p.userData.maxLife;
            p.material.opacity = (1.0 - ratio) * 0.42;
            p.scale.setScalar(1.0 + ratio * 2.5);
        }
    });
}

let studioResizeBound = false;
let studioDndBound = false;

// 3D Studio Setup
function init3DStudio() {
    const container = document.getElementById('car-canvas-stage');
    if (!container) return;

    const stageCtx = createThreeStageContext(studio3D, container, {
        bgColor: 0x06080d,
        fogDensity: 0.06,
        fallbackW: 600,
        fallbackH: 300,
        camX: 5.5,
        camY: 2.5,
        camZ: 7.0,
        enableShadow: true,
        minDistance: 3.2,
        maxDistance: 12
    });
    if (!stageCtx) return;
    const { scene, camera, renderer, controls } = stageCtx;

    if (!studioResizeBound) {
        studioResizeBound = true;
        window.addEventListener('resize', () => {
            const c = document.getElementById('car-canvas-stage');
            if (!c || !studio3D.renderer || !studio3D.camera) return;
            const newW = c.clientWidth;
            const newH = c.clientHeight;
            if (newW && newH) {
                studio3D.camera.aspect = newW / newH;
                studio3D.camera.updateProjectionMatrix();
                studio3D.renderer.setSize(newW, newH);
            }
        });
    }

    if (!studioDndBound) {
        studioDndBound = true;
        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
            container.classList.add('drag-over');
        });
        container.addEventListener('dragleave', () => {
            container.classList.remove('drag-over');
        });
        container.addEventListener('drop', (e) => {
            e.preventDefault();
            container.classList.remove('drag-over');
            try {
                const dataStr = e.dataTransfer.getData('application/json');
                if (dataStr) {
                    const part = JSON.parse(dataStr);
                    if (previewOriginalParts !== null) cancelLivePartPreview(true);
                    buyAndInstallPart(part);
                }
            } catch (err) {
                console.error("Drop error:", err);
            }
        });
    }

    // Premium Studio Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambient);
    const mainLight = new THREE.DirectionalLight(0xffffff, 0.85);
    mainLight.position.set(4, 8, 5);
    mainLight.castShadow = true;
    scene.add(mainLight);
    const fillLight = new THREE.DirectionalLight(0x00ffdd, 0.45);
    fillLight.position.set(-6, 4, -5);
    scene.add(fillLight);
    const rimLight = new THREE.SpotLight(0xffffff, 0.75, 12, Math.PI / 6, 0.4, 1);
    rimLight.position.set(0, 6, 0);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(22, 22, 0x00ffcc, 0x1a2335);
    scene.add(grid);

    function animate() {
        studio3D.animationId = requestAnimationFrame(animate);
        const dt = studio3D.clock.getDelta();
        const elapsed = studio3D.clock.getElapsedTime();

        if (studio3D.carGroup) {
            studio3D.carGroup.position.y = Math.sin(elapsed * 1.5) * 0.04;
            const sirenLight = studio3D.carGroup.getObjectByProperty('type', 'PointLight');
            if (sirenLight) sirenLight.intensity = Math.sin(elapsed * 10) > 0 ? 3.0 : 0.0;
        }
        updateSmokeParticles(studio3D.smokeParticles, dt);

        controls.update();
        renderer.render(scene, camera);
    }
    animate();
}

function dispose3DObject(obj) {
    if (!obj) return;
    obj.traverse(child => {
        if (child.isMesh) {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
                if (Array.isArray(child.material)) {
                    child.material.forEach(mat => mat.dispose());
                } else {
                    child.material.dispose();
                }
            }
        }
    });
}

function updateStudio3DModel() {
    if (!studio3D.scene) init3DStudio();
    if (!studio3D.scene || typeof THREE === 'undefined') return;
    
    if (studio3D.carGroup) {
        dispose3DObject(studio3D.carGroup);
        studio3D.scene.remove(studio3D.carGroup);
    }

    studio3D.wheels = [];
    studio3D.smokeParticles = [];
    if (studio3D.smokeSystem) {
        dispose3DObject(studio3D.smokeSystem);
        studio3D.smokeSystem.clear();
    }

    studio3D.carGroup = create3DCarGroup(
        currentChassis, 
        carColor, 
        placedParts, 
        studio3D.wheels, 
        studio3D.smokeParticles, 
        studio3D.smokeSystem
    );
    studio3D.scene.add(studio3D.carGroup);

    carRotX = 0;
    carRotY = 0;
}

// Showroom WebGL 3D (Negotiation Screen)
function initShowroom3D() {
    const container = document.getElementById('showroom-car-target');
    if (!container) return;
    viewInteriorActive = false;

    const stageCtx = createThreeStageContext(showroom3D, container, {
        bgColor: 0x020306,
        fogDensity: 0.05,
        fallbackW: 500,
        fallbackH: 250,
        camX: 6.2,
        camY: 2.2,
        camZ: 6.5,
        enableShadow: false,
        minDistance: 3.5,
        maxDistance: 10,
        autoRotate: true,
        autoRotateSpeed: 3.5
    });
    if (!stageCtx) return;
    const { scene, camera, renderer, controls } = stageCtx;

    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambient);
    const topSpot = new THREE.SpotLight(0xffffff, 1.8, 15, Math.PI / 4, 0.5, 1);
    topSpot.position.set(0, 7, 0);
    scene.add(topSpot);
    const backAccent = new THREE.DirectionalLight(0xff4c00, 0.65);
    backAccent.position.set(6, 3, 4);
    scene.add(backAccent);

    const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(2.7, 2.9, 0.22, 32),
        new THREE.MeshStandardMaterial({ color: 0x111116, roughness: 0.35, metalness: 0.8 })
    );
    pedestal.position.y = -0.11;
    scene.add(pedestal);

    function animate() {
        showroom3D.animationId = requestAnimationFrame(animate);
        const dt = showroom3D.clock.getDelta();

        showroom3D.wheels.forEach(w => {
            w.rotation.z -= 4.0 * dt;
        });
        updateSmokeParticles(showroom3D.smokeParticles, dt);

        controls.update();
        renderer.render(scene, camera);
    }
    animate();
}

function updateShowroom3DModel(chassis, color, parts) {
    if (!showroom3D.scene) initShowroom3D();
    if (!showroom3D.scene || typeof THREE === 'undefined') return;
    
    if (showroom3D.carGroup) {
        dispose3DObject(showroom3D.carGroup);
        showroom3D.scene.remove(showroom3D.carGroup);
    }

    showroom3D.wheels = [];
    showroom3D.smokeParticles = [];
    if (showroom3D.smokeSystem) {
        dispose3DObject(showroom3D.smokeSystem);
        showroom3D.smokeSystem.clear();
    }

    showroom3D.carGroup = create3DCarGroup(
        chassis, 
        color, 
        parts, 
        showroom3D.wheels, 
        showroom3D.smokeParticles, 
        showroom3D.smokeSystem
    );
    showroom3D.scene.add(showroom3D.carGroup);
}

// --- ROTATION STATE ---
let carRotX = 0;
let carRotY = 0;

function applyCanvasRotation() {
    if (studio3D.carGroup) {
        studio3D.carGroup.rotation.x = carRotX * (Math.PI / 180);
        studio3D.carGroup.rotation.y = carRotY * (Math.PI / 180);
    }
}

function resetCanvasRotation() {
    carRotX = 0;
    carRotY = 0;
    applyCanvasRotation();
    if (studio3D.controls) {
        studio3D.controls.reset();
    }
}

// --- TOOLTIP SYSTEM ---
let tooltipTimer = null;
function getTooltip() { return document.getElementById('component-tooltip'); }

function showTooltip(part, x, y) {
    const tooltip = getTooltip();
    if (!tooltip) return;
    tooltip.querySelector('.tooltip-name').innerText = part.name;
    tooltip.querySelector('.tooltip-desc').innerText = part.desc;
    tooltip.querySelector('.tooltip-price').innerText = `💰 ${formatCash(part.price)}`;

    const statsEl = tooltip.querySelector('.tooltip-stats');
    statsEl.innerHTML = '';
    const statNames = { 
        speed: '⚡ Speed', 
        accel: '🏎 Accel', 
        eco: currentLang === 'id' ? '🌿 Ramah Lingkungan' : '🌿 Eco-Friendly', 
        flex: currentLang === 'id' ? '😎 Flex' : '😎 Flex', 
        defense: currentLang === 'id' ? '🛡 Ketahanan Tabrakan' : '🛡 Crash Defense' 
    };
    Object.entries(part.effect).forEach(([key, val]) => {
        if (val === 0) return;
        const row = document.createElement('div');
        row.className = 'tooltip-stat-row';
        const prefix = val > 0 ? '+' : '';
        const cls = val > 0 ? 'positive' : val < 0 ? 'negative' : 'neutral';
        const unit = key === 'speed' ? ' km/h' : (key === 'accel' ? 's' : '%');
        row.innerHTML = `<span class="tooltip-stat-label">${statNames[key] || key}</span><span class="tooltip-stat-val ${cls}">${prefix}${val}${unit}</span>`;
        statsEl.appendChild(row);
    });

    tooltip.classList.remove('hidden');
    positionTooltip(x, y);
}

function positionTooltip(x, y) {
    const tooltip = getTooltip();
    if (!tooltip) return;
    const tw = tooltip.offsetWidth || 250;
    const th = tooltip.offsetHeight || 180;
    let left = x + 14;
    let top = y + 14;
    if (left + tw > window.innerWidth - 10) left = x - tw - 14;
    if (top + th > window.innerHeight - 10) top = y - th - 14;
    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
}

function hideTooltip() {
    const tooltip = getTooltip();
    if (tooltip) tooltip.classList.add('hidden');
    if (tooltipTimer) { clearTimeout(tooltipTimer); tooltipTimer = null; }
}

function attachPartTooltip(cardEl, part) {
    cardEl.addEventListener('mousemove', (e) => {
        const tt = getTooltip();
        if (tt && !tt.classList.contains('hidden')) {
            positionTooltip(e.clientX, e.clientY);
        }
    });
    cardEl.addEventListener('mouseenter', (e) => {
        if (tooltipTimer) clearTimeout(tooltipTimer);
        tooltipTimer = setTimeout(() => {
            showTooltip(part, e.clientX, e.clientY);
        }, 1500);
    });
    cardEl.addEventListener('mouseleave', () => {
        hideTooltip();
    });
    cardEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        showTooltip(part, e.clientX, e.clientY);
    });
}

document.addEventListener('click', (e) => {
    const tt = getTooltip();
    if (tt && !tt.classList.contains('hidden')) {
        hideTooltip();
    }
});

// --- DOM ELEMENTS ---

// Dashboard Elements
const hudCash = document.getElementById('hud-cash');
const hudRankLabel = document.getElementById('hud-rank-label');
const hudStarsContainer = document.getElementById('hud-stars-container');
const hudStreak = document.getElementById('hud-streak');
const marketEventText = document.getElementById('market-event-text');
const placementCard = document.getElementById('placement-card');
const placementStatusText = document.getElementById('placement-status-text');

// Slots
const slotCards = [
    document.getElementById('slot-1'),
    document.getElementById('slot-2'),
    document.getElementById('slot-3')
];

// Special Order Panel
const specialOrderCard = document.getElementById('special-order-card');
const orderBuyerName = document.getElementById('order-buyer-name');
const orderTimeLeft = document.getElementById('order-time-left');
const orderRequirementText = document.getElementById('order-requirement-text');
const orderRewardCash = document.getElementById('order-reward-cash');
const btnAcceptOrder = document.getElementById('btn-accept-order');

// Catalog Modal
const dealerModal = document.getElementById('dealer-modal');
const categoryTabs = document.getElementById('category-tabs');
const carCatalogGrid = document.getElementById('car-catalog-grid');
const dealerSearch = document.getElementById('dealer-search');
const filterBtns = document.querySelectorAll('.filter-btn');

// Studio Screen Elements
const studioCashVal = document.getElementById('studio-cash-val');
const activeSlotName = document.getElementById('active-slot-name');
const studioCarModelName = document.getElementById('studio-car-model-name');
const partsDrawer = document.querySelector('.parts-drawer');
const tabButtons = document.querySelectorAll('.tab-btn');
const colorSwatches = document.querySelectorAll('.color-swatch');
const specPrice = document.getElementById('spec-price');
const statSpeed = document.getElementById('stat-speed');
const statAccel = document.getElementById('stat-accel');
const statEco = document.getElementById('stat-eco');
const statFlex = document.getElementById('stat-flex');
const statDefense = document.getElementById('stat-defense');
const fillSpeed = document.getElementById('fill-speed');
const fillAccel = document.getElementById('fill-accel');
const fillEco = document.getElementById('fill-eco');
const fillFlex = document.getElementById('fill-flex');
const fillDefense = document.getElementById('fill-defense');
const productReview = document.getElementById('product-review');
const transformPanel = document.getElementById('transform-panel');

// Showcase & Terminal Split elements
const showroomCarTarget = document.getElementById('showroom-car-target');
const showroomCarTitle = document.getElementById('showroom-car-title');
const showroomCarSpecs = document.getElementById('showroom-car-specs');
const terminalConsole = document.getElementById('terminal-console-output');
const terminalCliInput = document.getElementById('terminal-cli-input');

// --- SHARED ACCESSIBILITY, SECURITY & STATS HELPERS ---
const SAVE_SCHEMA_VERSION = 1;
const MAX_URL_SAVE_LENGTH = 250000;
const VALID_AVATAR_DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i;

function isValidAvatarDataUrl(url) {
    return typeof url === 'string' && VALID_AVATAR_DATA_URL_RE.test(url.trim());
}

function encodeSaveBase64(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
}

function decodeSaveBase64(str) {
    const bin = atob(str);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
}

function validateSavePayload(parsed) {
    if (!parsed || typeof parsed !== 'object') return false;
    const { account, game } = parsed;
    if (!account || typeof account !== 'object' || typeof account.username !== 'string' || typeof account.studioName !== 'string') return false;
    if (!account.username.trim() || !account.studioName.trim()) return false;
    if (account.lang !== undefined && account.lang !== 'id' && account.lang !== 'en') return false;
    if (account.avatar && account.avatar.dataUrl && !isValidAvatarDataUrl(account.avatar.dataUrl)) {
        // Strip unsafe non-PNG/JPEG/WebP or external URLs rather than rejecting whole save
        account.avatar.dataUrl = null;
        if (account.avatar.mode === 'upload') account.avatar.mode = '3d';
    }
    if (!validateGameState(game)) return false;
    return true;
}

function validateGameState(game) {
    if (!game || typeof game !== 'object') return false;
    if (typeof game.cash !== 'number' || !Number.isFinite(game.cash) || game.cash < 0) return false;
    if (typeof game.rank !== 'number' || game.rank < 0 || game.rank > 6) return false;
    if (typeof game.stars !== 'number' || game.stars < 0 || game.stars > 10) return false;
    if (!Array.isArray(game.slots) || game.slots.length !== 3) return false;
    for (const s of game.slots) {
        if (!s || typeof s !== 'object' || typeof s.occupied !== 'boolean') return false;
        if (s.occupied) {
            if (!s.car || typeof s.car !== 'object' || typeof s.car.carId !== 'string' || !Array.isArray(s.car.parts)) return false;
        }
    }
    return true;
}

function computeVehicleStats(carModel, parts = []) {
    if (!carModel || !carModel.stats) {
        return { speed: 200, accel: 6.0, eco: 50, flex: 20, defense: 50 };
    }
    let { speed, accel, eco, flex, defense } = carModel.stats;
    parts.forEach(p => {
        if (!p || !p.effect) return;
        speed += p.effect.speed || 0;
        accel += p.effect.accel || 0;
        eco += p.effect.eco || 0;
        flex += p.effect.flex || 0;
        defense += p.effect.defense || 0;
    });
    return {
        speed: Math.max(40, Math.min(650, speed)),
        accel: Math.max(0.6, Math.min(25.0, accel)),
        eco: Math.max(0, Math.min(100, eco)),
        flex: Math.max(0, Math.min(100, flex)),
        defense: Math.max(0, Math.min(100, defense))
    };
}

// Accessible modal stack (Escape close, focus trap, focus return)
const modalStack = [];

function openAccessibleModal(modalEl, initialFocusSelector, onEscapeClose) {
    if (!modalEl) return;
    const prevFocus = document.activeElement;
    modalEl.classList.remove('hidden');
    modalStack.push({ modalEl, prevFocus, onEscapeClose });
    const target = (initialFocusSelector && modalEl.querySelector(initialFocusSelector))
        || modalEl.querySelector('button, input, textarea, [tabindex]:not([tabindex="-1"])');
    if (target) setTimeout(() => target.focus(), 0);
}

function closeAccessibleModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.add('hidden');
    const idx = modalStack.findIndex(m => m.modalEl === modalEl);
    if (idx !== -1) {
        const [{ prevFocus }] = modalStack.splice(idx, 1);
        if (prevFocus && typeof prevFocus.focus === 'function' && document.contains(prevFocus)) {
            prevFocus.focus();
        }
    }
}

document.addEventListener('keydown', (e) => {
    if (modalStack.length === 0) return;
    const top = modalStack[modalStack.length - 1];
    if (top.modalEl.classList.contains('hidden')) return;

    if (e.key === 'Escape') {
        e.preventDefault();
        if (typeof top.onEscapeClose === 'function') top.onEscapeClose();
        else closeAccessibleModal(top.modalEl);
        return;
    }

    if (e.key === 'Tab') {
        const focusables = Array.from(top.modalEl.querySelectorAll(
            'button:not([disabled]):not(.hidden), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )).filter(el => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }
});

// --- INITIALIZATION ---
window.addEventListener('DOMContentLoaded', () => {
    try {
        // Handle explicit URL ?save= import safely with validation & user confirmation
        const urlParams = new URLSearchParams(window.location.search);
        const urlSaveData = urlParams.get('save');
        if (urlSaveData) {
            window.history.replaceState({}, document.title, window.location.pathname);
            try {
                if (urlSaveData.length > MAX_URL_SAVE_LENGTH) {
                    throw new Error('Save payload exceeds maximum size.');
                }
                const parsed = decodeSaveBase64(urlSaveData);
                if (!validateSavePayload(parsed)) {
                    throw new Error('Invalid save schema.');
                }
                const existingAcc = localStorage.getItem('car_lab_account');
                const existingSave = localStorage.getItem('keep_notes_car_lab_save');
                const shouldImport = !existingAcc || confirm(
                    currentLang === 'id'
                        ? `Tautan ini berisi data save untuk "${parsed.account.username}" (${parsed.account.studioName}). Timpa progres lokal Anda saat ini?`
                        : `This link contains save data for "${parsed.account.username}" (${parsed.account.studioName}). Overwrite your current local progress?`
                );
                if (shouldImport) {
                    if (existingAcc || existingSave) {
                        localStorage.setItem('car_lab_save_backup', JSON.stringify({
                            account: existingAcc ? JSON.parse(existingAcc) : null,
                            game: existingSave ? JSON.parse(existingSave) : null
                        }));
                    }
                    localStorage.setItem('car_lab_account', JSON.stringify(parsed.account));
                    localStorage.setItem('keep_notes_car_lab_save', JSON.stringify(parsed.game));
                    alert(currentLang === 'id' ? "✅ Akun & progres game berhasil diimpor dari tautan!" : "✅ Account & game progress imported from link!");
                }
            } catch (e) {
                console.error("Gagal memuat URL sync:", e);
                alert(currentLang === 'id' ? "⚠️ Tautan save tidak valid atau rusak dan diabaikan." : "⚠️ Save link is invalid or corrupted and was ignored.");
            }
        }

        setupGlobalEventListeners();
        // Check for existing account
        const saved = localStorage.getItem('car_lab_account');
        if (saved) {
            try {
                const parsedAcc = JSON.parse(saved);
                if (parsedAcc && typeof parsedAcc.username === 'string' && typeof parsedAcc.studioName === 'string') {
                    accountData = parsedAcc;
                    currentLang = (accountData.lang === 'en') ? 'en' : 'id';
                    startGame();
                } else {
                    showIntroScreen();
                }
            } catch (e) {
                showIntroScreen();
            }
        } else {
            showIntroScreen();
        }
    } catch (err) {
        console.error("Error in DOMContentLoaded:", err);
        alert(currentLang === 'id' ? "Terjadi kesalahan saat memuat aplikasi. Coba segarkan halaman." : "An error occurred loading the app. Please refresh.");
    }
});

function showIntroScreen() {
    document.getElementById('intro-screen').classList.add('active');
    document.getElementById('dashboard-screen').classList.remove('active');
}

// Save and Load logic (LocalStorage Persistence — never auto-dumps save to URL)
function saveGameData() {
    try {
        localStorage.setItem('keep_notes_car_lab_save', JSON.stringify(gameState));
    } catch (e) {
        console.error("Gagal menyimpan ke localStorage:", e);
    }
}

function exportSaveShareLink() {
    const warnMsg = currentLang === 'id'
        ? 'Tautan ini berisi seluruh data save Anda (profil, kas, rank, dan foto avatar unggahan). Siapa pun yang menerima tautan ini dapat melihat isinya. Lanjutkan buat tautan?'
        : 'This link encodes your entire save (profile, cash, rank, and uploaded avatar). Anyone with the link can inspect it. Continue creating link?';
    if (!confirm(warnMsg)) return;
    try {
        const combined = {
            v: SAVE_SCHEMA_VERSION,
            account: JSON.parse(localStorage.getItem('car_lab_account') || '{}'),
            game: gameState
        };
        const encoded = encodeSaveBase64(combined);
        const shareUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + "?save=" + encodeURIComponent(encoded);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareUrl).then(() => {
                alert(currentLang === 'id' ? '✅ Tautan save disalin ke clipboard!' : '✅ Save link copied to clipboard!');
            }).catch(() => {
                prompt(currentLang === 'id' ? 'Salin tautan save Anda:' : 'Copy your save link:', shareUrl);
            });
        } else {
            prompt(currentLang === 'id' ? 'Salin tautan save Anda:' : 'Copy your save link:', shareUrl);
        }
    } catch (e) {
        console.error("Gagal mengekspor save:", e);
        alert(currentLang === 'id' ? 'Gagal membuat tautan save.' : 'Failed to create save link.');
    }
}

function loadGameData() {
    const saved = localStorage.getItem('keep_notes_car_lab_save');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (!validateGameState(parsed)) {
                console.warn("Save data malformed, mempertahankan state default.");
                return;
            }
            gameState = parsed;
            const minExpected = (currentLang === 'id') ? CONFIG.STARTING_CASH_IDR / 10 : CONFIG.STARTING_CASH_USD / 10;
            if (!gameState.cash || gameState.cash < minExpected) {
                gameState.cash = getStartingCash();
            }
            if (!gameState.winStreak) gameState.winStreak = 0;
            if (!gameState.loseStreak) gameState.loseStreak = 0;
            if (!gameState.totalSales) gameState.totalSales = 0;
            if (!gameState.buyerTrust || typeof gameState.buyerTrust !== 'object') gameState.buyerTrust = {};
            if (!gameState.partsInventory || typeof gameState.partsInventory !== 'object' || Array.isArray(gameState.partsInventory)) {
                gameState.partsInventory = {};
            } else {
                const sanitizedInv = {};
                Object.entries(gameState.partsInventory).forEach(([pid, qty]) => {
                    const count = Math.floor(Number(qty));
                    if (pid && Number.isFinite(count) && count > 0) sanitizedInv[pid] = count;
                });
                gameState.partsInventory = sanitizedInv;
            }
            if (gameState.onboardingDismissed === undefined) gameState.onboardingDismissed = false;
            if (gameState.inPlacement === undefined) gameState.inPlacement = false;
            if (gameState.placementProgress === undefined) gameState.placementProgress = 0;
            if (!gameState.placementStreak) gameState.placementStreak = [];
            if (!Array.isArray(gameState.placementBuyers)) gameState.placementBuyers = [];
            if (gameState.inPlacement && gameState.placementProgress > 0 && gameState.placementBuyers.length === 0 && typeof AI_BUYERS !== 'undefined') {
                gameState.placementBuyers = AI_BUYERS.slice(0, Math.min(gameState.placementProgress, AI_BUYERS.length)).map(b => b.id);
            }
            if (gameState.inPlacement) {
                gameState.placementProgress = gameState.placementBuyers.length;
            }
        } catch (err) {
            console.error("Gagal load save game, mereset data...", err);
        }
    }
}

// HUD Rendering
function updateHUD() {
    hudCash.innerText = `${formatCash(gameState.cash)}`;
    const rankInfo = RANKS[gameState.rank];
    hudRankLabel.innerText = `RANK: ${rankInfo.name.toUpperCase()}`;
    
    // Star rendering (10 stars maximum)
    hudStarsContainer.innerHTML = '';
    
    if (gameState.rank === 6) {
        for (let i = 0; i < CONFIG.MAX_STARS; i++) {
            const star = document.createElement('div');
            star.className = 'star-dot filled';
            hudStarsContainer.appendChild(star);
        }
    } else if (gameState.inPlacement) {
        for (let i = 0; i < CONFIG.PLACEMENT_STEPS; i++) {
            const star = document.createElement('div');
            star.className = 'star-dot';
            if (i < gameState.placementProgress) {
                star.classList.add('filled', 'mythic-placement');
            }
            hudStarsContainer.appendChild(star);
        }
    } else {
        for (let i = 0; i < CONFIG.MAX_STARS; i++) {
            const star = document.createElement('div');
            star.className = 'star-dot';
            if (i < gameState.stars) {
                star.classList.add('filled');
            }
            hudStarsContainer.appendChild(star);
        }
    }
    
    // Render Reputation Percentage
    const repPercentEl = document.getElementById('hud-reputation-percent');
    if (repPercentEl) {
        let percentVal = 0;
        if (gameState.rank === 6) {
            percentVal = 100;
        } else if (gameState.inPlacement) {
            percentVal = Math.round((gameState.placementProgress / CONFIG.PLACEMENT_STEPS) * 100);
        } else {
            percentVal = Math.round((gameState.stars / CONFIG.MAX_STARS) * 100);
        }
        repPercentEl.innerText = `${percentVal}%`;
    }
    
    hudStreak.innerText = `${gameState.winStreak} 🔥`;
    
    // Mythic Placement Board rendering
    if (gameState.inPlacement) {
        placementCard.classList.remove('hidden');
        for (let i = 0; i < CONFIG.PLACEMENT_STEPS; i++) {
            const stepDot = document.getElementById(`pstep-${i}`);
            stepDot.className = 'placement-step';
            if (i < gameState.placementProgress) {
                stepDot.classList.add('completed');
            } else if (i === gameState.placementProgress) {
                stepDot.style.borderColor = 'var(--orange)';
            }
        }
        placementStatusText.innerText = `Lolos ${gameState.placementProgress} dari ${CONFIG.PLACEMENT_STEPS} Buyer berturut-turut!`;
    } else {
        placementCard.classList.add('hidden');
    }

    renderOnboardingChecklist();
    syncHUDAvatarDisplay();
    checkBankruptcy();
}

function renderOnboardingChecklist() {
    const card = document.getElementById('onboarding-checklist');
    if (!card) return;
    const isCompletedFirstSale = (gameState.totalSales || 0) > 0 || gameState.stars > 0 || gameState.rank > 0;
    if (gameState.onboardingDismissed || isCompletedFirstSale) {
        card.classList.add('hidden');
        return;
    }
    card.classList.remove('hidden');
    const hasChassis = gameState.slots.some(s => s.occupied);
    const hasThreeParts = gameState.slots.some(s => s.occupied && s.car && Array.isArray(s.car.parts) && s.car.parts.length >= 3);

    const stepStates = [
        ['#onboard-step-1', hasChassis, currentLang === 'id' ? '1. Klik slot kosong & beli sasis' : '1. Click an empty slot & buy chassis'],
        ['#onboard-step-2', hasThreeParts, currentLang === 'id' ? '2. Pasang min. 3 komponen di Studio' : '2. Install min. 3 parts in Studio'],
        ['#onboard-step-3', isCompletedFirstSale, currentLang === 'id' ? '3. Luncurkan & selesaikan negosiasi' : '3. Launch & complete negotiation']
    ];
    stepStates.forEach(([sel, done, label]) => {
        const el = document.querySelector(sel);
        if (!el) return;
        el.classList.toggle('done', done);
        const icon = el.querySelector('i');
        if (icon) icon.className = done ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle';
        const span = el.querySelector('span');
        if (span) span.innerText = label;
    });
}


function checkBankruptcy() {
    const hasAssets = gameState.slots.some(s => s.occupied);
    const threshold = getBankruptcyThreshold();
    if (gameState.cash < threshold && !hasAssets) {
        // Trigger Bankruptcy
        gameState.cash = getBankruptcyBailout();
        
        // Stars penalty
        if (gameState.rank > 0) {
            if (gameState.stars >= 2) {
                gameState.stars -= 2;
            } else {
                gameState.rank = Math.max(0, gameState.rank - 1);
                gameState.stars = 8;
            }
        } else {
            gameState.stars = 0;
        }
        
        gameState.winStreak = 0;
        gameState.loseStreak = 0;
        gameState.inPlacement = false;
        
        alert(currentLang === "id" ? `Kebangkrutan! Modal Anda habis. Anda menerima bantuan talangan darurat sebesar ${formatCash(getBankruptcyBailout())} namun reputasi Anda dipotong (-2 Bintang).` : `Bankruptcy! Your funds ran out. You received an emergency bailout of ${formatCash(getBankruptcyBailout())} but lost 2 Reputation Stars.`);
        saveGameData();
        updateHUD();
    }
}

// Workspace Slot Renderer
function renderDashboardSlots() {
    gameState.slots.forEach((slot, index) => {
        const card = slotCards[index];
        const emptyView = card.querySelector('.slot-content-empty');
        const activeView = card.querySelector('.slot-content-active');
        
        if (slot.occupied) {
            card.classList.remove('empty');
            card.removeAttribute('tabindex');
            card.removeAttribute('role');
            emptyView.classList.add('hidden');
            activeView.classList.remove('hidden');
            
            // Populate active details
            const carModel = CARS_CATALOG.find(c => c.id === slot.car.carId);
            activeView.querySelector('.slot-car-name').innerText = carModel ? carModel.name : (slot.car.carName || 'Mobil');
            const partsCount = Array.isArray(slot.car.parts) ? slot.car.parts.length : 0;
            activeView.querySelector('.slot-parts-count').innerText = partsCount;
            activeView.querySelector('.slot-invest').innerText = `${formatCash(slot.car.investment)}`;

            // Show minimum 3 components requirement upfront before user clicks Sell
            const minHintEl = activeView.querySelector('.slot-min-parts-hint');
            if (minHintEl) {
                if (partsCount < 3) {
                    minHintEl.classList.remove('ready');
                    minHintEl.innerText = currentLang === 'id'
                        ? `⚠️ Butuh min. 3 komponen untuk dijual (${partsCount}/3)`
                        : `⚠️ Needs min. 3 parts to sell (${partsCount}/3)`;
                } else {
                    minHintEl.classList.add('ready');
                    minHintEl.innerText = currentLang === 'id'
                        ? `✅ Siap diluncurkan (${partsCount} komponen)`
                        : `✅ Ready to launch (${partsCount} parts)`;
                }
            }
            
            // Preview: Menggunakan foto asli mobil yang dipilih saat beli di katalog
            const previewWrap = activeView.querySelector('.slot-car-preview');
            const photoUrl = carModel && (typeof CAR_PHOTOS !== 'undefined') && CAR_PHOTOS[carModel.name];
            if (photoUrl) {
                const fallbackSvg = CHASSIS_SVG[carModel.baseChassis] || '';
                const img = document.createElement('img');
                img.className = 'slot-car-photo-preview';
                img.src = photoUrl;
                img.alt = carModel.name;
                img.loading = 'lazy';
                img.onerror = function() { previewWrap.innerHTML = fallbackSvg; };
                previewWrap.innerHTML = '';
                previewWrap.appendChild(img);
            } else if (carModel) {
                const svgContent = CHASSIS_SVG[carModel.baseChassis];
                let gradCol1 = null, gradCol2 = null;
                if (slot.car.color && slot.car.color.startsWith('custom-grad:')) {
                    const parts = slot.car.color.split(':');
                    gradCol1 = parts[1];
                    gradCol2 = parts[2];
                } else if (slot.car.color && slot.car.color.startsWith('gradient-') && GRADIENT_PALETTES[slot.car.color]) {
                    const pal = GRADIENT_PALETTES[slot.car.color];
                    gradCol1 = pal.col1;
                    gradCol2 = pal.col2;
                }

                if (gradCol1 && gradCol2) {
                    const gradId = `slot-grad-${index}`;
                    const gradDef = `<defs><linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${gradCol1}"/><stop offset="100%" stop-color="${gradCol2}"/></linearGradient></defs>`;
                    previewWrap.innerHTML = svgContent.replace(/<svg\s*([^>]*)>/i, `<svg $1>${gradDef}`);
                    const paintable = previewWrap.querySelectorAll('.car-paintable');
                    paintable.forEach(p => p.setAttribute('fill', `url(#${gradId})`));
                } else {
                    previewWrap.innerHTML = svgContent;
                    const paintable = previewWrap.querySelectorAll('.car-paintable');
                    paintable.forEach(p => p.setAttribute('fill', slot.car.color || '#ff0055'));
                }
            }
        } else {
            card.classList.add('empty');
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            emptyView.classList.remove('hidden');
            activeView.classList.add('hidden');
        }
    });
    renderOnboardingChecklist();
}

// --- GLOBAL TIMERS & EVENT TICKER ---

function startMarketEventsTicker() {
    const marketEvents = [
        { type: 'trend', catId: 'ev', label: 'TREN PASAR: Kesadaran lingkungan meningkat! Mobil EV laku +20% lebih mahal! 🔋' },
        { type: 'trend', catId: 'sports', label: 'TREN PASAR: Antusias balap jalanan meningkat! Mobil Sports laku +20%! 🏎️' },
        { type: 'trend', catId: 'offroad', label: 'TREN PASAR: Musim petualang gunung! Mobil Off-Road & 4x4 naik +20%! ⛰️' },
        { type: 'crash', catId: 'suv', label: 'KRISIS PASAR: Harga BBM naik drastis! Mobil SUV lesu, penawaran turun! 📉' },
        { type: 'crash', catId: 'hypercar', label: 'KRISIS PASAR: Pajak barang mewah meningkat! Hypercar lesu, penawaran turun! 📉' }
    ];
    
    function rollEvent() {
        if (gameState.isPaused) return; // Skip if paused
        const roll = Math.random();
        if (roll < 0.6) {
            const evt = marketEvents[Math.floor(Math.random() * marketEvents.length)];
            activeMarketEvent = evt;
            marketEventText.innerText = evt.label;
            marketEventText.style.color = evt.type === 'trend' ? 'var(--green)' : 'var(--red)';
        } else {
            activeMarketEvent = null;
            marketEventText.innerText = "Kondisi pasar stabil. Tren penjualan berjalan normal.";
            marketEventText.style.color = 'var(--text-secondary)';
        }
    }
    
    rollEvent();
    marketEventTimer = setInterval(rollEvent, 90000); // Roll market updates every 90 seconds
}

function showSpecialOrderNotification() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
        console.log("AudioContext blocked or not supported");
    }

    const banner = document.createElement('div');
    banner.className = 'special-order-toast';
    banner.setAttribute('role', 'status');
    banner.innerHTML = `
        <div class="special-order-toast-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div>
            <div class="special-order-toast-title">MISI KHUSUS MASUK!</div>
            <div class="special-order-toast-desc">Seorang klien mengirimkan pesanan spesifikasi khusus ke Terminal!</div>
        </div>
    `;
    document.body.appendChild(banner);

    setTimeout(() => { banner.classList.add('show'); }, 100);
    setTimeout(() => {
        banner.classList.remove('show');
        setTimeout(() => { banner.remove(); }, 600);
    }, CONFIG.BANNER_HIDE_DELAY + 700);
}

function pickChassisForPlacementBuyer(buyer) {
    const allowedTypes = ["sedan", "suv", "hatchback", "pickup", "sports"];
    const liked = allowedTypes.filter(t => buyer.likes && buyer.likes.includes(t));
    if (liked.length > 0) return liked[Math.floor(Math.random() * liked.length)];
    const safe = allowedTypes.filter(t => !buyer.hates || !buyer.hates.includes(t));
    const pool = safe.length > 0 ? safe : allowedTypes;
    return pool[Math.floor(Math.random() * pool.length)];
}

function enterMythicPlacementPhase() {
    gameState.inPlacement = true;
    gameState.placementProgress = 0;
    gameState.placementBuyers = [];
    if (gameState.activeOrder && !gameState.activeOrder.isPlacementMission) {
        if (gameState.orderTimerId) clearInterval(gameState.orderTimerId);
        gameState.activeOrder = null;
    }
    alert(currentLang === 'id'
        ? "🔥 ANDA MEMASUKI FASE MYTHIC PLACEMENT! Selesaikan misi khusus MYTHIC PLACEMENT untuk 7 buyer berbeda secara berturut-turut guna meraih gelar MYTHIC IMMORTAL!"
        : "🔥 YOU ENTERED MYTHIC PLACEMENT! Complete MYTHIC PLACEMENT special missions for 7 different buyers in a row to claim MYTHIC IMMORTAL!");
    dispatchMythicPlacementMissionIfReady();
}

function dispatchMythicPlacementMissionIfReady() {
    if (!gameState.inPlacement || gameState.rank >= 6) return false;
    // Mythic Placement ignores 'none' mission setting, but only dispatches when NOT paused
    if (gameState.isPaused) return false;
    if (gameState.activeOrder && gameState.activeOrder.isPlacementMission) return false;

    if (!Array.isArray(gameState.placementBuyers)) gameState.placementBuyers = [];
    const remainingBuyers = AI_BUYERS.filter(b => !gameState.placementBuyers.includes(b.id));
    if (remainingBuyers.length === 0) return false;

    const targetBuyer = remainingBuyers[0];
    const selectedType = pickChassisForPlacementBuyer(targetBuyer);
    const reqStat = targetBuyer.preferredStat || "speed";
    const targetStatVal = 50 + (gameState.rank * 8);
    const rewardCash = 30000 + (gameState.rank * 10000);

    if (gameState.orderTimerId) clearInterval(gameState.orderTimerId);
    gameState.activeOrder = {
        buyerId: targetBuyer.id,
        buyerName: targetBuyer.name,
        type: selectedType,
        stat: reqStat,
        targetVal: targetStatVal,
        reward: rewardCash,
        timeLeft: null,
        isPlacementMission: true,
        placementStep: gameState.placementBuyers.length + 1
    };

    saveGameData();
    renderSpecialOrder();
    showSpecialOrderNotification();
    return true;
}

function startSpecialOrderTriggers() {
    if (specialOrderTriggerTimer) clearInterval(specialOrderTriggerTimer);
    const freq = (gameState.missionFrequency || (accountData && accountData.missionFreq) || 'standard');

    function rollSpecialOrder() {
        if (gameState.isPaused) return; // Skip if paused
        // Mythic Placement always delivers its mission regardless of missionFrequency === 'none'
        if (gameState.inPlacement) {
            dispatchMythicPlacementMissionIfReady();
            return;
        }
        if (gameState.activeOrder) return; // Order is already active
        const curFreq = (gameState.missionFrequency || (accountData && accountData.missionFreq) || 'standard');
        if (curFreq === 'none') return;
        
        const chance = (curFreq === 'frequent') ? 0.75 : 0.35;
        if (Math.random() < chance && gameState.rank >= 2) {
            // Trigger new special order
            const randomBuyer = AI_BUYERS[Math.floor(Math.random() * AI_BUYERS.length)];
            const targetTypes = ["sedan", "suv", "hatchback", "pickup", "sports"];
            const selectedType = targetTypes[Math.floor(Math.random() * targetTypes.length)];
            const reqStatNames = ["speed", "eco", "defense", "flex"];
            const reqStat = reqStatNames[Math.floor(Math.random() * reqStatNames.length)];
            
            // Build targets based on Rank
            const targetStatVal = 50 + (gameState.rank * 8);
            const rewardCash = 30000 + (gameState.rank * 10000);
            
            gameState.activeOrder = {
                buyerId: randomBuyer.id,
                buyerName: randomBuyer.name,
                type: selectedType,
                stat: reqStat,
                targetVal: targetStatVal,
                reward: rewardCash,
                timeLeft: 300 // 5 minutes in seconds
            };
            
            renderSpecialOrder();
            showSpecialOrderNotification(); // Trigger alert banner sound
        }
    }
    
    const intervalMs = (freq === 'frequent') ? 30000 : 60000;
    specialOrderTriggerTimer = setInterval(rollSpecialOrder, intervalMs);
}

function renderSpecialOrder() {
    if (gameState.orderTimerId) {
        clearInterval(gameState.orderTimerId);
        gameState.orderTimerId = null;
    }
    if (gameState.activeOrder) {
        const isPlacement = Boolean(gameState.activeOrder.isPlacementMission || gameState.activeOrder.timeLeft === null);
        specialOrderCard.classList.remove('empty');
        specialOrderCard.classList.toggle('placement-mission', isPlacement);

        const badgeEl = specialOrderCard.querySelector('.order-alert-badge');
        if (badgeEl) {
            if (isPlacement) {
                const stepNum = gameState.activeOrder.placementStep || (gameState.placementBuyers ? gameState.placementBuyers.length + 1 : 1);
                badgeEl.innerHTML = `<i class="fa-solid fa-trophy"></i> MYTHIC PLACEMENT (${stepNum}/${CONFIG.PLACEMENT_STEPS})`;
            } else {
                const t = LANG[currentLang] || LANG.id;
                badgeEl.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${t.special_order_badge}`;
            }
        }

        orderBuyerName.innerText = gameState.activeOrder.buyerName;
        orderRewardCash.innerText = `${formatCash(gameState.activeOrder.reward)}`;
        
        const statLabelMap = { speed: "Top Speed (km/h)", eco: "Eco-Friendly", defense: "Crash Defense", flex: "Gaya Flex" };
        let reqText = currentLang === 'id'
            ? `Rakit mobil tipe sasis dasar ${gameState.activeOrder.type.toUpperCase()}`
            : `Build a ${gameState.activeOrder.type.toUpperCase()} base chassis`;
        if (gameState.activeOrder.stat === "speed") {
            reqText += currentLang === 'id'
                ? ` dengan Top Speed minimal ${gameState.activeOrder.targetVal + 100} km/h.`
                : ` with Top Speed at least ${gameState.activeOrder.targetVal + 100} km/h.`;
        } else {
            reqText += currentLang === 'id'
                ? ` dengan status ${statLabelMap[gameState.activeOrder.stat]} minimal ${gameState.activeOrder.targetVal}%.`
                : ` with ${statLabelMap[gameState.activeOrder.stat]} at least ${gameState.activeOrder.targetVal}%.`;
        }
        
        orderRequirementText.innerText = reqText;

        if (isPlacement) {
            orderTimeLeft.innerText = currentLang === 'id' ? 'Tanpa Batas Waktu' : 'No Time Limit';
        } else {
            updateOrderTimerDisplay();
            gameState.orderTimerId = setInterval(() => {
                if (gameState.isPaused) return; // Skip countdown if paused
                if (!gameState.activeOrder || gameState.activeOrder.timeLeft === null) return;
                
                gameState.activeOrder.timeLeft--;
                if (gameState.activeOrder.timeLeft <= 0) {
                    clearInterval(gameState.orderTimerId);
                    gameState.orderTimerId = null;
                    gameState.activeOrder = null;
                    specialOrderCard.classList.add('empty');
                    specialOrderCard.classList.remove('placement-mission');
                    alert(currentLang === 'id'
                        ? "Misi Khusus: Waktu habis! Klien membatalkan pesanan khusus mereka."
                        : "Special Mission: Time ran out! The client cancelled their special order.");
                } else {
                    updateOrderTimerDisplay();
                }
            }, 1000);
        }
    } else {
        specialOrderCard.classList.add('empty');
        specialOrderCard.classList.remove('placement-mission');
        const badgeEl = specialOrderCard.querySelector('.order-alert-badge');
        if (badgeEl) {
            const t = LANG[currentLang] || LANG.id;
            badgeEl.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${t.special_order_badge}`;
        }
    }
}

function updateOrderTimerDisplay() {
    const mins = Math.floor(gameState.activeOrder.timeLeft / 60);
    const secs = gameState.activeOrder.timeLeft % 60;
    orderTimeLeft.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// --- CATALOG DEALER LOGIC ---

function openDealerCatalog() {
    renderCategoryTabs();
    renderCatalogGrid("all");
    openAccessibleModal(dealerModal, '#dealer-search');
}

function renderCategoryTabs() {
    categoryTabs.innerHTML = '';
    
    // Add "Semua Jenis" link
    const allTab = document.createElement('button');
    allTab.className = 'category-tab-link active';
    allTab.dataset.cat = 'all';
    const allText = currentLang === 'id' ? 'Semua Jenis' : 'All Types';
    allTab.innerHTML = `<span>${allText}</span><span class="badge">${CARS_CATALOG.length}</span>`;
    allTab.addEventListener('click', () => {
        document.querySelectorAll('.category-tab-link').forEach(t => t.classList.remove('active'));
        allTab.classList.add('active');
        renderCatalogGrid("all");
    });
    categoryTabs.appendChild(allTab);
    
    VEHICLE_CATEGORIES.forEach(cat => {
        const count = CARS_CATALOG.filter(c => c.category === cat.id).length;
        const tab = document.createElement('button');
        tab.className = 'category-tab-link';
        tab.dataset.cat = cat.id;
        tab.innerHTML = `<span>${getCategoryName(cat.id)}</span><span class="badge">${count}</span>`;
        tab.addEventListener('click', () => {
            document.querySelectorAll('.category-tab-link').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderCatalogGrid(cat.id);
        });
        categoryTabs.appendChild(tab);
    });
}

function renderCatalogGrid(catFilter = "all", varFilter = "all", searchStr = "") {
    carCatalogGrid.innerHTML = '';
    
    let list = CARS_CATALOG;
    if (catFilter !== "all") {
        list = list.filter(c => c.category === catFilter);
    }
    if (varFilter !== "all") {
        list = list.filter(c => c.variant === varFilter);
    }
    if (searchStr.trim() !== "") {
        const s = searchStr.toLowerCase();
        list = list.filter(c => c.name.toLowerCase().includes(s) || c.categoryName.toLowerCase().includes(s));
    }
    
    if (list.length === 0) {
        carCatalogGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">Tidak ada mobil yang cocok dengan pencarian.</div>`;
        return;
    }
    
    list.forEach(car => {
        const card = document.createElement('div');
        card.className = 'catalog-car-card';
        card.tabIndex = 0;
        card.setAttribute('role', 'button');
        const photoUrl = (typeof CAR_PHOTOS !== 'undefined') && CAR_PHOTOS[car.name];
        const visualContent = photoUrl 
            ? `<div class="catalog-car-photo-wrap">
                   <img class="catalog-car-photo" src="${photoUrl}" alt="${car.name}" loading="lazy" />
               </div>`
            : `<div class="catalog-car-svg-wrap">
                   ${CHASSIS_SVG[car.baseChassis]}
               </div>`;

        card.innerHTML = `
            ${visualContent}
            <div class="catalog-car-info">
                <span class="category-label">${getCategoryName(car.category)}</span>
                <span class="tag ${car.colorClass}">${getVariantLabel(car.variant)}</span>
                <h4>${car.name}</h4>
                <p class="desc">${car.description}</p>
                <div class="catalog-price-row">
                    <span class="catalog-inv-badge">💰 ${formatCash(car.price)}</span>
                </div>
            </div>
        `;
        
        card.addEventListener('click', () => {
            openChassisPurchasePreview(car);
        });
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openChassisPurchasePreview(car);
            }
        });
        
        carCatalogGrid.appendChild(card);
    });
}

// Fullscreen-style Chassis Purchase Preview Modal
let pendingPurchaseCar = null;

function openChassisPurchasePreview(car) {
    pendingPurchaseCar = car;
    const modal = document.getElementById('chassis-preview-modal');
    if (!modal) {
        selectChassisForActiveSlot(car);
        return;
    }

    const photoUrl = (typeof CAR_PHOTOS !== 'undefined') && CAR_PHOTOS[car.name];
    const imgEl = document.getElementById('chassis-preview-img');
    if (photoUrl) {
        imgEl.src = photoUrl;
        imgEl.style.display = 'block';
    } else {
        imgEl.style.display = 'none';
    }

    document.getElementById('chassis-preview-cat').innerText = getCategoryName(car.category).toUpperCase();
    const tagEl = document.getElementById('chassis-preview-tag');
    tagEl.innerText = getVariantLabel(car.variant);
    tagEl.className = `tag ${car.colorClass}`;

    document.getElementById('chassis-preview-name').innerText = car.name;
    document.getElementById('chassis-preview-desc').innerText = car.description;

    // Chassis base specs
    const baseStats = car.stats || { speed: 180, accel: 8.5, eco: 50, flex: 10, defense: 40 };
    document.getElementById('chassis-preview-speed').innerText = `${baseStats.speed} km/h`;
    document.getElementById('chassis-preview-accel').innerText = `${baseStats.accel.toFixed(1)}s`;
    
    // Eco percentage & descriptor
    let previewEcoText = "Polutif";
    if (baseStats.eco > 80) previewEcoText = currentLang === 'id' ? 'Bebas Emisi (Hijau)' : 'Zero Emission';
    else if (baseStats.eco > 50) previewEcoText = currentLang === 'id' ? 'Standar Jalan' : 'Street Standard';
    else if (baseStats.eco > 25) previewEcoText = currentLang === 'id' ? 'Polutif' : 'Pollutive';
    else previewEcoText = currentLang === 'id' ? 'Bencana Lingkungan ⚠️' : 'Heavy Emission ⚠️';
    document.getElementById('chassis-preview-eco').innerText = `${baseStats.eco}% (${previewEcoText})`;

    // Flex percentage & descriptor
    let previewFlexText = "Biasa";
    if (baseStats.flex > 80) previewFlexText = currentLang === 'id' ? 'Pamer Maksimal 😎' : 'Maximum Flex 😎';
    else if (baseStats.flex > 50) previewFlexText = currentLang === 'id' ? 'Keren Gaul' : 'Very Cool';
    else if (baseStats.flex > 20) previewFlexText = currentLang === 'id' ? 'Lumayan' : 'Decent';
    else previewFlexText = currentLang === 'id' ? 'Biasa Saja' : 'Standard';
    document.getElementById('chassis-preview-flex').innerText = `${baseStats.flex}% (${previewFlexText})`;

    // Defense percentage & descriptor
    const previewDefEl = document.getElementById('chassis-preview-defense');
    if (previewDefEl) {
        let previewDefText = "Standar";
        if (baseStats.defense > 80) previewDefText = currentLang === 'id' ? 'Baja Lapis Militer 🛡️' : 'Military Grade 🛡️';
        else if (baseStats.defense > 50) previewDefText = currentLang === 'id' ? 'Sangat Kokoh' : 'Very Solid';
        else if (baseStats.defense > 30) previewDefText = currentLang === 'id' ? 'Standar Keamanan' : 'Standard Safety';
        else previewDefText = currentLang === 'id' ? 'Rentan ⚠️' : 'Fragile ⚠️';
        previewDefEl.innerText = `${baseStats.defense}% (${previewDefText})`;
    }

    document.getElementById('chassis-preview-price').innerText = `${formatCash(car.price)}`;
    document.getElementById('chassis-preview-wallet').innerText = `${formatCash(gameState.cash)}`;

    const btnConfirm = document.getElementById('btn-confirm-buy-chassis');
    btnConfirm.innerHTML = `<i class="fa-solid fa-cart-shopping"></i> ${currentLang === 'id' ? 'Beli Sasis Sekarang' : 'Buy Chassis Now'} (${formatCash(car.price)})`;

    openAccessibleModal(modal, '#btn-confirm-buy-chassis', closeChassisPurchasePreview);
}

function closeChassisPurchasePreview() {
    const modal = document.getElementById('chassis-preview-modal');
    if (modal) closeAccessibleModal(modal);
    pendingPurchaseCar = null;
}

function selectChassisForActiveSlot(carCatalogItem) {
    // Check if player has enough cash
    if (gameState.cash < carCatalogItem.price) {
        alert(`Uang kas tidak cukup! Kamu membutuhkan ${formatCash(carCatalogItem.price)}, saldo kamu saat ini ${formatCash(gameState.cash)}.`);
        return;
    }

    // Confirm logic if active slot has parts
    const currentSlot = gameState.slots[activeSlotIndex];
    if (currentSlot.occupied && currentSlot.car.parts.length > 0) {
        const sure = confirm(`Mengubah sasis di slot aktif akan menghapus ${currentSlot.car.parts.length} komponen terpasang. Investasi sebesar ${formatCash(currentSlot.car.investment)} akan HANGUS! Yakin?`);
        if (!sure) return;
    }
    
    // Deduct cash for car purchase
    gameState.cash -= carCatalogItem.price;

    // Setup workspace slot
    gameState.slots[activeSlotIndex] = {
        occupied: true,
        car: {
            carId: carCatalogItem.id,
            carName: carCatalogItem.name,
            color: '#ff0055', // default
            parts: [],
            investment: carCatalogItem.price
        }
    };
    
    saveGameData();
    closeChassisPurchasePreview();
    closeAccessibleModal(dealerModal);
    renderDashboardSlots();
    updateHUD();
    openStudioEditor(activeSlotIndex);
}

// --- STUDIO EDITOR LOGIC ---

function openStudioEditor(slotIdx) {
    activeSlotIndex = slotIdx;
    const slot = gameState.slots[slotIdx];
    const carModel = CARS_CATALOG.find(c => c.id === slot.car.carId);
    
    // Sync UI to active slot state
    previewOriginalParts = null;
    pendingPurchasePart = null;
    const liveBar = document.getElementById('live-part-preview-bar');
    if (liveBar) liveBar.classList.add('hidden');
    currentChassis = carModel.baseChassis;
    carColor = slot.car.color;
    placedParts = JSON.parse(JSON.stringify(slot.car.parts || [])); // clone
    selectedPartIndex = null;
    viewInteriorActive = false;
    const btnToggleInterior = document.getElementById('btn-toggle-interior');
    if (btnToggleInterior) {
        btnToggleInterior.innerHTML = `<i class="fa-solid fa-couch"></i> Interior: OFF`;
        btnToggleInterior.classList.remove('active');
    }
    
    // Setup Header & DOM
    activeSlotName.innerText = `WORKSPACE SLOT ${slotIdx + 1}`;
    studioCarModelName.innerText = carModel.name;
    studioCashVal.innerText = `${formatCash(gameState.cash)}`;
    
    // Swap screen
    document.getElementById('dashboard-screen').classList.remove('active');
    document.getElementById('studio-screen').classList.add('active');
    
    // Initialize 3D WebGL Studio
    init3DStudio();
    
    loadChassis(currentChassis);
    applyColor(carColor);
    renderPlacedParts();
    renderPartsDrawer(activeStudioTab || 'wheels');
    updateStats();
}

function loadChassis(type) {
    currentChassis = type;
    updateStudio3DModel();
}

function applyColor(color) {
    carColor = color;
    updateStudio3DModel();
    
    // Sync swatch borders
    colorSwatches.forEach(swatch => {
        if (swatch.dataset.color === color) {
            swatch.classList.add('active');
        } else {
            swatch.classList.remove('active');
        }
    });
}

function findPartById(partId) {
    if (!partId || typeof PARTS_LIBRARY === 'undefined') return null;
    for (const list of Object.values(PARTS_LIBRARY)) {
        const found = Array.isArray(list) ? list.find(p => p.id === partId) : null;
        if (found) return found;
    }
    return null;
}

function getPartInventoryCount(partId) {
    if (!gameState.partsInventory || !partId) return 0;
    return Math.max(0, Math.floor(Number(gameState.partsInventory[partId]) || 0));
}

function updateInventoryBadge() {
    const badge = document.getElementById('inv-tab-badge');
    if (!badge) return;
    const total = Object.values(gameState.partsInventory || {}).reduce((sum, n) => sum + (Math.max(0, Math.floor(Number(n) || 0))), 0);
    badge.innerText = total;
    badge.classList.toggle('hidden', total <= 0);
}

function addPartToInventory(partId, qty = 1) {
    if (!partId || qty <= 0) return;
    if (!gameState.partsInventory || typeof gameState.partsInventory !== 'object') gameState.partsInventory = {};
    gameState.partsInventory[partId] = getPartInventoryCount(partId) + qty;
    saveGameData();
    updateInventoryBadge();
}

function consumePartFromInventory(partId) {
    const cur = getPartInventoryCount(partId);
    if (cur <= 0) return false;
    if (cur <= 1) delete gameState.partsInventory[partId];
    else gameState.partsInventory[partId] = cur - 1;
    saveGameData();
    updateInventoryBadge();
    return true;
}

function sellInventoryPart(partId) {
    const part = findPartById(partId);
    if (!part || getPartInventoryCount(partId) <= 0) return;
    const refund = Math.round(part.price * 0.5);
    consumePartFromInventory(partId);
    gameState.cash += refund;
    if (studioCashVal) studioCashVal.innerText = `${formatCash(gameState.cash)}`;
    saveGameData();
    updateHUD();
    renderPartsDrawer(activeStudioTab);
}

function buildStudioPartCard(part, options = {}) {
    const { matchScore = null, isInventoryView = false } = options;
    const ownedCount = getPartInventoryCount(part.id);
    const isInstalled = placedParts.some(p => p.id !== 'preview-temp-part' && p.templateId === part.id);
    const isPreviewing = pendingPurchasePart && pendingPurchasePart.id === part.id;
    const isRec = activeAiRecommendedPartIds.has(part.id);

    const card = document.createElement('div');
    card.className = `part-card${isRec && !isInventoryView ? ' recommended-glow' : ''}${isPreviewing ? ' previewing' : ''}`;
    card.draggable = true;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');

    const iconDiv = document.createElement('div');
    iconDiv.className = 'part-icon-preview';
    iconDiv.innerHTML = part.svg || '';

    const infoDiv = document.createElement('div');
    infoDiv.className = 'part-info';

    const nameRow = document.createElement('div');
    nameRow.className = 'part-name';
    nameRow.innerText = part.name;
    infoDiv.appendChild(nameRow);

    const priceDiv = document.createElement('div');
    priceDiv.className = 'part-price';
    if (ownedCount > 0) {
        priceDiv.innerText = currentLang === 'id' ? 'Gratis • Dari Gudang' : 'Free • From Warehouse';
    } else {
        priceDiv.innerText = formatCash(part.price);
    }
    infoDiv.appendChild(priceDiv);

    if (matchScore !== null) {
        const pc = PART_PRO_CON[part.id] || { pro: 'Meningkatkan nilai', con: 'Biaya pemasangan' };
        const badge = document.createElement('span');
        badge.className = `advisor-match-badge advisor-match-${matchScore >= 5 ? 'high' : 'med'}`;
        badge.innerText = matchScore >= 5 ? (currentLang === 'id' ? 'Sangat Cocok' : 'Great Fit') : (currentLang === 'id' ? 'Cocok' : 'Good Fit');
        infoDiv.appendChild(badge);
        const proEl = document.createElement('div');
        proEl.className = 'part-effect';
        proEl.style.color = 'var(--green)';
        proEl.innerText = `✅ ${pc.pro}`;
        const conEl = document.createElement('div');
        conEl.className = 'part-effect';
        conEl.style.color = 'var(--red)';
        conEl.innerText = `⚠️ ${pc.con}`;
        infoDiv.appendChild(proEl);
        infoDiv.appendChild(conEl);
    } else {
        const effectDiv = document.createElement('div');
        effectDiv.className = 'part-effect';
        effectDiv.innerText = part.desc;
        infoDiv.appendChild(effectDiv);
    }

    if (ownedCount > 0 || isInstalled) {
        const badgeRow = document.createElement('div');
        badgeRow.className = 'part-card-badges';
        if (ownedCount > 0) {
            const ownBadge = document.createElement('span');
            ownBadge.className = 'part-badge part-owned-badge';
            ownBadge.innerText = currentLang === 'id' ? `Gudang: x${ownedCount}` : `Warehouse: x${ownedCount}`;
            badgeRow.appendChild(ownBadge);
        }
        if (isInstalled) {
            const instBadge = document.createElement('span');
            instBadge.className = 'part-badge part-installed-badge';
            instBadge.innerText = currentLang === 'id' ? 'Terpasang' : 'Installed';
            badgeRow.appendChild(instBadge);
        }
        infoDiv.appendChild(badgeRow);
    }

    if (isInventoryView && ownedCount > 0) {
        const sellBtn = document.createElement('button');
        sellBtn.type = 'button';
        sellBtn.className = 'btn btn-danger btn-xs part-sell-inv-btn';
        const halfPrice = formatCash(Math.round(part.price * 0.5));
        sellBtn.innerText = currentLang === 'id' ? `Jual 50% (${halfPrice})` : `Sell 50% (${halfPrice})`;
        sellBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            sellInventoryPart(part.id);
        });
        infoDiv.appendChild(sellBtn);
    }

    card.appendChild(iconDiv);
    card.appendChild(infoDiv);

    card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('application/json', JSON.stringify(part));
        e.dataTransfer.effectAllowed = 'copy';
    });
    card.addEventListener('click', () => startLivePartPreview(part));
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            if (e.key === 'Enter' && pendingPurchasePart && pendingPurchasePart.id === part.id) {
                confirmLivePartPreview();
            } else {
                startLivePartPreview(part);
            }
        }
    });
    attachPartTooltip(card, part);
    return card;
}

function renderPartsDrawer(category) {
    activeStudioTab = category || 'wheels';
    partsDrawer.innerHTML = '';
    updateInventoryBadge();

    if (activeStudioTab === 'inventory') {
        const entries = Object.entries(gameState.partsInventory || {}).filter(([, qty]) => qty > 0);
        if (entries.length === 0) {
            const emptyBox = document.createElement('div');
            emptyBox.className = 'studio-empty-inv';
            emptyBox.innerText = currentLang === 'id'
                ? 'Gudang kosong. Saat kamu mengganti atau melepas komponen mobil, komponen lama tersimpan otomatis di sini agar bisa dipasang ulang gratis kapan saja.'
                : 'Your warehouse is empty. Whenever you swap or remove car components, old parts are safely stored here for free reuse.';
            partsDrawer.appendChild(emptyBox);
            return;
        }
        entries.forEach(([partId]) => {
            const part = findPartById(partId);
            if (part) partsDrawer.appendChild(buildStudioPartCard(part, { isInventoryView: true }));
        });
        return;
    }

    // Specialized AI Auto Recommendation Tab in Studio Drawer
    if (activeStudioTab === 'ai_rec') {
        const promptWrap = document.createElement('div');
        promptWrap.className = 'studio-ai-prompt-box';
        promptWrap.innerHTML = `
            <div style="font-size: 0.72rem; font-weight: 700; color: var(--accent); display: flex; align-items: center; gap: 6px;">
                <i class="fa-solid fa-robot"></i> AI Rekomendasi Komponen
            </div>
            <textarea id="studio-ai-input" placeholder="Tulis gaya mobil... (misal: mobil balap cepat, drift JDM, mewah, offroad lumpur)"></textarea>
            <button class="btn btn-primary btn-xs btn-block" id="btn-studio-ai-run">
                <i class="fa-solid fa-wand-magic-sparkles"></i> Cari &amp; Preview Komponen
            </button>
        `;
        partsDrawer.appendChild(promptWrap);

        const recsContainer = document.createElement('div');
        recsContainer.id = 'studio-ai-recs';
        recsContainer.style.display = 'flex';
        recsContainer.style.flexDirection = 'column';
        recsContainer.style.gap = '8px';
        partsDrawer.appendChild(recsContainer);

        function refreshStudioRecs(query) {
            recsContainer.innerHTML = '';
            const recs = runAdvisorAnalysis(query || 'balap kencang keren');
            if (recs.length === 0) {
                recsContainer.innerHTML = '<div style="font-size:0.75rem; color:var(--text-muted); text-align:center; padding:10px;">Tidak ada rekomendasi yang cocok.</div>';
                return;
            }
            recs.forEach(({ part, score }) => {
                recsContainer.appendChild(buildStudioPartCard(part, { matchScore: score }));
            });
        }

        const runBtn = promptWrap.querySelector('#btn-studio-ai-run');
        const inputArea = promptWrap.querySelector('#studio-ai-input');
        runBtn.addEventListener('click', () => {
            refreshStudioRecs(inputArea.value.trim());
        });
        inputArea.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                refreshStudioRecs(inputArea.value.trim());
            }
        });

        // Initial default recommendation
        refreshStudioRecs('');
        return;
    }

    const parts = PARTS_LIBRARY[activeStudioTab];
    if (!parts) return;
    parts.forEach(part => {
        partsDrawer.appendChild(buildStudioPartCard(part));
    });
}

function getPartReplacePrefix(partId) {
    if (!partId) return null;
    const prefixes = [
        'wheel-', 'engine-', 'exhaust-', 'suspension-', 'interior-seat-', 'interior-wheel-',
        'interior-rollcage', 'interior-led-', 'neon-', 'roof-', 'front-', 'spoiler-'
    ];
    return prefixes.find(p => partId.startsWith(p)) || null;
}

// Non-blocking Live 3D Part Preview in Studio (supports orbiting & paint swatch switching before buying)
let pendingPurchasePart = null;
let previewOriginalParts = null;

function formatLivePreviewDelta(label, diffVal, unit = '', isLowerBetter = false) {
    if (!diffVal) return '';
    const isGood = isLowerBetter ? diffVal < 0 : diffVal > 0;
    const sign = diffVal > 0 ? `+${diffVal}` : `${diffVal}`;
    const cls = isGood ? 'positive' : 'negative';
    return `<span>${label} <strong class="part-stat-diff ${cls}">${sign}${unit}</strong></span>`;
}

function startLivePartPreview(part) {
    if (activeSlotIndex === null || !gameState.slots[activeSlotIndex] || !gameState.slots[activeSlotIndex].occupied) {
        buyAndInstallPart(part);
        return;
    }

    if (previewOriginalParts === null) {
        previewOriginalParts = JSON.parse(JSON.stringify(placedParts.filter(p => p.id !== 'preview-temp-part')));
    }

    pendingPurchasePart = part;
    const baselineParts = previewOriginalParts;
    const prefix = getPartReplacePrefix(part.id);
    const replacingPart = prefix ? baselineParts.find(p => p.templateId.startsWith(prefix)) : null;

    const netSpeed = part.effect.speed - (replacingPart ? replacingPart.effect.speed : 0);
    const netAccel = Number((part.effect.accel - (replacingPart ? replacingPart.effect.accel : 0)).toFixed(1));
    const netEco = part.effect.eco - (replacingPart ? replacingPart.effect.eco : 0);
    const netFlex = part.effect.flex - (replacingPart ? replacingPart.effect.flex : 0);
    const netDef = part.effect.defense - (replacingPart ? replacingPart.effect.defense : 0);

    const tempPlaced = JSON.parse(JSON.stringify(baselineParts));
    if (prefix) {
        const existIdx = tempPlaced.findIndex(p => p.templateId.startsWith(prefix));
        if (existIdx !== -1) tempPlaced.splice(existIdx, 1);
    }
    tempPlaced.push({
        id: 'preview-temp-part',
        templateId: part.id,
        name: part.name,
        price: part.price,
        effect: part.effect,
        scale: 1,
        rotation: 0,
        flipped: false
    });

    placedParts = tempPlaced;
    selectedPartIndex = null;
    renderPlacedParts();
    updateStats();

    const bar = document.getElementById('live-part-preview-bar');
    const nameEl = document.getElementById('live-preview-name');
    const priceEl = document.getElementById('live-preview-price');
    const deltasEl = document.getElementById('live-preview-deltas');
    const badgeEl = document.getElementById('live-preview-badge');
    const btnCancel = document.getElementById('btn-cancel-live-preview');
    const btnConfirm = document.getElementById('btn-confirm-live-preview');

    const ownedCount = getPartInventoryCount(part.id);
    if (badgeEl) badgeEl.innerText = currentLang === 'id' ? 'PREVIEW 3D' : '3D PREVIEW';
    if (nameEl) nameEl.innerText = part.name;
    if (priceEl) {
        priceEl.innerText = ownedCount > 0
            ? (currentLang === 'id' ? `Gudang x${ownedCount} (Gratis)` : `Warehouse x${ownedCount} (Free)`)
            : formatCash(part.price);
    }
    if (deltasEl) {
        const chips = [
            formatLivePreviewDelta('⚡', netSpeed, ' km/h'),
            formatLivePreviewDelta('🏎', netAccel, 's', true),
            formatLivePreviewDelta('🌿', netEco, '%'),
            formatLivePreviewDelta('😎', netFlex, '%'),
            formatLivePreviewDelta('🛡', netDef, '%')
        ].filter(Boolean);
        deltasEl.innerHTML = chips.length > 0 ? chips.join('') : `<span>${part.desc}</span>`;
    }
    if (btnCancel) {
        btnCancel.innerHTML = `<i class="fa-solid fa-xmark"></i> ${currentLang === 'id' ? 'Batal Preview [Esc]' : 'Cancel Preview [Esc]'}`;
    }
    if (btnConfirm) {
        if (ownedCount > 0) {
            btnConfirm.innerHTML = `<i class="fa-solid fa-box-open"></i> ${currentLang === 'id' ? 'Pasang dari Gudang (Gratis) [Enter]' : 'Install from Warehouse (Free) [Enter]'}`;
        } else {
            btnConfirm.innerHTML = `<i class="fa-solid fa-cart-shopping"></i> ${currentLang === 'id' ? 'Beli & Pasang' : 'Buy & Install'} (${formatCash(part.price)}) [Enter]`;
        }
    }
    if (bar) bar.classList.remove('hidden');

    renderPartsDrawer(activeStudioTab);
}

function confirmLivePartPreview() {
    if (!pendingPurchasePart) return false;
    const partToBuy = pendingPurchasePart;
    const fromInventory = getPartInventoryCount(partToBuy.id) > 0;
    if (!fromInventory && gameState.cash < partToBuy.price) {
        alert(currentLang === 'id' ? "Modal kas tidak mencukupi untuk membeli komponen ini!" : "Insufficient funds to purchase this component!");
        return false;
    }
    cancelLivePartPreview(true);
    buyAndInstallPart(partToBuy);
    return true;
}

function openPartPurchasePreview(part) {
    startLivePartPreview(part);
}

function cancelLivePartPreview(revertPreview = true) {
    const bar = document.getElementById('live-part-preview-bar');
    if (bar) bar.classList.add('hidden');
    const modal = document.getElementById('part-preview-modal');
    if (modal && !modal.classList.contains('hidden')) closeAccessibleModal(modal);

    if (previewOriginalParts !== null) {
        placedParts = previewOriginalParts;
        if (revertPreview) {
            renderPlacedParts();
            updateStats();
        }
    }
    previewOriginalParts = null;
    pendingPurchasePart = null;
    renderPartsDrawer(activeStudioTab);
}

function closePartPurchasePreview(revertPreview = true) {
    cancelLivePartPreview(revertPreview);
}

function buyAndInstallPart(part) {
    const fromInventory = getPartInventoryCount(part.id) > 0;
    if (fromInventory) {
        consumePartFromInventory(part.id);
    } else {
        if (gameState.cash < part.price) {
            alert(currentLang === 'id' ? "Modal kas tidak mencukupi untuk membeli komponen ini!" : "Insufficient funds to purchase this component!");
            return false;
        }
        gameState.cash -= part.price;
        studioCashVal.innerText = `${formatCash(gameState.cash)}`;
        saveGameData();
        updateHUD();
    }
    addPartToCanvas(part);
    renderPartsDrawer(activeStudioTab);
    return true;
}

function addPartToCanvas(partTemplate, scale = 1, rotation = 0, flipped = false) {
    const prefix = getPartReplacePrefix(partTemplate.id);
    if (prefix) {
        const existingIndex = placedParts.findIndex(p => p.id !== 'preview-temp-part' && p.templateId.startsWith(prefix));
        if (existingIndex !== -1) {
            const oldPart = placedParts[existingIndex];
            if (oldPart && oldPart.templateId) {
                addPartToInventory(oldPart.templateId, 1);
            }
            placedParts.splice(existingIndex, 1);
        }
    }

    const newPart = {
        id: `placed-${partIdCounter++}`,
        templateId: partTemplate.id,
        name: partTemplate.name,
        price: partTemplate.price,
        effect: partTemplate.effect,
        scale: scale || 1,
        rotation: rotation || 0,
        flipped: !!flipped
    };
    
    placedParts.push(newPart);
    renderPlacedParts();
    selectPart(placedParts.length - 1);
    saveActiveSlotChanges();
}

function renderPlacedParts() {
    // Update 3D studio model
    updateStudio3DModel();

    const committedParts = placedParts.filter(p => p.id !== 'preview-temp-part');

    // Update installed count badge upfront in Studio right panel
    const countBadge = document.getElementById('installed-parts-count-badge');
    if (countBadge) {
        countBadge.innerText = currentLang === 'id'
            ? `${committedParts.length} Terpasang`
            : `${committedParts.length} Installed`;
    }

    // Update studio sell button min-3-parts hint proactively
    const btnLaunchSell = document.getElementById('btn-launch-sell');
    if (btnLaunchSell) {
        const t = LANG[currentLang] || LANG.id;
        if (committedParts.length < 3) {
            btnLaunchSell.innerHTML = `<i class="fa-solid fa-rocket"></i> ${t.btn_sell_car} (${committedParts.length}/3)`;
            btnLaunchSell.title = t.min_parts_msg;
        } else {
            btnLaunchSell.innerHTML = `<i class="fa-solid fa-rocket"></i> ${t.btn_sell_car}`;
            btnLaunchSell.title = '';
        }
    }

    // Render list komponen terpasang di transform-panel
    const listContainer = document.getElementById('installed-parts-list');
    const controlsWrap = document.getElementById('transform-controls-wrap');
    if (listContainer) {
        listContainer.innerHTML = '';
        if (placedParts.length === 0) {
            listContainer.innerHTML = `<div class="empty-parts-hint">
                <i class="fa-solid fa-hand-pointer"></i>
                <span>${currentLang === 'id' ? 'Belum ada komponen terpasang. Klik part di kiri untuk preview & pasang!' : 'No parts installed yet. Click a part on the left to preview & install!'}</span>
            </div>`;
            if (controlsWrap) controlsWrap.classList.remove('visible');
        } else {
            placedParts.forEach((part, index) => {
                const isTempPreview = part.id === 'preview-temp-part';
                const item = document.createElement('div');
                item.className = 'installed-part-item' + (index === selectedPartIndex ? ' selected' : '') + (isTempPreview ? ' is-preview' : '');
                item.tabIndex = 0;
                item.setAttribute('role', 'button');

                const nameSpan = document.createElement('span');
                nameSpan.innerText = isTempPreview
                    ? `${part.name} (${currentLang === 'id' ? 'Preview' : 'Preview'})`
                    : part.name;
                const priceSpan = document.createElement('span');
                priceSpan.className = 'installed-part-price';
                priceSpan.innerText = formatCash(part.price);
                item.appendChild(nameSpan);
                item.appendChild(priceSpan);

                item.addEventListener('click', () => {
                    if (!isTempPreview) selectPart(index);
                });
                item.addEventListener('keydown', (e) => {
                    if (!isTempPreview && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        selectPart(index);
                    }
                });

                listContainer.appendChild(item);
            });
            const selectedPart = selectedPartIndex !== null ? placedParts[selectedPartIndex] : null;
            if (controlsWrap) {
                controlsWrap.classList.toggle('visible', Boolean(selectedPart && selectedPart.id !== 'preview-temp-part'));
            }
        }
    }
}

function selectPart(index) {
    selectedPartIndex = index;
    renderPlacedParts();
}

function saveActiveSlotChanges() {
    if (activeSlotIndex === null || !gameState.slots[activeSlotIndex] || !gameState.slots[activeSlotIndex].car) return;
    const committed = (previewOriginalParts !== null)
        ? previewOriginalParts
        : placedParts.filter(p => p.id !== 'preview-temp-part');

    let investment = 0;
    committed.forEach(p => investment += (p.price || 0));

    gameState.slots[activeSlotIndex].car.color = carColor;
    gameState.slots[activeSlotIndex].car.parts = committed;
    gameState.slots[activeSlotIndex].car.investment = investment;

    saveGameData();
    renderDashboardSlots();
    updateStats();
}

function updateStats() {
    const slot = gameState.slots[activeSlotIndex];
    const carModel = CARS_CATALOG.find(c => c.id === slot.car.carId);
    
    const totalInvest = slot.car.investment;
    const { speed, accel, eco, flex, defense } = computeVehicleStats(carModel, placedParts);
    
    specPrice.innerText = `${formatCash(totalInvest)}`;
    statSpeed.innerText = `${speed} km/h`;
    statAccel.innerText = `${accel.toFixed(1)}s`;
    
    let ecoText = "Bencana Lingkungan ⚠️";
    if (eco > 80) ecoText = currentLang === 'id' ? "Bebas Emisi (Hijau)" : "Zero Emission";
    else if (eco > 50) ecoText = currentLang === 'id' ? "Standar Jalan" : "Street Standard";
    else if (eco > 25) ecoText = currentLang === 'id' ? "Polutif" : "Pollutive";
    else ecoText = currentLang === 'id' ? "Bencana Lingkungan ⚠️" : "Heavy Pollution ⚠️";
    statEco.innerText = `${eco}% (${ecoText})`;
    
    let flexText = "Biasa Saja";
    if (flex > 80) flexText = currentLang === 'id' ? "Pamer Maksimal 😎" : "Maximum Flex 😎";
    else if (flex > 50) flexText = currentLang === 'id' ? "Keren Gaul" : "Very Cool";
    else if (flex > 20) flexText = currentLang === 'id' ? "Lumayan" : "Decent";
    else flexText = currentLang === 'id' ? "Biasa Saja" : "Standard";
    statFlex.innerText = `${flex}% (${flexText})`;
    
    let defenseText = "Rentan";
    if (defense > 80) defenseText = currentLang === 'id' ? "Baja Lapis Militer 🛡️" : "Military Armor 🛡️";
    else if (defense > 50) defenseText = currentLang === 'id' ? "Sangat Kokoh" : "Very Solid";
    else if (defense > 30) defenseText = currentLang === 'id' ? "Standar Keamanan" : "Standard Safety";
    else defenseText = currentLang === 'id' ? "Rentan ⚠️" : "Fragile ⚠️";
    statDefense.innerText = `${defense}% (${defenseText})`;
    
    // Fill percent renders
    fillSpeed.style.width = `${Math.min(100, (speed / 500) * 100)}%`;
    const accelPct = 100 - (((accel - 0.8) / (15.0 - 0.8)) * 100);
    fillAccel.style.width = `${Math.max(5, Math.min(100, accelPct))}%`;
    fillEco.style.width = `${eco}%`;
    fillFlex.style.width = `${flex}%`;
    fillDefense.style.width = `${defense}%`;
    
    // Analis product text reviewer (using real catalog part IDs)
    const hasTankTracks = placedParts.some(p => p.templateId === "wheel-tank");
    const hasNos = placedParts.some(p => p.templateId === "tabung-nos");
    const hasBullbar = placedParts.some(p => p.templateId === "front-ram");
    
    let comment = currentLang === 'id'
        ? "Konfigurasi mobil solid dan siap pakai jalan raya."
        : "Solid road-ready vehicle configuration.";
    if (hasTankTracks) {
        comment = currentLang === 'id'
            ? "Roda rantai tank baja mengubah mobil ini menjadi kendaraan lapis baja ekstrem."
            : "Steel tank tracks turn this build into an unstoppable armored crawler.";
    } else if (hasNos && speed > 350) {
        comment = currentLang === 'id'
            ? "Injeksi NOS dipadukan dengan mesin performa mengubah mobil ini menjadi jet darat."
            : "NOS injection paired with high power turns this build into a land rocket.";
    } else if (hasBullbar && defense > 75) {
        comment = currentLang === 'id'
            ? "Bumper bullbar baja membuat mobil ini sangat tangguh untuk medan berat & tabrakan."
            : "ARB steel bullbar makes this vehicle exceptionally tough for heavy terrain & impact.";
    } else if (eco > 75 && speed > 220) {
        comment = currentLang === 'id'
            ? "Perpaduan apik antara kecepatan kencang dan emisi hijau nihil."
            : "Great blend of high top speed and zero green emissions.";
    }
    
    productReview.innerText = comment;
}

// Keyword dictionary for custom persuasion arguments
const BUYER_KEYWORDS = {
    tambang: {
        likes: ["ban", "monster", "tank", "rantai", "duri", "penabrak", "taji", "pickup", "truk", "offroad", "jip", "jimny", "militer", "baja", "ground clearance"],
        hates: ["pink", "chrome", "sayap", "malaikat", "roket", "jet", "konyol", "pizza", "kotak", "estetika"]
    },
    eksekutif: {
        likes: ["sedan", "limo", "limousine", "mewah", "hitam", "putih", "solar", "surya", "laser", "premium", "prestige", "elegan"],
        hates: ["kotak", "pizza", "sirene", "polisi", "konyol", "neon", "pink", "sport", "balap", "sayap"]
    },
    sultan: {
        likes: ["neon", "pink", "roket", "jet", "pizza", "kotak", "sirene", "polisi", "sport", "supercar", "hypercar", "viral", "flex", "sosmed"],
        hates: ["hitam", "putih", "abu", "netral", "van", "kei", "standar", "biasa", "bosan"]
    },
    kolektor: {
        likes: ["klasik", "vintage", "retro", "cerobong", "setir", "putih", "sejarah", "orisinal", "tua", "restorasi"],
        hates: ["laser", "roket", "jet", "kotak", "pizza", "neon", "modern", "futuristik"]
    },
    sirkus: {
        likes: ["kotak", "pizza", "baling", "helikopter", "sayap", "setir", "sirene", "polisi", "aneh", "konyol", "lucu", "sirkus"],
        hates: ["standar", "biasa", "keluarga", "sedan", "hatchback", "hitam", "putih"]
    },
    ibu: {
        likes: ["keluarga", "hatchback", "mpv", "wagon", "van", "solar", "surya", "putih", "silver", "murah", "hemat", "ekonomis", "bagasi", "anak"],
        hates: ["roket", "jet", "laser", "ceper", "kemudi", "setir luar", "kotak", "pink", "neon", "berisik", "knalpot"]
    },
    pembalap: {
        likes: ["sport", "supercar", "hypercar", "drift", "balap", "carbon", "roket", "jet", "neon", "hitam", "kencang", "ceper", "kecepatan", "trek", "sirkuit"],
        hates: ["tank", "rantai", "kotak", "pizza", "van", "mpv", "lambat", "lemot", "berat", "armor"]
    }
};

// Dialog generator helper for 7 AI Buyers
function getBuyerDialogue(buyerId, dialogType, data = {}) {
    const priceStr = data.price ? formatCash(data.price) : "";
    const offerStr = data.offer ? formatCash(data.offer) : "";
    const compromiseStr = data.compromise ? formatCash(data.compromise) : "";

    const carName = negoSession && negoSession.car ? CARS_CATALOG.find(c => c.id === negoSession.car.carId).name : "mobil ini";
    const carType = negoSession && negoSession.car ? negoSession.car.carId.split("_")[0] : "mobil";
    
    const intros = {
        tambang: [
            `Halo bos! Gua liat sasis ${carName} lu ini kokoh banget. Di lokasi tambang batubara gua lagi butuh armada badak begini. Berani lepas di angka ${priceStr} gak?`,
            `Wah, sasisnya keliatan tebel dan gak kaleng-kaleng nih! Buat hantam jalur berlumpur sama bebatuan tajam pas banget. Buka harga santai dulu, gimana kalau ${priceStr}?`,
            `Mantap bener tongkrongannya! Jarang-jarang ada workshop bikin sasis sekuat ini. Gua serius minat, gua buka penawaran pertama ${priceStr}, deal gak?`
        ],
        eksekutif: [
            `Selamat siang rekan. Saya sedang mencari unit kendaraan representatif seperti ${carName} ini untuk operasional direksi. Saya ajukan tawaran pembuka sebesar ${priceStr}.`,
            `Garis bodi mobil ini bersih, elegan, dan punya impresi prestisius. Sangat pantas terparkir di lobi kantor kami. Penawaran pertama dari pihak kami adalah ${priceStr}.`,
            `Kesan pertama saya: berkelas dan efisien. Jika Anda bersedia melepasnya di angka ${priceStr}, kontrak pembelian bisa kita sepakati sekarang.`
        ],
        sultan: [
            `Woy bro! Asli ini mobil gokil parah! Tongkrongan ${carName} lu eye-catching banget, pas buat konten flexing malam minggu di PIK. Gua bayarin ${priceStr} langsung bungkus yuk!`,
            `Gila sih, auranya dapet banget! Kalau gua bawa jalan pasti auto disorot kamera seantero kota. Gua buka penawaran pertama di ${priceStr}, kurang gak tuh bro?`,
            `Nah ini dia yang gua cari-cari! Desainnya antimainstream dan berani beda. Gua gas ${priceStr} sekarang, transfer instan gak pake lama!`
        ],
        kolektor: [
            `Permisi nak... Garis siluet ${carName} ini mengingatkan saya pada masa-masa kejayaan otomotif era dulu. Pengerjaannya rapi sekali. Boleh saya tawar awal ${priceStr}?`,
            `Sungguh langka melihat perakit muda yang masih menaruh rasa hormat pada proporsi klasik seperti ini. Saya ingin memajangnya di museum pribadi saya di angka ${priceStr}.`,
            `Karakter vintage-nya sangat kental dan berjiwa. Sebagai pembuka pembicaraan kita, bagaimana jika di harga ${priceStr}?`
        ],
        sirkus: [
            `Hahaha mantap jiwa! Ini mobil beneran gokil dan nyentrik abis! Pas banget buat pawai karnaval keliling kota. Gua tebus ${priceStr} ya bro?`,
            `Woooww, liat bentuknya aja penonton sirkus gua pasti langsung teriak heboh! Unik parah! Gua buka harga di ${priceStr}, gimana mas bro?`,
            `Gak ada duanya di dunia! Mobil dengan visual se-eksentrik ini wajib masuk sirkus gua. Nih gua buka penawaran awal ${priceStr}!`
        ],
        ibu: [
            `Permisi mas... Saya lagi nyari mobil yang aman buat antar-jemput anak les sama belanja bulanan. ${carName} ini bagasinya lega gak ya? Saya tawar dulu ya mas ${priceStr}.`,
            `Aduh modelnya manis ya, keliatan nyaman buat keluarga. Kalau harganya cocok saya mau ambil nih. Boleh ya dibuka di ${priceStr}?`,
            `Keliatannya stabil dan gak rewel ya mas. Saya suka mobil yang ramah di kantong dan aman. Saya tawar pertama ${priceStr} ya mas ganteng.`
        ],
        pembalap: [
            `Bro, setup sasis ${carName} lu tajem banget downforce-nya. Siap gua bawa track day ke Sentul nih! Buka harga balap dulu ya, ${priceStr} gua tebus.`,
            `Gua perhatiin stance-nya udah center of gravity-nya mantep buat libas tikungan sirkuit. Gua serius mau turunin ke aspal, gua buka di ${priceStr} ya!`,
            `Aura kompetisinya kerasa kenceng banget bro! Mesin sama setup suspensinya pas. Gimana kalau ${priceStr} langsung salaman di pit stop?`
        ]
    };

    const successDialogues = {
        tambang: [
            `Sip bos! Harga ${offerStr} masuk akal banget buat unit sebadak ini. Langsung gua angkut ke site tambang sekarang!`,
            `Nah gitu dong, asik nego sama lu! Gua bayar lunas ${offerStr}, kunci langsung gua bawa ya.`
        ],
        eksekutif: [
            `Angka ${offerStr} disetujui. Tim finance kami akan segera menerbitkan surat transfer pembayaran resmi hari ini. Terima kasih atas profesionalismenya.`,
            `Sangat adil. Kesepakatan ${offerStr} memenuhi standar anggaran pengadaan kami. Senang berbisnis dengan Anda.`
        ],
        sultan: [
            `Gassspoll bro! ${offerStr} langsung gua transfer detik ini juga! Kunci mobilnya sini, mau langsung gua bawa pamer keliling Senopati!`,
            `Sip deal tanpa ribet! ${offerStr} mah receh buat karya sebagus ini bro. Gua mention garasi lu di Instagram gua ya!`
        ],
        kolektor: [
            `Alhamdulillah nak... ${offerStr} adalah penghargaan yang sangat pantas untuk mahakarya seni ini. Mobil ini akan saya rawat sepenuh hati di garasi pribadi.`,
            `Kesepakatan yang indah di harga ${offerStr}. Terima kasih sudah mau melepas permata klasik ini kepada saya.`
        ],
        sirkus: [
            `Horeeee deal! Di harga ${offerStr} ini bakal jadi bintang panggung utama karnaval malam ini! Makasih banyak ya sobat kreatif!`,
            `Asikkk bungkus bro! ${offerStr} siap gua bayar kontan. Penonton sirkus pasti histeris liat mobil ini!`
        ],
        ibu: [
            `Alhamdulillah mas, harga ${offerStr} cocok sama tabungan suami saya. Makasih banyak ya mas, anak-anak pasti seneng banget!`,
            `Wah terima kasih banyak ya mas udah mau kasih harga baik ${offerStr}. Semoga bengkel modifnya tambah berkah dan laris terus!`
        ],
        pembalap: [
            `Gokil bro! Di angka ${offerStr} mobil ini sah jadi senjata baru gua di lintasan balap. Gua tes di sirkuit sore ini juga!`,
            `Deal bro! ${offerStr} harga yang pantas buat karya tuner berkelas kayak lu. Sampai ketemu di podium juara!`
        ]
    };

    const rayuSuksesDialogues = {
        tambang: [
            `Wah bener juga lu bos! Masuk akal penjelasannya, besi sama bannya emang badak. Gua naikin penawaran gua jadi ${priceStr} dah!`,
            `Hahaha pinter lu jelasin fungsi lapangannya! Gua demen orang ngerti alat berat. Gua tambahin deh jadi ${priceStr}!`
        ],
        eksekutif: [
            `Penjelasan Anda mengenai efisiensi dan standar kenyamanan interiornya sangat meyakinkan komite kami. Kami setuju menaikkan pagu menjadi ${priceStr}.`,
            `Argumen yang sangat profesional dan berbasis data teknis. Saya setuju menaikkan alokasi anggaran ke ${priceStr}.`
        ],
        sultan: [
            `Anjayyy bener juga omongan lu bro! Detailnya makin diliat makin eye-catching parah. Oke gua naikin tawaran gua jadi ${priceStr}, puas kan lu?`,
            `Wah gila sih, setelah lu sebut fitur itu gua makin gak sabar pamerin ke tongkrongan gua! Nih gua kasih ${priceStr}!`
        ],
        kolektor: [
            `Pengetahuan Anda tentang orisinalitas dan filosofi komponennya sungguh menyentuh hati saya. Baiklah, saya naikkan penghargaan saya menjadi ${priceStr}.`,
            `Tepat sekali nak... Jarang ada pemuda yang paham nilai historis seperti Anda. Saya hargai itu dengan menaikkan ke ${priceStr}.`
        ],
        sirkus: [
            `Wahahah bener banget! Part itu emang bikin aura mobilnya makin kocak dan spektakuler! Nih gua tambahin jadi ${priceStr}!`
        ],
        ibu: [
            `Oh begitu ya mas? Bagus dong kalau fiturnya beneran bikin anak-anak aman dan nyaman di jalan. Ya udah deh mas, saya naikin jadi ${priceStr} ya.`
        ],
        pembalap: [
            `Gua suka cara lu tuning part itu! Aerodinamika sama traksi grip-nya emang beneran ngaruh di tikungan tajam. Gua naikin jadi ${priceStr} bro!`
        ]
    };

    const rayuGagalDialogues = {
        tambang: `Alah bos, gak ngaruh gituan buat di lumpur tambang! Jangan jualan angin ke gua, lu kira gua anak kemarin sore?`,
        eksekutif: `Mohon maaf, fitur yang Anda sebutkan tidak relevan dengan kriteria kendaraan dinas formal kami. Fokus ke efisiensi saja.`,
        sultan: `Dih apaan dah bro, itu mah standar biasa aja kali di tongkrongan gua. Gak bikin gua terkesan tuh!`,
        kolektor: `Sayang sekali nak, sentuhan itu justru mengurangi kemurnian estetika era aslinya di mata saya.`,
        sirkus: `Kurang heboh ah mas bro! Masa gituan doang dibilang atraksi panggung? Masih terlalu biasa buat sirkus gua!`,
        ibu: `Duh mas, hal-hal begituan mah gak penting buat saya yang penting aman sama gak boros bensin ya mas.`,
        pembalap: `Gimmick doang itu mah bro, gak bakal nambah lap time gua di sirkuit. Gak ngaruh ke kecepatan puncak!`
    };

    const tawarTolakDialogues = {
        tambang: `Waduh bos, ${offerStr} kemahalan! Anggaran operasional gua mentok di ${compromiseStr}. Gimana, mau ambil gak?`,
        eksekutif: `Angka ${offerStr} melampaui otorisasi anggaran dewan direksi. Batas maksimal yang bisa kami setujui adalah ${compromiseStr}.`,
        sultan: `Santuy bro, ${offerStr} mah ketinggian amat! Gua tau mobil keren tapi gua gak mau rugi bandar. Gua mentok di ${compromiseStr} ya!`,
        kolektor: `Tawaran ${offerStr} agak terlalu berlebihan untuk kondisi saat ini nak. Batas apresiasi wajar saya ada di ${compromiseStr}.`,
        sirkus: `Waduh bosku, tiket sirkus belum nutup kalau ${offerStr}! Kasih gua harga bersahabat di ${compromiseStr} dong!`,
        ibu: `Aduh mas, ${offerStr} mah bisa diomelin suami saya di rumah. Kalau boleh ${compromiseStr} saya usahain deh mas ya.`,
        pembalap: `Weits santai bro, ${offerStr} kemahalan buat modal balap gua. Budget tim gua mentok di ${compromiseStr}, deal?`
    };

    const walkoutDialogues = {
        tambang: `Udah bos, gua ada janji sama mandor tambang lain. Gak ketemu harganya, gua cabut dulu ya!`,
        eksekutif: `Mohon maaf, waktu negosiasi kami terbatas dan kita tidak mencapai titik temu. Pertemuan ini kami akhiri.`,
        sultan: `Yaelah alot bener bro kayak makan sandal! Gua cari mobil lain aja deh di dealer sebelah, bye bro!`,
        kolektor: `Rupanya kita belum berjodoh nak. Semoga mobil ini kelak menemukan pemilik yang tepat. Permisi...`,
        sirkus: `Yah penonton udah pada nunggu nih bosku! Gua cabut duluan ya, dadah!`,
        ibu: `Ya ampun mas alot banget, udah jam jemput anak sekolah nih. Saya cari tempat lain aja ya mas, permisi.`,
        pembalap: `Sesi kualifikasi gua udah mau mulai nih bro. Gak dapet harga pas, gua cabut ke paddock sebelah!`
    };

    const buyerKey = intros[buyerId] ? buyerId : 'tambang';

    if (dialogType === 'intro') {
        const list = intros[buyerKey];
        return list[Math.floor(Math.random() * list.length)];
    } else if (dialogType === 'tawar_sukses') {
        const list = successDialogues[buyerKey];
        return list[Math.floor(Math.random() * list.length)];
    } else if (dialogType === 'tawar_tolak') {
        return tawarTolakDialogues[buyerKey] || `Tawaran ${offerStr} terlalu tinggi. Anggaran maksimal saya adalah ${compromiseStr}.`;
    } else if (dialogType === 'rayu_sukses') {
        const list = rayuSuksesDialogues[buyerKey] || [`Poin yang Anda jelaskan masuk akal. Saya naikkan tawaran saya menjadi ${priceStr}.`];
        return list[Math.floor(Math.random() * list.length)];
    } else if (dialogType === 'rayu_gagal') {
        return rayuGagalDialogues[buyerKey] || `Penjelasan Anda kurang relevan dengan kebutuhan prioritas saya.`;
    } else if (dialogType === 'walkout') {
        return walkoutDialogues[buyerKey] || `Waktu negosiasi sudah habis. Saya batalkan transaksi ini.`;
    }

    return "";
}

// --- TERMINAL NEGOTIATION SCREEN LOGIC (SPLIT-SCREEN) ---

function triggerLaunchNegotiation() {
    const slot = gameState.slots[activeSlotIndex];
    const carModel = CARS_CATALOG.find(c => c.id === slot.car.carId);
    
    // Check if slot has active car
    if (!slot.occupied) return;
    
    // Pre-calculate design metrics via shared helper
    const { speed, accel, eco, flex, defense } = computeVehicleStats(carModel, slot.car.parts);
    
    // Determine target prices & market modifiers
    let baseResale = carModel.price; // catalog price
    let partPrices = slot.car.investment;
    
    // Base bid estimation formula
    let valuation = baseResale + (partPrices * 1.3);
    
    // Apply Market Event modifiers
    if (activeMarketEvent) {
        if (activeMarketEvent.type === 'trend' && activeMarketEvent.catId === carModel.category) {
            valuation = valuation * 1.20; // +20%
        } else if (activeMarketEvent.type === 'crash' && activeMarketEvent.catId === carModel.category) {
            valuation = valuation * 0.80; // -20%
        }
    }
    
    // Roll Buyer details
    let currentBuyer = null;
    let isSpecial = false;
    
    // Check if matches active special order
    if (gameState.activeOrder && 
        gameState.activeOrder.type === carModel.baseChassis && 
        validateSpecialOrderCriteria(gameState.activeOrder, speed, eco, flex, defense, slot.car.color)) {
            // Match! Connect to special order buyer
            currentBuyer = AI_BUYERS.find(b => b.id === gameState.activeOrder.buyerId);
            isSpecial = true;
    } else {
        // Roll normal buyer randomly
        currentBuyer = AI_BUYERS[Math.floor(Math.random() * AI_BUYERS.length)];
    }
    
    // Patience roll using CONFIG constants + loyalty bonus for repeat clients
    const prevDeals = (gameState.buyerTrust && gameState.buyerTrust[currentBuyer.id]) || 0;
    let finalPatience = CONFIG.PATIENCE_MEDIUM;
    if (currentBuyer.difficulty === "Easy") finalPatience = CONFIG.PATIENCE_EASY;
    else if (currentBuyer.difficulty === "Hard") finalPatience = CONFIG.PATIENCE_HARD;
    if (prevDeals >= 2) finalPatience += 1;
    
    // Evaluate Buyer likes & hates to determine starting offer
    let valuationModifier = 1.0 + Math.min(0.15, prevDeals * 0.03);
    
    // Evaluate likes
    currentBuyer.likes.forEach(like => {
        // check chassis base
        if (like === carModel.baseChassis) valuationModifier += 0.15;
        // check variants
        if (like === carModel.variant) valuationModifier += 0.15;
        // check components
        const hasPart = slot.car.parts.some(p => p.templateId === like);
        if (hasPart) valuationModifier += 0.20;
        // check colors
        if (like === "color-pink" && slot.car.color === "#ff0055") valuationModifier += 0.15;
        if (like === "color-neon" && (slot.car.color === "#00ffcc" || slot.car.color === "#00ff00")) valuationModifier += 0.15;
        if (like === "color-black" && slot.car.color === "#1a1a1a") valuationModifier += 0.15;
        if (like === "color-white" && slot.car.color === "#ffffff") valuationModifier += 0.15;
    });
    
    // Evaluate hates
    currentBuyer.hates.forEach(hate => {
        if (hate === carModel.baseChassis) valuationModifier -= 0.20;
        const hasPart = slot.car.parts.some(p => p.templateId === hate);
        if (hasPart) valuationModifier -= 0.25;
        if (hate === "color-pink" && slot.car.color === "#ff0055") valuationModifier -= 0.20;
        if (hate === "color-neon" && (slot.car.color === "#00ffcc" || slot.car.color === "#00ff00")) valuationModifier -= 0.20;
        if (hate === "color-black" && slot.car.color === "#1a1a1a") valuationModifier -= 0.20;
        if (hate === "color-white" && slot.car.color === "#ffffff") valuationModifier -= 0.20;
    });
    
    let initialBid = Math.round(valuation * valuationModifier);
    
    // If special order, price is pre-agreed + reward
    if (isSpecial) {
        initialBid = Math.round(valuation * 1.1) + gameState.activeOrder.reward;
    }
    
    // Set Session State
    negoSession = {
        car: slot.car,
        buyer: currentBuyer,
        initialBid: initialBid,
        currentBid: initialBid,
        patience: finalPatience,
        maxPatience: finalPatience,
        counterCount: 0,
        persuaded: false,
        isPlacementDeal: Boolean(gameState.inPlacement && isSpecial && gameState.activeOrder && gameState.activeOrder.isPlacementMission),
        isSpecialOrder: isSpecial
    };
    
    // Swap to Showroom screen
    document.getElementById('studio-screen').classList.remove('active');
    document.getElementById('terminal-negotiation-screen').classList.add('active');
    
    // Initialize 3D Showroom WebGL
    initShowroom3D();
    updateShowroom3DModel(carModel.baseChassis, slot.car.color, slot.car.parts);
    
    showroomCarTitle.innerText = carModel.name;
    showroomCarSpecs.innerText = `Top Speed: ${speed} km/h | Accel: ${accel.toFixed(1)}s | Investasi: ${formatCash(partPrices)}`;
    
    // Initialize Retro Terminal Command
    terminalConsole.innerHTML = '';
    terminalCliInput.value = '';
    
    logToTerminal(`MENGHUBUNGKAN KE DATABASE BUYER... BERHASIL!`, 'sys');
    setTimeout(() => {
        logToTerminal(`MENCARI HUBUNGAN KLIEN YANG SESUAI... ROLLED!`, 'sys');
        setTimeout(() => {
            printBuyerIntro();
        }, 800);
    }, 600);
}

function validateSpecialOrderCriteria(order, speed, eco, flex, defense, color) {
    if (order.stat === "speed" && speed >= (order.targetVal + 100)) return true;
    if (order.stat === "eco" && eco >= order.targetVal) return true;
    if (order.stat === "flex" && flex >= order.targetVal) return true;
    if (order.stat === "defense" && defense >= order.targetVal) return true;
    return false;
}

function logToTerminal(text, type = 'normal') {
    const log = document.createElement('div');
    log.className = `term-log ${type}`;
    log.innerText = `> ${text}`;
    terminalConsole.appendChild(log);
    
    // Scroll terminal to bottom
    terminalConsole.scrollTop = terminalConsole.scrollHeight;
}

function printBuyerIntro() {
    const info = negoSession.buyer;
    
    let starsStr = "";
    for (let i = 0; i < negoSession.maxPatience; i++) {
        starsStr += i < negoSession.patience ? "■" : "□";
    }
    
    const prevDeals = (gameState.buyerTrust && gameState.buyerTrust[info.id]) || 0;
    const relStatus = prevDeals >= 3
        ? `MITRA PRIORITAS (${prevDeals}x transaksi — Bonus tawaran & kesabaran)`
        : prevDeals >= 1
            ? `KLIEN LANGGANAN (${prevDeals}x transaksi sebelumnya)`
            : `KLIEN BARU (Simulasi profil berbasis aturan)`;

    logToTerminal(`============================================================`, 'sys');
    logToTerminal(`KLIEN TERHUBUNG: ${info.name}`, 'sys');
    logToTerminal(`Relasi    : ${relStatus}`, prevDeals > 0 ? 'success' : 'sys');
    logToTerminal(`Kesulitan : ${info.difficulty.toUpperCase()} (Kesabaran: [${starsStr}])`, 'sys');
    logToTerminal(`Deskripsi : ${info.desc}`, 'sys');
    if (info.storyGoal) {
        logToTerminal(`Tujuan    : ${info.storyGoal}`, 'sys');
    }
    logToTerminal(`Suka      : [${info.likes.join(", ")}]`, 'success');
    logToTerminal(`Benci     : [${info.hates.join(", ")}]`, 'error');
    logToTerminal(`============================================================`, 'sys');
    
    if (negoSession.isSpecialOrder) {
        logToTerminal(`[MISI KHUSUS]: Buyer mencocokkan spesifikasi pesanan khusus!`, 'warn');
    }
    
    // Style Affinity Info
    const playerAv = getPlayerAvatarData();
    const styleObj = AVATAR_STYLES.find(s => s.id === playerAv.style) || AVATAR_STYLES[1];
    const affinityPct = calculateBuyerAffinity(info.id, playerAv.style);
    logToTerminal(`[GAYA PENJUAL]: ${styleObj.name} | KEMIRIPAN BUYER: ${affinityPct}%`, 'sys');
    if (affinityPct >= 85) {
        logToTerminal(`[BONUS AURA]: Kemiripan tinggi! Buyer merasa satu frekuensi dengan kepribadian Anda.`, 'success');
    }
    
    const introDialogue = getBuyerDialogue(info.id, 'intro', { price: negoSession.currentBid });
    logToTerminal(`${info.name}: "${introDialogue}"`, 'normal');
    logToTerminal(`Ketik perintah Anda di bawah:`, 'sys');
    logToTerminal(`/terima        - Setujui penjualan senilai ${formatCash(negoSession.currentBid)}`, 'sys');
    logToTerminal(`/tawar [harga] - Ajukan tawar balik (contoh: /tawar ${Math.round(negoSession.currentBid * 1.25)})`, 'sys');
    logToTerminal(`/rayu [alasan] - Bujuk buyer dengan menyebutkan fitur mobil (contoh: /rayu mobil ini punya ban monster)`, 'sys');
    logToTerminal(`/lewati        - Batalkan nego & cari buyer lain (GRATIS)`, 'sys');
}

function processTerminalCommand(inputLine) {
    const line = inputLine.trim();
    if (line === "") return;
    
    logToTerminal(line, 'user');
    terminalCliInput.value = '';
    
    const parts = line.split(" ");
    const cmd = parts[0].toLowerCase();
    
    if (cmd === "/terima") {
        executeAcceptDeal();
    } else if (cmd === "/tawar") {
        if (parts.length < 2) {
            logToTerminal(`ERROR: Format perintah salah. Gunakan /tawar [angka-harga]`, 'error');
            return;
        }
        const offer = parseInt(parts[1]);
        if (isNaN(offer) || offer <= 0) {
            logToTerminal(`ERROR: Harga penawaran tidak valid.`, 'error');
            return;
        }
        executeCounterOffer(offer);
    } else if (cmd === "/rayu") {
        const reason = parts.slice(1).join(" ");
        if (reason.trim() === "") {
            logToTerminal(`ERROR: Format perintah salah. Gunakan /rayu [alasan/fitur mobil]`, 'error');
            logToTerminal(`Contoh: /rayu mobil ini dilengkapi dengan ban monster dan bumper duri penabrak`, 'sys');
            return;
        }
        executePersuade(reason);
    } else if (cmd === "/lewati") {
        executeSkipNegotiation();
    } else {
        logToTerminal(`ERROR: Perintah '${cmd}' tidak dikenali. Ketik /terima, /tawar [harga], /rayu [alasan], atau /lewati.`, 'error');
    }
}

// 1. Terima Deal
function executeAcceptDeal() {
    const profit = negoSession.currentBid - negoSession.car.investment;
    
    gameState.cash += negoSession.currentBid;
    
    // Clear slot
    gameState.slots[activeSlotIndex] = { occupied: false, car: null };
    
    logToTerminal(`PENGIRIMAN DATA TRANSAKSI... BERHASIL!`, 'sys');
    logToTerminal(`HARGA DEAL SEPAKAT: ${formatCash(negoSession.currentBid)}`, 'success');
    logToTerminal(`Kas Studio (Total): ${formatCash(gameState.cash)}`, 'sys');
    
    // Track narrative sales progression & buyer relationship trust
    gameState.totalSales = (gameState.totalSales || 0) + 1;
    if (!gameState.buyerTrust || typeof gameState.buyerTrust !== 'object') gameState.buyerTrust = {};
    const buyerId = negoSession.buyer ? negoSession.buyer.id : null;
    if (buyerId) {
        gameState.buyerTrust[buyerId] = (gameState.buyerTrust[buyerId] || 0) + 1;
        const dealsWithBuyer = gameState.buyerTrust[buyerId];
        if (dealsWithBuyer === 1) {
            logToTerminal(`[KARIER STUDIO]: ${negoSession.buyer.name} mencatat kontak bengkel Anda untuk pesanan berikutnya.`, 'sys');
        } else if (dealsWithBuyer === 3) {
            logToTerminal(`[MILESTONE RELASI]: ${negoSession.buyer.name} resmi menjadi Mitra Prioritas bengkel Anda (+kesabaran & bonus tawaran)!`, 'success');
        }
    }
    if (gameState.totalSales === 1) {
        logToTerminal(`[BAB 1 — DEBUT BENGKEL]: Transaksi pertama berhasil! Nama bengkel Anda mulai dibicarakan di pasar lokal.`, 'success');
    } else if (gameState.totalSales === 5) {
        logToTerminal(`[BAB 2 — REPUTASI NAIK]: 5 unit terjual! Klien korporat & tambang mulai bersaing memperebutkan karya Anda.`, 'success');
    }

    if (negoSession.isSpecialOrder) {
        const wasPlacementMission = Boolean(negoSession.isPlacementDeal);
        if (gameState.orderTimerId) {
            clearInterval(gameState.orderTimerId);
            gameState.orderTimerId = null;
        }
        gameState.activeOrder = null;
        specialOrderCard.classList.add('empty');
        specialOrderCard.classList.remove('placement-mission');

        if (wasPlacementMission) {
            if (profit > 0) {
                if (!Array.isArray(gameState.placementBuyers)) gameState.placementBuyers = [];
                if (negoSession.buyer && !gameState.placementBuyers.includes(negoSession.buyer.id)) {
                    gameState.placementBuyers.push(negoSession.buyer.id);
                }
                gameState.placementProgress = gameState.placementBuyers.length;
                gameState.winStreak++;
                gameState.loseStreak = 0;

                if (gameState.placementProgress >= CONFIG.PLACEMENT_STEPS) {
                    gameState.rank = 6;
                    gameState.inPlacement = false;
                    gameState.stars = CONFIG.MAX_STARS;
                    logToTerminal(`MYTHIC PLACEMENT (${gameState.placementProgress}/${CONFIG.PLACEMENT_STEPS}) SELESAI! Rank naik menjadi MYTHIC IMMORTAL!`, 'success');
                    alert("🏆 SELAMAT! Anda telah menyelesaikan seluruh misi khusus MYTHIC PLACEMENT (7 buyer berbeda) dan resmi mencapai Rank tertinggi: MYTHIC IMMORTAL!");
                } else {
                    logToTerminal(`MYTHIC PLACEMENT (${gameState.placementProgress}/${CONFIG.PLACEMENT_STEPS}): Pesanan ${negoSession.buyer.name} selesai!`, 'success');
                    dispatchMythicPlacementMissionIfReady();
                }
            } else {
                logToTerminal(`Misi MYTHIC PLACEMENT gagal karena penjualan rugi sebesar -${formatCash(Math.abs(profit))}`, 'warn');
                applyFailurePenalty();
            }
        } else {
            // Regular Special order success: +1 star, cash reward is already included in bid price
            logToTerminal(`MISI KHUSUS BERHASIL! Anda menyelesaikan pesanan klien tepat waktu!`, 'success');

            if (!gameState.inPlacement && gameState.rank < 6) {
                gameState.stars = Math.min(CONFIG.MAX_STARS, gameState.stars + 1);
                if (gameState.stars >= CONFIG.MAX_STARS) {
                    if (gameState.rank === CONFIG.MAX_RANK_INDEX) {
                        enterMythicPlacementPhase();
                    } else {
                        rankUp();
                    }
                }
            }

            gameState.winStreak++;
            gameState.loseStreak = 0;
        }
    } else {
        // Normal deal success
        if (profit > 0) {
            logToTerminal(`Transaksi sukses! Profit bersih sebesar +${formatCash(profit)}`, 'success');
            
            if (!gameState.inPlacement) {
                // Add regular star (during placement, progress only advances via MYTHIC PLACEMENT missions for 7 different buyers)
                gameState.stars++;
                if (gameState.stars >= CONFIG.MAX_STARS) {
                    if (gameState.rank === CONFIG.MAX_RANK_INDEX) {
                        enterMythicPlacementPhase();
                    } else {
                        rankUp();
                    }
                }
            } else {
                logToTerminal(`Info: Dalam fase MYTHIC PLACEMENT, selesaikan Misi Khusus MYTHIC PLACEMENT untuk menambah progres buyer (${gameState.placementProgress}/${CONFIG.PLACEMENT_STEPS}).`, 'sys');
                dispatchMythicPlacementMissionIfReady();
            }
            
            gameState.winStreak++;
            gameState.loseStreak = 0;
            
            // Tambah penguasaan / kemiripan gaya karakter pemain tiap transaksi sukses
            if (accountData && accountData.avatar) {
                if (!accountData.avatar.styleMastery) accountData.avatar.styleMastery = {};
                const curStyle = accountData.avatar.style || 'gaya_bos';
                const curMastery = accountData.avatar.styleMastery[curStyle] || 0;
                accountData.avatar.styleMastery[curStyle] = Math.min(100, curMastery + 20); // +20% per penjualan sukses hingga 100%
                localStorage.setItem('car_lab_account', JSON.stringify(accountData));
                logToTerminal(`[STYLE MASTERY]: Penjualan sukses meningkatkan kemahiran gaya ${curStyle} (+20%)!`, 'sys');
            }
            
            // Win streak bonus
            if (gameState.winStreak >= CONFIG.STREAK_BONUS_AT && !gameState.inPlacement && gameState.rank < 6) {
                gameState.stars = Math.min(CONFIG.MAX_STARS, gameState.stars + CONFIG.STREAK_STAR_BONUS);
                logToTerminal(`WIN STREAK ${gameState.winStreak}x! Bonus +${CONFIG.STREAK_STAR_BONUS} Bintang Reputasi! 🔥`, 'success');
                if (gameState.stars >= CONFIG.MAX_STARS) {
                    if (gameState.rank === CONFIG.MAX_RANK_INDEX) {
                        enterMythicPlacementPhase();
                    } else {
                        rankUp();
                    }
                }
            }
        } else {
            // Successful sale but loss in components (Jual rugi)
            logToTerminal(`Transaksi selesai namun rugi sebesar -${formatCash(Math.abs(profit))}`, 'warn');
            applyFailurePenalty();
        }
    }
    
    saveGameData();
    updateHUD();
    renderDashboardSlots();
    
    setTimeout(() => {
        exitNegotiationScreen();
    }, 3000);
}

// 2. Counter-Offer (Tawar Balik)
function executeCounterOffer(offer) {
    negoSession.counterCount++;
    
    // Evaluation math logic
    const margin = offer / negoSession.initialBid;
    
    // Auto accept up to dynamic threshold (1.50x + affinity buff)
    const playerAv = getPlayerAvatarData();
    const affinityPct = calculateBuyerAffinity(negoSession.buyer.id, playerAv.style);
    const affinityMarginBonus = (affinityPct - 50) * 0.003; // e.g. 95% -> +13.5% margin
    const allowedMargin = Math.max(1.30, 1.50 + affinityMarginBonus);
    const success = (margin <= allowedMargin);
    
    if (success) {
        negoSession.currentBid = offer;
        const dialogue = getBuyerDialogue(negoSession.buyer.id, 'tawar_sukses', { offer: offer });
        logToTerminal(`${negoSession.buyer.name}: "${dialogue}"`, 'success');
        logToTerminal(`AUTO-ACCEPT: Transaksi diterima secara otomatis! Menyelesaikan penjualan...`, 'sys');
        
        // Auto accept deal!
        setTimeout(() => {
            executeAcceptDeal();
        }, 1200);
    } else {
        // Rejection compromise without losing patience (no walkouts)
        const maxNego = Math.round(negoSession.initialBid * allowedMargin);
        logToTerminal(`${negoSession.buyer.name}: "Tawaran Anda terlalu tinggi! Anggaran maksimal saya adalah ${formatCash(maxNego)}. Tolong ajukan penawaran di bawah itu."`, 'normal');
    }
}

// 3. Persuade (Rayu)
function executePersuade(reason) {
    if (negoSession.persuaded) {
        logToTerminal(`Anda sudah merayu buyer sebelumnya. Ulangi bujukan tidak akan menambah pengaruh.`, 'warn');
        return;
    }
    if (negoSession.patience <= 0) {
        logToTerminal(`Kesabaran buyer habis untuk mendengar rayuan Anda.`, 'error');
        return;
    }
    
    negoSession.patience--;
    updateTerminalPatienceDisplay();
    
    logToTerminal(`Anda mencoba membujuk buyer...`, 'user');
    logToTerminal(`Argumen Anda: "${reason}"`, 'user');
    
    // Keyword matching logic
    const text = reason.toLowerCase();
    const buyerKeywords = BUYER_KEYWORDS[negoSession.buyer.id];
    
    let matchedLikes = [];
    let matchedHates = [];
    
    if (buyerKeywords) {
        buyerKeywords.likes.forEach(kw => {
            if (text.includes(kw)) matchedLikes.push(kw);
        });
        buyerKeywords.hates.forEach(kw => {
            if (text.includes(kw)) matchedHates.push(kw);
        });
    }
    
    // Base success chance: 50%
    let successChance = 0.50;
    
    // Add bonus for matched likes in text
    if (matchedLikes.length > 0) {
        successChance += 0.20 * matchedLikes.length;
        logToTerminal(`[INFO]: Klien tampak tertarik karena Anda menyebutkan: [${matchedLikes.join(", ")}]!`, 'success');
    }
    
    // Subtract penalty for matched hates in text
    if (matchedHates.length > 0) {
        successChance -= 0.30 * matchedHates.length;
        logToTerminal(`[WARNING]: Klien tampak kurang senang karena Anda menyebutkan: [${matchedHates.join(", ")}]!`, 'error');
    }
    
    // Add buff/debuff for actual physical components installed on the car
    negoSession.buyer.likes.forEach(like => {
        if (negoSession.car.parts.some(p => p.templateId === like)) successChance += 0.15;
    });
    negoSession.buyer.hates.forEach(hate => {
        if (negoSession.car.parts.some(p => p.templateId === hate)) successChance -= 0.25;
    });
    
    // Personality Style Affinity Buff
    const playerAv = getPlayerAvatarData();
    const affinityPct = calculateBuyerAffinity(negoSession.buyer.id, playerAv.style);
    if (affinityPct >= 80) {
        successChance += 0.15;
    } else if (affinityPct <= 50) {
        successChance -= 0.10;
    }
    
    successChance = Math.max(0.05, Math.min(0.95, successChance));
    const success = Math.random() < successChance;
    
    if (success) {
        negoSession.persuaded = true;
        // Raise current bid by 12% + affinity bonus (up to 5% extra)
        const affinityBonusPct = (affinityPct >= 80) ? 0.05 : 0;
        const bonus = Math.round(negoSession.currentBid * (0.12 + affinityBonusPct));
        negoSession.currentBid += bonus;
        
        const dialogue = getBuyerDialogue(negoSession.buyer.id, 'rayu_sukses', { price: negoSession.currentBid });
        logToTerminal(`${negoSession.buyer.name}: "${dialogue}"`, 'success');
        logToTerminal(`Pengaruh rayuan aktif: Kemungkinan tawar balik sukses meningkat!`, 'sys');
    } else {
        const dialogue = getBuyerDialogue(negoSession.buyer.id, 'rayu_gagal');
        logToTerminal(`${negoSession.buyer.name}: "${dialogue}"`, 'normal');
    }
}

// 4. Skip / Roll Ulang Gratis
function executeSkipNegotiation() {
    logToTerminal(`Membatalkan negosiasi saat ini... GRATIS.`, 'sys');
    logToTerminal(`Mencari hubungan buyer baru...`, 'sys');
    
    setTimeout(() => {
        triggerLaunchNegotiation();
    }, 500);
}

// Walkout Logic
function executeWalkout() {
    const dialogue = getBuyerDialogue(negoSession.buyer.id, 'walkout');
    logToTerminal(`${negoSession.buyer.name}: "${dialogue}"`, 'error');
    applyFailurePenalty();
    
    saveGameData();
    updateHUD();
    
    setTimeout(() => {
        exitNegotiationScreen();
    }, 3000);
}

function applyFailurePenalty() {
    gameState.winStreak = 0;
    gameState.loseStreak++;
    
    // Reputasi penalty
    if (gameState.inPlacement) {
        // Break placement streak!
        gameState.placementProgress = 0;
        gameState.placementBuyers = [];
        if (gameState.activeOrder && gameState.activeOrder.isPlacementMission) {
            gameState.activeOrder = null;
        }
        logToTerminal(`Tantangan Mythic Placement terputus! Misi direset ke 0/7.`, 'error');
        dispatchMythicPlacementMissionIfReady();
    } else {
        if (gameState.stars > 0) {
            gameState.stars--;
        } else {
            gameState.rank = Math.max(0, gameState.rank - 1);
            gameState.stars = 9;
        }
    }
    
    // Lose streak bonus penalty
    if (gameState.loseStreak >= 2) {
        if (gameState.inPlacement) {
            gameState.placementProgress = 0;
            gameState.placementBuyers = [];
        } else {
            if (gameState.stars >= 2) gameState.stars -= 2;
            else {
                gameState.rank = Math.max(0, gameState.rank - 1);
                gameState.stars = 8;
            }
            logToTerminal(`LOSE STREAK ${gameState.loseStreak}x! Reputasi berkurang tambahan -2 Bintang! 📉`, 'error');
        }
    }
}

function updateTerminalPatienceDisplay() {
    let starsStr = "";
    for (let i = 0; i < negoSession.maxPatience; i++) {
        starsStr += i < negoSession.patience ? "■" : "□";
    }
    logToTerminal(`[Kesabaran Buyer: ${starsStr}]`, 'sys');
}

function rankUp() {
    if (gameState.rank < 5) {
        gameState.rank++;
        gameState.stars = 0;
        alert(`🎉 SELAMAT! Reputasi Anda meningkat. Rank naik menjadi: ${RANKS[gameState.rank].name.toUpperCase()}!`);
    }
}

function exitNegotiationScreen() {
    document.getElementById('terminal-negotiation-screen').classList.remove('active');
    document.getElementById('dashboard-screen').classList.add('active');
}

// --- BUTTONS & EVENT LISTENERS SETUP ---


// --- PROFILE SETTINGS MODAL SYSTEM ---
function openProfileSettingsModal() {
    const modal = document.getElementById("profile-settings-modal");
    if (!modal) return;
    
    // Fill current values
    const inUsername = document.getElementById("setting-input-username");
    const inStudio = document.getElementById("setting-input-studioname");
    if (inUsername && accountData) inUsername.value = accountData.username || "";
    if (inStudio && accountData) inStudio.value = accountData.studioName || "";
    
    updateProfileModalPauseUI();
    updateProfileModalLangUI();
    updateProfileModalMissionUI();
    updateProfileModalAvatarUI();
    
    openAccessibleModal(modal, '#setting-input-username', closeProfileSettingsModal);
}

function closeProfileSettingsModal() {
    const modal = document.getElementById("profile-settings-modal");
    if (modal) closeAccessibleModal(modal);
}

function updateProfileModalPauseUI() {
    const statusEl = document.getElementById("profile-pause-status");
    const btnPause = document.getElementById("btn-profile-toggle-pause");
    if (!statusEl || !btnPause) return;
    
    if (gameState.isPaused) {
        statusEl.innerHTML = currentLang === "id" ? `STATUS: <span style="color:var(--red);font-weight:bold;">DIJEDA (PAUSED)</span>` : `STATUS: <span style="color:var(--red);font-weight:bold;">PAUSED</span>`;
        btnPause.innerHTML = currentLang === "id" ? `<i class="fa-solid fa-play"></i> LANJUTKAN (RESUME)` : `<i class="fa-solid fa-play"></i> RESUME GAME`;
        btnPause.className = "btn btn-danger btn-sm";
    } else {
        statusEl.innerHTML = currentLang === "id" ? `STATUS: <span style="color:var(--green);font-weight:bold;">BERJALAN (NORMAL)</span>` : `STATUS: <span style="color:var(--green);font-weight:bold;">RUNNING (NORMAL)</span>`;
        btnPause.innerHTML = currentLang === "id" ? `<i class="fa-solid fa-pause"></i> JEDA GAME (PAUSE)` : `<i class="fa-solid fa-pause"></i> PAUSE GAME`;
        btnPause.className = "btn btn-warning btn-sm";
    }
}

function updateProfileModalLangUI() {
    document.querySelectorAll(".lang-choice-btn").forEach(btn => {
        if (btn.dataset.lang === currentLang) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });
}

function updateProfileModalMissionUI() {
    const curFreq = (gameState.missionFrequency || (accountData && accountData.missionFreq) || "standard");
    document.querySelectorAll(".mission-choice-btn").forEach(btn => {
        if (btn.dataset.freq === curFreq) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });
}

function setupProfileModalListeners() {
    setupAvatarEventListeners();
    const hudAvatar = document.getElementById("hud-avatar");
    if (hudAvatar) {
        hudAvatar.style.cursor = "pointer";
        hudAvatar.title = currentLang === "id" ? "Klik untuk Buka Pengaturan Profil" : "Click to Open Profile Settings";
        hudAvatar.addEventListener("click", openProfileSettingsModal);
    }
    
    const btnClose = document.getElementById("btn-close-profile-modal");
    if (btnClose) {
        btnClose.addEventListener("click", closeProfileSettingsModal);
    }
    
    // 1. Save Username
    const btnSaveUser = document.getElementById("btn-save-username");
    if (btnSaveUser) {
        btnSaveUser.addEventListener("click", () => {
            const inUser = document.getElementById("setting-input-username");
            const val = inUser ? inUser.value.trim() : "";
            if (!val) {
                alert(currentLang === "id" ? "Username tidak boleh kosong!" : "Username cannot be empty!");
                return;
            }
            if (!accountData) accountData = {};
            accountData.username = val;
            localStorage.setItem("car_lab_account", JSON.stringify(accountData));
            syncHUDAvatarDisplay();
            alert(currentLang === "id" ? "Username berhasil diperbarui!" : "Username updated successfully!");
        });
    }
    
    // 2. Save Studio Name
    const btnSaveStudio = document.getElementById("btn-save-studioname");
    if (btnSaveStudio) {
        btnSaveStudio.addEventListener("click", () => {
            const inStudio = document.getElementById("setting-input-studioname");
            const val = inStudio ? inStudio.value.trim() : "";
            if (!val) {
                alert(currentLang === "id" ? "Nama bengkel tidak boleh kosong!" : "Workshop name cannot be empty!");
                return;
            }
            if (!accountData) accountData = {};
            accountData.studioName = val;
            localStorage.setItem("car_lab_account", JSON.stringify(accountData));
            const studioEl = document.getElementById("hud-studio-name");
            if (studioEl) studioEl.innerText = val;
            alert(currentLang === "id" ? "Nama bengkel berhasil diperbarui!" : "Workshop name updated successfully!");
        });
    }
    
    // 4. Lang choice buttons
    document.querySelectorAll(".lang-choice-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const chosenLang = btn.dataset.lang;
            if (chosenLang !== currentLang) {
                setLanguage(chosenLang);
            }
        });
    });
    
    // 5. Toggle Pause
    const btnPause = document.getElementById("btn-profile-toggle-pause");
    if (btnPause) {
        btnPause.addEventListener("click", () => {
            gameState.isPaused = !gameState.isPaused;
            updateProfileModalPauseUI();
            saveGameData();
            if (!gameState.isPaused) {
                dispatchMythicPlacementMissionIfReady();
            }
        });
    }
    
    // 6. Mission frequency choices
    document.querySelectorAll(".mission-choice-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const freq = btn.dataset.freq;
            gameState.missionFrequency = freq;
            if (accountData) {
                accountData.missionFreq = freq;
                localStorage.setItem("car_lab_account", JSON.stringify(accountData));
            }
            saveGameData();
            updateProfileModalMissionUI();
            startSpecialOrderTriggers();
            const msg = currentLang === "id" 
                ? `Pengaturan misi khusus diubah menjadi: ${freq === "none" ? "Tidak (Nonaktif)" : (freq === "frequent" ? "Sering" : "Standar (Sistem)")}` 
                : `Special mission frequency set to: ${freq === "none" ? "None (Disabled)" : (freq === "frequent" ? "Frequent" : "Standard")}`;
            alert(msg);
        });
    });
}

function setupGlobalEventListeners() {
    setupTestDriveEventListeners();
    setupProfileModalListeners();

    // Intro language selector buttons (no inline onclick for strict CSP)
    const btnLangId = document.getElementById('btn-lang-id');
    const btnLangEn = document.getElementById('btn-lang-en');
    if (btnLangId) btnLangId.addEventListener('click', () => selectLanguage('id'));
    if (btnLangEn) btnLangEn.addEventListener('click', () => selectLanguage('en'));

    // Dismiss onboarding banner
    const btnDismissOnboard = document.getElementById('btn-dismiss-onboarding');
    if (btnDismissOnboard) {
        btnDismissOnboard.addEventListener('click', () => {
            gameState.onboardingDismissed = true;
            saveGameData();
            renderOnboardingChecklist();
        });
    }

    // Explicit Save Share Link Export
    const btnExportSave = document.getElementById('btn-export-save-url');
    if (btnExportSave) {
        btnExportSave.addEventListener('click', exportSaveShareLink);
    }

    // Open catalog button in slots & clicking the empty workspace slot dashed area
    document.querySelectorAll('.btn-open-dealer').forEach((btn, index) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            activeSlotIndex = index;
            openDealerCatalog();
        });
    });

    slotCards.forEach((card, index) => {
        if (!card) return;
        const openIfEmpty = () => {
            const slot = gameState.slots[index];
            if (!slot || !slot.occupied) {
                activeSlotIndex = index;
                openDealerCatalog();
            }
        };
        card.addEventListener('click', openIfEmpty);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                const slot = gameState.slots[index];
                if (!slot || !slot.occupied) {
                    e.preventDefault();
                    openIfEmpty();
                }
            }
        });
    });
    
    // Close Catalog Modal
    document.getElementById('btn-close-dealer').addEventListener('click', () => {
        closeAccessibleModal(dealerModal);
    });
    
    // Catalog Filter Search
    dealerSearch.addEventListener('input', () => {
        const activeTab = document.querySelector('.category-tab-link.active');
        const activeFilter = document.querySelector('.filter-btn.active');
        const searchVal = dealerSearch.value;
        const catIdFinal = activeTab ? (activeTab.dataset.cat || "all") : "all";
        
        renderCatalogGrid(catIdFinal, activeFilter.dataset.filter, searchVal);
    });
    
    // Catalog Filter Buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const activeTab = document.querySelector('.category-tab-link.active');
            const catIdFinal = activeTab ? (activeTab.dataset.cat || "all") : "all";
            
            renderCatalogGrid(catIdFinal, btn.dataset.filter, dealerSearch.value);
        });
    });
    
    // Dashboard Slot action buttons
    document.querySelectorAll('.btn-edit-slot').forEach((btn, index) => {
        btn.addEventListener('click', () => {
            openStudioEditor(index);
        });
    });
    
    document.querySelectorAll('.btn-sell-slot').forEach((btn, index) => {
        btn.addEventListener('click', () => {
            const slot = gameState.slots[index];
            if (slot.occupied && slot.car.parts.length < 3) {
                alert("Mobil belum selesai dirancang! Pasang minimal 3 komponen di Studio Desain sebelum menjual.");
                return;
            }
            activeSlotIndex = index;
            triggerLaunchNegotiation();
        });
    });
    
    // Special Order Accept button
    btnAcceptOrder.addEventListener('click', () => {
        if (!gameState.activeOrder) return;
        
        // Find empty slot to place sasis
        const emptyIdx = gameState.slots.findIndex(s => !s.occupied);
        if (emptyIdx === -1) {
            alert("Workspace Penuh! Selesaikan atau ganti mobil di slot lain terlebih dahulu.");
            return;
        }
        
        // Find any cheapest model of the target sasis class in catalog
        const matchCar = CARS_CATALOG.find(c => c.baseChassis === gameState.activeOrder.type && c.variant === "Cheapest")
            || CARS_CATALOG.find(c => c.baseChassis === gameState.activeOrder.type);
        if (!matchCar) return;
        activeSlotIndex = emptyIdx;
        selectChassisForActiveSlot(matchCar);
    });
    
    // Back to Dashboard from Studio
    document.getElementById('btn-back-to-dashboard').addEventListener('click', () => {
        if (previewOriginalParts !== null) cancelLivePartPreview(true);
        resetCanvasRotation();
        document.getElementById('studio-screen').classList.remove('active');
        document.getElementById('dashboard-screen').classList.add('active');
        renderDashboardSlots();
        updateHUD();
    });
    
    // Studio Launch Sell Button
    document.getElementById('btn-launch-sell').addEventListener('click', () => {
        if (previewOriginalParts !== null) cancelLivePartPreview(true);
        if (placedParts.length < 3) {
            alert(currentLang === 'id'
                ? "Mobil belum selesai dirancang! Pasang minimal 3 komponen di Studio Desain sebelum menjual."
                : "Car is not finished! Install at least 3 components in the Design Studio before selling.");
            return;
        }
        triggerLaunchNegotiation();
    });
    
    // Tab switching (Left Sidebar component selection)
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderPartsDrawer(btn.dataset.tab);
        });
    });
    
    // Color picking swatches in Editor (works live even while previewing a part)
    colorSwatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            applyColor(swatch.dataset.color);
            saveActiveSlotChanges();
        });
    });
    
    // Move all installed parts to Inventory
    document.getElementById('btn-clear-canvas').addEventListener('click', () => {
        if (previewOriginalParts !== null) cancelLivePartPreview(true);
        if (placedParts.length === 0) return;
        const t = LANG[currentLang] || LANG.id;
        if (confirm(t.confirm_clear)) {
            placedParts.forEach(p => {
                if (p && p.id !== 'preview-temp-part' && p.templateId) {
                    addPartToInventory(p.templateId, 1);
                }
            });
            placedParts = [];
            selectPart(null);
            renderPlacedParts();
            saveActiveSlotChanges();
            renderPartsDrawer(activeStudioTab);
        }
    });
    
    // Transform operations
    // Transform operations (wrapped in checks since they are replaced in HTML by installed list)
    const btnFlip = document.getElementById('transform-flip');
    if (btnFlip) {
        btnFlip.addEventListener('click', () => {
            if (selectedPartIndex !== null) {
                placedParts[selectedPartIndex].flipped = !placedParts[selectedPartIndex].flipped;
                renderPlacedParts();
                saveActiveSlotChanges();
            }
        });
    }
    const btnScaleUp = document.getElementById('transform-scale-up');
    if (btnScaleUp) {
        btnScaleUp.addEventListener('click', () => {
            if (selectedPartIndex !== null) {
                placedParts[selectedPartIndex].scale = Math.min(2.5, placedParts[selectedPartIndex].scale + 0.1);
                renderPlacedParts();
                saveActiveSlotChanges();
            }
        });
    }
    const btnScaleDown = document.getElementById('transform-scale-down');
    if (btnScaleDown) {
        btnScaleDown.addEventListener('click', () => {
            if (selectedPartIndex !== null) {
                placedParts[selectedPartIndex].scale = Math.max(0.4, placedParts[selectedPartIndex].scale - 0.1);
                renderPlacedParts();
                saveActiveSlotChanges();
            }
        });
    }
    const btnRotLeft = document.getElementById('transform-rotate-left');
    if (btnRotLeft) {
        btnRotLeft.addEventListener('click', () => {
            if (selectedPartIndex !== null) {
                placedParts[selectedPartIndex].rotation = (placedParts[selectedPartIndex].rotation - 15) % 360;
                renderPlacedParts();
                saveActiveSlotChanges();
            }
        });
    }
    const btnRotRight = document.getElementById('transform-rotate-right');
    if (btnRotRight) {
        btnRotRight.addEventListener('click', () => {
            if (selectedPartIndex !== null) {
                placedParts[selectedPartIndex].rotation = (placedParts[selectedPartIndex].rotation + 15) % 360;
                renderPlacedParts();
                saveActiveSlotChanges();
            }
        });
    }
    
    const btnStore = document.getElementById('transform-store');
    if (btnStore) {
        btnStore.addEventListener('click', () => {
            if (selectedPartIndex !== null && placedParts[selectedPartIndex]) {
                const part = placedParts[selectedPartIndex];
                if (part.id === 'preview-temp-part') return;
                if (part.templateId) addPartToInventory(part.templateId, 1);
                placedParts.splice(selectedPartIndex, 1);
                selectPart(null);
                renderPlacedParts();
                saveActiveSlotChanges();
                renderPartsDrawer(activeStudioTab);
            }
        });
    }

    const btnDelete = document.getElementById('transform-delete');
    if (btnDelete) {
        btnDelete.addEventListener('click', () => {
            if (selectedPartIndex !== null && placedParts[selectedPartIndex]) {
                const part = placedParts[selectedPartIndex];
                if (part.id === 'preview-temp-part') return;
                const refund = Math.round(part.price * 0.5);
                gameState.cash += refund;
                studioCashVal.innerText = `${formatCash(gameState.cash)}`;
                alert(currentLang === 'id'
                    ? `Komponen dijual! Anda mendapatkan pengembalian kas 50% sebesar ${formatCash(refund)}.`
                    : `Component sold! You received a 50% cash refund of ${formatCash(refund)}.`);

                placedParts.splice(selectedPartIndex, 1);
                selectPart(null);
                renderPlacedParts();
                saveActiveSlotChanges();
                updateHUD();
                renderPartsDrawer(activeStudioTab);
            }
        });
    }
    
    // Reset game button: deletes BOTH active account history & game progress permanently
    document.getElementById('btn-reset-game').addEventListener('click', () => {
        const confirmMsg = currentLang === 'id'
            ? "Yakin ingin menghapus akun aktif, seluruh progres kas, reputasi rank, dan workspace dari riwayat The Next Car Design? Tindakan ini tidak bisa dibatalkan!"
            : "Are you sure you want to delete the active account, all cash progress, rank reputation, and workspace data? This cannot be undone!";
        if (confirm(confirmMsg)) {
            localStorage.removeItem('keep_notes_car_lab_save');
            localStorage.removeItem('car_lab_account');
            localStorage.removeItem('car_lab_save_backup');
            accountData = null;
            if (window.location.search) {
                window.history.replaceState({}, document.title, window.location.pathname);
            }
            location.reload();
        }
    });
    
    // Unified Terminal Command Prompt Action Buttons (no prompt(), no empty /rayu error)
    function prepareTerminalCommand(prefix, helpText) {
        if (!terminalCliInput) return;
        terminalCliInput.value = prefix;
        terminalCliInput.focus();
        terminalCliInput.setSelectionRange(prefix.length, prefix.length);
        if (helpText) logToTerminal(helpText, 'sys');
    }

    document.getElementById('btn-term-accept').addEventListener('click', () => {
        processTerminalCommand("/terima");
    });
    document.getElementById('btn-term-counter').addEventListener('click', () => {
        const exampleBid = negoSession && negoSession.currentBid ? Math.round(negoSession.currentBid * 1.2) : 75000;
        prepareTerminalCommand('/tawar ', `Ketik angka harga setelah /tawar lalu tekan Enter (contoh: /tawar ${exampleBid})`);
    });
    document.getElementById('btn-term-persuade').addEventListener('click', () => {
        const hint = (negoSession && negoSession.buyer && negoSession.buyer.persuadeArg)
            ? `Ketik alasan setelah /rayu lalu tekan Enter (contoh: /rayu ${negoSession.buyer.persuadeArg})`
            : `Ketik alasan fitur mobil setelah /rayu lalu tekan Enter (contoh: /rayu mobil ini punya ban monster)`;
        prepareTerminalCommand('/rayu ', hint);
    });
    document.getElementById('btn-term-skip').addEventListener('click', () => {
        processTerminalCommand("/lewati");
    });
    
    // Terminal real-time text input submit
    terminalCliInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const val = terminalCliInput.value;
            processTerminalCommand(val);
        }
    });
    
    // Active initial load drawer
    renderPartsDrawer('wheels');

    // Create account button
    const btnCreateAcc = document.getElementById('btn-create-account');
    if (btnCreateAcc) {
        btnCreateAcc.addEventListener('click', createAccount);
    }

    // Enter key on account inputs
    ['input-username', 'input-studioname'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('keydown', (e) => { if (e.key === 'Enter') createAccount(); });
    });

    // Rotation buttons (using CONFIG.ROT_STEP)
    const rotYLeft = document.getElementById('rot-y-left');
    const rotYRight = document.getElementById('rot-y-right');
    const rotXUp = document.getElementById('rot-x-up');
    const rotXDown = document.getElementById('rot-x-down');
    const rotReset = document.getElementById('rot-reset');

    if (rotYLeft) rotYLeft.addEventListener('click', () => { carRotY = (carRotY - CONFIG.ROT_STEP) % 720; applyCanvasRotation(); });
    if (rotYRight) rotYRight.addEventListener('click', () => { carRotY = (carRotY + CONFIG.ROT_STEP) % 720; applyCanvasRotation(); });
    if (rotXUp) rotXUp.addEventListener('click', () => { carRotX = (carRotX - CONFIG.ROT_STEP) % 720; applyCanvasRotation(); });
    if (rotXDown) rotXDown.addEventListener('click', () => { carRotX = (carRotX + CONFIG.ROT_STEP) % 720; applyCanvasRotation(); });
    if (rotReset) rotReset.addEventListener('click', resetCanvasRotation);

    const btnToggleInterior = document.getElementById('btn-toggle-interior');
    if (btnToggleInterior) {
        btnToggleInterior.addEventListener('click', () => {
            viewInteriorActive = !viewInteriorActive;
            btnToggleInterior.classList.toggle('active', viewInteriorActive);
            if (viewInteriorActive) {
                btnToggleInterior.innerHTML = `<i class="fa-solid fa-couch"></i> Interior: ON`;
                if (studio3D.controls && studio3D.camera) {
                    studio3D.camera.position.set(0, 1.8, 3.5);
                    studio3D.controls.target.set(0, 0.8, 0);
                    studio3D.controls.update();
                }
            } else {
                btnToggleInterior.innerHTML = `<i class="fa-solid fa-couch"></i> Interior: OFF`;
                if (studio3D.controls && studio3D.camera) {
                    studio3D.camera.position.set(5.5, 2.5, 7.0);
                    studio3D.controls.target.set(0, 0.4, 0);
                    studio3D.controls.update();
                }
            }
            updateStudio3DModel();
        });
    }

    // Drag to rotate canvas
    const rotWrapper = document.getElementById('canvas-rotation-wrapper');
    if (rotWrapper) {
        let isDragging = false;
        let dragStartX = 0, dragStartY = 0;
        let dragStartRotX = 0, dragStartRotY = 0;

        rotWrapper.addEventListener('mousedown', (e) => {
            isDragging = true;
            dragStartX = e.clientX;
            dragStartY = e.clientY;
            dragStartRotX = carRotX;
            dragStartRotY = carRotY;
            rotWrapper.style.cursor = 'grabbing';
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const dx = e.clientX - dragStartX;
            const dy = e.clientY - dragStartY;
            carRotY = dragStartRotY + dx * 0.5;
            carRotX = dragStartRotX - dy * 0.5;
            carRotY = Math.max(-720, Math.min(720, carRotY));
            carRotX = Math.max(-720, Math.min(720, carRotX));
            applyCanvasRotation();
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
            rotWrapper.style.cursor = 'grab';
        });

        rotWrapper.style.cursor = 'grab';
    }

    // Terminal keyboard shortcuts (consistent with quick action buttons)
    document.addEventListener('keydown', (e) => {
        const termScreen = document.getElementById('terminal-negotiation-screen');
        if (!termScreen || !termScreen.classList.contains('active')) return;
        const input = document.getElementById('terminal-cli-input');
        if (e.key === 'Escape') { e.preventDefault(); processTerminalCommand('/lewati'); }
        else if ((e.key === 'r' || e.key === 'R') && document.activeElement !== input) {
            e.preventDefault();
            prepareTerminalCommand('/rayu ', 'Ketik alasan fitur mobil setelah /rayu lalu tekan Enter.');
        }
        else if ((e.key === 't' || e.key === 'T') && document.activeElement !== input) {
            e.preventDefault();
            prepareTerminalCommand('/tawar ', 'Ketik angka penawaran setelah /tawar lalu tekan Enter.');
        }
    });

    // AI Advisor
    setupAdvisorEvents();

    // Custom Gradient Maker button listener
    const btnApplyCustomGrad = document.getElementById('btn-apply-custom-grad');
    if (btnApplyCustomGrad) {
        btnApplyCustomGrad.addEventListener('click', () => {
            const c1 = document.getElementById('custom-grad-1').value || '#ff0055';
            const c2 = document.getElementById('custom-grad-2').value || '#00ffcc';
            applyColor(`custom-grad:${c1}:${c2}`);
            saveActiveSlotChanges();
        });
    }

    // Chassis Purchase Preview Modal Listeners
    const btnClosePreview = document.getElementById('btn-close-chassis-preview');
    if (btnClosePreview) {
        btnClosePreview.addEventListener('click', closeChassisPurchasePreview);
    }
    const btnCancelPreview = document.getElementById('btn-cancel-chassis-preview');
    if (btnCancelPreview) {
        btnCancelPreview.addEventListener('click', closeChassisPurchasePreview);
    }
    const btnConfirmBuy = document.getElementById('btn-confirm-buy-chassis');
    if (btnConfirmBuy) {
        btnConfirmBuy.addEventListener('click', () => {
            if (pendingPurchaseCar) {
                selectChassisForActiveSlot(pendingPurchaseCar);
            }
        });
    }

    // Live Non-blocking Part Preview Bar & keyboard shortcuts (Enter = buy, Esc = cancel)
    const btnCancelLivePreview = document.getElementById('btn-cancel-live-preview');
    if (btnCancelLivePreview) {
        btnCancelLivePreview.addEventListener('click', () => cancelLivePartPreview(true));
    }
    const btnConfirmLivePreview = document.getElementById('btn-confirm-live-preview');
    if (btnConfirmLivePreview) {
        btnConfirmLivePreview.addEventListener('click', confirmLivePartPreview);
    }

    document.addEventListener('keydown', (e) => {
        if (modalStack.length > 0 || !pendingPurchasePart) return;
        const studioScreen = document.getElementById('studio-screen');
        const previewBar = document.getElementById('live-part-preview-bar');
        if (!studioScreen || !studioScreen.classList.contains('active')) return;
        if (!previewBar || previewBar.classList.contains('hidden')) return;

        if (e.key === 'Escape') {
            e.preventDefault();
            cancelLivePartPreview(true);
            return;
        }

        if (e.key === 'Enter' && !e.repeat) {
            const activeEl = document.activeElement;
            const tag = activeEl ? activeEl.tagName : '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (activeEl && activeEl.isContentEditable)) return;
            if (activeEl && activeEl.id === 'btn-cancel-live-preview') return;
            e.preventDefault();
            confirmLivePartPreview();
        }
    });

    const btnClosePartPreview = document.getElementById('btn-close-part-preview');
    if (btnClosePartPreview) {
        btnClosePartPreview.addEventListener('click', () => cancelLivePartPreview(true));
    }
    const btnCancelPartPreview = document.getElementById('btn-cancel-part-preview');
    if (btnCancelPartPreview) {
        btnCancelPartPreview.addEventListener('click', () => cancelLivePartPreview(true));
    }
    const btnConfirmBuyPart = document.getElementById('btn-confirm-buy-part');
    if (btnConfirmBuyPart) {
        btnConfirmBuyPart.addEventListener('click', () => {
            if (pendingPurchasePart) {
                const partToBuy = pendingPurchasePart;
                const fromInventory = getPartInventoryCount(partToBuy.id) > 0;
                const canAfford = fromInventory || gameState.cash >= partToBuy.price;
                cancelLivePartPreview(!canAfford);
                buyAndInstallPart(partToBuy);
            }
        });
    }
}

// ─────────────────────────────────────────────
// AI CAR ADVISOR
// ─────────────────────────────────────────────
const PART_PRO_CON = {
    'wheel-alloy-sport':     { pro: 'Ringan, tambah speed',           con: 'Kurang kuat di offroad' },
    'wheel-jdm-classic':     { pro: 'Gaya JDM klasik, naik Flex',     con: 'Speed sedikit berkurang' },
    'wheel-chrome-luxury':   { pro: 'Flex tinggi, mewah',             con: 'Berat, eco turun' },
    'wheel-steelie':         { pro: 'Murah, defense naik',            con: 'Flex sangat turun' },
    'wheel-slick-racing':    { pro: 'Speed +45, grip balap',          con: 'Eco turun, mahal' },
    'wheel-at-offroad':      { pro: 'Defense +25, segala medan',      con: 'Speed berkurang' },
    'wheel-mt-mud':          { pro: 'Defense +50, cocok lumpur',      con: 'Speed -25, eco -15' },
    'wheel-drift-hard':      { pro: 'Flex +35, mudah drift',          con: 'Sedikit nambah accel time' },
    'wheel-monster':         { pro: 'Defense +35, wow-factor',        con: 'Speed -30, eco -20' },
    'wheel-tank':            { pro: 'Defense +80, tak terbendung',    con: 'Speed -60, sangat mahal' },
    'spoiler-carbon':        { pro: 'Speed +20, downforce GT',        con: 'Eco sedikit turun' },
    'spoiler-biplane':       { pro: 'Flex +55, super efek visual',    con: 'Speed -10, eco -15' },
    'spoiler-ducktail':      { pro: 'Speed +10, elegan klasik',       con: 'Efek minimal' },
    'spoiler-drag':          { pro: 'Speed +35, stabil lurus',        con: 'Eco turun sedikit' },
    'engine-i4':             { pro: 'Eco +10, hemat BBM',             con: 'Speed sedang' },
    'engine-v6':             { pro: 'Speed +65, performa sport',      con: 'Eco turun' },
    'engine-v8':             { pro: 'Speed +110, tenaga brutal',      con: 'Eco -15, mahal' },
    'engine-v12':            { pro: 'Speed +220, prestise tinggi',    con: 'Eco -30, sangat mahal' },
    'engine-rotary':         { pro: 'Speed +55, JDM iconic',          con: 'Eco turun' },
    'engine-electric':       { pro: 'Eco +45, torsi instan',          con: 'Mahal, tidak bersuara' },
    'engine-hydrogen':       { pro: 'Eco +80, zero karbon',           con: 'Speed moderat, mahal' },
    'engine-w16':            { pro: 'Speed +320, 1500HP',             con: 'Eco -50, sangat mahal' },
    'exhaust-standard':      { pro: 'Standar pabrik OEM, hening',     con: 'Performa netral' },
    'exhaust-straight':      { pro: 'Speed +18, suara keras',         con: 'Eco -10, berisik' },
    'exhaust-dual-sport':    { pro: 'Speed +12, gas buang lancar',    con: 'Eco -1' },
    'exhaust-titanium':      { pro: 'Speed +25, Flex +30',            con: 'Mahal' },
    'neon-blue':             { pro: 'Flex +25, tampilan keren',       con: 'Eco sedikit turun' },
    'neon-pink':             { pro: 'Flex +25, mencolok',             con: 'Eco sedikit turun' },
    'suspension-normal':     { pro: 'Kenyamanan standar pabrik',      con: 'Handling biasa' },
    'suspension-ceper':      { pro: 'Speed +25, Flex +35, JDM',      con: 'Defense -10, keras' },
    'suspension-air':        { pro: 'Flex +50, bisa rebah lantai',    con: 'Biaya instalasi' },
    'suspension-liftkit':    { pro: 'Defense +40, offroad tinggi',    con: 'Speed -15, aerodinamika turun' },
    'roof-solar':            { pro: 'Eco +50, ramah lingkungan',      con: 'Speed -5, mahal' },
    'front-ram':             { pro: 'Defense +90, intimidasi',        con: 'Speed -10, berat' },
    'tabung-nos':            { pro: 'Speed +120, akselerasi ekstrem', con: 'Eco -25, berbahaya' },
    'sticker-racing-stripes':{ pro: 'Gaya balap, speed +5',          con: 'Efek minimal' },
    'sticker-flame':         { pro: 'Flex +25, garang',              con: 'Efek performa minimal' },
    'sticker-carbon-hood':   { pro: 'Flex +30, karbon keren',        con: 'Biaya ekstra' },
    'interior-seat-sparco':  { pro: 'Flex +20, nyaman balap',        con: 'Tidak pengaruh speed' },
    'interior-rollcage':     { pro: 'Defense +45, safety',           con: 'Speed sedikit turun' },
};

let activeAiRecommendedPartIds = new Set();

function runAdvisorAnalysis(inputText) {
    const scores = {};
    function add(id, pts) { scores[id] = (scores[id] || 0) + pts; }

    const text = (inputText || '').toLowerCase();

    // Fast keyword matching
    if (/kencang|cepat|speed|balap|drift|drag|sirkuit|turbo|trek|tol|ngebut/i.test(text)) {
        add('engine-v8', 4); add('engine-v12', 3); add('engine-v6', 2); add('tabung-nos', 3);
        add('spoiler-drag', 3); add('spoiler-carbon', 2); add('wheel-slick-racing', 3); add('exhaust-titanium', 2);
    }
    if (/drift|jdm|jepang|japan|slide|oversteer|ceper/i.test(text)) {
        add('wheel-drift-hard', 4); add('suspension-ceper', 4); add('engine-rotary', 3);
        add('wheel-jdm-classic', 3); add('exhaust-straight', 2); add('sticker-sakura', 2);
    }
    if (/offroad|off-road|lumpur|gunung|tangguh|medan|becek|4x4|suv/i.test(text)) {
        add('wheel-mt-mud', 4); add('wheel-at-offroad', 3); add('front-ram', 3); add('engine-diesel-v8', 3);
    }
    if (/eco|listrik|elektrik|hijau|hemat|lingkungan|solar|hydrogen|ev|irit/i.test(text)) {
        add('engine-electric', 4); add('engine-hydrogen', 4); add('roof-solar', 4); add('engine-i4', 3);
    }
    if (/mewah|luxury|premium|elegan|prestis|bisnis|formal|sultan|kaya/i.test(text)) {
        add('wheel-chrome-luxury', 4); add('engine-v12', 3); add('engine-w16', 3); add('interior-seat-sparco', 2);
    }
    if (/keren|gaya|flex|tampilan|estetik|visual|stiker|dekorasi|modis|mencolok/i.test(text)) {
        add('neon-blue', 3); add('neon-pink', 3); add('sticker-flame', 3); add('sticker-carbon-hood', 3); add('spoiler-biplane', 3);
    }
    if (/aman|safety|keluarga|pelindung|crash|kebal|kuat|baja/i.test(text)) {
        add('interior-rollcage', 4); add('front-ram', 3); add('wheel-tank', 3);
    }
    if (/murah|budget|ekonomis|terjangkau|pas-pasan|merakyat/i.test(text)) {
        add('wheel-steelie', 3); add('engine-i4', 3); add('spoiler-ducktail', 2); add('engine-two-stroke', 2);
    }
    if (/muscle|mustang|v8|amerika|brutal|gahar|suara keras/i.test(text)) {
        add('engine-v8', 4); add('exhaust-straight', 3); add('sticker-racing-stripes', 3);
    }

    const allParts = {};
    Object.values(PARTS_LIBRARY).forEach(arr => arr.forEach(p => { allParts[p.id] = p; }));

    const sorted = Object.entries(scores)
        .filter(([id, sc]) => sc > 0 && allParts[id])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([id, score]) => ({ part: allParts[id], score }));

    // Store in global Set for highlighting inside any drawer tab
    activeAiRecommendedPartIds.clear();
    sorted.forEach(({ part }) => activeAiRecommendedPartIds.add(part.id));

    return sorted;
}

function renderAdvisorResult(recs) {
    const el = document.getElementById('advisor-result');
    if (!el) return;
    el.classList.remove('hidden');
    if (!recs.length) {
        el.innerHTML = '<div class="advisor-empty"><i class="fa-solid fa-robot"></i><br>Coba deskripsikan lebih spesifik! (contoh: kencang, JDM, offroad, eco)</div>';
        return;
    }
    el.innerHTML = '';
    recs.forEach(({ part, score }) => {
        const pc = PART_PRO_CON[part.id] || { pro: 'Menambah nilai sasis', con: 'Biaya tambahan' };
        const lvl = score >= 5 ? 'high' : 'med';
        const lbl = score >= 5 ? 'Sangat Cocok' : 'Cocok';
        const card = document.createElement('div');
        card.className = 'advisor-rec-card';
        card.innerHTML = `
            <div class="advisor-rec-name">
                <span>${part.name}</span>
                <span class="advisor-match-badge advisor-match-${lvl}">${lbl}</span>
            </div>
            <div class="advisor-rec-price">💰 ${formatCash(part.price)}</div>
            <div class="advisor-rec-desc">${part.desc}</div>
            <div class="advisor-pro-con">
                <div class="advisor-pro">✅ ${pc.pro}</div>
                <div class="advisor-con">⚠️ ${pc.con}</div>
            </div>
        `;
        el.appendChild(card);
    });
}

function setupAdvisorEvents() {
    const btnAsk    = document.getElementById('btn-ask-advisor');
    const btnToggle = document.getElementById('btn-toggle-advisor');
    const body      = document.getElementById('advisor-body');

    if (btnAsk) {
        btnAsk.addEventListener('click', () => {
            const inp = document.getElementById('advisor-input');
            if (!inp || !inp.value.trim()) return;
            const recs = runAdvisorAnalysis(inp.value);
            renderAdvisorResult(recs);
            // If in studio drawer, re-render current tab so neon glowing outlines appear
            const activeTab = document.querySelector('.parts-tabs .tab-btn.active');
            if (activeTab && partsDrawer) {
                renderPartsDrawer(activeTab.dataset.tab);
            }
        });
    }
    if (btnToggle && body) {
        btnToggle.addEventListener('click', () => {
            body.classList.toggle('collapsed');
            const icon = btnToggle.querySelector('i');
            if (icon) icon.className = body.classList.contains('collapsed')
                ? 'fa-solid fa-chevron-right'
                : 'fa-solid fa-chevron-down';
        });
    }
    const ta = document.getElementById('advisor-input');
    if (ta) {
        ta.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (btnAsk) btnAsk.click(); }
        });
    }
}


// ==========================================
// AVATAR SYSTEM (THREE.JS 3D & UPLOAD)
// ==========================================

const AVATAR_STYLES = [
    {
        id: "cewek_modis",
        name: "Cewek Modis",
        genderReq: "female",
        icon: "👗",
        desc: "Glamor, kacamata trendi & gaya modis elegan",
        affinityTitle: "Aura Tren & Gaya Mewah",
        affinityDesc: "Sangat disukai oleh Eksekutif Korporat (88%) dan Sultan Millennial (92%). Negosiasi produk estetis lebih persuasif!"
    },
    {
        id: "gaya_bos",
        name: "Gaya Bos",
        genderReq: "male",
        icon: "🚬",
        desc: "Keras kepala, topi fedora & cerutu bos tambang",
        affinityTitle: "Wibawa Tambang Berpengaruh",
        affinityDesc: "Koneksi seirama dengan Bos Tambang (95%) dan Kolektor Tua (80%). Tawar balik lebih disegani!"
    },
    {
        id: "pembalap_liar",
        name: "Pembalap Liar",
        genderReq: "male",
        icon: "🏁",
        desc: "Helm balap visor gelap, jaket kulit & aura trek",
        affinityTitle: "Adrenalin Aspal Malam",
        affinityDesc: "Kecocokan mutlak dengan Pembalap Liar (96%) dan Sultan Millennial (85%). Rayuan part balap & turbo sangat ampuh!"
    },
    {
        id: "orang_tua",
        name: "Orang Tua",
        genderReq: "male",
        icon: "👴",
        desc: "Berpengalaman, bijaksana, rambut perak & lembut",
        affinityTitle: "Kebijaksanaan & Integritas",
        affinityDesc: "Sangat dihormati Kolektor Tua (96%), Ibu Komplek (85%), dan Eksekutif (82%). Kesabaran buyer meningkat!"
    },
    {
        id: "anak_magang",
        name: "Anak Magang",
        genderReq: "all",
        icon: "🎓",
        desc: "Kacamata baca, lanyard ID card, polos & objektif",
        affinityTitle: "Analisis Data & Kepolosan",
        affinityDesc: "Diterima hangat oleh Eksekutif (88%), Ibu Komplek (85%), dan Sirkus Manager (80%). Buyer lebih toleran terhadap tawaran logis!"
    },
    {
        id: "ibu_komplek",
        name: "Ibu Komplek",
        genderReq: "female",
        icon: "🛍️",
        desc: "Rol rambut khas, kacamata ibu-ibu & ramah heboh",
        affinityTitle: "Keakraban & Keibuan Heboh",
        affinityDesc: "Kecocokan luar biasa dengan sesama Ibu Komplek (98%) dan Sirkus Manager (82%). Diskon dan bonus paket belanja sangat memikat!"
    }
];

const BUYER_AFFINITY_TABLE = {
    "cewek_modis": {
        "sultan": 92,
        "eksekutif": 88,
        "ibu": 75,
        "sirkus": 70,
        "pembalap": 65,
        "kolektor": 60,
        "tambang": 50
    },
    "gaya_bos": {
        "tambang": 95,
        "kolektor": 80,
        "eksekutif": 78,
        "sultan": 72,
        "pembalap": 68,
        "sirkus": 55,
        "ibu": 45
    },
    "pembalap_liar": {
        "pembalap": 96,
        "sultan": 85,
        "sirkus": 75,
        "tambang": 65,
        "kolektor": 55,
        "eksekutif": 50,
        "ibu": 40
    },
    "orang_tua": {
        "kolektor": 96,
        "ibu": 85,
        "eksekutif": 82,
        "tambang": 72,
        "sirkus": 58,
        "sultan": 55,
        "pembalap": 50
    },
    "anak_magang": {
        "eksekutif": 88,
        "ibu": 85,
        "sirkus": 80,
        "kolektor": 75,
        "pembalap": 70,
        "sultan": 70,
        "tambang": 65
    },
    "ibu_komplek": {
        "ibu": 98,
        "sirkus": 82,
        "eksekutif": 70,
        "kolektor": 68,
        "tambang": 65,
        "sultan": 60,
        "pembalap": 45
    }
};

let avatar3D = {
    renderer: null,
    scene: null,
    camera: null,
    meshGroup: null,
    animationId: null
};

let avatarWorkingState = {
    mode: "3d",
    gender: "male",
    style: "gaya_bos",
    dataUrl: null
};

function getPlayerAvatarData() {
    if (accountData && accountData.avatar) {
        if (!accountData.avatar.styleMastery) accountData.avatar.styleMastery = {};
        return accountData.avatar;
    }
    return {
        mode: "3d",
        gender: "male",
        style: "gaya_bos",
        dataUrl: null,
        styleMastery: {}
    };
}

function calculateBuyerAffinity(buyerId, playerStyle) {
    const style = playerStyle || (accountData && accountData.avatar && accountData.avatar.style) || "gaya_bos";
    const av = getPlayerAvatarData();
    const mastery = (av.styleMastery && av.styleMastery[style] !== undefined) ? av.styleMastery[style] : 0;
    
    // Saat baru ganti style, persentase dimulai dari 0%
    if (mastery === 0) {
        return 0;
    }
    
    const table = BUYER_AFFINITY_TABLE[style];
    const maxPotential = (table && table[buyerId]) ? table[buyerId] : 70;
    // Skala persentase efektif berdasarkan mastery (0% s/d maxPotential)
    return Math.round((mastery / 100) * maxPotential);
}

function initAvatar3D() {
    if (typeof THREE === 'undefined') return;
    const container = document.getElementById("avatar-3d-stage");
    if (!container) return;
    if (avatar3D.renderer) {
        return;
    }
    
    const width = 150;
    const height = 150;
    
    avatar3D.scene = new THREE.Scene();
    
    avatar3D.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    avatar3D.camera.position.set(0, 0.35, 4.0);
    
    avatar3D.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    avatar3D.renderer.setSize(width, height);
    avatar3D.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    avatar3D.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    avatar3D.renderer.toneMappingExposure = 1.25;
    container.innerHTML = "";
    container.appendChild(avatar3D.renderer.domElement);
    
    const ambLight = new THREE.AmbientLight(0xffffff, 1.4);
    avatar3D.scene.add(ambLight);
    
    const dirLight1 = new THREE.DirectionalLight(0xfff5e6, 2.0);
    dirLight1.position.set(3, 4, 4);
    avatar3D.scene.add(dirLight1);
    
    const dirLight2 = new THREE.DirectionalLight(0x00d2ff, 1.2);
    dirLight2.position.set(-3, -1, -2);
    avatar3D.scene.add(dirLight2);
    
    avatar3D.meshGroup = new THREE.Group();
    avatar3D.scene.add(avatar3D.meshGroup);
    
    function animateAvatar() {
        avatar3D.animationId = requestAnimationFrame(animateAvatar);
        if (avatar3D.meshGroup) {
            avatar3D.meshGroup.rotation.y += 0.012;
        }
        if (avatar3D.renderer && avatar3D.scene && avatar3D.camera) {
            avatar3D.renderer.render(avatar3D.scene, avatar3D.camera);
        }
    }
    animateAvatar();
}

function createAvatar3DMesh(gender, styleId) {
    if (!avatar3D.meshGroup) return;
    
    while (avatar3D.meshGroup.children.length > 0) {
        const obj = avatar3D.meshGroup.children[0];
        avatar3D.meshGroup.remove(obj);
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
            else obj.material.dispose();
        }
    }
    
    const group = avatar3D.meshGroup;
    group.rotation.set(0, 0, 0);
    
    // Flat-shaded geometric low-poly/box palette
    let skinColor = 0xf5caa0;
    if (gender === "female") skinColor = 0xffe2c4;
    if (styleId === "gaya_bos") skinColor = 0xd49b6a;
    else if (styleId === "pembalap_liar") skinColor = 0xf2be7e;
    else if (styleId === "orang_tua") skinColor = 0xebd0af;
    
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65, flatShading: true });
    const darkSkinMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.5, flatShading: true });
    
    // --- KEPALA KOTAK / GEOMETRIC VOXEL BLOCKY HEAD ---
    // Menggunakan BoxGeometry dengan bevel/flat shading presisi tinggi
    const headGeo = new THREE.BoxGeometry(1.05, 1.15, 1.05);
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headMesh.position.set(0, 0.42, 0);
    group.add(headMesh);
    
    // Hidung Kotak (Stylized nose box)
    const noseGeo = new THREE.BoxGeometry(0.18, 0.22, 0.18);
    const noseMesh = new THREE.Mesh(noseGeo, skinMat);
    noseMesh.position.set(0, 0.38, 0.58);
    group.add(noseMesh);
    
    // Telinga Kotak (Left & Right)
    const earGeo = new THREE.BoxGeometry(0.12, 0.28, 0.24);
    const earL = new THREE.Mesh(earGeo, skinMat);
    earL.position.set(-0.56, 0.42, 0);
    group.add(earL);
    const earR = new THREE.Mesh(earGeo, skinMat);
    earR.position.set(0.56, 0.42, 0);
    group.add(earR);
    
    // Leher Kotak
    const neckGeo = new THREE.BoxGeometry(0.42, 0.38, 0.42);
    const neckMesh = new THREE.Mesh(neckGeo, skinMat);
    neckMesh.position.set(0, -0.25, 0);
    group.add(neckMesh);
    
    // Baju / Torso Kotak Geometris (Bust)
    let clothColor = 0x1f2430;
    if (styleId === "cewek_modis") clothColor = 0xd63384;
    else if (styleId === "gaya_bos") clothColor = 0x24292e;
    else if (styleId === "pembalap_liar") clothColor = 0xd90429;
    else if (styleId === "orang_tua") clothColor = 0x4a5568;
    else if (styleId === "anak_magang") clothColor = 0x0077b6;
    else if (styleId === "ibu_komplek") clothColor = 0x06d6a0;
    
    const clothMat = new THREE.MeshStandardMaterial({ color: clothColor, roughness: 0.7, flatShading: true });
    const torsoGeo = new THREE.BoxGeometry(1.45, 0.82, 0.85);
    const torsoMesh = new THREE.Mesh(torsoGeo, clothMat);
    torsoMesh.position.set(0, -0.75, 0);
    group.add(torsoMesh);
    
    // Kerah Kemeja / Jaket Kotak
    const collarGeo = new THREE.BoxGeometry(0.55, 0.16, 0.48);
    const collarMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, flatShading: true });
    const collarMesh = new THREE.Mesh(collarGeo, collarMat);
    collarMesh.position.set(0, -0.38, 0.05);
    group.add(collarMesh);
    
    // Mata Kotak (Stylized Pixel Eyes)
    const eyeGeo = new THREE.BoxGeometry(0.16, 0.16, 0.05);
    const eyeWhiteGeo = new THREE.BoxGeometry(0.24, 0.20, 0.04);
    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, flatShading: true });
    
    // Left eye
    const eyeWhL = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
    eyeWhL.position.set(-0.25, 0.48, 0.53);
    group.add(eyeWhL);
    const eyeL = new THREE.Mesh(eyeGeo, darkSkinMat);
    eyeL.position.set(-0.24, 0.48, 0.55);
    group.add(eyeL);
    
    // Right eye
    const eyeWhR = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
    eyeWhR.position.set(0.25, 0.48, 0.53);
    group.add(eyeWhR);
    const eyeR = new THREE.Mesh(eyeGeo, darkSkinMat);
    eyeR.position.set(0.24, 0.48, 0.55);
    group.add(eyeR);
    
    // Alis Kotak (Eyebrows)
    const browGeo = new THREE.BoxGeometry(0.26, 0.08, 0.06);
    const browMat = new THREE.MeshStandardMaterial({ color: 0x332211, roughness: 0.8, flatShading: true });
    const browL = new THREE.Mesh(browGeo, browMat);
    browL.position.set(-0.25, 0.65, 0.54);
    group.add(browL);
    const browR = new THREE.Mesh(browGeo, browMat);
    browR.position.set(0.25, 0.65, 0.54);
    group.add(browR);
    
    // Mulut Kotak / Senyum
    const mouthGeo = new THREE.BoxGeometry(0.26, 0.08, 0.05);
    const mouthMat = new THREE.MeshStandardMaterial({ color: 0x8b3a3a, roughness: 0.6, flatShading: true });
    const mouthMesh = new THREE.Mesh(mouthGeo, mouthMat);
    mouthMesh.position.set(0, 0.18, 0.54);
    group.add(mouthMesh);
    
    // ==========================================
    // STYLIZED ACCESSORIES PER GAYA (KOTAK / BLOCKY)
    // ==========================================
    if (styleId === "cewek_modis") {
        // Rambut Bob Kotak Elegan
        const hairMat = new THREE.MeshStandardMaterial({ color: 0x382216, roughness: 0.6, flatShading: true });
        const topHairGeo = new THREE.BoxGeometry(1.18, 0.35, 1.18);
        const topHair = new THREE.Mesh(topHairGeo, hairMat);
        topHair.position.set(0, 1.05, 0);
        group.add(topHair);
        
        // Samping Kiri & Kanan (Bob flanks)
        const sideHairGeo = new THREE.BoxGeometry(0.22, 0.85, 1.18);
        const sideHairL = new THREE.Mesh(sideHairGeo, hairMat);
        sideHairL.position.set(-0.55, 0.65, 0);
        group.add(sideHairL);
        const sideHairR = new THREE.Mesh(sideHairGeo, hairMat);
        sideHairR.position.set(0.55, 0.65, 0);
        group.add(sideHairR);
        
        const backHairGeo = new THREE.BoxGeometry(1.18, 0.85, 0.22);
        const backHair = new THREE.Mesh(backHairGeo, hairMat);
        backHair.position.set(0, 0.65, -0.52);
        group.add(backHair);
        
        // Kacamata Trendi Kotak (Gold Aviator Blocky)
        const frameMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.8, roughness: 0.2, flatShading: true });
        const tintedMat = new THREE.MeshStandardMaterial({ color: 0x221122, roughness: 0.1, flatShading: true });
        
        const gFrameGeo = new THREE.BoxGeometry(0.85, 0.32, 0.08);
        const gFrame = new THREE.Mesh(gFrameGeo, frameMat);
        gFrame.position.set(0, 0.48, 0.58);
        group.add(gFrame);
        
        const gLensL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.1), tintedMat);
        gLensL.position.set(-0.22, 0.48, 0.58);
        group.add(gLensL);
        
        const gLensR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.1), tintedMat);
        gLensR.position.set(0.22, 0.48, 0.58);
        group.add(gLensR);
        
        // Anting Emas Kotak
        const earringGeo = new THREE.BoxGeometry(0.08, 0.16, 0.08);
        const earringL = new THREE.Mesh(earringGeo, frameMat);
        earringL.position.set(-0.62, 0.25, 0);
        group.add(earringL);
        const earringR = new THREE.Mesh(earringGeo, frameMat);
        earringR.position.set(0.62, 0.25, 0);
        group.add(earringR);
        
    } else if (styleId === "gaya_bos") {
        // Topi Fedora Kotak Lebar
        const fedoraMat = new THREE.MeshStandardMaterial({ color: 0x1f2421, roughness: 0.8, flatShading: true });
        const goldBandMat = new THREE.MeshStandardMaterial({ color: 0xffb703, metalness: 0.7, roughness: 0.3, flatShading: true });
        
        const brimGeo = new THREE.BoxGeometry(1.65, 0.08, 1.65);
        const brim = new THREE.Mesh(brimGeo, fedoraMat);
        brim.position.set(0, 1.02, 0.05);
        brim.rotation.x = -0.08;
        group.add(brim);
        
        const bandGeo = new THREE.BoxGeometry(1.12, 0.14, 1.12);
        const band = new THREE.Mesh(bandGeo, goldBandMat);
        band.position.set(0, 1.12, 0.05);
        band.rotation.x = -0.08;
        group.add(band);
        
        const crownGeo = new THREE.BoxGeometry(1.10, 0.48, 1.10);
        const crown = new THREE.Mesh(crownGeo, fedoraMat);
        crown.position.set(0, 1.35, 0.05);
        crown.rotation.x = -0.08;
        group.add(crown);
        
        // Cerutu Kotak di Mulut
        const cigarMat = new THREE.MeshStandardMaterial({ color: 0x582f0e, roughness: 0.7, flatShading: true });
        const ashMat = new THREE.MeshBasicMaterial({ color: 0xff3838 });
        
        const cigarGeo = new THREE.BoxGeometry(0.08, 0.08, 0.48);
        const cigar = new THREE.Mesh(cigarGeo, cigarMat);
        cigar.position.set(0.24, 0.16, 0.68);
        cigar.rotation.set(0.12, 0.32, -0.15);
        group.add(cigar);
        
        const emberGeo = new THREE.BoxGeometry(0.09, 0.09, 0.08);
        const ember = new THREE.Mesh(emberGeo, ashMat);
        ember.position.set(0.32, 0.14, 0.90);
        group.add(ember);
        
    } else if (styleId === "pembalap_liar") {
        // Helm Balap Kotak Penuh (Racing Box Helmet)
        const helmetMat = new THREE.MeshStandardMaterial({ color: 0xcc1122, roughness: 0.3, metalness: 0.3, flatShading: true });
        const visorMat = new THREE.MeshStandardMaterial({ color: 0x0b090a, roughness: 0.1, metalness: 0.9, flatShading: true });
        const whiteDecalMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, flatShading: true });
        
        // Cangkang helm luar kotak
        const helmetGeo = new THREE.BoxGeometry(1.28, 1.35, 1.28);
        const helmet = new THREE.Mesh(helmetGeo, helmetMat);
        helmet.position.set(0, 0.46, 0);
        group.add(helmet);
        
        // Visor kaca gelap kotak depan
        const visorGeo = new THREE.BoxGeometry(0.98, 0.38, 0.15);
        const visor = new THREE.Mesh(visorGeo, visorMat);
        visor.position.set(0, 0.46, 0.62);
        group.add(visor);
        
        // Strip balap putih vertikal
        const stripeGeo = new THREE.BoxGeometry(0.22, 1.38, 1.32);
        const stripe = new THREE.Mesh(stripeGeo, whiteDecalMat);
        stripe.position.set(0, 0.46, 0);
        group.add(stripe);
        
    } else if (styleId === "orang_tua") {
        // Rambut Perak Kotak (Silver hair)
        const hairMat = new THREE.MeshStandardMaterial({ color: 0xd3d3d3, roughness: 0.8, flatShading: true });
        const topHairGeo = new THREE.BoxGeometry(1.15, 0.32, 1.15);
        const topHair = new THREE.Mesh(topHairGeo, hairMat);
        topHair.position.set(0, 1.05, -0.05);
        group.add(topHair);
        
        const sideHairGeo = new THREE.BoxGeometry(0.18, 0.65, 1.12);
        const sideL = new THREE.Mesh(sideHairGeo, hairMat);
        sideL.position.set(-0.54, 0.72, -0.05);
        group.add(sideL);
        const sideR = new THREE.Mesh(sideHairGeo, hairMat);
        sideR.position.set(0.54, 0.72, -0.05);
        group.add(sideR);
        
        // Kacamata Baca Kawat Perak Kotak
        const wireMat = new THREE.MeshStandardMaterial({ color: 0xe0e1dd, metalness: 0.9, roughness: 0.2, flatShading: true });
        const glassGeo = new THREE.BoxGeometry(0.28, 0.20, 0.06);
        const glassL = new THREE.Mesh(glassGeo, wireMat);
        glassL.position.set(-0.25, 0.42, 0.58);
        group.add(glassL);
        const glassR = new THREE.Mesh(glassGeo, wireMat);
        glassR.position.set(0.25, 0.42, 0.58);
        group.add(glassR);
        const bridgeGeo = new THREE.BoxGeometry(0.22, 0.05, 0.06);
        const bridge = new THREE.Mesh(bridgeGeo, wireMat);
        bridge.position.set(0, 0.45, 0.58);
        group.add(bridge);
        
        // Kumis Tebal Perak Kotak
        const stacheGeo = new THREE.BoxGeometry(0.58, 0.16, 0.12);
        const stache = new THREE.Mesh(stacheGeo, hairMat);
        stache.position.set(0, 0.25, 0.58);
        group.add(stache);
        
    } else if (styleId === "anak_magang") {
        // Rambut Rapi Belah Pinggir Kotak
        const hairMat = new THREE.MeshStandardMaterial({ color: 0x2b1d0c, roughness: 0.8, flatShading: true });
        const topHairGeo = new THREE.BoxGeometry(1.15, 0.28, 1.15);
        const topHair = new THREE.Mesh(topHairGeo, hairMat);
        topHair.position.set(0, 1.02, 0);
        group.add(topHair);
        
        // Kacamata Nerd Bulat/Kotak Tebal Hitam
        const nerdFrameMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4, flatShading: true });
        const nFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.06), nerdFrameMat);
        nFrameL.position.set(-0.25, 0.48, 0.58);
        group.add(nFrameL);
        const nFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.06), nerdFrameMat);
        nFrameR.position.set(0.25, 0.48, 0.58);
        group.add(nFrameR);
        const nBridge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.06), nerdFrameMat);
        nBridge.position.set(0, 0.50, 0.58);
        group.add(nBridge);
        
        // Tali Lanyard Biru Kotak + ID Card
        const lanyardMat = new THREE.MeshStandardMaterial({ color: 0x0077b6, roughness: 0.5, flatShading: true });
        const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.05), lanyardMat);
        strapL.position.set(-0.20, -0.52, 0.46);
        strapL.rotation.z = -0.15;
        group.add(strapL);
        const strapR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.05), lanyardMat);
        strapR.position.set(0.20, -0.52, 0.46);
        strapR.rotation.z = 0.15;
        group.add(strapR);
        
        // Kartu Identitas / ID Card
        const cardGeo = new THREE.BoxGeometry(0.26, 0.36, 0.04);
        const cardMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, flatShading: true });
        const cardMesh = new THREE.Mesh(cardGeo, cardMat);
        cardMesh.position.set(0, -0.78, 0.48);
        group.add(cardMesh);
        
    } else if (styleId === "ibu_komplek") {
        // Rambut Cokelat Kotak
        const hairMat = new THREE.MeshStandardMaterial({ color: 0x5a3825, roughness: 0.7, flatShading: true });
        const topHairGeo = new THREE.BoxGeometry(1.20, 0.35, 1.20);
        const topHair = new THREE.Mesh(topHairGeo, hairMat);
        topHair.position.set(0, 1.05, 0);
        group.add(topHair);
        
        // 3 Rol Rambut Kotak Silinder Warna-Warni
        const rollerMat1 = new THREE.MeshStandardMaterial({ color: 0xff006e, roughness: 0.4, flatShading: true });
        const rollerMat2 = new THREE.MeshStandardMaterial({ color: 0x00f5d4, roughness: 0.4, flatShading: true });
        const rollGeo = new THREE.BoxGeometry(0.26, 0.22, 0.42);
        
        const roll1 = new THREE.Mesh(rollGeo, rollerMat1);
        roll1.position.set(0, 1.25, 0.15);
        group.add(roll1);
        const roll2 = new THREE.Mesh(rollGeo, rollerMat2);
        roll2.position.set(-0.35, 1.20, 0.10);
        group.add(roll2);
        const roll3 = new THREE.Mesh(rollGeo, rollerMat2);
        roll3.position.set(0.35, 1.20, 0.10);
        group.add(roll3);
        
        // Kacamata Retro Cat-Eye Kotak
        const catMat = new THREE.MeshStandardMaterial({ color: 0x7209b7, roughness: 0.3, flatShading: true });
        const catL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.06), catMat);
        catL.position.set(-0.25, 0.48, 0.58);
        catL.rotation.z = 0.18;
        group.add(catL);
        const catR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.06), catMat);
        catR.position.set(0.25, 0.48, 0.58);
        catR.rotation.z = -0.18;
        group.add(catR);
    }
}
function updateAvatarAffinityUI(styleId) {
    const styleObj = AVATAR_STYLES.find(s => s.id === styleId) || AVATAR_STYLES[1];
    const av = getPlayerAvatarData();
    const mastery = (av.styleMastery && av.styleMastery[styleId] !== undefined) ? av.styleMastery[styleId] : 0;
    
    const percentEl = document.getElementById("avatar-affinity-percent");
    const fillEl = document.getElementById("avatar-affinity-fill");
    const descEl = document.getElementById("avatar-behavior-desc");
    const badgeLabel = document.getElementById("avatar-style-label");
    
    if (percentEl) percentEl.innerText = mastery + "%";
    if (fillEl) fillEl.style.width = mastery + "%";
    
    if (descEl) {
        if (mastery === 0) {
            descEl.innerHTML = "<strong>Gaya Baru (0% Kemiripan)</strong>: Anda baru saja memilih gaya ini. Lakukan penjualan mobil ke buyer untuk melatih dan meningkatkan kemiripan gaya ini hingga 100%!";
        } else {
            descEl.innerHTML = "<strong>" + styleObj.affinityTitle + " (Tingkat Kemiripan: " + mastery + "%)</strong>: " + styleObj.affinityDesc;
        }
    }
    if (badgeLabel) badgeLabel.innerText = "Gaya: " + styleObj.name;
}

function syncHUDAvatarDisplay() {
    const hudAvatar = document.getElementById("hud-avatar");
    if (!hudAvatar) return;
    
    const avatar = getPlayerAvatarData();
    hudAvatar.innerHTML = "";
    
    if (avatar.mode === "upload" && isValidAvatarDataUrl(avatar.dataUrl)) {
        const img = document.createElement("img");
        img.src = avatar.dataUrl;
        img.alt = "Avatar";
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.borderRadius = "50%";
        img.style.objectFit = "cover";
        hudAvatar.appendChild(img);
    } else {
        if (avatar3D.renderer) {
            try {
                if (avatar3D.renderer && avatar3D.scene && avatar3D.camera) {
                    avatar3D.renderer.render(avatar3D.scene, avatar3D.camera);
                }
                const dataUrl = avatar3D.renderer.domElement.toDataURL("image/png");
                const img = document.createElement("img");
                img.src = dataUrl;
                img.alt = "3D Avatar";
                img.style.width = "100%";
                img.style.height = "100%";
                img.style.borderRadius = "50%";
                img.style.objectFit = "cover";
                hudAvatar.appendChild(img);
                return;
            } catch (e) {
                // fallback
            }
        }
        const userInitial = (accountData && accountData.username) ? accountData.username.charAt(0).toUpperCase() : "U";
        hudAvatar.innerText = userInitial;
    }
}

function filterAvatarStylesByGender(gender) {
    document.querySelectorAll(".avatar-style-card").forEach(card => {
        const req = card.dataset.genderReq;
        let isAllowed = false;
        if (req === "all" || req === gender) {
            isAllowed = true;
        }
        
        if (isAllowed) {
            card.style.display = "flex";
        } else {
            card.style.display = "none";
        }
    });
    
    const activeCard = document.querySelector(".avatar-style-card.active");
    if (activeCard && activeCard.style.display === "none") {
        const firstVisible = Array.from(document.querySelectorAll(".avatar-style-card")).find(c => c.style.display !== "none");
        if (firstVisible) {
            selectAvatarStyle(firstVisible.dataset.style);
        }
    }
}

function selectAvatarStyle(styleId) {
    avatarWorkingState.style = styleId;
    if (!avatarWorkingState.styleMastery) avatarWorkingState.styleMastery = {};
    if (avatarWorkingState.styleMastery[styleId] === undefined) {
        avatarWorkingState.styleMastery[styleId] = 0; // Mulai dari 0% saat gaya baru dipilih!
    }
    document.querySelectorAll(".avatar-style-card").forEach(card => {
        if (card.dataset.style === styleId) card.classList.add("active");
        else card.classList.remove("active");
    });
    
    if (avatarWorkingState.mode === "3d") {
        createAvatar3DMesh(avatarWorkingState.gender, avatarWorkingState.style);
    }
    updateAvatarAffinityUI(styleId);
}

function setAvatarMode(mode) {
    avatarWorkingState.mode = mode;
    const btn3d = document.getElementById("btn-avatar-mode-3d");
    const btnUpload = document.getElementById("btn-avatar-mode-upload");
    const sec3d = document.getElementById("avatar-3d-controls-section");
    const secUpload = document.getElementById("avatar-upload-controls-section");
    const stage3d = document.getElementById("avatar-3d-stage");
    const imgUpload = document.getElementById("avatar-custom-img");
    
    if (mode === "3d") {
        if (btn3d) btn3d.classList.add("active");
        if (btnUpload) btnUpload.classList.remove("active");
        if (sec3d) sec3d.classList.remove("hidden");
        if (secUpload) secUpload.classList.add("hidden");
        if (stage3d) stage3d.classList.remove("hidden");
        if (imgUpload) imgUpload.classList.add("hidden");
        initAvatar3D();
        createAvatar3DMesh(avatarWorkingState.gender, avatarWorkingState.style);
    } else {
        if (btnUpload) btnUpload.classList.add("active");
        if (btn3d) btn3d.classList.remove("active");
        if (secUpload) secUpload.classList.remove("hidden");
        if (sec3d) sec3d.classList.add("hidden");
        if (imgUpload) {
            imgUpload.classList.remove("hidden");
            if (isValidAvatarDataUrl(avatarWorkingState.dataUrl)) {
                imgUpload.src = avatarWorkingState.dataUrl;
            } else {
                imgUpload.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'><rect width='150' height='150' fill='%231a202c'/><text x='50%' y='50%' fill='%23888888' font-size='14' text-anchor='middle' dominant-baseline='middle'>Belum Ada Foto</text></svg>";
            }
        }
        if (stage3d) stage3d.classList.add("hidden");
    }
}

function updateProfileModalAvatarUI() {
    const avatar = getPlayerAvatarData();
    avatarWorkingState = { ...avatar };
    
    initAvatar3D();
    
    document.querySelectorAll(".gender-pill-btn").forEach(btn => {
        if (btn.dataset.gender === avatarWorkingState.gender) btn.classList.add("active");
        else btn.classList.remove("active");
    });
    filterAvatarStylesByGender(avatarWorkingState.gender);
    
    selectAvatarStyle(avatarWorkingState.style);
    
    setAvatarMode(avatarWorkingState.mode);
}

function setupAvatarEventListeners() {
    const btn3d = document.getElementById("btn-avatar-mode-3d");
    const btnUpload = document.getElementById("btn-avatar-mode-upload");
    if (btn3d) btn3d.addEventListener("click", () => setAvatarMode("3d"));
    if (btnUpload) btnUpload.addEventListener("click", () => setAvatarMode("upload"));
    
    document.querySelectorAll(".gender-pill-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const gender = btn.dataset.gender;
            avatarWorkingState.gender = gender;
            document.querySelectorAll(".gender-pill-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            filterAvatarStylesByGender(gender);
            if (avatarWorkingState.mode === "3d") {
                createAvatar3DMesh(avatarWorkingState.gender, avatarWorkingState.style);
            }
        });
    });
    
    document.querySelectorAll(".avatar-style-card").forEach(card => {
        card.addEventListener("click", () => {
            const styleId = card.dataset.style;
            selectAvatarStyle(styleId);
        });
    });
    
    const fileInput = document.getElementById("input-avatar-upload");
    const dropzone = document.getElementById("avatar-dropzone");
    if (dropzone && fileInput) {
        dropzone.addEventListener("click", () => fileInput.click());
        dropzone.addEventListener("dragover", (e) => {
            e.preventDefault();
            dropzone.style.borderColor = "var(--cyan)";
        });
        dropzone.addEventListener("dragleave", () => {
            dropzone.style.borderColor = "var(--border-subtle)";
        });
        dropzone.addEventListener("drop", (e) => {
            e.preventDefault();
            dropzone.style.borderColor = "var(--border-subtle)";
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleAvatarFileUpload(e.dataTransfer.files[0]);
            }
        });
        fileInput.addEventListener("change", (e) => {
            if (e.target.files && e.target.files[0]) {
                handleAvatarFileUpload(e.target.files[0]);
            }
        });
    }
    
    const btnSaveAvatar = document.getElementById("btn-save-avatar");
    if (btnSaveAvatar) {
        btnSaveAvatar.addEventListener("click", () => {
            if (!accountData) accountData = {};
            accountData.avatar = {
                mode: avatarWorkingState.mode,
                gender: avatarWorkingState.gender,
                style: avatarWorkingState.style,
                dataUrl: avatarWorkingState.dataUrl,
                styleMastery: avatarWorkingState.styleMastery || {}
            };
            localStorage.setItem("car_lab_account", JSON.stringify(accountData));
            syncHUDAvatarDisplay();
            
            const styleObj = AVATAR_STYLES.find(s => s.id === avatarWorkingState.style);
            const styleName = styleObj ? styleObj.name : avatarWorkingState.style;
            const successMsg = currentLang === "id"
                ? `Foto profil berhasil diperbarui! Gaya: ${styleName} (${avatarWorkingState.mode === "3d" ? "Avatar 3D Procedural" : "Foto Unggahan"})`
                : `Profile avatar updated! Style: ${styleName} (${avatarWorkingState.mode === "3d" ? "Procedural 3D" : "Uploaded Photo"})`;
            alert(successMsg);
        });
    }
}

function handleAvatarFileUpload(file) {
    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];
    if (!file || !allowedTypes.includes(file.type)) {
        alert(currentLang === "id" ? "Format tidak didukung! Unggah file JPG, PNG, atau WebP saja." : "Unsupported format! Please upload JPG, PNG, or WebP only.");
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        alert(currentLang === "id" ? "Ukuran file maksimal adalah 5MB!" : "File size cannot exceed 5MB!");
        return;
    }
    const reader = new FileReader();
    reader.onload = function(evt) {
        if (!isValidAvatarDataUrl(evt.target.result)) {
            alert(currentLang === "id" ? "File gambar tidak valid!" : "Invalid image file!");
            return;
        }
        avatarWorkingState.dataUrl = evt.target.result;
        avatarWorkingState.mode = "upload";
        setAvatarMode("upload");
    };
    reader.readAsDataURL(file);
}


// ============================================================
// TEST DRIVE & CRASH SIMULATION SYSTEM (THREE.JS 3D)
// ============================================================

let testDrive3D = {
    renderer: null,
    scene: null,
    camera: null,
    carGroup: null,
    wheels: [],
    animationId: null,
    clock: null,
    roadGroup: null,
    barrierMesh: null,
    particles: []
};

let testDriveState = {
    active: false,
    autopilot: false,
    speed: 0, // current km/h
    targetTopSpeed: 200,
    targetAccelTime: 5.0, // seconds to 100
    targetDefense: 50,
    carX: 0,
    carZ: 0,
    carSteer: 0,
    isCrashed: false,
    crashImpactForce: 0,
    crashStars: 5,
    crashedPartDeltas: [],
    startTime: 0,
    hit100Time: null,
    maxSpeedReached: 0,
    inputs: {
        gas: false,
        brake: false,
        left: false,
        right: false
    }
};

function calculateCurrentCarStats() {
    if (activeSlotIndex === null || !gameState.slots[activeSlotIndex] || !gameState.slots[activeSlotIndex].occupied) {
        return computeVehicleStats(null, []);
    }
    const slot = gameState.slots[activeSlotIndex];
    const carModel = CARS_CATALOG.find(c => c.id === slot.car.carId);
    return computeVehicleStats(carModel, placedParts);
}

let testDriveResizeBound = false;

function initTestDriveScene() {
    const container = document.getElementById('testdrive-3d-stage');
    if (!container) return;

    if (testDrive3D.renderer) {
        cancelAnimationFrame(testDrive3D.animationId);
        container.innerHTML = '';
        testDrive3D.renderer.dispose();
    }

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 380;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060911);
    scene.fog = new THREE.FogExp2(0x060911, 0.008);

    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 800);
    camera.position.set(0, 3.8, 9.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    // Lighting
    const amb = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(amb);
    const sun = new THREE.DirectionalLight(0xffffff, 1.8);
    sun.position.set(15, 30, 20);
    scene.add(sun);
    const neonRim = new THREE.DirectionalLight(0x00ffcc, 1.0);
    neonRim.position.set(-15, 10, -20);
    scene.add(neonRim);

    // Build Road & Proving Ground Environment
    const roadGroup = new THREE.Group();
    scene.add(roadGroup);

    // Long Asphalt Track (Straight drag line 500m long, Z from +20 to -480)
    const roadGeo = new THREE.PlaneGeometry(16, 600);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.85 });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, -0.01, -230);
    roadGroup.add(roadMesh);

    // Side curbs / Rumble strips
    const curbGeo = new THREE.BoxGeometry(0.8, 0.2, 600);
    const curbMatL = new THREE.MeshStandardMaterial({ color: 0xd90429, roughness: 0.6 });
    const curbMatR = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    const curbL = new THREE.Mesh(curbGeo, curbMatL);
    curbL.position.set(-8.4, 0.08, -230);
    roadGroup.add(curbL);
    const curbR = new THREE.Mesh(curbGeo, curbMatR);
    curbR.position.set(8.4, 0.08, -230);
    roadGroup.add(curbR);

    // Dashed Center Markings
    for (let z = 10; z > -450; z -= 14) {
        const stripeGeo = new THREE.PlaneGeometry(0.35, 7);
        const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const stripe = new THREE.Mesh(stripeGeo, stripeMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(0, 0.01, z);
        roadGroup.add(stripe);
    }

    // Distance Markers along the track (0m, 100m, 250m, 400m)
    const markerDistances = [
        { z: 0, text: 'START' },
        { z: -100, text: '100M' },
        { z: -250, text: '250M' },
        { z: -400, text: '400M' }
    ];
    markerDistances.forEach(m => {
        const poleGeo = new THREE.BoxGeometry(0.3, 5, 0.3);
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x444444 });
        const poleL = new THREE.Mesh(poleGeo, poleMat);
        poleL.position.set(-9.5, 2.5, m.z);
        roadGroup.add(poleL);
        const poleR = new THREE.Mesh(poleGeo, poleMat);
        poleR.position.set(9.5, 2.5, m.z);
        roadGroup.add(poleR);

        const bannerGeo = new THREE.BoxGeometry(19, 1.2, 0.2);
        const bannerMat = new THREE.MeshStandardMaterial({ color: 0x00d2ff, roughness: 0.3 });
        const banner = new THREE.Mesh(bannerGeo, bannerMat);
        banner.position.set(0, 5, m.z);
        roadGroup.add(banner);
    });

    // Safety Crash Barrier at Z = -450
    const barrierGroup = new THREE.Group();
    const wallGeo = new THREE.BoxGeometry(16, 4.5, 4);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6 });
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallMesh.position.set(0, 2.25, -450);
    barrierGroup.add(wallMesh);

    // Yellow & Black Hazard Stripes on front face
    for (let i = -7; i <= 7; i += 2) {
        const stripeGeo = new THREE.BoxGeometry(1, 4.2, 0.1);
        const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
        const stripe = new THREE.Mesh(stripeGeo, stripeMat);
        stripe.position.set(i, 2.25, -447.9);
        barrierGroup.add(stripe);
    }
    scene.add(barrierGroup);

    testDrive3D.scene = scene;
    testDrive3D.camera = camera;
    testDrive3D.renderer = renderer;
    testDrive3D.roadGroup = roadGroup;
    testDrive3D.barrierMesh = barrierGroup;

    // Window resize handler (guarded against duplicate registration)
    if (!testDriveResizeBound) {
        testDriveResizeBound = true;
        window.addEventListener('resize', () => {
            const c = document.getElementById('testdrive-3d-stage');
            if (!c || !testDriveState.active || !testDrive3D.renderer || !testDrive3D.camera) return;
            const newW = c.clientWidth || 800;
            const newH = c.clientHeight || 380;
            testDrive3D.camera.aspect = newW / newH;
            testDrive3D.camera.updateProjectionMatrix();
            testDrive3D.renderer.setSize(newW, newH);
        });
    }
}

function spawnTestDriveCar() {
    if (!testDrive3D.scene) return;
    if (testDrive3D.carGroup) {
        dispose3DObject(testDrive3D.carGroup);
        testDrive3D.scene.remove(testDrive3D.carGroup);
        testDrive3D.carGroup = null;
    }

    testDrive3D.wheels = [];
    testDrive3D.particles = [];

    // Build fresh cloned car
    testDrive3D.carGroup = create3DCarGroup(
        currentChassis,
        carColor,
        placedParts,
        testDrive3D.wheels,
        null,
        null
    );

    // Set initial position at track start
    testDrive3D.carGroup.position.set(0, 0, 0);
    testDrive3D.carGroup.rotation.set(0, Math.PI / 2, 0); // Face forward towards -Z (since car front is +X)
    testDrive3D.scene.add(testDrive3D.carGroup);
}

function openTestDriveModal() {
    const modal = document.getElementById('testdrive-modal');
    if (!modal) return;

    const stats = calculateCurrentCarStats();
    testDriveState.targetTopSpeed = stats.speed;
    testDriveState.targetAccelTime = stats.accel;
    testDriveState.targetDefense = stats.defense;

    // Set Car Title
    const slot = gameState.slots[activeSlotIndex];
    const carModel = (slot && slot.car) ? CARS_CATALOG.find(c => c.id === slot.car.carId) : null;
    const carNameEl = document.getElementById('testdrive-car-name');
    if (carNameEl) carNameEl.innerText = carModel ? carModel.name.toUpperCase() : 'PROTOTYPE VEHICLE';

    // Set Targets in Report
    const targetAccelEl = document.getElementById('td-report-accel-target');
    if (targetAccelEl) targetAccelEl.innerText = `Target Desain: ${stats.accel.toFixed(1)}s`;
    const targetSpeedEl = document.getElementById('td-report-speed-target');
    if (targetSpeedEl) targetSpeedEl.innerText = `Max Potensial: ${stats.speed} km/h`;

    // Reset records & inputs
    resetTestDriveRun();

    openAccessibleModal(modal, '#btn-testdrive-autopilot', closeTestDriveModal);
    testDriveState.active = true;

    // Initialize 3D scene & car
    if (typeof THREE === 'undefined') return;
    if (!testDrive3D.clock) testDrive3D.clock = new THREE.Clock();
    initTestDriveScene();
    spawnTestDriveCar();

    testDrive3D.clock.start();
    animateTestDrive();
}

function closeTestDriveModal() {
    testDriveState.active = false;
    cancelAnimationFrame(testDrive3D.animationId);

    const modal = document.getElementById('testdrive-modal');
    if (modal) closeAccessibleModal(modal);

    // Clean up temporary crash deformations and restore studio 3D model
    updateStudio3DModel();
}

function resetTestDriveRun() {
    testDriveState.speed = 0;
    testDriveState.carX = 0;
    testDriveState.carZ = 0;
    testDriveState.carSteer = 0;
    testDriveState.isCrashed = false;
    testDriveState.crashImpactForce = 0;
    testDriveState.hit100Time = null;
    testDriveState.maxSpeedReached = 0;
    testDriveState.startTime = null;

    testDriveState.inputs.gas = false;
    testDriveState.inputs.brake = false;
    testDriveState.inputs.left = false;
    testDriveState.inputs.right = false;

    // Reset UI HUD
    const speedVal = document.getElementById('td-speed-val');
    if (speedVal) speedVal.innerText = '0';
    const speedFill = document.getElementById('td-speed-fill');
    if (speedFill) speedFill.style.width = '0%';
    const banner = document.getElementById('td-status-banner');
    if (banner) banner.classList.add('hidden');

    const accelRec = document.getElementById('td-accel-record');
    if (accelRec) accelRec.innerText = '--';
    const topRec = document.getElementById('td-topspeed-record');
    if (topRec) topRec.innerText = '--';

    const reportAccel = document.getElementById('td-report-accel');
    if (reportAccel) reportAccel.innerText = '--';
    const reportSpeed = document.getElementById('td-report-speed');
    if (reportSpeed) reportSpeed.innerText = '--';

    const starsEl = document.getElementById('td-crash-stars');
    const reportStars = document.getElementById('td-report-stars');
    const initialStars = getNCAPStarsText(testDriveState.targetDefense);
    if (starsEl) starsEl.innerText = initialStars;
    if (reportStars) reportStars.innerText = initialStars;

    const certBadge = document.getElementById('td-report-cert-badge');
    if (certBadge) {
        certBadge.innerText = 'STANDAR PABRIK';
        certBadge.style.color = 'var(--text-muted)';
        certBadge.style.borderColor = 'var(--border-color)';
    }

    const descEl = document.getElementById('td-report-desc');
    if (descEl) {
        descEl.innerText = currentLang === 'id'
            ? 'Lakukan uji coba melaju dan tabrak dinding rintangan di ujung lintasan untuk menguji ketahanan bodi!'
            : 'Drive down the strip and impact the barrier at the end to validate chassis crash resistance!';
    }

    // Reset 3D Car position
    if (testDrive3D.carGroup) {
        testDrive3D.carGroup.position.set(0, 0, 0);
        testDrive3D.carGroup.rotation.set(0, Math.PI / 2, 0);
        testDrive3D.carGroup.scale.set(1, 1, 1);
    }
}

function getNCAPStarsText(defenseVal) {
    let stars = 5;
    if (defenseVal >= 80) stars = 5;
    else if (defenseVal >= 60) stars = 4;
    else if (defenseVal >= 40) stars = 3;
    else if (defenseVal >= 20) stars = 2;
    else stars = 1;

    let str = '';
    for (let i = 0; i < 5; i++) {
        str += i < stars ? '⭐' : '☆';
    }
    return str;
}

function triggerCrashImpact(impactSpeed) {
    if (testDriveState.isCrashed) return;
    testDriveState.isCrashed = true;
    testDriveState.speed = 0;
    testDriveState.crashImpactForce = impactSpeed;

    const defense = testDriveState.targetDefense; // 0 to 100
    // Higher defense = less damage, higher stars
    let stars = 1;
    if (defense >= 80) stars = 5;
    else if (defense >= 60) stars = 4;
    else if (defense >= 40) stars = 3;
    else if (defense >= 20) stars = 2;
    else stars = 1;
    testDriveState.crashStars = stars;

    // Visual camera shake and car crumple effect in simulation
    if (testDrive3D.carGroup) {
        // Squish front along car's local length (+X axis) based on impact
        const crumpleRatio = Math.max(0.65, 1.0 - (impactSpeed / 700) * (1.1 - defense / 100));
        testDrive3D.carGroup.scale.x = crumpleRatio;
        testDrive3D.carGroup.position.y = 0.25;
        testDrive3D.carGroup.rotation.z = (Math.random() - 0.5) * 0.15;
    }

    // Update banner & UI
    const banner = document.getElementById('td-status-banner');
    const bannerText = document.getElementById('td-status-text');
    if (banner && bannerText) {
        bannerText.innerHTML = `⚠️ CRASH TEST IMPACT! (${Math.round(impactSpeed)} KM/H)`;
        banner.classList.remove('hidden');
    }

    const starsStr = getNCAPStarsText(defense);
    const hudStars = document.getElementById('td-crash-stars');
    if (hudStars) hudStars.innerText = starsStr;

    const reportStars = document.getElementById('td-report-stars');
    if (reportStars) reportStars.innerText = starsStr;

    const certBadge = document.getElementById('td-report-cert-badge');
    if (certBadge) {
        if (stars >= 4) {
            certBadge.innerText = 'SERTIFIKAT LULUS (AMAN)';
            certBadge.style.color = 'var(--green)';
            certBadge.style.borderColor = 'var(--green)';
        } else if (stars === 3) {
            certBadge.innerText = 'SERTIFIKAT LULUS (STANDAR)';
            certBadge.style.color = '#ffaa00';
            certBadge.style.borderColor = '#ffaa00';
        } else {
            certBadge.innerText = 'RENTAN KERUSAKAN';
            certBadge.style.color = 'var(--red)';
            certBadge.style.borderColor = 'var(--red)';
        }
    }

    const descEl = document.getElementById('td-report-desc');
    if (descEl) {
        descEl.innerText = currentLang === 'id'
            ? `Mobil menabrak dinding pada kecepatan ${Math.round(impactSpeed)} km/h. Struktur sasis menyerap benturan dengan skor pertahanan ${defense}%. (Mobil akan otomatis mulus 100% saat Anda kembali ke studio / menjualnya).`
            : `Vehicle struck barrier at ${Math.round(impactSpeed)} km/h. Chassis absorbed energy with defense score of ${defense}%. (Vehicle will be 100% pristine upon returning to studio / selling).`;
    }
}

function updateTestDrivePhysics(dt) {
    if (!testDriveState.active) return;

    if (testDriveState.isCrashed) {
        testDriveState.speed = 0;
        return;
    }

    // Auto-pilot behavior
    if (testDriveState.autopilot) {
        // Accelerate hard until approaching crash barrier (at Z = -450)
        if (testDriveState.carZ > -440) {
            testDriveState.inputs.gas = true;
            testDriveState.inputs.brake = false;
        }
        // Center the car on track
        if (testDriveState.carX > 0.3) {
            testDriveState.inputs.left = true;
            testDriveState.inputs.right = false;
        } else if (testDriveState.carX < -0.3) {
            testDriveState.inputs.right = true;
            testDriveState.inputs.left = false;
        } else {
            testDriveState.inputs.left = false;
            testDriveState.inputs.right = false;
        }
    }

    // Determine target acceleration rate
    // 0 to 100 km/h in targetAccelTime seconds
    // Rate in km/h per second = 100 / targetAccelTime
    const accelRate = 100 / Math.max(1.0, testDriveState.targetAccelTime);
    const brakeRate = 180; // km/h per sec
    const naturalDrag = 25; // km/h per sec

    // Input processing
    if (testDriveState.inputs.gas) {
        if (!testDriveState.startTime && testDriveState.speed < 5) {
            testDriveState.startTime = performance.now();
        }
        testDriveState.speed = Math.min(testDriveState.targetTopSpeed, testDriveState.speed + accelRate * dt);
    } else if (testDriveState.inputs.brake) {
        testDriveState.speed = Math.max(0, testDriveState.speed - brakeRate * dt);
    } else {
        testDriveState.speed = Math.max(0, testDriveState.speed - naturalDrag * dt);
    }

    // Track 0-100 km/h time record
    if (testDriveState.startTime && !testDriveState.hit100Time && testDriveState.speed >= 100) {
        testDriveState.hit100Time = ((performance.now() - testDriveState.startTime) / 1000).toFixed(2);
        const hudAccel = document.getElementById('td-accel-record');
        if (hudAccel) hudAccel.innerText = `${testDriveState.hit100Time}s`;
        const repAccel = document.getElementById('td-report-accel');
        if (repAccel) repAccel.innerText = `${testDriveState.hit100Time}s`;
    }

    // Track maximum speed reached
    if (testDriveState.speed > testDriveState.maxSpeedReached) {
        testDriveState.maxSpeedReached = Math.round(testDriveState.speed);
        const hudTop = document.getElementById('td-topspeed-record');
        if (hudTop) hudTop.innerText = `${testDriveState.maxSpeedReached} km/h`;
        const repTop = document.getElementById('td-report-speed');
        if (repTop) repTop.innerText = `${testDriveState.maxSpeedReached} km/h`;
    }

    // Steering physics
    const steerSpeed = (testDriveState.speed > 5) ? 4.5 * dt : 0;
    if (testDriveState.inputs.left) {
        testDriveState.carX = Math.max(-7.2, testDriveState.carX - steerSpeed);
        testDriveState.carSteer = Math.max(-0.25, testDriveState.carSteer - 2.0 * dt);
    } else if (testDriveState.inputs.right) {
        testDriveState.carX = Math.min(7.2, testDriveState.carX + steerSpeed);
        testDriveState.carSteer = Math.min(0.25, testDriveState.carSteer + 2.0 * dt);
    } else {
        testDriveState.carSteer *= 0.85;
    }

    // Move forward along -Z axis
    // speed (km/h) to m/s = speed / 3.6
    const forwardMps = (testDriveState.speed / 3.6);
    testDriveState.carZ -= forwardMps * dt;

    // Collision Check with Barrier at Z = -447
    if (testDriveState.carZ <= -446) {
        testDriveState.carZ = -446;
        triggerCrashImpact(testDriveState.speed);
    }

    // Update 3D mesh position & realistic dynamic physics
    if (testDrive3D.carGroup) {
        testDrive3D.carGroup.position.x = testDriveState.carX;
        testDrive3D.carGroup.position.z = testDriveState.carZ;

        // Realistic heading: car front (+X) aligned with -Z track heading with steering angle
        testDrive3D.carGroup.rotation.y = (Math.PI / 2) - testDriveState.carSteer;

        // Dynamic body roll when steering (leaning into corner)
        testDrive3D.carGroup.rotation.z = -testDriveState.carSteer * 0.35;

        // Pitch squat / dive (acceleration squat back, heavy braking dive forward)
        let pitchAngle = 0;
        if (testDriveState.inputs.gas) pitchAngle = 0.025;
        else if (testDriveState.inputs.brake) pitchAngle = -0.04;
        testDrive3D.carGroup.rotation.x = pitchAngle;

        // Spin wheels based on distance traveled (rolling around local Z axle)
        if (testDrive3D.wheels && testDrive3D.wheels.length > 0) {
            const wheelRot = (forwardMps * dt) / 0.44;
            testDrive3D.wheels.forEach(w => {
                if (w) w.rotation.z -= wheelRot;
            });
        }
    }

    // Camera follow car smoothly
    if (testDrive3D.camera && testDrive3D.carGroup) {
        testDrive3D.camera.position.x = testDriveState.carX * 0.7;
        testDrive3D.camera.position.z = testDriveState.carZ + 9.5;
        testDrive3D.camera.lookAt(testDriveState.carX * 0.3, 1.2, testDriveState.carZ - 8);
    }

    // Update Telemetry HUD numbers
    const speedVal = document.getElementById('td-speed-val');
    if (speedVal) speedVal.innerText = Math.round(testDriveState.speed);
    const speedFill = document.getElementById('td-speed-fill');
    if (speedFill) {
        const pct = Math.min(100, (testDriveState.speed / Math.max(120, testDriveState.targetTopSpeed)) * 100);
        speedFill.style.width = `${pct}%`;
    }
}

function animateTestDrive() {
    if (!testDriveState.active) return;
    testDrive3D.animationId = requestAnimationFrame(animateTestDrive);

    const dt = Math.min(0.1, testDrive3D.clock.getDelta());
    updateTestDrivePhysics(dt);

    if (testDrive3D.renderer && testDrive3D.scene && testDrive3D.camera) {
        testDrive3D.renderer.render(testDrive3D.scene, testDrive3D.camera);
    }
}

function setupTestDriveEventListeners() {
    // Studio Test Drive launch button
    const btnTestDrive = document.getElementById('btn-studio-test-drive');
    if (btnTestDrive) {
        btnTestDrive.addEventListener('click', () => {
            if (previewOriginalParts !== null) cancelLivePartPreview(true);
            if (placedParts.length < 1) {
                alert(currentLang === 'id' ? 'Pasang komponen terlebih dahulu di studio sebelum uji coba!' : 'Please install car parts before testing!');
                return;
            }
            openTestDriveModal();
        });
    }

    // Close button
    const btnClose = document.getElementById('btn-close-testdrive');
    if (btnClose) {
        btnClose.addEventListener('click', closeTestDriveModal);
    }

    // Reset button
    const btnReset = document.getElementById('btn-testdrive-reset');
    if (btnReset) {
        btnReset.addEventListener('click', resetTestDriveRun);
    }

    // Autopilot Toggle Button
    const btnAutopilot = document.getElementById('btn-testdrive-autopilot');
    if (btnAutopilot) {
        btnAutopilot.addEventListener('click', () => {
            testDriveState.autopilot = !testDriveState.autopilot;
            if (testDriveState.autopilot) {
                btnAutopilot.classList.add('active');
                btnAutopilot.innerHTML = `<i class="fa-solid fa-robot"></i> Autopilot: ON`;
            } else {
                btnAutopilot.classList.remove('active');
                btnAutopilot.innerHTML = `<i class="fa-solid fa-robot"></i> Autopilot: OFF`;
            }
        });
    }

    // Keyboard controls (PC)
    window.addEventListener('keydown', (e) => {
        if (!testDriveState.active) return;
        const key = e.key.toLowerCase();
        if (key === 'w' || key === 'arrowup') {
            testDriveState.inputs.gas = true;
        } else if (key === 's' || key === 'arrowdown') {
            testDriveState.inputs.brake = true;
        } else if (key === 'a' || key === 'arrowleft') {
            testDriveState.inputs.left = true;
        } else if (key === 'd' || key === 'arrowright') {
            testDriveState.inputs.right = true;
        } else if (key === 'r') {
            resetTestDriveRun();
        } else if (key === 'escape') {
            closeTestDriveModal();
        }
    });

    window.addEventListener('keyup', (e) => {
        if (!testDriveState.active) return;
        const key = e.key.toLowerCase();
        if (key === 'w' || key === 'arrowup') {
            testDriveState.inputs.gas = false;
        } else if (key === 's' || key === 'arrowdown') {
            testDriveState.inputs.brake = false;
        } else if (key === 'a' || key === 'arrowleft') {
            testDriveState.inputs.left = false;
        } else if (key === 'd' || key === 'arrowright') {
            testDriveState.inputs.right = false;
        }
    });

    // Touchscreen Controls (Mobile / HP)
    const btnGas = document.getElementById('btn-touch-gas');
    const btnBrake = document.getElementById('btn-touch-brake');
    const btnSteerL = document.getElementById('btn-touch-steer-left');
    const btnSteerR = document.getElementById('btn-touch-steer-right');

    function bindTouchButton(btn, inputProp) {
        if (!btn) return;
        const setPress = (val) => {
            testDriveState.inputs[inputProp] = val;
            if (val) btn.classList.add('active');
            else btn.classList.remove('active');
        };

        btn.addEventListener('touchstart', (e) => { e.preventDefault(); setPress(true); }, { passive: false });
        btn.addEventListener('touchend', (e) => { e.preventDefault(); setPress(false); }, { passive: false });
        btn.addEventListener('touchcancel', (e) => { e.preventDefault(); setPress(false); }, { passive: false });

        btn.addEventListener('mousedown', () => setPress(true));
        btn.addEventListener('mouseup', () => setPress(false));
        btn.addEventListener('mouseleave', () => setPress(false));
    }

    bindTouchButton(btnGas, 'gas');
    bindTouchButton(btnBrake, 'brake');
    bindTouchButton(btnSteerL, 'left');
    bindTouchButton(btnSteerR, 'right');
}

