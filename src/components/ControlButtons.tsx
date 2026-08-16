import React from 'react';

interface ControlButtonsProps {
  onMove: (xChange: number, yChange: number) => void;
}

export const ControlButtons: React.FC<ControlButtonsProps> = ({ onMove }) => {
  return (
    <div className="control-buttons">
      <button 
        id="ar-up" 
        className="arrow-btn"
        onClick={() => onMove(0, -1)}
      >
        ↑
      </button>
      <div className="horizontal-arrows">
        <button 
          id="ar-left" 
          className="arrow-btn"
          onClick={() => onMove(-1, 0)}
        >
          ←
        </button>
        <button 
          id="ar-right" 
          className="arrow-btn"
          onClick={() => onMove(1, 0)}
        >
          →
        </button>
      </div>
      <button 
        id="ar-down" 
        className="arrow-btn"
        onClick={() => onMove(0, 1)}
      >
        ↓
      </button>
    </div>
  );
};