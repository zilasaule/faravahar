import React, { useState, useCallback, useEffect } from 'react';
import { Character } from './Character';
import { CoinComponent } from './EggComponent';
import { ControlButtons } from './ControlButtons';
import { PlayerControls } from './PlayerControls';
import { useFirebase } from '../hooks/useFirebase';
import { useKeyboard } from '../hooks/useKeyboard';
import { useAudio } from '../hooks/useAudio';
import { 
  isSolid, 
  getKeyString, 
  getRandomSafeSpot, 
  randomFromArray,
  Colors,  
  Names,
  Professions
} from '../utils/gameUtils';

import type { WeightedItem, Player } from '../types/gameTypes';
import { DataSnapshot, get, getDatabase, onChildAdded, onValue, ref, type DatabaseReference } from 'firebase/database';


 

 








export const Game: React.FC = () => {
const { players, eggs, playerId, playerRef, allPlayersRef } = useFirebase();
  const { playEggSpawn, playEggCollect } = useAudio();
  const [playerName, setPlayerName] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);

  const currentPlayer = players[playerId];

  const handleMove = useCallback((xChange: number, yChange: number) => {
    if (!currentPlayer) return;

    const newX = currentPlayer.x + xChange;
    const newY = currentPlayer.y + yChange;

    if (!isSolid(newX, newY)) {
      let direction: Player['direction'] = currentPlayer.direction;
      if (xChange === 1) direction = 'right';
      if (xChange === -1) direction = 'left';
      if (yChange === -1) direction = 'up';
      if (yChange === 1) direction = 'down';

      const updatedPlayer: Player = {
        ...currentPlayer,
        x: newX,
        y: newY,
        direction
      };

      playerRef.set(updatedPlayer);

      // Check for eggs collection
      const eggKey = getKeyString(newX, newY);
      if (eggs[eggKey]) {
        playerRef.update({
          coins: currentPlayer.eggs + 1
        });
        playEggCollect();
      }
    }
  }, [currentPlayer, playerRef, eggs, playEggCollect]);

  const handleKeyPress = useCallback((key: string) => {
    switch (key) {
      case 'ArrowUp':
        handleMove(0, -1);
        break;
      case 'ArrowDown':
        handleMove(0, 1);
        break;
      case 'ArrowLeft':
        handleMove(-1, 0);
        break;
      case 'ArrowRight':
        handleMove(1, 0);
        break;
    }
  }, [handleMove]);

  useKeyboard(handleKeyPress);

  const handleNameChange = useCallback((name: string) => {
    const newName = name || createName();
    setPlayerName(newName);
    if (currentPlayer) {
      playerRef.update({ name: newName });
    }
  }, [currentPlayer, playerRef]);

  const handleColorChange = useCallback(() => {
    if (!currentPlayer) return;
    
    const currentIndex = playerColors.indexOf(currentPlayer.color);
    const nextColor = playerColors[currentIndex + 1] || playerColors[0];
    playerRef.update({ color: nextColor });
  }, [currentPlayer, playerRef]);

  // Initialize player
  useEffect(() => {
    if (playerId && !isInitialized) {
      const name = createName();
      const { x, y } = getRandomSafeSpot();
      
      const initialPlayer: Player = {
        id: playerId,
        name,
        profession,
        direction: 'right',
        color: randomFromArray(playerColors),
        x,
        y,
        eggs: 0,
        books: 0,
        scissors: 0,
      };

      setPlayerName(name);
      playerRef.set(initialPlayer);
      setIsInitialized(true);
    }
  }, [playerId, playerRef, isInitialized]);

  return (
    <div className="game-container">
      <PlayerControls
        playerName={playerName}
        playerColor={currentPlayer?.color || 'blue'}
        onNameChange={handleNameChange}
        onColorChange={handleColorChange}
      />
      
      <div className="game-board">
        {Object.values(players).map((player) => (
          <Character
            key={player.id}
            player={player}
            isCurrentPlayer={player.id === playerId}
          />
        ))}
        
        {Object.entries(coins).map(([key, coin]) => (
          <CoinComponent
            key={key}
            coin={coin}
            coinKey={key}
          />
        ))}
      </div>

      <ControlButtons onMove={handleMove} />
    </div>
  );
};