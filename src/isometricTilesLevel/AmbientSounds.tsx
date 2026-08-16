import { useEffect, useRef } from 'react';
import { useAtomValue } from 'jotai';
import * as Tone from 'tone';
import { charAtom, gameOverState } from './isometricTypes';
import windSound from '../assets/isometric/sound/s016windSound.wav';
import riverSound from '../assets/isometric/sound/s017riverSound.wav';

// AUDIO RECORDING SYSTEM - START
import { getMasterGain } from '../utils/audioRecorder';
// AUDIO RECORDING SYSTEM - END

// Dorian scale intervals (semitones from root)
const DORIAN_SCALE = [0, 2, 3, 5, 7, 9, 10];

function AmbientSounds() {
  const char = useAtomValue(charAtom);
  const gameOver = useAtomValue(gameOverState);
  
  const windPlayerRef = useRef<Tone.Player | null>(null);
  const riverPlayerRef = useRef<Tone.Player | null>(null);
  const gameStartedRef = useRef(false);
  const loopCountRef = useRef(0);
  const currentSoundRef = useRef<'wind' | 'river'>('wind');
  const fadeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevCharYRef = useRef(6.75);
  const variationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Get random Dorian scale pitch
  const getRandomDorianPitch = (): number => {
    const randomIndex = Math.floor(Math.random() * DORIAN_SCALE.length);
    return DORIAN_SCALE[randomIndex];
  };

  // Fade volume gradually
  const fadeVolume = async (player: Tone.Player | null, startVolume: number, endVolume: number, duration: number) => {
    if (!player || !player.loaded) return;
    
    const steps = 30;
    const volumeStep = (endVolume - startVolume) / steps;
    const timeStep = duration / steps;
    
    for (let i = 1; i <= steps; i++) {
      const currentVolume = startVolume + (volumeStep * i);
      player.volume.value = currentVolume;
      await new Promise(resolve => setTimeout(resolve, timeStep));
    }
  };

  // Initialize audio players
  useEffect(() => {
    const initAudio = async () => {
      await Tone.start();
      
      // Create wind player
      // AUDIO RECORDING SYSTEM - START (was .toDestination())
      windPlayerRef.current = new Tone.Player({
        url: windSound,
        loop: true,
      }).connect(getMasterGain());
      // AUDIO RECORDING SYSTEM - END
      windPlayerRef.current.volume.value = -60;

      // Create river player
      // AUDIO RECORDING SYSTEM - START (was .toDestination())
      riverPlayerRef.current = new Tone.Player({
        url: riverSound,
        loop: true,
      }).connect(getMasterGain());
      // AUDIO RECORDING SYSTEM - END
      riverPlayerRef.current.volume.value = -60;
    };

    initAudio();

    return () => {
      if (windPlayerRef.current) {
        windPlayerRef.current.dispose();
      }
      if (riverPlayerRef.current) {
        riverPlayerRef.current.dispose();
      }
      if (fadeIntervalRef.current) {
        clearInterval(fadeIntervalRef.current);
      }
      if (variationIntervalRef.current) {
        clearInterval(variationIntervalRef.current);
      }
    };
  }, []);

  // Handle game start - fade in wind
  useEffect(() => {
    const handleGameStart = async () => {
      if (!gameStartedRef.current && char.y === 6.75 && !gameOver && windPlayerRef.current && riverPlayerRef.current) {
        gameStartedRef.current = true;
        
        // Start both players
        windPlayerRef.current.start();
        riverPlayerRef.current.start();
        
        // Fade in wind over 3 seconds (river stays silent at -60dB)
        await fadeVolume(windPlayerRef.current, -60, -15, 3000);
      }
    };

    handleGameStart();
  }, [gameOver, char.y]);

  // Handle loop completion - vary pitch and volume
  useEffect(() => {
    if (!gameStartedRef.current) return;

    const checkLoopAndVary = async () => {
      loopCountRef.current++;
      
      // Every 5-10 loops (random), vary the volume
      if (loopCountRef.current >= 5) {
        const activePlayer = currentSoundRef.current === 'wind' ? windPlayerRef.current : riverPlayerRef.current;
        
        if (activePlayer && activePlayer.loaded) {
          const currentVolume = activePlayer.volume.value;
          const volumeChange = (Math.random() - 0.5) * 6; // ±3dB variation
          const newVolume = Math.max(-30, Math.min(-10, currentVolume + volumeChange));
          
          await fadeVolume(activePlayer, currentVolume, newVolume, 2000);
        }
        
        // Reset loop count with random value between 5-10
        loopCountRef.current = Math.random() < 0.5 ? 0 : -Math.floor(Math.random() * 5);
      }

      // Vary pitch on loop
      const activePlayer = currentSoundRef.current === 'wind' ? windPlayerRef.current : riverPlayerRef.current;
      if (activePlayer && activePlayer.loaded) {
        const newPitch = getRandomDorianPitch();
        activePlayer.playbackRate = Math.pow(2, newPitch / 12);
      }
    };

    // Check every 8 seconds for loop variations (approximate loop time)
    variationIntervalRef.current = setInterval(checkLoopAndVary, 8000);

    return () => {
      if (variationIntervalRef.current) {
        clearInterval(variationIntervalRef.current);
      }
    };
  }, [gameStartedRef.current]);

  // Handle character Y position changes - manage wind/river transitions
  useEffect(() => {
    if (!gameStartedRef.current || !windPlayerRef.current || !riverPlayerRef.current) return;
    
    const windPlayer = windPlayerRef.current;
    const riverPlayer = riverPlayerRef.current;
    const inRiverZone = char.y <= 2.75 && char.y > 0.5;
    const inDeepRiverZone = char.y <= 0.5;

    // Only transition if Y position actually changed
    if (char.y !== prevCharYRef.current) {
      prevCharYRef.current = char.y;

      // Transition logic
      if (inDeepRiverZone) {
        // At y <= 0.5: wind only
        if (currentSoundRef.current !== 'wind') {
          currentSoundRef.current = 'wind';
          fadeVolume(windPlayer, windPlayer.volume.value, -15, 2000);
          fadeVolume(riverPlayer, riverPlayer.volume.value, -60, 2000);
        }
      } else if (inRiverZone) {
        // At 0.5 < y <= 2.75: river only
        if (currentSoundRef.current !== 'river') {
          currentSoundRef.current = 'river';
          fadeVolume(riverPlayer, riverPlayer.volume.value, -15, 2000);
          fadeVolume(windPlayer, windPlayer.volume.value, -60, 2000);
        }
      } else {
        // At y > 2.75: wind only
        if (currentSoundRef.current !== 'wind') {
          currentSoundRef.current = 'wind';
          fadeVolume(windPlayer, windPlayer.volume.value, -15, 2000);
          fadeVolume(riverPlayer, riverPlayer.volume.value, -60, 2000);
        }
      }
    }
  }, [char.y]);

  return null;
}

export default AmbientSounds;