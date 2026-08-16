//import React from "react";
import { useEffect, useState } from "react";
import ButtonCrokPattern from "./buttonCrokPattern.tsx";
import ButtonDragonPattern from "./buttonDragonPattern.tsx";
import ButtonSampleSelect from "./buttonSampleSelect.tsx";
import ButtonGetRecord from "./buttonGetRecord.tsx";
import ButtonStart from "./buttonStart.tsx";
import Character from "./Character.tsx";
import SampleSelect from "./SampleSelect.tsx";
import RecordComponent from "./RecordComponent.tsx";
import { TILE_ASPECT_RATIO, WORLD_SIZE, CHAR_JUMP_TO_FAR_DURATION, FAR_FLOAT_DELAY, FAR_FLOAT_DURATION } from "./constants.ts";
import Croks from "./Croks.tsx";
import CrokSplashes from "./CrokSplashes.tsx";
import Dragons from "./Dragons.tsx";
import Drowners from "./Drowners.tsx";
import Far from "./Far.tsx";
import Ghosts from "./Ghosts.tsx";
import { gate } from "./images.ts";
//import Inputs from "./InputsButtons.tsx";
import Landscape from "./Landscape.tsx";
import Splashes from "./Splashes.tsx";
import Tile from "./Tile.tsx";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { charAtom, gameEndState, buttonDragonState, buttonCrokState, buttonSampleSelectState, newDragonsPatternAtom, newCroksPatternAtom, ghostsAtom, drownersAtom } from "./isometricTypes.ts";
import StartScreen from "./StartScreen.tsx";

function World() {
    const src = gate;
    const y = -1.375;
    const x = 2.5;
    const z = 12;

    const yOffset = (100 / WORLD_SIZE) * (TILE_ASPECT_RATIO / 1.45);
          const yBase = y * yOffset;
          const xBase = 50 - (100 / 14) * y;
          const yAbs = yBase + yOffset*x;
          const xAbs = xBase + (100 / 14)*x;
          
    const [char, setChar] = useAtom(charAtom);
    const gameEnd = useAtomValue(gameEndState);
    const [showStartScreen, setShowStartScreen] = useState(false);
    const [, setButtonDragon] = useAtom(buttonDragonState);
    const [, setButtonCrok] = useAtom(buttonCrokState);
    const [, setButtonSampleSelect] = useAtom(buttonSampleSelectState);
    const setDragonsPattern = useSetAtom(newDragonsPatternAtom);
    const setCroksPattern = useSetAtom(newCroksPatternAtom);
    const setGhosts = useSetAtom(ghostsAtom);
    const setDrowners = useSetAtom(drownersAtom);

    // Handle Far sequence flow
    useEffect(() => {
        if (char.jumpingToFar && !char.farSequence) {
            // Wait for jump animation to complete
            const jumpTimer = setTimeout(() => {
                // Start Far sequence - hide pattern buttons
                setButtonDragon(false);
                setButtonCrok(false);
                setButtonSampleSelect(false);
                
                setChar(prev => ({
                    ...prev,
                    jumpingToFar: false,
                    farSequence: true,
                    farFloatStartTime: Date.now()
                }));
            }, CHAR_JUMP_TO_FAR_DURATION);

            return () => clearTimeout(jumpTimer);
        }
    }, [char.jumpingToFar, char.farSequence, setChar, setButtonDragon, setButtonCrok, setButtonSampleSelect]);

    // Handle Far float completion and StartScreen transition
    useEffect(() => {
        if (char.farSequence && char.farFloatStartTime !== null) {
            const floatTimer = setTimeout(() => {
                // Float animation complete, show StartScreen
                setShowStartScreen(true);
            }, FAR_FLOAT_DELAY + FAR_FLOAT_DURATION);

            return () => clearTimeout(floatTimer);
        }
    }, [char.farSequence, char.farFloatStartTime]);

    // Reset game state when StartScreen appears
    useEffect(() => {
        if (showStartScreen) {
            // Reset pattern atoms to default state
            setDragonsPattern({
                lt:{s0:true, s1:false, s2:false, s3:true, s4:false, s5:false, s6:false },
                rt:{s0:false, s1:false, s2:false, s3:true, s4:false, s5:false, s6:false }
            });
            setCroksPattern({
                lt:{s0:false, s1:false, s2:false, s3:false, s4:false, s5:false, s6:false },
                rt:{s0:false, s1:false, s2:false, s3:false, s4:false, s5:false, s6:false }
            });
            // Clear ghosts and drowners
            setGhosts([]);
            setDrowners([]);
        }
    }, [showStartScreen, setDragonsPattern, setCroksPattern, setGhosts, setDrowners]);

    return(
        <div className="world">
            {showStartScreen && <StartScreen onStart={() => setShowStartScreen(false)} />}
            
        <Tile key ={`${x}${y}`} src={src} x={xAbs} y={yAbs} z={z} />
            
      
        <Far/>
        <Landscape />
        <Dragons/>
        <Croks/>
        <Ghosts/>
        <Drowners/>
        <CrokSplashes/>
        <Splashes/>
        <Character/>
        <ButtonStart/>
        {/* Hide pattern buttons during Far sequence and StartScreen */}
        {!gameEnd && !char.farSequence && <ButtonDragonPattern/>}
        {!gameEnd && !char.farSequence && <ButtonCrokPattern/>}
        {!gameEnd && !char.farSequence && <ButtonSampleSelect/>}
        {!gameEnd && !char.farSequence && <ButtonGetRecord/>}
        {!gameEnd && !char.farSequence && <SampleSelect/>}
        {!gameEnd && !char.farSequence && <RecordComponent/>}
        {/* <Inputs /> */}
        </div>
    );
}
export default World;
