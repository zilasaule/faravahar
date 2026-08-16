import { TILE_ASPECT_RATIO, WORLD_SIZE } from "./constants.ts";
import { characterDrownSS, waterSplash } from "./images.ts";
import {useAtomValue} from "jotai";
import { drownersAtom} from "./isometricTypes.ts";
import { useEffect, useRef, useState } from "react";



function Drawners() {
      
      const drowners = useAtomValue(drownersAtom);
      const [showWaterSplash, setShowWaterSplash] = useState<boolean[]>([]);
      const prevLengthRef = useRef(0);
      const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
      

 // Handle drowner changes while preserving existing states
  useEffect(() => {
    const currentLength = drowners.length;
    const prevLength = prevLengthRef.current;

    if (currentLength > prevLength) {
      // New drowners added - extend the array and set timers for new ones only
      setShowWaterSplash(prev => {
        const newState = [...prev];
        // Add false for new drowners
        for (let i = prevLength; i < currentLength; i++) {
          newState[i] = false;
        }
        return newState;
      });

      // Set up timers only for new drowners
      for (let i = prevLength; i < currentLength; i++) {
        const timer = setTimeout(() => {
          setShowWaterSplash(prev => {
            const newState = [...prev];
            newState[i] = true;
            return newState;
          });
        }, 3600);
        timersRef.current[i] = timer;
      }
    } else if (currentLength < prevLength) {
      // Drowners removed - trim the array and clear timers
      setShowWaterSplash(prev => prev.slice(0, currentLength));
      // Clear timers for removed drowners
      for (let i = currentLength; i < prevLength; i++) {
        if (timersRef.current[i]) {
          clearTimeout(timersRef.current[i]);
        }
      }
      timersRef.current = timersRef.current.slice(0, currentLength);
    }

    prevLengthRef.current = currentLength;

    // Cleanup all timers on unmount
    return () => {
      timersRef.current.forEach(timer => timer && clearTimeout(timer));
    };
  }, [drowners.length]);
      

      return (
      <div className="characterContainer">
      {drowners.map((drowner, index) => {
        const y = drowner.y > 1 ? drowner.y : 1.25;
        const x = drowner.x
        // const cor = 0.75;

      const yOffset = (100 / WORLD_SIZE) * (TILE_ASPECT_RATIO / 1.45);
      const yBase = y * yOffset;
      const xBase = 50 - (100 / 14) * y;
      const yAbs = yBase + yOffset*x;
      const xAbs = xBase + (100 / 14)*x;
      
      
      let zIndex = 80;
      //let direction  = null;
      
      // if( dir === "fw") direction = "fw"; 
      // else if (dir === "bw") direction = "bw"; 
      // else if ( dir === "lt") direction = "lt";
      // else  direction = "rt"; 

      // Choose the appropriate image based on the timer
        const backgroundImage = showWaterSplash[index] ? waterSplash : characterDrownSS;
        const ClName = showWaterSplash[index] ? `waterSplash` : `drowner`;
       //const ClName =  `drowner ${direction}`;
      
    return(
            <div  
            key = {index}
          className = {ClName}              
            style={{left: `${xAbs}%`, top:`${yAbs}%`, zIndex: zIndex, backgroundImage: `url(${backgroundImage})`}}
            ></div>
        ) 
  })}

 </div> ); 
}

export default Drawners;