import React from 'react';
import type { Player } from '../types/gameTypes';

interface CharacterProps {
  player: Player;
  isCurrentPlayer: boolean;
}

export const Character: React.FC<CharacterProps> = ({ player, isCurrentPlayer }) => {
  const style = {
    transform: `translate3d(${100 * player.x}px, ${100 * player.y - 4}px, 0)`,
  };

  return (
    <div
      className={`Character grid-cell ${isCurrentPlayer ? 'you' : ''}`}
      style={style}
      data-color={player.color}
      data-direction={player.direction}
    >
      <div className="Character_shadow grid-cell"></div>
      <div className="Character_splash grid-cell"></div>
      <div className="Character_sprite grid-cell"></div>
      <div className="Character_name-container">
        <span className="Character_name">{player.name}</span>
        <span className="Character_coins">{player.eggs}</span>
      </div>
      <div className="Character_you-arrow"></div>
    </div>
  );
};