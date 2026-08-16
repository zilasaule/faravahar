import { TILE_ASPECT_RATIO, WORLD_SIZE } from "./constants.ts";
import { groundButtonsA } from "./images.ts";
import {useAtom, useAtomValue} from "jotai";
import { buttonSampleSelectState, charAtom, sampleSelectPositionAtom} from "./isometricTypes.ts";
import { useEffect, useState } from "react";


function getRandom(min:number, max:number): number {
 
  const step = 0.25;
  
  // Calculate the number of possible steps
  const steps = Math.floor((max - min) / step) + 1;
  
  // Generate random step index
  const randomStep = Math.floor(Math.random() * steps);
  
  // Calculate and return the value
  return min + (randomStep * step);
}

function ButtonSampleSelect() {
      
      const char = useAtomValue(charAtom);
      const [button, setButton] = useAtom(buttonSampleSelectState);
      const [, setSampleSelectPos] = useAtom(sampleSelectPositionAtom);
      
      // State to hold fixed x and y values
  const [x, setX] = useState<number>(0);
  const [y, setY] = useState<number>(0);

  // Only set x and y once when the component mounts
  useEffect(() => {
    setX(getRandom(0.5, 6.5));
    setY(0.5); // Fixed y position
    setSampleSelectPos({x: getRandom(0.5, 6.5), y: 0.5});
  }, []);

      const collision = x === char.x && y === char.y;

  useEffect(() => {
    if (collision && !button) setButton(true);
  }, [collision, button, setButton]);
      
      const HoverState = collision ? "on" : "off";

      // Apply button offset
      const buttonY = y + 0.125;
      const buttonX = x + 0.125;
      
      const yOffset = (100 / WORLD_SIZE) * (TILE_ASPECT_RATIO / 1.45);
      const yBase = buttonY * yOffset;
      const xBase = 50 - (100 / 14) * buttonY;
      const yAbs = yBase + yOffset*buttonX;
      const xAbs = xBase + (100 / 14)*buttonX;
      
      
      return (
            <div  
            className={`groundButton sampleSelect ${HoverState}`}             
            style={{left: `${xAbs}%`, top:`${yAbs}%`, zIndex: 95, backgroundImage: `url(${groundButtonsA})`}}
            ></div>
        ); 
}

export default ButtonSampleSelect;