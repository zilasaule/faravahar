import { TILE_ASPECT_RATIO, RIDING_X_OFFSET_L, RIDING_X_OFFSET_R, WORLD_SIZE } from "./constants";
import { characterE, characterSS, characterShadow } from "./images.ts";
import {useAtomValue} from "jotai";
import { charAtom, croksAtom, gameEndState } from "./isometricTypes.ts";
import { getRiddenCrok } from "./gameHelpers";




 

function Character() {
      //const [direction, setDirection] = useState("null");

      const char = useAtomValue(charAtom);
      const croks = useAtomValue(croksAtom);
      const end = useAtomValue(gameEndState);

      const {x, y, dir} = char;
      
      // Debug coordinates display
      const debugCoords = `${x.toFixed(2)}, ${y.toFixed(2)}`;

      const yOffset = (100 / WORLD_SIZE) * (TILE_ASPECT_RATIO / 1.45);
      const yBase = y * yOffset;
      const xBase = 50 - (100 / 14) * y;
      const yAbs = yBase + yOffset*x;
      const xAbs = xBase + (100 / 14)*x;

      // Apply visual-only X offset while riding a crok (cosmetic, no logic impact)
      const riddenCrok = getRiddenCrok(char, croks);
      const ridingXOffset = riddenCrok ? (riddenCrok.dir === "lt" ? RIDING_X_OFFSET_L : RIDING_X_OFFSET_R) : 0;
      const displayXAbs = xAbs + (100 / 14) * ridingXOffset;
      
      


      let src = characterE;
      let srcShadow = characterShadow;
      let zIndexChar = 110;
      let characterAnimated = null; 
      let characterJump = null;
      let direction  = "fw";
      let className = "character";
      let charOpacity = 1;
      
      // Hide character during Far sequence or after jumping to Far
      if (char.farSequence || char.jumpingToFar) {
          charOpacity = 0;
      }

      if (char.y>6) zIndexChar = 110;
      else if(char.y>5) zIndexChar = 104;
      else if(char.y>4) zIndexChar = 98;
      else if(char.y>3) zIndexChar = 97;

      if( dir === "fw") direction = "fw"; 
      else if (dir === "bw") direction = "bw"; 
      else if ( dir === "lt") direction = "lt";
      else  direction = "rt"; 
      
    if(char.dead) {
      return(
        <div className="characterContainer">   
          
          <div  
          className={`characterSS ${direction} dead`}             
          style={{left: `${xAbs}%`, top:`${yAbs}%`, zIndex: zIndexChar, opacity: charOpacity, backgroundImage: `url(${characterSS})`}}
          ></div>
          
        </div>
      ) 
    
    };

      if(char.anim ) {
        src = characterSS;
        className = "characterSS"; 
        characterAnimated = "anim";
      };

      if(char.jump) {
        src = characterE;
        className = "character";
        characterAnimated = null;
        characterJump = "jump";
      }

     

    return ( 
    <div className="characterContainer">   
        
        {/* <div  
            className="debugCoords"
            style={{left: `${xAbs}%`, top: `${yAbs - 5}%`, zIndex: 200}}
            >
            {debugCoords}
        </div> */}
            
        <div  
            className={`${className} ${direction} ${characterAnimated} ${characterJump}`}             
            style={{left: `${displayXAbs}%`, top:`${yAbs}%`, zIndex: zIndexChar, opacity: x<0.25 || x>6.75 || end ? 0 : charOpacity, backgroundImage: `url(${src})`}}
            ></div>
            
        <div            
            className={`characterShadow ${direction}`} 
            style={{left: `${displayXAbs}%`, top:`${yAbs}%`, zIndex: 96, opacity: x<0.25 || x>6.75 || end ? 0 : charOpacity, backgroundImage: `url(${srcShadow})`}}
            ></div>
    </div>
    ); 
}

export default Character;