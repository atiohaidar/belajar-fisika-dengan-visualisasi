/**
 * Konstanta Fisika dan Game
 * Semua nilai konstanta yang digunakan dalam game
 */

export const CONSTANTS = {
    // Konstanta Fisika
    PHYSICS: {
        GRAVITY: 10,           // Percepatan gravitasi (m/s²) - disederhanakan dari 9.8
        GRAVITY_EARTH: 9.8,    // Gravitasi bumi sebenarnya (m/s²)
        GRAVITY_MOON: 1.62,    // Gravitasi bulan (m/s²)
    },

    // Pengaturan Canvas
    CANVAS: {
        PADDING: 60,           // Padding dalam pixel
        GRID_COLOR: '#DBDAD3', // Grid halus
        AXIS_COLOR: '#8C8C84', // Garis skala
        TEXT_COLOR: '#292925',
        GROUND_COLOR: '#292925', // Garis tanah
        BACKGROUND: '#ECEBE6',
        FONT_TEXT: 'Nunito, system-ui, sans-serif',
        FONT_NUMBER: '"IBM Plex Mono", ui-monospace, monospace',
    },

    // Warna Entitas
    COLORS: {
        CAR: '#5E8C7C',
        CAR_ROOF: '#8FB0A4',
        WHEEL: '#1C1D1B',
        RIM: '#E9E9E4',
        BALL: '#5E8C7C',
        CANNON: '#555650',
        CANNON_DARK: '#1C1D1B',
        TARGET: '#B58938',
        TARGET_ZONE: '#F3E9CF',
        MEASURE: '#555650',    // Garis ukur jarak
        TRAJECTORY: '46, 90, 76', // RGB, transparansinya diatur per titik
        TRAJECTORY_PREDICT: 'rgba(46, 90, 76, 0.45)',
    },

    // Pengaturan Animasi
    ANIMATION: {
        FPS: 60,
        TIME_SCALE: 1,         // Skala waktu (1 = realtime)
        TRAIL_LENGTH: 50,      // Panjang jejak lintasan
    },

    // Pengaturan Scoring
    SCORING: {
        PERFECT: 100,          // Skor sempurna
        CLOSE: 75,             // Skor hampir benar
        PARTIAL: 50,           // Skor sebagian benar
        ATTEMPT: 25,           // Skor mencoba

        // Toleransi untuk penilaian
        TOLERANCE_PERFECT: 0.01,  // 1% error untuk sempurna
        TOLERANCE_CLOSE: 0.05,    // 5% error untuk hampir benar
        TOLERANCE_PARTIAL: 0.1,   // 10% error untuk sebagian benar
    },

    // Storage Keys
    STORAGE: {
        PROGRESS_KEY: 'fisika_game_progress',
        SETTINGS_KEY: 'fisika_game_settings',
        SCORES_KEY: 'fisika_game_scores',
    },

    // Level Types
    LEVEL_TYPES: {
        GLB: 'GLB',
        GLBB: 'GLBB',
        PARABOLA: 'PARABOLA',
    },

    // Game States
    GAME_STATES: {
        MENU: 'MENU',
        PLAYING: 'PLAYING',
        SIMULATING: 'SIMULATING',
        RESULT: 'RESULT',
        PAUSED: 'PAUSED',
    },
};

// Freeze untuk mencegah modifikasi
Object.freeze(CONSTANTS);
Object.freeze(CONSTANTS.PHYSICS);
Object.freeze(CONSTANTS.CANVAS);
Object.freeze(CONSTANTS.COLORS);
Object.freeze(CONSTANTS.ANIMATION);
Object.freeze(CONSTANTS.SCORING);
Object.freeze(CONSTANTS.STORAGE);
Object.freeze(CONSTANTS.LEVEL_TYPES);
Object.freeze(CONSTANTS.GAME_STATES);
