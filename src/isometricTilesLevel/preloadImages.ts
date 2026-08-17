import {
    bank,
    road,
    roadGrass,
    grass,
    grassWater,
    water,
    waterGrass,
    gate,
    farAtGate,
    farButton,
    controlButtonsSS,
    groundButtons,
    groundButtonsA,
    checkButtonV1,
    checkButtonV2,
    checkButtonV3,
    stepSplash,
    waterSplash,
    dragonSplashLTRT,
    crokLSS,
    crokRSS,
    dragonLSS,
    dragonLShadow,
    dragonRSS,
    dragonRShadow,
    crokL,
    crokLShadow,
    crokR,
    crokRShadow,
    dragonB,
    dragonF,
    characterE,
    characterSS,
    characterDrownSS,
    characterShadow,
    characterDead,
} from "./images";

/**
 * All sprite URLs used across the game.
 * These are the imported asset URLs that browsers need cached & decoded
 * before CSS sprite-sheet animations can run smoothly.
 */
export const SPRITE_LIST: string[] = [
    // Tiles
    bank,
    road,
    roadGrass,
    grass,
    grassWater,
    water,
    waterGrass,
    gate,
    farAtGate,

    // UI / buttons
    farButton,
    controlButtonsSS,
    groundButtons,
    groundButtonsA,
    checkButtonV1,
    checkButtonV2,
    checkButtonV3,

    // Splashes
    stepSplash,
    waterSplash,
    dragonSplashLTRT,

    // Croks
    crokLSS,
    crokRSS,
    crokL,
    crokLShadow,
    crokR,
    crokRShadow,

    // Dragons
    dragonLSS,
    dragonLShadow,
    dragonRSS,
    dragonRShadow,
    dragonB,
    dragonF,

    // Character
    characterE,
    characterSS,
    characterDrownSS,
    characterShadow,
    characterDead,
];

/**
 * Preload a single image by creating a hidden HTMLImageElement and
 * waiting for it to fully load & decode. Fails silently on error so a
 * broken sprite never blocks the rest of the preload.
 */
export function preloadImage(src: string): Promise<void> {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = src;

        const done = () => resolve();

        img.onload = () => {
            // decode() ensures the image is fully decoded before resolve,
            // which is what makes CSS steps() animations show frame 1 instantly.
            if (typeof img.decode === 'function') {
                img.decode().then(done).catch(done);
            } else {
                done();
            }
        };
        img.onerror = done; // Never let one broken asset block the rest
    });
}

/**
 * Preload every sprite used by the game.
 * Can be called multiple times safely (browsers serve cached images
 * on subsequent calls, so the second call resolves almost instantly).
 */
export function preloadAllSprites(): Promise<void> {
    return Promise.all(SPRITE_LIST.map(preloadImage)).then(() => undefined);
}