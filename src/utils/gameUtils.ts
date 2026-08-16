import type { MapData, WeightedItem } from "../types/gameTypes";


export const Names: WeightedItem<string>[] = [
  { value: "Kurush", weight: 50 },    // 36% chance (5/18)
  { value: "Roxane", weight: 30 },  
  { value: "Tamara", weight: 20 },    
  { value: "Vahtang", weight: 20 },
  { value: "Iskandar", weight: 20 },
  { value: "Rostan", weight: 20 },
  { value: "Tata", weight: 10 },
  { value: "Nana", weight: 10 },
  { value: "Div", weight: 1 },
];

export const Professions: WeightedItem<string>[] = [
  { value: "Architect", weight: 30 },   
  { value: "Cartographer", weight: 50 },   
  { value: "Actor", weight: 20 }, 
  { value: "Poet", weight: 50 },   
  { value: "Art Director", weight: 10 },   
  { value: "Artist", weight: 20 }, 
  { value: "Writer", weight: 30 },   
  { value: "Dancer", weight: 50 },   
  { value: "Film Maker", weight: 10 }, 
  { value: "Musician", weight: 50 },   
  { value: "Author", weight: 50 },   
  { value: "Referee", weight: 50 }, 
  { value: "sound", weight: 1 },  
];

export const Colors: WeightedItem<string>[] = [
{ value: "red", weight: 50 },    
{ value: "yellow", weight: 30 },   
{ value: "black", weight: 20 },
{ value: "green", weight: 20 }, 
{ value: "blue", weight: 10 },
{ value: "grey", weight: 1 },     
];

export const mapData: MapData = {
  minX: 2,
  maxX: 13,
  minY: 3,
  maxY: 11,
  //!!!!!!!!!!!!!!!!!!!!! check this
  blockedSpaces: {
    "7*3": true,
    "12*9": true,
  },
};


//_____________________FUNCTIONS
export function getKeyString(x: number, y: number): string {
  return `${x}*${y}`;
}

export function isSolid(x: number, y: number): boolean {
  const blockedNextSpace = mapData.blockedSpaces[getKeyString(x, y)];
  return (
    blockedNextSpace ||
    x >= mapData.maxX ||
    x < mapData.minX ||
    y >= mapData.maxY ||
    y < mapData.minY
  );
}

export function getRandomSafeSpot(): { x: number; y: number } {
  return randomFromArray([
    { x: 2, y: 4 },
    { x: 2, y: 6 },
    { x: 2, y: 8 },
    { x: 2, y: 9 },
    { x: 4, y: 8 },
    { x: 5, y: 5 },
    { x: 5, y: 8 },
    { x: 5, y: 10 },
    { x: 10, y: 7 },
    { x: 11, y: 7 },
    { x: 12, y: 7 },
    { x: 12, y: 6 },
    { x: 12, y: 8 },
    { x: 6, y: 6 },
    { x: 6, y: 7 },
    { x: 6, y: 8 },
    { x: 7, y: 8 },
    { x: 9, y: 8 },
    { x: 10, y: 4 },
  ]);
}





//_____________________Array FUNCTIONS
export function randomFromArray<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

//--------------------select items from array with weights----------
export function selectWithWeights<T>(items: WeightedItem<T>[]): T {
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);// Calculate total weight
  let random = Math.random() * totalWeight;// Generate random number between 0 and totalWeight
  for (const item of items) {// Find the selected item
    random -= item.weight;
    if (random <= 0) {
      return item.value;
    }
  }
  return items[items.length - 1].value; // Fallback (shouldn't happen with valid weights)
}

//--------------------select items from array with weights and remove them after selection----------
//  export function selectAndRemoveMutating<T>(items: WeightedItem<T>[]): T | null {
//   if (items.length === 0) {
//     return null;
//   }
//    if (items.length === 1) {
//     return items[0].value;
//   } 
//   const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
//   let random = Math.random() * totalWeight;
//   for (let i = 0; i < items.length; i++) {
//     random -= items[i].weight;
//     if (random <= 0) {   // Remove and return the selected item
//       return items.splice(i, 1)[0].value;
//     }
//   } 
//   return items.pop()?.value || null; // Fallback - remove and return last item
// }