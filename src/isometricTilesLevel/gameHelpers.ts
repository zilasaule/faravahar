import { crokLY, crokRY, dragonLY, dragonRY } from "./constants.ts";
import type { DragonData, CrokData, CharacterState, GhostData } from "./isometricTypes.ts";



export const isDragonCollision = (char:CharacterState, dragons:DragonData[]) => {
    return dragons.some((dragon:DragonData)=>{
         let dragonXcorrection = 0;
        if (dragon.dir === "lt") dragonXcorrection = 0.75;
        else dragonXcorrection = -0.5;
        const xInRangeD = Math.abs(dragon.x - char.x + dragonXcorrection) <= 0.5;

        let dragonY = 0;
        if (dragon.dir === "lt") dragonY = dragonLY;
        else dragonY = dragonRY;
        const yInRangeD = Math.abs(dragonY - char.y) <= 0.25;
        return xInRangeD && yInRangeD;
    });
};

export const isDragonGhostCollision = (ghosts: GhostData[], dragons: DragonData[]) => {
    return dragons.some((dragon: DragonData) => {
        return ghosts.some((ghost: GhostData) => {
            // Dragon X position correction based on direction
            let dragonXCorrection = 0;
            if (dragon.dir === "lt") dragonXCorrection = 0.75;
            else dragonXCorrection = -0.5;
            
            // Check if X coordinates are within collision range
            const xInRange = Math.abs(dragon.x - ghost.x + dragonXCorrection) <= 0.5;

            // Dragon Y position based on direction
            let dragonY = 0;
            if (dragon.dir === "lt") dragonY = dragonLY;
            else dragonY = dragonRY;
            
            // Check if Y coordinates are within collision range
            const yInRange = Math.abs(dragonY - ghost.y) <= 0.25;
            
            // Collision occurs if both X and Y are in range
            return xInRange && yInRange;
        });
    });
};



export const isRidingCrok = (char:CharacterState, croks:CrokData[]) => {
    return croks.some((crok:CrokData)=>{
        const xInRangeC = Math.abs(crok.x - char.x) <= 0.5;
        // Check if character is at the crok's Y level (within small tolerance)
        const crokY = crok.dir === "lt" ? crokLY : crokRY;
        const yInRangeC = Math.abs(crokY - char.y) <= 0.1;
        const inWaterZone = char.y >= 0.75 && char.y <= 2.5;
        
        return xInRangeC && yInRangeC && inWaterZone;
    });
};

export const getRiddenCrok = (char:CharacterState, croks:CrokData[]) => {
    return croks.find((crok:CrokData)=>{
        const xInRangeC = Math.abs(crok.x - char.x) <= 0.5;
        // Match the same Y check as isRidingCrok
        const crokY = crok.dir === "lt" ? crokLY : crokRY;
        const yInRangeC = Math.abs(crokY - char.y) <= 0.1;
        return xInRangeC && yInRangeC;
    });
};

// Check if a crok is nearby for jumping (wider Y tolerance)
export const isCrokInJumpRange = (char:CharacterState, croks:CrokData[]) => {
    return croks.some((crok:CrokData)=>{
        const xInRangeC = Math.abs(crok.x - char.x) <= 0.5;
        const crokY = crok.dir === "lt" ? crokLY : crokRY;
        // Wider Y tolerance for jump detection (0.5 instead of 0.1)
        const yInRangeC = Math.abs(crokY - char.y) <= 0.5;
        return xInRangeC && yInRangeC;
    });
};

export const getCrokTargetY = (char:CharacterState, crok:CrokData): number => {
    if (crok.dir === "lt") {
        return crokLY;
    }
    return crokRY;
};



export const isDrowning = (char:CharacterState, croks:CrokData[]) => {
    const isRidding = isRidingCrok(char, croks);
    if(char.y > 0.75 && char.y < 2.5 && !isRidding){
        return true;
    } else {
        return false;
    }
};



export const hasReachedEnd = (char:CharacterState) => {
    return char.y <= 0 && char.x > 2.5 && char.x < 3;
};

export const objectsIdentical = (o1:CharacterState, o2:CharacterState) => {
    return JSON.stringify(o1) === JSON.stringify(o2);
};

// Snap a value to the nearest 0.25 grid (0, 0.25, 0.5, 0.75, 1, ...)
export const snapToQuarterGrid = (x: number): number => {
    return Math.round(x * 4) / 4;
};
