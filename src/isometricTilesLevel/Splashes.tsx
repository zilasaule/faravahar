import { dragonLY, dragonRY, TILE_ASPECT_RATIO, WORLD_SIZE } from "./constants.ts";
import { dragonSplashLTRT } from "./images.ts";
import {useAtom, useAtomValue} from "jotai";
import { dragonsAtom, ghostsAtom, splashSound, type DragonData, type GhostData, type SoundData } from "./isometricTypes.ts";
import { useEffect, useRef, useState } from "react";




interface Splash {
    id: string;
    x: number;
    y: number;
    dir: "lt" | "rt";
    xG: number;
    yG: number;
}


function Splashes() {
      
      const [, setSoundQueue] = useAtom<SoundData[]>(splashSound);
 
      const ghosts = useAtomValue(ghostsAtom);
      const dragons = useAtomValue(dragonsAtom);
      const [splashes, setSplashes] = useState<Splash[]>([]);
      const lastCollisionCheck = useRef<Set<string>>(new Set());


     const checkCollisions = (ghosts: GhostData[], dragons: DragonData[]) => {
           const newSplashes: Splash[] = [];
           const currentCollisions = new Set<string>();
       
        dragons.some((dragon: DragonData) => {
        ghosts.some((ghost: GhostData) => {
            // Dragon X position correction based on direction
            let dragonXCorrection = 0; 
            let splashY = 0;
            let splashX = 0;
            
             if (dragon.dir === "lt") {
                splashY = dragonLY;
                splashX = ghost.x;
                dragonXCorrection = 0.5;
                } else {
                    splashY = dragonRY;
                    splashX = ghost.x - 0.5;
                    dragonXCorrection = -0.25;
                }
            // Check if X coordinates are within collision range
            const xInRange = Math.abs(dragon.x - ghost.x + dragonXCorrection) <= 0.5;

            // Dragon Y position based on direction
           
           

            
            // Check if Y coordinates are within collision range
            const yInRange = Math.abs(splashY - ghost.y) <= 0.25;
            
            // Collision occurs if both X and Y are in range
            if (xInRange && yInRange) {
                    //const collisionKey = `${dragon.id}-${Math.random()}`;
                    const collisionKey = `${dragon.id}-${ghost.x}-${ghost.y}`;
                    currentCollisions.add(collisionKey);
        // Only create splash for new collisions
                    if (!lastCollisionCheck.current.has(collisionKey)) {
                        newSplashes.push({
                            id: `splash-${Date.now()}-${Math.random()}`,
                            x: splashX,
                            y: splashY,
                            dir: dragon.dir,
                            xG: ghost.x,
                            yG: ghost.y,
                        });
                        setSoundQueue(prev => [...prev, {
                            url: dragon.dir,
                            pitch: (ghost.y - Math.floor(ghost.y))*4,
                            volume:0,
                        }]);
                    }
                }
            });
        });
        lastCollisionCheck.current = currentCollisions;
        return newSplashes;
    };

    useEffect(() => {
        const newSplashes = checkCollisions(ghosts, dragons);
        
        if (newSplashes.length > 0) {
            setSplashes(prev => [...prev, ...newSplashes]);
            
            // Remove splashes after 700ms
            newSplashes.forEach(splash => {
                setTimeout(() => {
                    setSplashes(prev => prev.filter(s => s.id !== splash.id));
                }, 700);
            });
        }
    }, [ghosts, dragons]);
      

      return (
      <div>
      {splashes.map((splash) => {
        const {id,x,y,dir,xG,yG} = splash;

      const yOffset = (100 / WORLD_SIZE) * (TILE_ASPECT_RATIO / 1.45);
      const yBase = y * yOffset;
      const xBase = 50 - (100 / 14) * y;
      const yAbs = yBase + yOffset*x;
      const xAbs = xBase + (100 / 14)*x;

      const yGBase = yG * yOffset;
      const xGBase = 50 - (100 / 14) * yG;
      const yGAbs = yGBase + yOffset*xG;
      const xGAbs = xGBase + (100 / 14)*xG;


   
      
      
    return(
        <div>
            <div 
            key = {id}
       className={`dragonDrops ${dir}`}  
    style={{
        left: `${xAbs}%`,
        top:`${yAbs}%`,
        zIndex: 111, 
        backgroundImage: `url(${dragonSplashLTRT})`
        }}
       >
        </div>
        <div
         className="redDot"
         style={{
          left: `${xGAbs}%`,
          top:`${yGAbs}%`,
          zIndex: 112, 
          }} 
       ></div>
</div>
           
        ) 
  })}

 </div> ); 
}

export default Splashes;