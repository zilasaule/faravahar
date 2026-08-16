
import { useAtom, useAtomValue} from "jotai";

import {useInterval} from "./useInterval.ts";

import { useCallback, useState} from "react";
import { dragonsAtom, newDragonsPatternAtom, type DragonData } from "./isometricTypes.ts";
import { dragonLY, dragonRY, TILE_ASPECT_RATIO, WORLD_SIZE } from "./constants.ts";
import { dragonLSS, dragonRShadow, dragonRSS} from "./images.ts";



function Dragons() {
    
    const [dragons, setDragons] = useAtom(dragonsAtom);
    const [lastSpawnTime, setLastSpawnTime] = useState(Date.now());
    const [step, setStep] = useState(0)

    // const newDragonsPattern = {
    //     lt:{s0:true, s1:false, s2:false, s3:true, s4:false, s5:false, s6:false },
    //     rt:{s0:false, s1:false, s2:false, s3:true, s4:false, s5:false, s6:false }
    //  }
     const newDragonsPattern = useAtomValue(newDragonsPatternAtom);


    const moveDragons = useCallback((): void => {
        const currentTime = Date.now();
        let dragonsCopy: DragonData[] = [...dragons];

        dragonsCopy = dragonsCopy.map((dragon) =>{


            if (dragon.animationState === 'appear'){
                if (!dragon.pauseStartTime) {
                    return {
                        ...dragon,
                        pauseStartTime: currentTime,
                        isAnimating: true
                    };
            
                }  else {
                    // Finished appearing - switch to normal movement
                    let step;
                    if (dragon.dir === "lt") step = 5;
                    else step = 1;
                    return {
                        ...dragon,
                        x:step,
                        animationState: 'normal',
                        pauseStartTime: undefined,
                        isAnimating: false
                    };
                }
            }


            // Handle disappearing dragons
            if (dragon.animationState === 'disappear') {
                if (!dragon.pauseStartTime) {
                    // Just started disappearing
                    return {
                        ...dragon,
                        pauseStartTime: currentTime,
                        isAnimating: true
                    };
                
                } else {
                    // Mark for removal after disappear animation
                    return {
                        ...dragon,
                        x: dragon.dir === "lt" ? -1 : 8, // Move out of bounds for removal
                        isAnimating: false
                    };
                }
            }


            // Handle normal movement
            if (dragon.animationState === 'normal' || !dragon.animationState) {
                // Check if dragon reached boundary (x=0 or x=6 are the visible boundaries)
                if ((dragon.dir === "lt" && dragon.x === 0) || (dragon.dir === "rt" && dragon.x === 6)) {
                    // Start disappearing
                    return {
                        ...dragon,
                        animationState: 'disappear',
                        pauseStartTime: undefined
                    };
                }
                
                // Normal movement between x=1 and x=6
                if (dragon.x >= 0 && dragon.x <= 7) {
                    if (dragon.dir === "lt") {
                        return {
                            ...dragon,
                            x: dragon.x - 1,
                            animationState: 'normal'
                        };
                    } else {
                        return {
                            ...dragon,
                            x: dragon.x + 1,
                            animationState: 'normal'
                        };
                    }
                }
            }

            return dragon;
        });

        // Remove dragons that have completed their disappear animation
        dragonsCopy = dragonsCopy.filter((dragon) => {
            if (dragon.dir === "lt" && dragon.x <= -1) return false;
            if (dragon.dir === "rt" && dragon.x >= 8) return false;
            return true;
        });


        // Add new dragons if needed
        const newDragons: DragonData[] = [];
        // Calculate pattern timing
        const elapsedTime = currentTime - lastSpawnTime;
        if (elapsedTime >= 700) { // Check every 700ms

            // Calculate which step in the pattern we should be at
            const patternKey = `s${step}` as keyof typeof newDragonsPattern.lt;
            const shouldSpawnLt = newDragonsPattern.lt[patternKey];
            const shouldSpawnRt = newDragonsPattern.rt[patternKey];

            if (shouldSpawnLt) {
                newDragons.push({
                    x: 6, // Start at x=6 for left-moving dragons
                    dir: "lt",
                    id: Math.random(),
                    animationState: 'appear',
                    isAnimating: true,
                    
                });
            }
            
            if (shouldSpawnRt) {
                newDragons.push({
                    x: 0, // Start at x=1 for right-moving dragons
                    dir: "rt",
                    id: Math.random(),
                    animationState: 'appear',
                    isAnimating: true,
                    
                });
            }

          
            setLastSpawnTime(lastSpawnTime + 700);
            setStep((step + 1) % 7);
        }

        setDragons(dragonsCopy.concat(newDragons));

    }, [dragons, setDragons, lastSpawnTime, step]);

    useInterval((): void => {
        moveDragons()
    }, 600)

    

    return (
    <>
    {dragons.map((dragon) => { 
    const {x, dir, animationState} = dragon;    
          
          let src;
          let z;
          let y;
           if( dir === "lt") {
            src = dragonLSS;
            z = 100;
            y = dragonLY;
           } 
           else {
            src = dragonRSS;
            z = 105;
            y = dragonRY;
           }
    
           // Determine animation class based on dragon's individual state
                let animationClass = 'normal';
                if (animationState === 'appear') {
                    animationClass = 'appear';
                } else if (animationState === 'disappear') {
                    animationClass = 'disappear';
                } else {
                    animationClass = 'normal';
                }


          let srcShadow = dragonRShadow;
          const yOffset = (100 / WORLD_SIZE) * (TILE_ASPECT_RATIO / 1.45);
          const yBase = y * yOffset;
          const xBase = 50 - (100 / 14) * y;
          const yAbs = yBase + yOffset*x;
          const xAbs = xBase + (100 / 14)*x; 

          // Dragons are visible between x=1 and x=6
          const isVisible = x >= 2 && x <= 5;
      
          return (
      <div key={dragon.id}>
        <div
    
    className={`dragonNew ${animationClass}`}  
    style={{
        left: `${xAbs}%`,
        top:`${yAbs}%`,
        zIndex: z, 
        // opacity: isVisible ? 1 : 0,
        backgroundImage: `url(${src})`
        }}
        ></div>

        <img 
        className="dragon"
    src={srcShadow} 
    style={{
        left: `${xAbs}%`,
        top:`${yAbs}%`,
        zIndex: z-1,
        opacity: isVisible ? 1 : 0
        }}
        />



    </div>
    );
    })}
    
    </>  )
   
}

export default Dragons;


















