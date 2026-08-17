import { useAtom, useAtomValue } from "jotai";

import { useInterval } from "./useInterval.ts";

import { useCallback, useState } from "react";

import { croksAtom, newCroksPatternAtom, type CrokData } from "./isometricTypes.ts";

import { crokLY, crokRY, TILE_ASPECT_RATIO, WORLD_SIZE } from "./constants.ts";

import { crokLSS, crokRSS, crokL, crokLShadow, crokR, crokRShadow } from "./images.ts";

// ============================================
// CROK MOVEMENT TUNING PARAMETERS
// ============================================

// Issue 2: Disappear x positions (where the crok starts its disappear animation)
// lt crok moves left, so it disappears at a low x value
// rt crok moves right, so it disappears at a high x value
const DISAPPEAR_X_LT = 0.25; // <-- finetune: lt crok disappear position
const DISAPPEAR_X_RT = 6.5;   // <-- finetune: rt crok disappear position

// Issue 2: Boundary x values that trigger the disappear state
const BOUNDARY_X_LT = 0.25;    // <-- finetune: lt crok triggers disappear at this x
const BOUNDARY_X_RT = 6.25;    // <-- finetune: rt crok triggers disappear at this x

// Issue 3: Shadow x-offset in vw units (positive = right, negative = left)
// Aligns the shadow sprite with the crok sprite
const SHADOW_X_OFFSET_VW = 0; // <-- finetune: shadow x offset in vw

// Issue 4: Starting x position when appear animation finishes
// Set to the next movement position so the crok starts gliding immediately
const START_X_LT = 6.375;       // <-- finetune: lt crok x when appear finishes
const START_X_RT = 0.25;       // <-- finetune: rt crok x when appear finishes

// Timing: different intervals per state
const APPEAR_DURATION = 1000;    // ms - appear animation duration
const DISAPPEAR_DURATION = 1000; // ms - disappear animation duration
const NORMAL_INTERVAL = 125;     // ms - normal movement interval
const SPAWN_INTERVAL = 1000;     // ms - spawn interval
const APPEAR_TO_NORMAL_LEAD = 500; // ms - start normal movement this many ms before appear animation ends

// ============================================

function Croks() {
    const [croks, setCroks] = useAtom(croksAtom);
    const [lastSpawnTime, setLastSpawnTime] = useState(Date.now());
    const [step, setStep] = useState(0)
    const newCroksPattern = useAtomValue(newCroksPatternAtom);

    const moveCroks = useCallback((): void => {
        const currentTime = Date.now();
        let croksCopy: CrokData[] = [...croks];

        croksCopy = croksCopy.map((crok) => {
            if (crok.animationState === 'appear') {
                if (!crok.pauseStartTime) {
                    return {
                        ...crok,
                        pauseStartTime: currentTime,
                        isAnimating: true
                    };
                } else if (currentTime - crok.pauseStartTime >= APPEAR_DURATION - APPEAR_TO_NORMAL_LEAD) {
                    // Finished appearing - switch to normal movement
                    // Issue 4: Start at the next movement position so no freeze
                    let step;
                    if (crok.dir === "lt") step = START_X_LT;
                    else step = START_X_RT;
                    return {
                        ...crok,
                        x: step,
                        animationState: 'normal',
                        pauseStartTime: undefined,
                        isAnimating: false
                    };
                }
                // Still appearing - do nothing this tick
                return crok;
            }

            // Handle disappearing croks
            if (crok.animationState === 'disappear') {
                if (!crok.pauseStartTime) {
                    // Just started disappearing
                    return {
                        ...crok,
                        pauseStartTime: currentTime,
                        isAnimating: true
                    };
                } else if (currentTime - crok.pauseStartTime >= DISAPPEAR_DURATION) {
                    // Mark for removal after disappear animation
                    return {
                        ...crok,
                        x: crok.dir === "lt" ? -1 : 8, // Move out of bounds for removal
                        isAnimating: false
                    };
                }
                // Still disappearing - do nothing this tick
                return crok;
            }

            // Handle normal movement
            if (crok.animationState === 'normal' || !crok.animationState) {
                // Check if crok reached boundary - start disappearing
                if ((crok.dir === "lt" && crok.x === BOUNDARY_X_LT) || (crok.dir === "rt" && crok.x === BOUNDARY_X_RT)) {
                    // Start disappearing
                    return {
                        ...crok,
                        x: crok.dir === "lt" ? DISAPPEAR_X_LT : DISAPPEAR_X_RT,
                        animationState: 'disappear',
                        pauseStartTime: undefined
                    };
                }

                // Normal movement between x=1 and x=6
                if (crok.x >= -0.50 && crok.x <= 7.50) {
                    if (crok.dir === "lt") {
                        return {
                            ...crok,
                            x: crok.x - 0.125,
                            animationState: 'normal'
                        };
                    } else {
                        return {
                            ...crok,
                            x: crok.x + 0.125,
                            animationState: 'normal'
                        };
                    }
                }
            }

            return crok;
        });

        // Remove croks that have completed their disappear animation
        croksCopy = croksCopy.filter((crok) => {
            if (crok.dir === "lt" && crok.x <= -1) return false;
            if (crok.dir === "rt" && crok.x >= 8) return false;
            return true;
        });

        // Add new croks if needed
        const newCroks: CrokData[] = [];
        // Calculate pattern timing
        const elapsedTime = currentTime - lastSpawnTime;
        if (elapsedTime >= SPAWN_INTERVAL) {

            // Calculate which step in the pattern we should be at
            const patternKey = `s${step}` as keyof typeof newCroksPattern.lt;
            const shouldSpawnLt = newCroksPattern.lt[patternKey];
            const shouldSpawnRt = newCroksPattern.rt[patternKey];

            if (shouldSpawnLt) {
                newCroks.push({
                    x: 6.5, // Start at x=6 for left-moving croks
                    dir: "lt",
                    id: Math.random(),
                    animationState: 'appear',
                    isAnimating: true
                });
            }

            if (shouldSpawnRt) {
                newCroks.push({
                    x: 0, // Start at x=1 for right-moving croks
                    dir: "rt",
                    id: Math.random(),
                    animationState: 'appear',
                    isAnimating: true
                });
            }

            setLastSpawnTime(lastSpawnTime + SPAWN_INTERVAL);
            setStep((step + 1) % 7);
        }

        setCroks(croksCopy.concat(newCroks));

    }, [croks, setCroks, lastSpawnTime, step]);

    useInterval((): void => {
        moveCroks()
    }, NORMAL_INTERVAL)

    return (
        <>
            {croks.map((crok) => {
                const { x, dir, animationState } = crok;

                const isNormal = animationState === 'normal';

                let src;
                let z;
                let y;
                let srcShadow;
                if (dir === "lt") {
                    src = isNormal ? crokL : crokLSS;
                    srcShadow = crokLShadow;
                    z = 90;
                    y = crokLY;
                } else {
                    src = isNormal ? crokR : crokRSS;
                    srcShadow = crokRShadow;
                    z = 91;
                    y = crokRY;
                }

                // Determine animation class based on crok's individual state
                let animationClass;
                if (animationState === 'appear') {
                    animationClass = 'crokNew appear';
                } else if (animationState === 'disappear') {
                    animationClass = 'crokNew disappear';
                } else {
                    animationClass = 'crokNormal';
                }

                const yOffset = (100 / WORLD_SIZE) * (TILE_ASPECT_RATIO / 1.45);
                const yBase = y * yOffset;
                const xBase = 50 - (100 / 14) * y;
                const yAbs = yBase + yOffset * x;
                const xAbs = xBase + (100 / 14) * x;

                return (
                    <div key={crok.id}>
                        <div
                            className={animationClass}
                            style={{
                                left: `${xAbs}%`,
                                top: `${yAbs}%`,
                                zIndex: z,
                                backgroundImage: `url(${src})`
                            }}
                        ></div>

                        {isNormal && (
                            <div
                                className="crokNewRipple"
                                style={{
                                    // Issue 3: Apply x-offset to align shadow with crok
                                    left: `calc(${xAbs}% + ${SHADOW_X_OFFSET_VW}vw)`,
                                    top: `${yAbs}%`,
                                    zIndex: z - 1,
                                    backgroundImage: `url(${srcShadow})`
                                }}
                            ></div>
                        )}
                    </div>
                );
            })}
        </>
    );
}

export default Croks;