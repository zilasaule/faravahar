import { useEffect, useState, type JSX } from 'react';
import firebase from 'firebase/compat/app';
import './App.css';
import { auth } from './firebaseConfig';

import {signInAnonymously, onAuthStateChanged,  type User } from 'firebase/auth';
import { DataSnapshot, get, getDatabase, onChildAdded, onDisconnect, onValue, ref, set, type DatabaseReference, } from "firebase/database";
import Ground from './components/Ground';
import type { Egg, Player, WeightedItem } from './types/gameTypes';
import { Colors, Names, Professions, selectWithWeights } from './utils/gameUtils';
import { useFirebase } from './hooks/useFirebase';

const db = getDatabase();



  

const playerId = useFirebase().playerId;



interface CharacterProps {
  addedPlayer: string;
  isCharacterYou: boolean;
}
const Character = ({ addedPlayer, isCharacterYou }: CharacterProps): JSX.Element => {
    let you = isCharacterYou;

  return(
    <div>
        {you ? (
           <div>
           <div id="shadow"></div>
           <div id="characterSprite">{addedPlayer}</div>
           </div>
         ):
         (
           <div>
           <div id="shadow"></div>
           <div id="characterSprite">{addedPlayer}</div>
           </div>
          )
        }
   </div>
  )
 }









function App() {
  const [count, setCount] = useState(0);
  const playerId = useFirebase().playerId;
  const playerName = useFirebase().displayName;
  const You = true; 

  return (
    
    <div className='flex items-center justify-between'>
      
      <div className='basis-full'> 
        <Ground/>
        <Character addedPlayer={playerId} isCharacterYou={You}/> 
      </div>
      <button onClick={() => setCount((count) => count + 1)}>
          {playerName} {count}
      </button>
    </div>
    
  )
}

export default App








