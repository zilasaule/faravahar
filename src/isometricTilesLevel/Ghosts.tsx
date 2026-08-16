import { TILE_ASPECT_RATIO, WORLD_SIZE } from "./constants.ts";
import { characterE} from "./images.ts";
import {useAtomValue} from "jotai";
import { ghostsAtom } from "./isometricTypes.ts";

function Ghosts() {
      
      const ghosts = useAtomValue(ghostsAtom);

      

      return (
      <div className="characterContainer">
      {ghosts.map((ghost, index) => {
        const {x,y} = ghost;

      const yOffset = (100 / WORLD_SIZE) * (TILE_ASPECT_RATIO / 1.45);
      const yBase = y * yOffset;
      const xBase = 50 - (100 / 14) * y;
      const yAbs = yBase + yOffset*x;
      const xAbs = xBase + (100 / 14)*x;
      
      
      let zIndex = 110;
      //let direction  = "fw";

      if (ghost.y>6) zIndex = 110;
      else if(ghost.y>5) zIndex = 104;
      else if(ghost.y>4) zIndex = 98;
      else if(ghost.y>3) zIndex = 97;

      //if( dir === "fw") direction = "fw"; 
      //else if (dir === "bw") direction = "bw"; 
      //else if ( dir === "lt") direction = "lt";
      //else  direction = "rt"; 
      
    return(
            <div  
            key = {index}
            //className={`ghost ${direction}`}
            className={`ghost`}             
            style={{left: `${xAbs}%`, top:`${yAbs}%`, zIndex: zIndex, backgroundImage: `url(${characterE})`}}
            ></div>
        ) 
  })}

 </div> ); 
}

export default Ghosts;