import { crokLY, crokRY } from "./constants.ts";
import { useAtom, useAtomValue } from "jotai";
import { croksAtom, crokSound, drownersAtom, type CrokData, type GhostData, type SoundData } from "./isometricTypes.ts";
import { useEffect, useRef } from "react";


function CrokSplashes() {
      
      const [, setCrokSound] = useAtom<SoundData[]>(crokSound);
      const drowners = useAtomValue(drownersAtom);
      const croks = useAtomValue(croksAtom);
      const lastCollisionCheck = useRef<Set<string>>(new Set());


     const checkCollisions = (drowners: GhostData[], croks: CrokData[]) => {
           const currentCollisions = new Set<string>();
       
        croks.some((crok: CrokData) => {
        drowners.some((drowner: GhostData) => {
            // Crok X position correction based on direction
            let crokXCorrection = 0; 
            let splashY = 0;
            
             if (crok.dir === "lt") {
                splashY = crokLY;
                crokXCorrection = 0.5;
                } else {
                    splashY = crokRY;
                    crokXCorrection = -0.25;
                }
            // Check if X coordinates are within collision range
            const xInRange = Math.abs(crok.x - drowner.x + crokXCorrection) <= 0.5;

            // Check if Y coordinates are within collision range
            const yInRange = Math.abs(splashY - drowner.y) <= 0.25;
            
            // Collision occurs if both X and Y are in range
            if (xInRange && yInRange) {
                    const collisionKey = `${crok.id}-${drowner.x}-${drowner.y}`;
                    currentCollisions.add(collisionKey);
        // Only create splash for new collisions
                    if (!lastCollisionCheck.current.has(collisionKey)) {
                        // Play splash sound with pitch based on x coordinate
            setCrokSound((prev: SoundData[]) => [...prev, {
                            url: "drown",
                            // pitch: (drowner.x - Math.floor(drowner.x))*4,
                            pitch: drowner.x ,
                            volume:0,
                        }]);
                    }
                }
            });
        });
        lastCollisionCheck.current = currentCollisions;
    };

    useEffect(() => {
        checkCollisions(drowners, croks);
    }, [drowners, croks]);
      

      return null;
}

export default CrokSplashes;