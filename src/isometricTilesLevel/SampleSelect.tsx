import { useAtom, useAtomValue } from "jotai";
import React, { useState, useRef, useEffect } from 'react';
import { samplePatternAtom, buttonSampleSelectState } from "./isometricTypes";
import { checkButtonV3 } from "./images";

interface Position {
  x: number;
  y: number;
}

const SampleSelect: React.FC = () => {
  const [pattern, setPattern] = useAtom(samplePatternAtom);
  const buttonOn = useAtomValue(buttonSampleSelectState);
  
  const [position, setPosition] = useState<Position>({ x: 100, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState<Position>({ x: 0, y: 0 });
  const componentRef = useRef<HTMLDivElement>(null);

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

  // Mouse event handlers for dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    if (componentRef.current) {
      const rect = componentRef.current.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
      setIsDragging(true);
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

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
        
      }}
      onMouseDown={handleMouseDown}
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