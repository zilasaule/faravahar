import React from 'react';
import type { Egg } from '../types/gameTypes';

interface EggComponentProps {
  egg: Egg;
  eggKey: string;
}

export const CoinComponent: React.FC<EggComponentProps> = ({ egg }) => {
  const eggN = Math.floor(Math.random() * 5) + 1;
  
  const style = {
    transform: `translate3d(${100 * egg.x}px, ${100 * egg.y - 4}px, 0)`,
  };

  return (
    <div className="Egg grid-cell" style={style}>
      <div className="Egg_shadow grid-cell"></div>
      <div className="Egg_splash grid-cell"></div>
      <div 
        className="Egg_sprite grid-cell" 
        style={{ background: `url(../assets/100168egg0${eggN}.png)` }}
      ></div>
    </div>
  );
};