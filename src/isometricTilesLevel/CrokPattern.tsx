import { useAtom, useAtomValue } from "jotai";
import React from 'react';
import { buttonCrokState, newCroksPatternAtom} from "./isometricTypes";
import {  checkButtonV2 } from "./images";
import useDraggable from "../hooks/useDraggable";

const CrokPattern: React.FC = () => {
  const [pattern, setPattern] = useAtom(newCroksPatternAtom);
  const buttonOn = useAtomValue(buttonCrokState);
  
  const { position, isDragging, componentRef, handleMouseDown, handleTouchStart } = useDraggable({
    initialPosition: { x: 400, y: 400 },
    offsetMode: 'rect',
  });

    // Handle checkbox state changes with neighbor auto-unchecking
  const handleCheckboxChange = (row: 'lt' | 'rt', index: number) => {
    const key = `s${index}` as keyof typeof pattern.lt;
    const currentValue = pattern[row][key];
    const newValue = !currentValue;
    
    let newPattern = {
      ...pattern,
      [row]: {
        ...pattern[row],
        [key]: newValue
      }
    };

    // Only uncheck neighbors if we're checking a box (not unchecking)
    if (newValue) {
      // Handle first checkbox (index 0) - uncheck last (index 6)
      if (index === 0) {
        const lastKey = 's6' as keyof typeof pattern.lt;
        newPattern = {
          ...newPattern,
          [row]: {
            ...newPattern[row],
            [lastKey]: false
          }
        };
      }
      // Handle last checkbox (index 6) - uncheck first (index 0)
      else if (index === 6) {
        const firstKey = 's0' as keyof typeof pattern.lt;
        newPattern = {
          ...newPattern,
          [row]: {
            ...newPattern[row],
            [firstKey]: false
          }
        };
      }
      // Handle middle checkboxes - uncheck immediate neighbors
      else {
        const prevKey = `s${index - 1}` as keyof typeof pattern.lt;
        const nextKey = `s${index + 1}` as keyof typeof pattern.lt;
        
        newPattern = {
          ...newPattern,
          [row]: {
            ...newPattern[row],
            [prevKey]: false,
            [nextKey]: false
          }
        };
      }
    }
    
    setPattern(newPattern);
  };

  // Render a row of checkboxes
  const renderRow = (rowKey: 'lt' | 'rt', rowData: typeof pattern.lt) => {
    return (

      <div className="rowBoxes">
        {Array.from({ length: 7 }, (_, index) => {
          const key = `s${index}` as keyof typeof rowData;
          const isChecked = rowData[key];
          
          return (
            <label
              key={index}
              className="cursor-pointer select-none"
              //onMouseDown={(e) => e.stopPropagation()} // Prevent dragging when clicking checkboxes
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => handleCheckboxChange(rowKey, index)}
                className="checkboxHide" // Hide the default checkbox 
                 />
              <div 
                className="dragCheck"
                style={{
                  backgroundImage: `url(${checkButtonV2})`,                  
                  backgroundPosition: isChecked ? '100% 0' : '0 0',
                  cursor: isDragging ? 'grabbing' : 'grab',                  
                }}
              />
            </label>
          );
        })}
      </div>
    );
  };




  if (!buttonOn) {
    return <div></div>; 
  }
  
  return (
    <div
      ref={componentRef}
      
      style={{
        position: "absolute",
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: isDragging ? 1003 : 1002,
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
        <div className="space-y-1">          
          {renderRow('lt', pattern.lt)}
        </div>

        <div className="space-y-1">
          {renderRow('rt', pattern.rt)}
        </div>
      
    </div>
  );
};

export default CrokPattern;