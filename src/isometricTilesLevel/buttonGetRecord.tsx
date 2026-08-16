import { TILE_ASPECT_RATIO, WORLD_SIZE } from "./constants.ts";
import { groundButtonsA } from "./images.ts";
import {useAtom, useAtomValue} from "jotai";
import { buttonGetRecordState, charAtom, sampleSelectPositionAtom, getRecordPositionAtom } from "./isometricTypes.ts";
import { useEffect, useState } from "react";

function getRandom(min:number, max:number): number {
  const step = 0.25;
  const steps = Math.floor((max - min) / step) + 1;
  const randomStep = Math.floor(Math.random() * steps);
  return min + (randomStep * step);
}

function ButtonGetRecord() {
  const char = useAtomValue(charAtom);
  const [button, setButton] = useAtom(buttonGetRecordState);
  const sampleSelectPos = useAtomValue(sampleSelectPositionAtom);
  const [, setGetRecordPos] = useAtom(getRecordPositionAtom);
  
  const [x, setX] = useState<number>(0);
  const [y, setY] = useState<number>(0);

  // Set fixed position with minimum distance from SampleSelect button
  useEffect(() => {
    const sampleX = sampleSelectPos?.x || 3.5;
    let newX = getRandom(0.5, 6.5);
    
    // Ensure minimum 0.5 distance from SampleSelect
    let attempts = 0;
    while (Math.abs(newX - sampleX) < 0.5 && attempts < 10) {
      newX = getRandom(0.5, 6.5);
      attempts++;
    }
    
    setX(newX);
    setY(0.5); // Fixed y position
    setGetRecordPos({x: newX, y: 0.5});
  }, [sampleSelectPos?.x]);
  
  // Apply button offset
  const buttonY = y + 0.125;
  const buttonX = x + 0.125;

  const collision = x === char.x && y === char.y;

  useEffect(() => {
    if (collision && !button) setButton(true);
    if (!collision && button) setButton(false);
  }, [collision, button, setButton]);

  const HoverState = collision ? "on" : "off";

  const yOffset = (100 / WORLD_SIZE) * (TILE_ASPECT_RATIO / 1.45);
  const yBase = buttonY * yOffset;
  const xBase = 50 - (100 / 14) * buttonY;
  const yAbs = yBase + yOffset*buttonX;
  const xAbs = xBase + (100 / 14)*buttonX;
  
  return (
    <div  
      className={`groundButton getRecord ${HoverState}`}             
      style={{left: `${xAbs}%`, top:`${yAbs}%`, zIndex: 95, backgroundImage: `url(${groundButtonsA})`}}
    ></div>
  );
}

export default ButtonGetRecord;