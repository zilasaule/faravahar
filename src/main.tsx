import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
//import './index.css'
import TileLevel from './isometricTilesLevel/TileLevel'
import StartScreen from './isometricTilesLevel/StartScreen'
//import App from './App.tsx'

function App() {
  const [gameStarted, setGameStarted] = useState(false);

  return (
    <StrictMode>
      {gameStarted ? (
        <TileLevel/>
      ) : (
        <StartScreen onStart={() => setGameStarted(true)} />
      )}
      {/* <App /> */}
    </StrictMode>
  );
}

createRoot(document.getElementById('root')!).render(
  <App />
)
