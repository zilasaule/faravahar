import React from "react";
import {
    bank,
    road,
    roadGrass,
    grass,
    grassWater,
    water,
    waterGrass
} from "./images";
import Tile from "./Tile";
import { TILE_ASPECT_RATIO, WORLD_SIZE } from "./constants";



function Landscape() {
    const tiles = [];

    for (let i = WORLD_SIZE; i>0; i--){
        if(i===1){tiles.push(Array(WORLD_SIZE).fill("bank"));}
            else if(i===2){tiles.push(Array(WORLD_SIZE).fill("road"));}
            else if(i===3){tiles.push(Array(WORLD_SIZE).fill("roadGrass"));}
            else if(i===4){tiles.push(Array(WORLD_SIZE).fill("grass"));}
            else if(i===5){tiles.push(Array(WORLD_SIZE).fill("grassWater"));}
            else if(i===6){tiles.push(Array(WORLD_SIZE).fill("water"));}
            else if(i===7){tiles.push(Array(WORLD_SIZE).fill("waterGrass"));}     
    }

    const yOffset = (100 / WORLD_SIZE) * (TILE_ASPECT_RATIO / 1.45)

    return(
        <>
        {tiles.map((row, y) => {
            const yBase = y * yOffset;
            const xBase = 50 - (100 / 14) * y;
             return row.map((tile, x) => {
                const yAbs = yBase + yOffset*x;
                const xAbs = xBase + (100 / 14)*x;
                const z = x + 10;
                let src;
                if(tile === "bank") src = bank;
                else if (tile === "road") src = road;
                else if (tile === "roadGrass") src = roadGrass;
                else if (tile === "grass") src = grass;
                else if (tile === "grassWater") src = grassWater;
                else if (tile === "water") src = water;
                else if (tile === "waterGrass") src = waterGrass;
              
                  return <Tile key ={`${x}${y}`} src={src} x={xAbs} y={yAbs} z={z} />
            })
            
        })}
        </>
    );
}
export default React.memo(Landscape);