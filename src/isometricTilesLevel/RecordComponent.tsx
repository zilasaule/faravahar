import { useAtomValue } from "jotai";
import { charAtom, buttonGetRecordState } from "./isometricTypes.ts";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";

// AUDIO RECORDING SYSTEM - START
import { startRecording } from "../utils/audioRecorder";
// AUDIO RECORDING SYSTEM - END

// ============================================
// EDITABLE CONSTANTS - Adjust these values
// ============================================
// Vertical offset from character (negative = above, positive = below)
const RECORD_OFFSET_Y = -10; // vw units
// Horizontal offset from character center
const RECORD_OFFSET_X = -1; // vw units
// Z-index for RecordComponent
const RECORD_Z_INDEX = 250;
// Duration of the "disappearing sector" animation
const RECORD_DURATION_MS = 15000;
// ============================================

// Builds an SVG path for a pie wedge starting at 12 o'clock, sweeping clockwise
function wedgePath(angleDeg: number, cx = 50, cy = 50, r = 45): string {
  const rad = (angleDeg * Math.PI) / 180;
  const x = cx + r * Math.sin(rad);
  const y = cy - r * Math.cos(rad);
  const largeArc = angleDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${x} ${y} Z`;
}

function RecordComponent() {
  const char = useAtomValue(charAtom);
  const buttonPressed = useAtomValue(buttonGetRecordState);

  const [progress, setProgress] = useState(0); // 0..100
  const [isAnimating, setIsAnimating] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  // Position above character using character coordinates
  const y = char.y;
  const x = char.x;

  // Convert world coordinates to screen position
  const yOffset = (100 / 7) * (1 / 0.825 / 1.45);
  const yBase = y * yOffset;
  const xBase = 50 - (100 / 14) * y;
  const yAbs = yBase + yOffset * x;
  const xAbs = xBase + (100 / 14) * x;

  // Reset when the character steps off the GetRecord tile (only if not animating)
  useEffect(() => {
    if (!buttonPressed && !isAnimating) {
      setProgress(0);
    }
  }, [buttonPressed, isAnimating]);

  // Cleanup any running frame on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startAnimation = useCallback(() => {
    if (isAnimating || progress >= 100) return;

    setIsAnimating(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(100, (elapsed / RECORD_DURATION_MS) * 100);
      setProgress(pct);

      if (pct < 100) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setIsAnimating(false);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [isAnimating, progress]);

  const handleClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    startAnimation();

    // AUDIO RECORDING SYSTEM - START
    // Record exactly 15 seconds of game audio when the record component is clicked
    startRecording(RECORD_DURATION_MS);
    // AUDIO RECORDING SYSTEM - END
  };

  // Visible while the char is on the tile, or while the animation is still running
  if (!buttonPressed && !isAnimating) return null;

  // Angle of the transparent (consumed) sector
  const angle = (progress / 100) * 360;
  const fullyConsumed = progress >= 100;

  return (
    <div
      className="recordComponent"
      onClick={handleClick}
      style={{
        left: `${xAbs + RECORD_OFFSET_X}%`,
        top: `${yAbs + RECORD_OFFSET_Y}%`,
        zIndex: RECORD_Z_INDEX,
        width: "6vw",
        height: "6vw",
      }}
    >
      <svg viewBox="0 0 100 100" className="recordSvg">
        <defs>
          <mask id="recordSectorMask">
            {/* White = visible, black = cut out (transparent) */}
            <rect x="0" y="0" width="100" height="100" fill="black" />
            <circle cx="50" cy="50" r="45" fill="white" />
            {angle > 0 && !fullyConsumed && (
              <path d={wedgePath(angle)} fill="black" />
            )}
            {fullyConsumed && (
              <circle cx="50" cy="50" r="45" fill="black" />
            )}
          </mask>
        </defs>

        {/* Record disc, progressively eaten clockwise by the mask */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="#cb1100"
          opacity="0.8"
          mask="url(#recordSectorMask)"
        />
      </svg>
    </div>
  );
}

export default RecordComponent;
