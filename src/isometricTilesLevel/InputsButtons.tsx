import {useAtom, useAtomValue} from "jotai";
import { useCallback, useEffect, useRef, useState } from "react";
import { allowInputState, charAtom, croksAtom, gameEndState, gameOverState } from "./isometricTypes.ts";
import { crokLY, crokRY } from "./constants.ts";
import { isRidingCrok, getRiddenCrok, isCrokInJumpRange } from "./gameHelpers.ts";
import { controlButtonsSS } from "./images.ts";

 interface EType {
    clientX: number; 
    clientY: number; 
    preventDefault: () => void;
  }

  interface Position {
    x: number;
    y: number;
}
 

function Inputs() {
    const [char, setChar] = useAtom(charAtom);
    const [allowInput, setAllowInput] =useAtom(allowInputState);
    const gameOver = useAtomValue(gameOverState);
    const croks = useAtomValue(croksAtom);

    let inputTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    let animTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

//------------------------------------------------------------
    const [positionL, setPositionL] = useState<Position>({ x: 300, y: 100 });
    const [positionR, setPositionR] = useState<Position>({ x: 200, y: 100 });
    const [positionU, setPositionU] = useState<Position>({ x: 250, y: 50 });
    const [positionD, setPositionD] = useState<Position>({ x: 250, y: 150 });

    const [isDragging, setIsDragging] = useState<string | null>(null);
    const [dragStart, setDragStart] = useState<Position>({ x: 0, y: 0 });
    // const buttonRef = useRef(null);

const handleButtons = useCallback((direction:string) => {
    if (gameOver || !allowInput) {return;}
    
    const isCurrentlyRiding = isRidingCrok(char, croks);
    const crokInRange = getRiddenCrok(char, croks);
    const crokNearby = isCrokInJumpRange(char, croks);
    const crok = isCurrentlyRiding ? crokInRange : null;
    const ridingY = crok ? (crok.dir === "lt" ? crokLY : crokRY) : null;
    
    // Special case: at y=2.5, only forward button allows jumping onto crok
    const atY25 = char.y === 2.5;
    const atY075 = char.y === 0.75;
    const atY025 = char.y === 0.25;
    const atY0 = char.y === 0;
    const atX3 = char.x === 3;
    const forwardPressed = direction === "up";
    const backwardPressed = direction === "down";
    
    // Block input during Far sequence
    if (char.farSequence) {return;}
    
    // Determine if this should be a jump (with jump animation/sound)
    let shouldJump = false;
    
    if (atY25) {
        // At y=2.5: only forward button triggers jump onto crok (if crok is nearby)
        if (forwardPressed && crokNearby) {
            shouldJump = true;
        } else {
            // Other directions or forward without crok: just walk, no jump
            shouldJump = false;
        }
    } else if (atY075) {
        // At y=0.75: only backward is a jump, forward/left/right are walks
        if (backwardPressed) {
            shouldJump = true;
        } else {
            shouldJump = false;
        }
    } else if (isCurrentlyRiding) {
        // When riding, any movement is a jump
        shouldJump = true;
    } else if (char.y > 0.75 && char.y < 2.5) {
        // In water zone (not at 0.75), jumping
        shouldJump = true;
    }
    
    let updatedChar = shouldJump ? {...char, anim: true, jump: true} : {...char, anim: true};

    switch(direction){
        case "left":
            if (atY0 && atX3) {
                // At x=3, y=0, cannot move left or right
                break;
            }
            const leftMovement = isCurrentlyRiding ? 1 : 0.25;
            updatedChar = {
                ...updatedChar,
                x: char.x > 0 ? char.x - leftMovement : char.x,
                dir: "lt",
            };
        break;
        case "right":
            if (atY0 && atX3) {
                // At x=3, y=0, cannot move left or right
                break;
            }
            const rightMovement = isCurrentlyRiding ? 1 : 0.25;
            updatedChar = {
                ...updatedChar,
                x: char.x < 7 ? char.x + rightMovement : 7,
                dir: "rt",
            };
        break;
        case "up":
            // Forward movement
            if (atY025 && !atX3) {
                // At y=0.25, only allow forward movement if at x=3
                break;
            }
            if (isCurrentlyRiding && ridingY !== null) {
                // When riding, forward jumps to next level
                let targetY: number;
                if (ridingY === 2.25) {
                    targetY = 1.5; // Jump forward from 2.25 to 1.5
                } else if (ridingY === 1.5) {
                    targetY = 0.75; // Jump forward from 1.5 to 0.75
                } else {
                    targetY = ridingY;
                }
                updatedChar = {
                    ...updatedChar,
                    y: targetY,
                    dir: "fw",
                };
            } else if (atY25 && forwardPressed && crokNearby) {
                // Jump onto crok at y=2.25
                updatedChar = {
                    ...updatedChar,
                    y: 2.25,
                    dir: "fw",
                };
            } else if (atY0 && atX3 && forwardPressed && !char.jumpingToFar) {
                // Special jump to Far from position x=3, y=0
                updatedChar = {
                    ...updatedChar,
                    jump: true,
                    jumpingToFar: true,
                    dir: "fw",
                };
            } else {
                // Normal forward movement
                const upMovement = 0.25;
                updatedChar = {
                    ...updatedChar,
                    y: char.y > 0 ? char.y - upMovement : char.y,
                    dir: "fw",
                };
            }
        break;
        case "down":
            // Backward movement
            if (isCurrentlyRiding && ridingY !== null) {
                // When riding, backward jumps to previous level
                let targetY: number;
                if (ridingY === 1.5) {
                    targetY = 2.25; // Jump back from 1.5 to 2.25
                } else if (ridingY === 2.25) {
                    targetY = 2.5; // Jump back from 2.25 to ground
                } else {
                    targetY = ridingY;
                }
                updatedChar = {
                    ...updatedChar,
                    y: targetY,
                    dir: "bw",
                };
            } else if (atY075 && backwardPressed) {
                // From y=0.75, backward jumps to y=1.5 (drowning detection will handle the rest)
                updatedChar = {
                    ...updatedChar,
                    y: 1.5,
                    dir: "bw",
                };
            } else {
                // Normal backward movement
                const downMovement = 0.25;
                updatedChar = {
                    ...updatedChar,
                    y: char.y < 6.75 ? char.y + downMovement : char.y,
                    dir: "bw",
                };
            }
        break;            
    }
    setChar(updatedChar);

    // Set animation to false after 600ms
        if (animTimer.current) clearTimeout(animTimer.current);
        animTimer.current = setTimeout(() => {
            setChar(prevChar => ({ ...prevChar, anim: false, jump: false }));
        }, 600);

    // Handle input delay
        setAllowInput(false);
        if (inputTimer.current) clearTimeout(inputTimer.current);
        inputTimer.current = setTimeout(() => {
            setAllowInput(true);
        }, 350);

}, [char, gameOver, allowInput, setChar, croks]); 

  // generic drag handlers
const handleMouseDown = useCallback((e:EType, buttonType:string) =>{
    setIsDragging(buttonType);
    const currentPosition = buttonType === 'left'? positionL:
                            buttonType === 'right'? positionR:
                            buttonType === 'up'? positionU: positionD;
    
    setDragStart({
        x:e.clientX - currentPosition.x,
        y:e.clientY - currentPosition.y
    });
    e.preventDefault();

}, [positionL, positionD, positionU, positionD]);
 
const handleMouseMove = useCallback((e:MouseEvent)=>{
    if(!isDragging) return;

    const newPosition = {
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
    };

    switch(isDragging) {
        case 'left':
            setPositionL(newPosition);
            break;
        case 'right':
            setPositionR(newPosition);
            break;
        case 'up':
            setPositionU(newPosition);
            break;
        case 'down':
            setPositionD(newPosition);
            break;        
    }
}, [isDragging, dragStart]);

const handleMouseUp = useCallback(() =>{
    setIsDragging(null);
}, []);

  // Click handlers for movement
const handleButtonClick = useCallback((direction: string, e: React.MouseEvent) =>
 {  if (!isDragging) {
       handleButtons(direction);
    }
    e.preventDefault();
}, [handleButtons, isDragging]);

// keyboard events handler
const keyPressHandler = useCallback((e:KeyboardEvent): void =>{
    e.preventDefault();
    switch(e.key) {
        case "ArrowLeft":
            handleButtons("left");
            break;
        case "ArrowRight":
            handleButtons("right");
            break;
        case "ArrowUp":
            handleButtons("up");
            break;
        case "ArrowDown":
            handleButtons("down");
            break; 
    }
}, [handleButtons]);

//event listeners setup
useEffect(() =>{
    if(isDragging){
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }
    return ()=>{
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
    };
}, [isDragging, handleMouseMove, handleMouseUp])

useEffect(() =>{
    window.addEventListener("keydown", keyPressHandler);
    return() => {
        window.removeEventListener("keydown", keyPressHandler);
    };
}, [keyPressHandler]);

useEffect(() => {
    return() => {
        if (inputTimer.current) clearTimeout(inputTimer.current);
        if (animTimer.current) clearTimeout(animTimer.current);
    };
},[]);


return (
    <div>
       <div
       className={`controlButtons left`}
       style={{ 
        backgroundImage: `url(${controlButtonsSS})`,
        left: `${positionL.x}px`,
        top:`${positionL.y}px`,
        cursor: isDragging ? 'grabbing' : 'grab',
        transition: isDragging ? 'none' : 'box-shadow 0.2s ease', 
        }}
       onMouseDown={(e) => handleMouseDown(e as any, 'left')}
       onClick={(e) => handleButtonClick('left', e)}
       ></div>
       <div
       className={`controlButtons right`}
       style={{
       backgroundImage: `url(${controlButtonsSS})`,
       left: `${positionR.x}px`, 
       top:`${positionR.y}px`,
       cursor: isDragging ? 'grabbing' : 'grab',
       transition: isDragging ? 'none' : 'box-shadow 0.2s ease',
       }}
       onMouseDown={(e) => handleMouseDown(e as any, 'right')}
       onClick={(e) => handleButtonClick('right', e)}
       ></div>
       <div
       className={`controlButtons up`}
       style={{
       backgroundImage: `url(${controlButtonsSS})`, 
       left: `${positionU.x}px`, 
       top:`${positionU.y}px`,
       cursor: isDragging ? 'grabbing' : 'grab',
       transition: isDragging ? 'none' : 'box-shadow 0.2s ease', 
       }}
       onMouseDown={(e) => handleMouseDown(e as any, 'up')}
       onClick={(e) => handleButtonClick('up', e)}
       ></div>
       <div
       className={`controlButtons down`}
       style={{
       backgroundImage: `url(${controlButtonsSS})`, 
       left: `${positionD.x}px`, 
       top:`${positionD.y}px`, 
       cursor: isDragging ? 'grabbing' : 'grab',
       transition: isDragging ? 'none' : 'box-shadow 0.2s ease',
       }}
       onMouseDown={(e) => handleMouseDown(e as any, 'down')}
       onClick={(e) => handleButtonClick('down', e)}
       ></div>
    </div>
)
//-------------------------------------------------------------

    // useEffect(()=>{
    //     return ()=>{
    //         if(inputTimer.current) clearTimeout(inputTimer.current);
    //         if(animTimer.current) clearTimeout(animTimer.current);
    //     };
    // },[]);

    // const keyPressHandler = useCallback((e:KeyboardEvent): void => {
    //     e.preventDefault();
    //     if (gameOver || !allowInput) {
    //         return;
    //     }

    //     let updatedChar = {...char, anim: true}


    //     if (e.key === "ArrowLeft") {
    //         updatedChar = {
    //             ...updatedChar,
    //             x: char.x > 0 ? char.x - .25 : char.x,
               
    //             dir: "lt", 
                   
    //         };
    //     } else if (e.key === "ArrowRight") {
    //         updatedChar = {
    //             ...updatedChar,
    //             x: char.x < 7 ? char.x + .25 : 7,
                
    //             dir: "rt", 
                   
    //         };
    //     } else if (e.key === "ArrowUp") {
    //         updatedChar = {
    //             ...updatedChar,
               
    //             y: char.y > 0 ? char.y - .25 : char.y,
    //             dir: "fw", 
                  
    //         };
    //     } else if (e.key === "ArrowDown") {
    //         updatedChar = {
    //             ...updatedChar,
                
    //             y: char.y < 6.75 ? char.y + .25 : char.y,
    //             dir: "bw", 
                  
    //         };
    //     } else if (e.key === "ArrowUp" && isRidingCrok(char, croks)) {
    //         updatedChar = {
    //             ...updatedChar,
                
    //             y: char.y > 0 ? char.y - 1 : char.y,
    //             dir: "fw", 
                  
    //         };
    //     } else if (e.key === "ArrowDown" && isRidingCrok(char, croks)) {
    //         updatedChar = {
    //             ...updatedChar,
               
    //             y: char.y < 6.75 ? char.y + 1 : char.y,
    //             dir: "bw", 
                 
    //         };
    //     }

    //     setChar(updatedChar);

    //     // Set animation to false after 600ms
    //         if (animTimer.current) clearTimeout(animTimer.current);
       
    //         animTimer.current = setTimeout(() => {
    //         setChar(prevChar => ({ ...prevChar, anim: false }));
    //         }, 600);
      

    //     // Handle input delay
    //     setAllowInput(false);

    //     if (inputTimer.current) clearTimeout(inputTimer.current);
    //     inputTimer.current = setTimeout(() => {
    //         setAllowInput(true);
    //         }, 350);
       

        

    // },[char, gameOver,allowInput,setChar]);

    // useEffect(()=>{
    //     window.addEventListener("keydown", keyPressHandler);
    //     return () =>{
    //         window.removeEventListener("keydown", keyPressHandler);
    //     };
    // },[keyPressHandler]);

    // return null;
}

export default Inputs;