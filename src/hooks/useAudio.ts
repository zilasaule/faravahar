import { useEffect, useRef } from "react";

export function useAudio() {
  const sound01Ref = useRef<HTMLAudioElement | null>(null);
  const sound02Ref = useRef<HTMLAudioElement | null>(null);
  
  useEffect(() => {
    sound01Ref.current = new Audio('./assets/24WaterSplash.wav');
    sound02Ref.current = new Audio('./assets/27WaterSplash.wav');
    
    if (sound01Ref.current && sound02Ref.current) {
      sound01Ref.current.volume = 1;
      sound02Ref.current.volume = 1;
    }
  }, []);

  const playEggSpawn = () => {
    sound01Ref.current?.play().catch(console.error);
  };

  const playEggCollect = () => {
    sound02Ref.current?.play().catch(console.error);
  };

  return { playEggSpawn, playEggCollect };
}