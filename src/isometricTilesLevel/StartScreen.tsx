import { useEffect, useState } from 'react';
import ButtonStart from './buttonStart';
import { preloadAllSprites } from './preloadImages';
import './tileLevel.css';

function StartScreen({ onStart }: { onStart: () => void }) {
  // Initially disabled; enabled once all sprites are preloaded.
  // Note: farButton is NOT included in the preload wait — it renders
  // immediately from its static import, so the start button sprite
  // appears right away while the rest load in the background.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    preloadAllSprites().then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="start-screen">
      <div className="start-screen-content">
        <div className="button-start-centered">
          <ButtonStart onStart={onStart} ready={ready} />
        </div>
      </div>
    </div>
  );
}

export default StartScreen;