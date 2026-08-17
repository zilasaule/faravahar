import { useAtom, useAtomValue } from "jotai";
import React from 'react';
import { buttonDragonState, newDragonsPatternAtom} from "./isometricTypes";
import { checkButtonV1 } from "./images";
import useDraggable from "../hooks/useDraggable";

const DragonPattern: React.FC = () => {
  const [pattern, setPattern] = useAtom(newDragonsPatternAtom);
  const buttonOn = useAtomValue(buttonDragonState);
  
  const { position, isDragging, componentRef, handleMouseDown, handleTouchStart } = useDraggable({
    initialPosition: { x: 25, y: 400 },
    offsetMode: 'rect',
  });

  // Handle checkbox state changes
  const handleCheckboxChange = (row: 'lt' | 'rt', index: number) => {
    const key = `s${index}` as keyof typeof pattern.lt;
    const newPattern = {
      ...pattern,
      [row]: {
        ...pattern[row],
        [key]: !pattern[row][key]
      }
    };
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
                  backgroundImage: `url(${checkButtonV1})`,                  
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
        zIndex: isDragging ? 1001 : 1000,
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

export default DragonPattern;