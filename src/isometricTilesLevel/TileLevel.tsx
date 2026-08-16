//import React from "react";
import World from "./World";
import "./tileLevel.css"
import {  useAtom, useAtomValue } from 'jotai';
import Inputs from "./InputsButtons";

import { useEffect, useRef } from "react";
import { charAtom, crokSound, croksAtom, dragonsAtom, drownersAtom, gameEndState, gameOverState, ghostsAtom, type GhostData } from "./isometricTypes";
import { getRiddenCrok, hasReachedEnd, isDragonCollision, isDrowning, isRidingCrok, objectsIdentical, snapToQuarterGrid } from "./gameHelpers";
import DragonPattern from "./DragonPattern";
import { crokLY, crokRY, } from "./constants";
import { characterDrownSS, characterSS, waterSplash } from "./images";
import CrokPattern from "./CrokPattern";
import AmbientSounds from "./AmbientSounds";


//-------------------------------------------------------------------------
// Method 6: Global Image Cache Component (place in your App root)
function ImageCache() {
  useEffect(() => {
    // Create hidden img elements to trigger browser caching
    const images = [characterDrownSS, waterSplash, characterSS];
    const imageElements = images.map(src => {
      const img = document.createElement('img');
      img.src = src;
      img.style.display = 'none';
      document.body.appendChild(img);
      return img;
    });

    return () => {
      // Cleanup
      imageElements.forEach(img => {
        if (img.parentNode) {
          img.parentNode.removeChild(img);
        }
      });
    };
  }, []);

  return null;
}
//------------------------------------------------------



function TileLevel() {
   ImageCache;
   const [char, setChar] = useAtom(charAtom);
   const [ghosts, setGhosts] = useAtom(ghostsAtom);
   const [drowners, setDrowners] = useAtom(drownersAtom);
   const [gameEnd, setGameEnd] = useAtom(gameEndState);


   const dragons = useAtomValue(dragonsAtom);
   const croks = useAtomValue(croksAtom);
   
    const [gameOver, setGameOver] = useAtom(gameOverState);
    const [, setCrokSound] = useAtom(crokSound);
    const wasRidingRef = useRef<{ riding: boolean; crokId: number | null }>({ riding: false, crokId: null });

   useEffect(() => {
   
    if (dragons && isDragonCollision(char,dragons)) {
      if(!gameOver){setGameOver(true);}
      if(!char.dead){
       //----------------------------------------------------------------
        const newGhost:GhostData = {x:char.x, y:char.y, dir:char.dir}; 
        // const newGhosts:GhostData[] = {...ghosts};
        // newGhosts.push(newGhost);
        setGhosts([...ghosts, newGhost]);

        setChar({
        ...char,
        dead:true,
        }
    );}
      
    }
   }, [char, dragons, setChar, setGameOver]);

    useEffect(() => {
     const isCurrentlyRiding = isRidingCrok(char, croks);
     const currentCrokId = isCurrentlyRiding ? getRiddenCrok(char, croks)?.id ?? null : null;
     
     if(croks && isDrowning(char, croks)){
       if(!gameOver){setGameOver(true);}
       if(!char.dead){
         
         const newDrawner:GhostData = {x:char.x, y:char.y, dir:char.dir};
         setDrowners([...drowners, newDrawner]); 

         setChar({
         ...char,
         x: snapToQuarterGrid(char.x),
         dead:true,
       });
       
       // Play drown sound only if not already dead
       setCrokSound(prev => [...prev, {
         url: "drown",
         pitch: 0,
         volume: 0
       }]);
     }
       
     } else if(isCurrentlyRiding && !char.dead){
        const crok = getRiddenCrok(char, croks);
        const crokTargetY = crok ? (crok.dir === "lt" ? crokLY : crokRY) : null;
       
          if(crok && crokTargetY !== null && !objectsIdentical(char, {...char, x:crok.x, y:crokTargetY})){
            setChar({
            ...char,
            x: crok.x,
            y: crokTargetY,
            })
          }
          
          // Detect jump on crock (transition from not riding to riding, or to different crok)
          if (!wasRidingRef.current.riding || wasRidingRef.current.crokId !== currentCrokId) {
            setCrokSound(prev => [...prev, {
              url: "jumpOn",
              pitch: 0,
              volume: 0
            }]);
          }
      } else if (wasRidingRef.current.riding && !char.dead) {
        // Detect jump from crok to land (transition from riding to not riding)
        setCrokSound(prev => [...prev, {
          url: "jumpOff",
          pitch: 0,
          volume: 0
        }]);

        // Snap x to 0.25 grid when dismounting to land (y>=2.5 or y<=0.75)
        if (char.y >= 2.5 || char.y <= 0.75) {
          const snappedX = snapToQuarterGrid(char.x);
          if (snappedX !== char.x) {
            setChar({ ...char, x: snappedX });
          }
        }
      }
      
      wasRidingRef.current = { riding: isCurrentlyRiding, crokId: currentCrokId };
     }, [char, croks, setChar, setGameOver, setCrokSound, drowners]);


   useEffect(()=>{
    if(hasReachedEnd(char)){
      
      if(!gameEnd)setGameEnd(true);
    }
   },[ gameEnd, setGameEnd])


    return(
        //<Provider>
        <div>
          <DragonPattern/>
          <CrokPattern/>
          <Inputs />
          <World />
          <AmbientSounds />
        </div>
        //</Provider>
    );
}
export default TileLevel;