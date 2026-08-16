import { useState, useRef, useEffect } from 'react';
import { useAtom } from 'jotai';
import { charAtom, crokSound, gameOverState, samplePatternAtom, splashSound, type SoundData } from './isometricTypes';
import { farButton } from "./images.ts";
import * as Tone from 'tone';

import startSound  from "../assets/isometric/sound/s001StartSound.wav";

// AUDIO RECORDING SYSTEM - START
import { getMasterGain } from "../utils/audioRecorder";
// AUDIO RECORDING SYSTEM - END

import dragonLtSoundA from "../assets/isometric/sound/s002dragonLtSoundA.wav";
import dragonLtSoundB from "../assets/isometric/sound/s003dragonLtSoundB.wav";
import dragonLtSoundC from "../assets/isometric/sound/s004dragonLtSoundC.wav";
import dragonLtSoundD from "../assets/isometric/sound/s005dragonLtSoundD.wav";

import dragonRtSoundA from "../assets/isometric/sound/s006dragonRtSoundA.wav";
import dragonRtSoundB from "../assets/isometric/sound/s007dragonRtSoundB.wav";
import dragonRtSoundC from "../assets/isometric/sound/s008dragonRtSoundC.wav";
import dragonRtSoundD from "../assets/isometric/sound/s009dragonRtSoundD.wav";

import drownSoundA from "../assets/isometric/sound/s010drownSoundA.wav";
import drownSoundB from "../assets/isometric/sound/s011drownSoundB.wav";
import drownSoundC from "../assets/isometric/sound/s012drownSoundC.wav";
import drownSoundD from "../assets/isometric/sound/s013drownSoundD.wav";

import crokJumpSound from "../assets/isometric/sound/s014crokJumpSound.wav";
import crokLandSound from "../assets/isometric/sound/s015crokLandSound.wav";
// Sound pool Donfiguration
const POOL_SIZE = 5;


function buttonStart({ onStart }: { onStart?: () => void }) {
  const [, setChar] = useAtom(charAtom);
  const [, setGameOver] = useAtom(gameOverState);
  const [position, setPosition] = useState({ x: 350, y: 250 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [soundQueue, setSoundQueue] = useAtom<SoundData[]>(splashSound);
  const [crokQueue, setCrokQueue] = useAtom<SoundData[]>(crokSound);
  const [samplePattern, setSamplePattern] = useAtom(samplePatternAtom);
  const isStartScreen = !!onStart;




//----------------------------------------------
// Sound control variables
//  const [volume, setVolume] = useState(-12); // dB (Tone.js uses decibels)
//  const [pitch, setPitch] = useState(0); // semitones (-12 to +12)

const volume = 0;
const pitch = 0; 
  
  const startPlayerRef = useRef<Tone.Player | null>(null);
  const splashPoolRef = useRef<Map<string, Tone.Player[]>>(new Map());
  const poolIndexRef = useRef<{ lt: number; rt: number; drown: number; jumpOn: number; jumpOff: number }>({ 
    lt: 0, rt: 0, drown: 0, jumpOn: 0, jumpOff: 0 
  });

  // Map sample pattern selections to sound URLs
  const soundUrlMap: Record<string, string> = {
    'lt-s0': dragonLtSoundA,
    'lt-s1': dragonLtSoundB,
    'lt-s2': dragonLtSoundC,
    'lt-s3': dragonLtSoundD,
    
    'rt-s0': dragonRtSoundA,
    'rt-s1': dragonRtSoundB,
    'rt-s2': dragonRtSoundC,
    'rt-s3': dragonRtSoundD,

    'drown-s0': drownSoundA,
    'drown-s1': drownSoundB,
    'drown-s2': drownSoundC,
    'drown-s3': drownSoundD,
  };

  //----------------------------------------------
  const buttonRef = useRef(null);
  

  interface EType {
    clientX: number; 
    clientY: number; 
    preventDefault: () => void;
  }
//-----------------------------------------------------------  init players
  
  useEffect(() => {
    //--1 start
    // AUDIO RECORDING SYSTEM - START (was .toDestination())
    startPlayerRef.current = new Tone.Player({
      url: startSound, 
    }).connect(getMasterGain());
    // AUDIO RECORDING SYSTEM - END

    //--2 splash pool - create multiple players for each sound
    const ltPool: Tone.Player[] = [];
    const rtPool: Tone.Player[] = [];
    const drownPool: Tone.Player[] = [];
    const jumpOnPool: Tone.Player[] = [];
    const jumpOffPool: Tone.Player[] = [];
    
    for (let i = 0; i < POOL_SIZE; i++) {
      // AUDIO RECORDING SYSTEM - START (was .toDestination())
      const ltPlayer = new Tone.Player({ url: dragonLtSoundA }).connect(getMasterGain());
      const rtPlayer = new Tone.Player({ url: dragonRtSoundA }).connect(getMasterGain());
      const drownPlayer = new Tone.Player({ url: drownSoundA }).connect(getMasterGain());
      const jumpOnPlayer = new Tone.Player({ url: crokJumpSound }).connect(getMasterGain());
      const jumpOffPlayer = new Tone.Player({ url: crokLandSound }).connect(getMasterGain());
      // AUDIO RECORDING SYSTEM - END
      ltPool.push(ltPlayer);
      rtPool.push(rtPlayer);
      drownPool.push(drownPlayer);
      jumpOnPool.push(jumpOnPlayer);
      jumpOffPool.push(jumpOffPlayer);
    }
    
    splashPoolRef.current.set("lt", ltPool);
    splashPoolRef.current.set("rt", rtPool);
    splashPoolRef.current.set("drown", drownPool);
    splashPoolRef.current.set("jumpOn", jumpOnPool);
    splashPoolRef.current.set("jumpOff", jumpOffPool);

    return () => {
      if (startPlayerRef.current) {
        startPlayerRef.current.dispose();
      }
      // Dispose all pool players
      splashPoolRef.current.forEach((players) => {
        players.forEach(player => player.dispose());
      });
      splashPoolRef.current.clear();
    };
  }, []);

  // Update pool players when samplePattern changes
  useEffect(() => {
    // Get currently selected sound URLs based on pattern
    const getSelectedUrl = (row: 'lt' | 'rt' | 'drown'): string => {
      if (row === 'lt' && samplePattern.lt.s0) return soundUrlMap['lt-s0'];
      if (row === 'lt' && samplePattern.lt.s1) return soundUrlMap['lt-s1'];
      if (row === 'lt' && samplePattern.lt.s2) return soundUrlMap['lt-s2'];
      if (row === 'lt' && samplePattern.lt.s3) return soundUrlMap['lt-s3'];
      if (row === 'rt' && samplePattern.rt.s0) return soundUrlMap['rt-s0'];
      if (row === 'rt' && samplePattern.rt.s1) return soundUrlMap['rt-s1'];
      if (row === 'rt' && samplePattern.rt.s2) return soundUrlMap['rt-s2'];
      if (row === 'rt' && samplePattern.rt.s3) return soundUrlMap['rt-s3'];
      if (row === 'drown' && samplePattern.drown.s0) return soundUrlMap['drown-s0'];
      if (row === 'drown' && samplePattern.drown.s1) return soundUrlMap['drown-s1'];
      if (row === 'drown' && samplePattern.drown.s2) return soundUrlMap['drown-s2'];
      if (row === 'drown' && samplePattern.drown.s3) return soundUrlMap['drown-s3'];
      // Defaults
      if (row === 'lt') return dragonLtSoundA;
      if (row === 'rt') return dragonRtSoundA;
      return drownSoundA;
    };

    // Dispose old players and create new ones with selected sounds
    const updatePool = (key: 'lt' | 'rt' | 'drown', newUrl: string) => {
      const oldPool = splashPoolRef.current.get(key);
      if (oldPool) {
        oldPool.forEach(player => player.dispose());
      }
      
      const newPool: Tone.Player[] = [];
      for (let i = 0; i < POOL_SIZE; i++) {
        // AUDIO RECORDING SYSTEM - START (was .toDestination())
        const player = new Tone.Player({ url: newUrl }).connect(getMasterGain());
        // AUDIO RECORDING SYSTEM - END
        newPool.push(player);
      }
      splashPoolRef.current.set(key, newPool);
    };

    updatePool('lt', getSelectedUrl('lt'));
    updatePool('rt', getSelectedUrl('rt'));
    updatePool('drown', getSelectedUrl('drown'));
  }, [samplePattern]);
//-------------------------------------------------------------------------------volume
  useEffect(() => {
    if (startPlayerRef.current) {startPlayerRef.current.volume.value = volume;}
  }, [volume]);
//------------------------------------------------------------------------------

// useEffect(() => {
//     const playSplashSound = async () => {
//       try {
//         // Start Tone.js audio context if not already started
//         if (Tone.context.state !== 'running') {
//           await Tone.start();
//         }

//         if (splashPlayersRef.current && splashPlayersRef.current.loaded) {
//           const soundKey=spSound.url;
//           const player=splashPlayersRef.current.player(soundKey);

//           if(player){
//             const playbackRate = Math.pow(2, spSound.pitch / 12);
//             player.playbackRate = playbackRate;
//             player.volume.value = spSound.volume;
//           }
//          player.start();
//         }
//       } catch (error) {
//         console.error('Error playing splash sound:', error);
//       }
//     };

//     // Play dragonLtSoundA whenever spSound changes (and it's not undefined/null)
//     if (spSound !== undefined && spSound !== null) {
//       playSplashSound();
//     }
//   }, [spSound, volume, pitch]); // Dependencies: spSound, volume, pitch

const playSplashFromPool = async (soundKey: string, pitch: number, volume: number) => {
  try {
    // Start Tone.js audio context if not already started
    if (Tone.context.state !== 'running') {
      await Tone.start();
    }

    const pool = splashPoolRef.current.get(soundKey);
    if (!pool || pool.length === 0) return;

    // Get next player from pool (cycle through)
    const playerIndex = poolIndexRef.current[soundKey as keyof typeof poolIndexRef.current] ?? 0;
    const player = pool[playerIndex];
    
    // Advance index for next call (cycle through pool)
    poolIndexRef.current[soundKey as keyof typeof poolIndexRef.current] = (playerIndex + 1) % POOL_SIZE;

    if (player.loaded) {
      // Apply pitch shift by changing playback rate  
      const playbackRate = Math.pow(2, pitch / 12);
      player.playbackRate = playbackRate;
      player.volume.value = volume;
      
      // Stop if already playing and restart
      if (player.state === 'started') {
        player.stop();
      }
      
      // Start playing
      player.start();
    }
  } catch (error) {
    console.error('Error playing splash sound from pool:', error);
  }
};

// Process sound queue - play each sound and remove from queue
useEffect(() => {
  if (soundQueue.length > 0) {
    // Play the first sound in queue
    const sound = soundQueue[0];
    playSplashFromPool(sound.url, sound.pitch, sound.volume);
    
    // Remove it from queue after a small delay to allow processing
    setTimeout(() => {
      setSoundQueue((prev: SoundData[]) => prev.slice(1));
    }, 50);
  }
}, [soundQueue, setSoundQueue]);

// Process crok sound queue - play each sound and remove from queue
useEffect(() => {
  if (crokQueue.length > 0) {
    // Play the first sound in queue
    const sound = crokQueue[0];
    playSplashFromPool(sound.url, sound.pitch, sound.volume);
    
    // Remove it from queue after a small delay to allow processing
    setTimeout(() => {
      setCrokQueue((prev: SoundData[]) => prev.slice(1));
    }, 50);
  }
}, [crokQueue, setCrokQueue]);
//------------------------------------------------------------------
  const playSound = async () => {
    try {
      // Start Tone.js audio context if not already started
      if (Tone.context.state !== 'running') {await Tone.start();}

      if (startPlayerRef.current && startPlayerRef.current.loaded) {
        // Apply pitch shift by changing playback rate  
        const playbackRate = Math.pow(2, pitch / 12);
        startPlayerRef.current.playbackRate = playbackRate;  
        // Stop any currently playing sound first
        if (startPlayerRef.current.state === 'started') {
          startPlayerRef.current.stop();
        }
        // Restart the sound from the beginning
        startPlayerRef.current.start();
      }
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  };


//-------------------------------------------




  const handleMouseDown = (e: EType) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
    e.preventDefault();
  };

  const handleMouseMove = (e: EType) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleSpawnCharacter = () => {
    if (!isDragging) {
      setChar({
        x: 3.25,
        y: 6.75,
        dir: "rt",
        dead: false,
        anim: false,
        jump: false,
        jumpingToFar: false,
        farSequence: false,
        farFloatStartTime: null,
      });
      setGameOver(false);

      //---------------------------
      // Play sound when button is pressed
      playSound();
      //---------------------------------

      // Call onStart callback if provided (for start screen transition)
      if (onStart) {
        onStart();
      }
    }
  };
  
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart]);

  return (
    <div style={{ position: isStartScreen ? 'relative' : 'relative' }}>
      {/* Sound Controls 
      <div style={{ position: 'absolute', top: position.y - 100, left: position.x, zIndex: 1000 }}>
        <div style={{ background: 'rgba(0,0,0,0.8)', padding: '10px', borderRadius: '5px', color: 'white' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>
            Volume: {volume} dB
            <input
              type="range"
              min="-40"
              max="0"
              step="1"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              style={{ width: '100px', marginLeft: '10px' }}
            />
          </label>
          <label style={{ display: 'block' }}>
            Pitch: {pitch > 0 ? '+' : ''}{pitch} semitones
            <input
              type="range"
              min="-12"
              max="12"
              step="1"
              value={pitch}
              onChange={(e) => setPitch(Number(e.target.value))}
              style={{ width: '100px', marginLeft: '10px' }}
            />
          </label>
        </div>
      </div>*/}

    <div 
      ref={buttonRef} 
      onMouseDown={handleMouseDown}
      onClick={handleSpawnCharacter}
      className={`buttonStart`} 
      style={{
        position: isStartScreen ? 'relative' : 'absolute',
        left: isStartScreen ? 'auto' : `${position.x}px`,
        top: isStartScreen ? 'auto' : `${position.y}px`,
        cursor: isDragging ? 'grabbing' : 'grab',
        transition: isDragging ? 'none' : 'box-shadow 0.2s ease',
        backgroundImage: `url(${farButton})`,
       }}
      ></div>
      </div>
  )

}

export default buttonStart;