import { TILE_ASPECT_RATIO, WORLD_SIZE } from "./constants";
import { characterE, characterShadow, farAtGate } from "./images.ts";
import {useAtomValue} from "jotai";
import {gameEndState, charAtom } from "./isometricTypes.ts";

// ============================================
// EDITABLE CONSTANTS - Adjust these values
// ============================================
// Where character lands on Far (normalized 0-1 coordinates)
const FAR_JUMP_TARGET_X = 0.5; // Center horizontally on Far
const FAR_JUMP_TARGET_Y = 0.5; // Center vertically on Far

// Shadow position relative to Far's center (percentage of Far's size)
const CHAR_SHADOW_OFFSET_X = -60; // Horizontal offset from Far center
const CHAR_SHADOW_OFFSET_Y = 40; // Vertical offset (positive = down)

// Character sprite position relative to Far's center
const CHAR_SPRITE_OFFSET_X = -60; // Horizontal offset from Far center
const CHAR_SPRITE_OFFSET_Y = 40; // Vertical offset (negative = up)

// Scale multipliers for shadow and sprite
const CHAR_SHADOW_SCALE = 1; // 1 = same size, 1.5 = 50% larger
const CHAR_SPRITE_SCALE = 0.9; // 1.2 = 20% larger
// ============================================

function Far() {
      const gameEnd = useAtomValue(gameEndState)
      const char = useAtomValue(charAtom);
      
      const x = gameEnd ? 8 : 1.375 ;
      const y = gameEnd ? -10 : -1.5 ; 

      const yOffset = (100 / WORLD_SIZE) * (TILE_ASPECT_RATIO / 1.45);
      const yBase = y * yOffset;
      const xBase = 50 - (100 / 14) * y;
      const yAbs = yBase + yOffset*x;
      const xAbs = xBase + (100 / 14)*x;
      

      let src = farAtGate;
      const endAnimation = gameEnd ? "end" : null;
      const op = gameEnd ? 0 : 1;
      
      // Far sequence state
      const farSequence = char.farSequence;
      const farFloatStartTime = char.farFloatStartTime;
      
      // Calculate if Far should be floating
      const shouldFloat = farSequence && farFloatStartTime !== null;
      const floatClass = shouldFloat ? "farFloat" : "";
      
      // Calculate character overlay positions
      const farWidth = 20; // vw
      const farHeight = 20; // vw
      
      // Shadow position (centered on Far + offset)
      const shadowX = xAbs + (FAR_JUMP_TARGET_X * farWidth) + CHAR_SHADOW_OFFSET_X - (4 * CHAR_SHADOW_SCALE);
      const shadowY = yAbs + (FAR_JUMP_TARGET_Y * farHeight) + CHAR_SHADOW_OFFSET_Y;
      
      // Sprite position (centered on Far + offset)
      const spriteX = xAbs + (FAR_JUMP_TARGET_X * farWidth) + CHAR_SPRITE_OFFSET_X - (4 * CHAR_SPRITE_SCALE);
      const spriteY = yAbs + (FAR_JUMP_TARGET_Y * farHeight) + CHAR_SPRITE_OFFSET_Y;
      
      // Z-indexes (Far base + increased)
      const farZIndex = 1;
      const shadowZIndex = farZIndex + 1; // Increased by 1
      const spriteZIndex = farZIndex + 2; // Increased by 2
      
    return ( 
        
        <div  
            className={`farAtGate ${endAnimation} ${floatClass}`}             
            style={{left: `${xAbs}%`, top:`${yAbs}%`, zIndex: farZIndex, opacity: op, backgroundImage: `url(${src})`}}
        >
            {/* Character shadow overlay during Far sequence */}
            {farSequence && (
                <div
                    className="characterShadow fw"
                    style={{
                        left: `${shadowX}%`,
                        top: `${shadowY}%`,
                        zIndex: shadowZIndex,
                        width: `${4 * CHAR_SHADOW_SCALE}vw`,
                        height: `${4 * CHAR_SHADOW_SCALE}vw`,
                        backgroundImage: `url(${characterShadow})`,
                        opacity: 1
                    }}
                ></div>
            )}
            
            {/* Character sprite overlay during Far sequence */}
            {farSequence && (
                <div
                    className="character fw"
                    style={{
                        left: `${spriteX}%`,
                        top: `${spriteY}%`,
                        zIndex: spriteZIndex,
                        width: `${4 * CHAR_SPRITE_SCALE}vw`,
                        height: `${4 * CHAR_SPRITE_SCALE}vw`,
                        backgroundImage: `url(${characterE})`,
                        opacity: 1
                    }}
                ></div>
            )}
        </div>
            
        
    ); 
}

export default Far;