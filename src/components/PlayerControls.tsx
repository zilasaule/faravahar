import React from 'react';
import { Colors } from '../utils/gameUtils';

interface PlayerControlsProps {
  playerName: string;
  Color: string;
  onNameChange: (name: string) => void;
  onColorChange: () => void;
}

export const PlayerControls: React.FC<PlayerControlsProps> = ({
  playerName,
  Color,
  onNameChange,
  onColorChange
}) => {
  return (
    <div className="player-controls">
      <input
        id="player-name"
        type="text"
        value={playerName}
        onChange={(e) => onNameChange(e.target.value)}
        placeholder="Enter your name"
      />
      <button
        id="player-color"
        onClick={onColorChange}
        style={{ backgroundColor: Color }}
      >
        Change Color
      </button>
    </div>
  );
};