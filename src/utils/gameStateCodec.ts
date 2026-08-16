import { getDefaultStore } from "jotai";
import {
  drownersAtom,
  ghostsAtom,
  newCroksPatternAtom,
  newDragonsPatternAtom,
  samplePatternAtom,
  type GhostData,
  type newDragonsPatternData,
  type SamplePatternData,
} from "../isometricTilesLevel/isometricTypes";

// ============================================
// GAME STATE CODEC
// Compact but human-readable serialization of
// the game-atom state captured at the moment of
// audio recording. Embedded in WAV metadata.
//
// Format:
//   rd<XX>  right dragon spawn pattern (7 bits -> 2 hex)
//   ld<XX>  left  dragon spawn pattern
//   rc<XX>  right crok   spawn pattern
//   lc<XX>  left  crok   spawn pattern
//   g<xy><xy>...   ghost positions   (3-digit x + 3-digit y, repeated)
//   d<xy><xy>...   drowner positions (3-digit x + 3-digit y, repeated)
//   sr<X>   sample track "rt"    (4 bits -> 1 hex)
//   sl<X>   sample track "lt"
//   sc<X>   sample track "drown"
//
// Example:
//   rd20ld24rc08lc22g325625400575d325225sr1sl1sc1
// ============================================

export interface GameSnapshot {
  dragonPattern: newDragonsPatternData;
  crokPattern: newDragonsPatternData;
  ghosts: GhostData[];
  drowners: GhostData[];
  samplePattern: SamplePatternData;
}

/** Read all game atoms from the default Jotai store. */
export function snapshotGameState(): GameSnapshot {
  const store = getDefaultStore();
  return {
    dragonPattern: store.get(newDragonsPatternAtom),
    crokPattern: store.get(newCroksPatternAtom),
    ghosts: store.get(ghostsAtom),
    drowners: store.get(drownersAtom),
    samplePattern: store.get(samplePatternAtom),
  };
}

// ---------- pattern <-> hex helpers ----------

/**
 * 7-slot pattern (s0..s6) -> 2 hex chars.
 * s0 is the most significant bit. e.g. 0100000 -> 20
 */
function patternToHex(p: {
  s0: boolean; s1: boolean; s2: boolean; s3: boolean;
  s4: boolean; s5: boolean; s6: boolean;
}): string {
  let bits = 0;
  bits |= (p.s0 ? 1 : 0) << 6;
  bits |= (p.s1 ? 1 : 0) << 5;
  bits |= (p.s2 ? 1 : 0) << 4;
  bits |= (p.s3 ? 1 : 0) << 3;
  bits |= (p.s4 ? 1 : 0) << 2;
  bits |= (p.s5 ? 1 : 0) << 1;
  bits |= p.s6 ? 1 : 0;
  return Number(bits).toString(16).padStart(2, "0");
}

/** Inverse of patternToHex. */
function hexToPattern7(hex: string): {
  s0: boolean; s1: boolean; s2: boolean; s3: boolean;
  s4: boolean; s5: boolean; s6: boolean;
} {
  const bits = parseInt(hex, 16) || 0;
  return {
    s0: (bits & 0x40) !== 0,
    s1: (bits & 0x20) !== 0,
    s2: (bits & 0x10) !== 0,
    s3: (bits & 0x08) !== 0,
    s4: (bits & 0x04) !== 0,
    s5: (bits & 0x02) !== 0,
    s6: (bits & 0x01) !== 0,
  };
}

/** 4-slot pattern (s0..s3) -> 1 hex char. s0 is the MSB. */
function patternTo4Hex(p: { s0: boolean; s1: boolean; s2: boolean; s3: boolean }): string {
  let bits = 0;
  bits |= (p.s0 ? 1 : 0) << 3;
  bits |= (p.s1 ? 1 : 0) << 2;
  bits |= (p.s2 ? 1 : 0) << 1;
  bits |= p.s3 ? 1 : 0;
  return Number(bits).toString(16);
}

/** Inverse of patternTo4Hex. */
function hexToPattern4(hex: string): { s0: boolean; s1: boolean; s2: boolean; s3: boolean } {
  const bits = parseInt(hex, 16) || 0;
  return {
    s0: (bits & 0x08) !== 0,
    s1: (bits & 0x04) !== 0,
    s2: (bits & 0x02) !== 0,
    s3: (bits & 0x01) !== 0,
  };
}

/** Pattern shaped like `newDragonsPatternData` -> 0100100 style string (s0 first). */
function patternToBitsString(p: { s0: boolean; s1: boolean; s2: boolean; s3: boolean; s4: boolean; s5: boolean; s6: boolean }): string {
  return [p.s0, p.s1, p.s2, p.s3, p.s4, p.s5, p.s6].map((b) => (b ? "1" : "0")).join("");
}

function posTo3(n: number): string {
  return String(Math.round(n * 100)).padStart(3, "0");
}

function posFrom3(s: string): number {
  return parseInt(s, 10) / 100;
}

// ------------------------------------------------------------------ serialization

/** Snap a GameSnapshot into the compact readable string above. */
export function serializeGameState(snapshot: GameSnapshot): string {
  const parts: string[] = [];

  parts.push(`rd${patternToHex(snapshot.dragonPattern.rt)}`);
  parts.push(`ld${patternToHex(snapshot.dragonPattern.lt)}`);
  parts.push(`rc${patternToHex(snapshot.crokPattern.rt)}`);
  parts.push(`lc${patternToHex(snapshot.crokPattern.lt)}`);

  if (snapshot.ghosts.length > 0) {
    parts.push(
      "g" +
        snapshot.ghosts
          .map((g) => `${posTo3(g.x)}${posTo3(g.y)}`)
          .join("")
    );
  }

  if (snapshot.drowners.length > 0) {
    parts.push(
      "d" +
        snapshot.drowners
          .map((d) => `${posTo3(d.x)}${posTo3(d.y)}`)
          .join("")
    );
  }

  parts.push(`sr${patternTo4Hex(snapshot.samplePattern.rt)}`);
  parts.push(`sl${patternTo4Hex(snapshot.samplePattern.lt)}`);
  parts.push(`sc${patternTo4Hex(snapshot.samplePattern.drown)}`);

  return parts.join("");
}

/** Convenience: snapshot + serialize in one call. */
export function serializeCurrentGameState(): string {
  return serializeGameState(snapshotGameState());
}

/** Human-readable multi-line description for WAV LIST/INFO (ICMT) metadata. */
export function describeGameState(snapshot: GameSnapshot): string {
  const lines: string[] = [];
  lines.push(`Dragon pattern  left:  ${patternToBitsString(snapshot.dragonPattern.lt)}`);
  lines.push(`Dragon pattern  right: ${patternToBitsString(snapshot.dragonPattern.rt)}`);
  lines.push(`Crok pattern    left:  ${patternToBitsString(snapshot.crokPattern.lt)}`);
  lines.push(`Crok pattern    right: ${patternToBitsString(snapshot.crokPattern.rt)}`);
  lines.push(
    `Samples rt/lt/drown: ${patternTo4Hex(snapshot.samplePattern.rt)} / ${patternTo4Hex(snapshot.samplePattern.lt)} / ${patternTo4Hex(snapshot.samplePattern.drown)}`
  );

  if (snapshot.ghosts.length > 0) {
    lines.push(
      `Ghosts: ${snapshot.ghosts
        .map((g) => `(${g.x.toFixed(2)}, ${g.y.toFixed(2)})`)
        .join(" ")}`
    );
  }
  if (snapshot.drowners.length > 0) {
    lines.push(
      `Drowners: ${snapshot.drowners
        .map((d) => `(${d.x.toFixed(2)}, ${d.y.toFixed(2)})`)
        .join(" ")}`
    );
  }

  return lines.join("\n");
}

// ------------------------------------------------------------------ deserialization

/**
 * Parse a compact state string back into a GameSnapshot.
 * Returns null if the string does not match the expected format.
 */
export function parseGameState(state: string): GameSnapshot | null {
  const m = state.match(
    /^rd([0-9a-f]{2})ld([0-9a-f]{2})rc([0-9a-f]{2})lc([0-9a-f]{2})/
  );
  if (!m) return null;

  let rest = state.slice(m[0].length);
  const ghosts: GhostData[] = [];
  const drowners: GhostData[] = [];

  if (rest[0] === "g") {
    rest = rest.slice(1);
    while (/^\d/.test(rest)) {
      if (rest.length < 6) return null;
      ghosts.push({
        x: posFrom3(rest.slice(0, 3)),
        y: posFrom3(rest.slice(3, 6)),
        dir: "rt",
      });
      rest = rest.slice(6);
    }
  }

  if (rest[0] === "d") {
    rest = rest.slice(1);
    while (/^\d/.test(rest)) {
      if (rest.length < 6) return null;
      drowners.push({
        x: posFrom3(rest.slice(0, 3)),
        y: posFrom3(rest.slice(3, 6)),
        dir: "rt",
      });
      rest = rest.slice(6);
    }
  }

  const sm = rest.match(/^sr([0-9a-f])sl([0-9a-f])sc([0-9a-f])/);
  if (!sm) return null;

  return {
    dragonPattern: { lt: hexToPattern7(m[2]), rt: hexToPattern7(m[1]) },
    crokPattern: { lt: hexToPattern7(m[4]), rt: hexToPattern7(m[3]) },
    ghosts,
    drowners,
    samplePattern: {
      rt: hexToPattern4(sm[1]),
      lt: hexToPattern4(sm[2]),
      drown: hexToPattern4(sm[3]),
    },
  };
}

/** Write a snapshot back into the default Jotai store. */
export function restoreGameState(snapshot: GameSnapshot): void {
  const store = getDefaultStore();
  store.set(newDragonsPatternAtom, snapshot.dragonPattern);
  store.set(newCroksPatternAtom, snapshot.crokPattern);
  store.set(ghostsAtom, snapshot.ghosts);
  store.set(drownersAtom, snapshot.drowners);
  store.set(samplePatternAtom, snapshot.samplePattern);
}

/** Convenience: parse string + restore store in one call. Returns false on parse failure. */
export function restoreGameStateFromString(state: string): boolean {
  const snapshot = parseGameState(state);
  if (!snapshot) return false;
  restoreGameState(snapshot);
  return true;
}

/** Parse a state string and produce the human-readable description. Falls back to the raw string. */
export function describeGameStateFromString(state: string): string {
  const snapshot = parseGameState(state);
  if (!snapshot) return state;
  return describeGameState(snapshot);
}
