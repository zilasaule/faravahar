export interface Player {
  id: string;
  name: string;
  profession: string;
  direction: 'left' | 'right' | 'up' | 'down';
  color: string;
  x: number;
  y: number;
  eggs: number;
  books: number;
  scissors: number;
}

export interface Egg {
  x: number;
  y: number;
}

export interface Book {
  x: number;
  y: number;
}

export interface Scissors {
  x: number;
  y: number;
}

export interface MapData {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  blockedSpaces: Record<string, boolean>;
}

export interface WeightedItem<T> {
  value: T;
  weight: number;
}

