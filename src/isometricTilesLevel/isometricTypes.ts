import { atom } from "jotai";

export interface DragonData {
    x: number;
    dir: "rt" | "lt";
    id: number;
    pauseStartTime?: number;
    animationState: 'appear' | 'normal' | 'disappear';
    isAnimating: boolean | undefined;
    
}

export interface CharacterState {
    x: number,
    y: number,
    dir: "fw" | "bw" | "rt" | "lt";
    dead: boolean, 
    anim: boolean,
    jump: boolean,
    jumpingToFar: boolean,
    farSequence: boolean,
    farFloatStartTime: number | null,
    
}

export interface CrokData {
    x: number;
    dir: "rt" | "lt";
    id: number;
    pauseStartTime?: number;
    animationState: 'appear' | 'normal' | 'disappear';
    isAnimating: boolean | undefined;
}

export interface GhostData {
    x:number;
    y:number;
    dir: "fw" | "bw" | "rt" | "lt";
}

export interface SoundData {
    url: "lt" | "rt" | "drown" | "jumpOn" | "jumpOff";
    pitch: number;
    volume: number;
}



export interface newDragonsPatternData {
    
        lt:{s0:boolean, s1:boolean, s2:boolean, s3:boolean, s4:boolean, s5:boolean, s6:boolean},
        rt:{s0:boolean, s1:boolean, s2:boolean, s3:boolean, s4:boolean, s5:boolean, s6:boolean}
   
}

export const splashSound = atom<SoundData[]>([]);
export const crokSound = atom<SoundData[]>([]);

export const ghostsAtom = atom<GhostData[]>([]);

export const drownersAtom = atom<GhostData[]>([]);

export const dragonsAtom = atom<DragonData[]>([
    {
        x: 0,
        dir: "rt",
        id: Math.random(),
        animationState: 'appear',
        isAnimating: true,
        
    },
    {
        x: 7,
        dir: "lt",
        id: Math.random(),
        animationState: 'appear',
        isAnimating: true,
        
    },
]);

export const charAtom = atom<CharacterState>(
    {
        x: 3.25,
        y: 6.75,
        dir: "rt", 
        dead: false,
        anim: false,
        jump: false,
        jumpingToFar: false,
        farSequence: false,
        farFloatStartTime: null,
    },
);

export const croksAtom = atom<CrokData[]>([
    {
        x: 0,
        dir: "rt",
        id: Math.random(),
        animationState: 'appear',
        isAnimating: true,
    },
    {
        x: 6.5,
        dir: "lt",
        id: Math.random(),
        animationState: 'appear',
        isAnimating: true,
    },
]);

export const newDragonsPatternAtom = atom<newDragonsPatternData>({
    lt:{s0:true, s1:false, s2:false, s3:true, s4:false, s5:false, s6:false },
    rt:{s0:false, s1:false, s2:false, s3:true, s4:false, s5:false, s6:false }
});

export const newCroksPatternAtom = atom<newDragonsPatternData>({
    lt:{s0:false, s1:false, s2:true, s3:false, s4:false, s5:false, s6:false },
    rt:{s0:false, s1:false, s2:false, s3:true, s4:false, s5:false, s6:false }
});

export interface SamplePatternData {
    lt: {s0: boolean, s1: boolean, s2: boolean, s3: boolean};
    rt: {s0: boolean, s1: boolean, s2: boolean, s3: boolean};
    drown: {s0: boolean, s1: boolean, s2: boolean, s3: boolean};
}

export const samplePatternAtom = atom<SamplePatternData>({
    lt: {s0: true, s1: false, s2: false, s3: false},
    rt: {s0: false, s1: false, s2: false, s3: false},
    drown: {s0: true, s1: false, s2: false, s3: false}
});

export const buttonSampleSelectState = atom<boolean>(false);
export const buttonGetRecordState = atom<boolean>(false);
export const sampleSelectPositionAtom = atom<{x: number, y: number} | null>(null);
export const getRecordPositionAtom = atom<{x: number, y: number} | null>(null);


export const allowInputState = atom<boolean>(true);
export const gameOverState = atom<boolean>(false);
export const gameEndState = atom<boolean>(false);
export const buttonDragonState = atom<boolean>(false);
export const buttonCrokState = atom<boolean>(false);