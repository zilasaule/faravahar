export const WORLD_SIZE = 7;
export const TILE_ASPECT_RATIO = 1/0.825;
export const dragonLY = 5;
export const dragonRY = 6;
export const crokLY = 2.25;
export const crokRY = 1.5;

// Visual X offset (in tile units, + = right) applied to the character sprite
// while riding a crok. Cosmetic only - does not affect collision/game logic.
export const RIDING_X_OFFSET_L = 0.0; // <-- finetune: lt crok (dir "lt") riding offset
export const RIDING_X_OFFSET_R = 0.5; // <-- finetune: rt crok (dir "rt") riding offset

// ============================================
// FAR SEQUENCE TIMING CONSTANTS
// ============================================
// Character remains visible during jump to Far (milliseconds)
export const CHAR_JUMP_TO_FAR_DURATION = 2000;

// Delay before Far float animation starts (milliseconds)
export const FAR_FLOAT_DELAY = 1000;

// Duration of Far float animation (milliseconds)
export const FAR_FLOAT_DURATION = 2000;
// ============================================
