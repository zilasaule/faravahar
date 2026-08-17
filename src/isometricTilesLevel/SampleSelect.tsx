import { useAtom, useAtomValue } from "jotai";
import React from 'react';
import { samplePatternAtom, buttonSampleSelectState } from "./isometricTypes";
import { checkButtonV3 } from "./images";
import useDraggable from "../hooks/useDraggable";

const SampleSelect: React.FC = () => {
  const [pattern, setPattern] = useAtom(samplePatternAtom);
  const buttonOn = useAtomValue(buttonSampleSelectState);
  
  const { position, isDragging, componentRef, handleMouseDown, handleTouchStart } = useDraggable({
    initialPosition: { x: 400, y: 50 },
    offsetMode: 'rect',
  });

  // Handle checkbox state changes (radio behavior - only one checked per row)
  const handleCheckboxChange = (row: 'lt' | 'rt' | 'drown', index: number) => {
    const newPattern = {
      ...pattern,
      [row]: {
        s0: false,
        s1: false,
        s2: false,
        s3: false,
      } as typeof pattern.lt
    };
    const key = `s${index}` as keyof typeof pattern.lt;
    newPattern[row][key] = true;
    setPattern(newPattern);
  };

  // Render a row of checkboxes
  const renderRow = (rowKey: 'lt' | 'rt' | 'drown', rowData: typeof pattern.lt) => {
    return (
      <div className="rowBoxes">
        {Array.from({ length: 4 }, (_, index) => {
          const key = `s${index}` as keyof typeof rowData;
          const isChecked = rowData[key];
          
          return (
            <label
              key={index}
              className="cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => handleCheckboxChange(rowKey, index)}
                className="checkboxHide"
              />
              <div 
                className="dragCheck"
                style={{
                  backgroundImage: `url(${checkButtonV3})`,                  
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
          {renderRow('rt', pattern.rt)}
        </div>

        <div className="space-y-1">          
          {renderRow('lt', pattern.lt)}
        </div>

        <div className="space-y-1">
          {renderRow('drown', pattern.drown)}
        </div>
      
    </div>
  );
};

export default SampleSelect;