import { useEffect, useState, useRef, useCallback } from 'react';
import type { Player, Egg, Book, Scissors, WeightedItem } from '../types/gameTypes';
import { auth } from '../firebaseConfig';
import { 
  DataSnapshot, 
  get, 
  getDatabase, 
  onChildAdded, 
  onDisconnect, 
  onValue, 
  ref, 
  set, 
  type DatabaseReference 
} from 'firebase/database';

import { 
  selectWithWeights, 
  getKeyString,
  getRandomSafeSpot, 
  Colors,  
  Names,
  Professions
} from '../utils/gameUtils';
import { onAuthStateChanged, signInAnonymously, type User } from 'firebase/auth';


const db = getDatabase();



export function useFirebase() {
   const [allPlayers, setAllPlayers] = useState<Record<string, Player>>({});
   const [coins, setCoins] = useState<Record<string, Egg>>({});
   const [playerId, setPlayerId] = useState<string>('');
   const [player, setPlayer] = useState<Player | null>(null);
   const [displayName, setDisplayName] = useState<string>('');
  

const initAuth = signInAnonymously(auth)
    .catch((error) => {
    const errorCode = error.code;
    const errorMessage = error.message;
    console.log(errorCode, errorMessage);
    });

 initAuth;
 

useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setPlayerId(user.uid);
        //setPlayer(ref(db, 'players/' + playerId));
        //setAllPlayersRef(ref(db, 'players'));
        //let PlayerId = user.uid;
        const PlayerRef = ref(db, 'players/' + playerId);
        const allPlayersRef = ref(db, 'players');

        const fetch = await fetchPlayerNames(allPlayersRef);
        const name = selectWithWeights(fetch.namesMutating);
        const profession = selectWithWeights(fetch.professionMutating);
        setDisplayName(`${profession} ${name}`);
        const color = selectWithWeights(fetch.colorMutating);

        set(PlayerRef, {
        id: playerId,
        name,
        profession,
        direction: "right",
        color,
        x: 3,
        y: 2,
        books: 0,
        scissors: 0,
        });

        onDisconnect(PlayerRef).remove();

        initGame(playerId, allPlayersRef);
     } else {}
    });
    return unsubscribe;
   }, []);


 
 const initGame = (PlayerId:string, playersRef: DatabaseReference) => {
       const booksRef = ref(db, 'books');
       const scissorsRef = ref(db, 'scissors');

       onValue(playersRef, (snapshot: DataSnapshot) => {

       })
       onChildAdded(playersRef, (snapshot: DataSnapshot) => {
        const addedPlayer = snapshot.val();
        const isCharacterYou = (addedPlayer.id === PlayerId)? true : false;
        return {isCharacterYou, addedPlayer};
       })
       
 };

const fetchPlayerNames = async (playersRef: DatabaseReference) => { 
      let namesMutating:WeightedItem<string>[] = [...Names];
      let professionMutating:WeightedItem<string>[] = [...Professions];
      let colorMutating:WeightedItem<string>[] = [...Colors];
      try {
      console.log('fetching');
      const snapshot: DataSnapshot = await get(playersRef); // Fetch data once
      if (snapshot.exists()) {
         console.log('see players');
         const playersData = snapshot.val();    
         for (const uid in playersData) {
              
             //if (Object.prototype.hasOwnProperty.call(playersData, uid)) {
                  const player = playersData[uid];
                  console.log(playersData[uid].name);
                  namesMutating = Names.filter(name => name.value !== player.name);                 
                  professionMutating = Professions.filter(prof => prof.value !== player.profession);
                  colorMutating = Colors.filter(col => col.value !== player.color);    
               // }
          }
      } 
      } catch (error) {console.error("Error fetching player names:", error);}
      if(namesMutating.length < 1) namesMutating=[{ value: "Dev", weight: 1 }];
      if(professionMutating.length < 1) professionMutating=[{ value: "sound", weight: 1 }];
      if(colorMutating.length < 1) colorMutating=[{ value: "grey", weight: 1 }];
      
      return {namesMutating, professionMutating, colorMutating} };

         
return {
    displayName,
    //players,
    //eggs,
    playerId,
    //playerRef,
    //allPlayersRef,
    //allEggsRef
  };

};














 















// Симуляция Firebase для примера
// class MockFirebase {
//   private players: Record<string, Player> = {};
//   private eggs: Record<string, Egg> = {};
//   private listeners: Array<() => void> = [];

//   ref(path: string) {
//     return {
//       set: (data: any) => {
//         if (path.startsWith('players/')) {
//           const playerId = path.split('/')[1];
//           this.players[playerId] = data;
//           this.notifyListeners();
//         }
//       },
//       update: (data: any) => {
//         if (path.startsWith('players/')) {
//           const playerId = path.split('/')[1];
//           this.players[playerId] = { ...this.players[playerId], ...data };
//           this.notifyListeners();
//         }
//       },
//       on: (event: string, callback: (snapshot: any) => void) => {
//         this.listeners.push(() => callback({ val: () => this.players }));
//       },
//       remove: () => {
//         // Mock remove
//       }
//     };
//   }
//   private notifyListeners() {
//     this.listeners.forEach(listener => listener());
//   }
// }

// const mockFirebase = new MockFirebase();

// export function useFirebaseMoke() {
//   const [players, setPlayers] = useState<Record<string, Player>>({});
//   const [eggs, setEggs] = useState<Record<string, Egg>>({});
//   const [playerId, setPlayerId] = useState<string>('');

// useEffect(() => {
//     // Симуляция авторизации
//     const id = Math.random().toString(36).substr(2, 9);
//     setPlayerId(id);
//   }, []);

//   return {
//     players,
//     eggs,
//     playerId,
//     playerRef: mockFirebase.ref(`players/${playerId}`),
//     allPlayersRef: mockFirebase.ref('players'),
//     allEggsRef: mockFirebase.ref('eggs')
//   };
// }
