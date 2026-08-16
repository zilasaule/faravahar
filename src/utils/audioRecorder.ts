import * as Tone from 'tone';
import { describeGameStateFromString, serializeCurrentGameState } from './gameStateCodec';

// ============================================
// AUDIO RECORDING SYSTEM - START
// To remove the recording system:
//   1. Delete this file
//   2. Remove all blocks marked with "AUDIO RECORDING SYSTEM"
// ============================================

// Type declarations for the File System Access API (showSaveFilePicker)
// Not included in standard TypeScript DOM lib definitions.
interface SaveFilePickerOptions {
  suggestedName?: string;
  types?: Array<{
    description?: string;
    accept: Record<string, string[]>;
  }>;
}

interface FileSystemWritableFileStreamLike {
  write: (data: Blob) => Promise<void>;
  close: () => Promise<void>;
}

interface FileSystemFileHandleLike {
  createWritable: () => Promise<FileSystemWritableFileStreamLike>;
}

/** Metadata embedded in the WAV file. */
export interface WavMetadata {
  /** Short title - stored in LIST/INFO "INAM" */
  title: string;
  /** Human-readable description - stored in LIST/INFO "ICMT" */
  comment?: string;
}

let masterGain: Tone.Gain | null = null;
let mediaStreamDest: MediaStreamAudioDestinationNode | null = null;

/**
 * Get (or lazily create) the master gain node.
 * All game audio routes through this node, which feeds
 * both the speakers (Tone.Destination) and the recording tap.
 */
export function getMasterGain(): Tone.Gain {
  if (!masterGain) {
    masterGain = new Tone.Gain(1);
    mediaStreamDest = Tone.getContext().createMediaStreamDestination();
    masterGain.connect(Tone.Destination);
    masterGain.connect(mediaStreamDest);
  }
  return masterGain;
}

/** Write a string into a DataView at the given offset. */
function writeString(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

/** Number of bytes a string occupies in the WAV (1 byte per char). */
function strBytes(str: string): number {
  return str.length;
}

/** WAV chunk size fields must be even-padded (one zero byte if odd). */
function paddedSize(size: number): number {
  return size + (size % 2);
}

/**
 * Build the LIST/INFO sub-chunks: INAM (title) and ICMT (comment).
 * Each sub-chunk = 4-char ID + uint32 size + data (even-padded).
 *
 * NOTE: "INFO" is 4 chars. The total payload size = 4 ("INFO" id)
 * + sum of each sub-chunk (8-byte header + data + pad byte).
 */
function infoSubChunksBytes(metadata: WavMetadata): number {
  let total = 4; // "INFO" id
  const subChunks: Array<[string, string]> = [];
  subChunks.push(["INAM", metadata.title]);
  if (metadata.comment) subChunks.push(["ICMT", metadata.comment]);
  for (const [, text] of subChunks) {
    total += 8 + paddedSize(strBytes(text));
  }
  return total;
}

/** Build the LIST/INFO chunk (with its own 8-byte header). */
function buildListInfoChunk(metadata: WavMetadata): Uint8Array {
  const payloadSize = infoSubChunksBytes(metadata); // includes "LIST" id + subs
  const buffer = new ArrayBuffer(8 + payloadSize);
  const view = new DataView(buffer);

  writeString(view, 0, "LIST");
  view.setUint32(4, payloadSize, true);

  writeString(view, 8, "INFO");
  let offset = 12;
  const writeSub = (id: string, text: string) => {
    writeString(view, offset, id);
    view.setUint32(offset + 4, strBytes(text), true);
    const start = offset + 8;
    for (let i = 0; i < text.length; i++) {
      view.setUint8(start + i, text.charCodeAt(i));
    }
    if (text.length % 2 === 1) {
      view.setUint8(start + text.length, 0);
    }
    offset += 8 + paddedSize(strBytes(text));
  };

  writeSub("INAM", metadata.title);
  if (metadata.comment) writeSub("ICMT", metadata.comment);

  return new Uint8Array(buffer);
}

/**
 * Parse a WAV blob and verify the chunk structure (RIFF size, fmt, LIST, data).
 * Throws if the structure is malformed - used as a safety net so a header bug
 * can never silently produce an unplayable file again.
 */
function validateWav(buffer: ArrayBuffer, expectDataSize: number): void {
  const view = new DataView(buffer);

  const readId = (off: number): string => {
    const bytes = new Uint8Array(buffer, off, 4);
    return String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  };

  if (readId(0) !== "RIFF") throw new Error("WAV validation failed: missing RIFF tag");
  if (readId(8) !== "WAVE") throw new Error("WAV validation failed: missing WAVE tag");
  if (readId(12) !== "fmt ") throw new Error("WAV validation failed: missing fmt chunk");

  const riffSize = view.getUint32(4, true);
  if (riffSize !== buffer.byteLength - 8) {
    throw new Error(
      `WAV validation failed: RIFF size ${riffSize} != file size - 8 (${buffer.byteLength - 8})`
    );
  }

  // Walk chunks: id(4) + size(4) + data(+pad) from offset 12
  let offset = 12;
  let sawList = false;
  let sawData = false;

  while (offset < buffer.byteLength) {
    if (offset + 8 > buffer.byteLength) {
      throw new Error(`WAV validation failed: truncated chunk header at ${offset}`);
    }
    const id = readId(offset);
    const size = view.getUint32(offset + 4, true);
    const dataStart = offset + 8;
    const chunkEnd = dataStart + paddedSize(size);

    if (chunkEnd > buffer.byteLength) {
      throw new Error(
        `WAV validation failed: chunk ${id} size ${size} overruns file (end ${chunkEnd} > ${buffer.byteLength})`
      );
    }

    if (id === "LIST") {
      sawList = true;
      // LIST payload must start with a form type (e.g. "INFO")
      const formType = readId(dataStart);
      if (formType !== "INFO") {
        throw new Error(`WAV validation failed: unexpected LIST form type "${formType}"`);
      }
      // Walk sub-chunks inside the LIST payload
      let sub = dataStart + 4;
      const listEnd = dataStart + size;
      while (sub + 8 <= listEnd) {
        const subSize = view.getUint32(sub + 4, true);
        sub += 8 + paddedSize(subSize);
      }
    }

    if (id === "data") {
      sawData = true;
      if (size !== expectDataSize) {
        throw new Error(
          `WAV validation failed: data chunk size ${size} != expected ${expectDataSize}`
        );
      }
    }

    offset = chunkEnd;
  }

  if (!sawList) throw new Error("WAV validation failed: no LIST chunk found");
  if (!sawData) throw new Error("WAV validation failed: no data chunk found");
}

/** Encode an AudioBuffer as a 16-bit PCM WAV Blob with optional metadata. */
function encodeWAV(audioBuffer: AudioBuffer, metadata?: WavMetadata): Blob {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const numFrames = audioBuffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;

  // Standard header (44 bytes) + optional LIST/INFO chunk
  let metaBytes = 0;
  const listChunk = metadata ? buildListInfoChunk(metadata) : null;
  if (listChunk) metaBytes += listChunk.byteLength;

  const buffer = new ArrayBuffer(44 + metaBytes + dataSize);
  const view = new DataView(buffer);

  // RIFF header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + metaBytes + dataSize, true);
  writeString(view, 8, 'WAVE');

  // fmt chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bytesPerSample * 8, true);

  // LIST/INFO chunk goes between fmt and data
  let offset = 36;
  if (listChunk) {
    for (let i = 0; i < listChunk.length; i++) {
      view.setUint8(offset + i, listChunk[i]);
    }
    offset += listChunk.length;
  }

  // data chunk
  writeString(view, offset, 'data');
  view.setUint32(offset + 4, dataSize, true);
  offset += 8;

  // Interleave channels as 16-bit PCM
  const channels: Float32Array[] = [];
  for (let i = 0; i < numChannels; i++) {
    channels.push(audioBuffer.getChannelData(i));
  }

  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  // Safety net: verify the structure before returning (throws on malformed WAV)
  validateWav(buffer, dataSize);

  return new Blob([buffer], { type: 'audio/wav' });
}

/** Pick the best supported MediaRecorder mime type. */
function getBestMimeType(): string {
  const types = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const type of types) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return '';
}

/** Format a Date as YYYY-MM-DD HH-MM-SS (local time). */
function timestampForName(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    ` ${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`
  );
}

/**
 * Record game audio for the given duration, then save as a .wav file
 * with the game-atom state embedded in its metadata.
 */
export async function startRecording(durationMs: number): Promise<void> {
  if (typeof MediaRecorder === 'undefined') {
    console.warn('MediaRecorder is not supported in this browser.');
    return;
  }

  // Snapshot the atom state at the moment recording is requested
  // (the game keeps running while audio is captured).
  const state = serializeCurrentGameState();

  getMasterGain();
  if (!mediaStreamDest) return;

  const stream = mediaStreamDest.stream;
  const mimeType = getBestMimeType();
  const mediaRecorder = mimeType
    ? new MediaRecorder(stream, { mimeType })
    : new MediaRecorder(stream);

  const chunks: Blob[] = [];

  mediaRecorder.ondataavailable = (e: BlobEvent) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  mediaRecorder.onstop = async () => {
    try {
      const blob = new Blob(chunks, { type: mediaRecorder.mimeType || 'audio/webm' });
      const arrayBuffer = await blob.arrayBuffer();
      const audioContext = new AudioContext();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      const wavBlob = encodeWAV(audioBuffer, {
        title: `Faravahar Game Recording ${new Date().toLocaleString()}`,
        comment: `${describeGameStateFromString(state)}\nState: ${state}`,
      });
      await audioContext.close();

      const suggestedName = `faravahar record ${timestampForName(new Date())}.wav`;

      // Open native save dialog with filename, Cancel, and Save buttons
      // (File System Access API - Chrome/Edge). Fallback to auto-download
      // for browsers without showSaveFilePicker support.
      const showSaveFilePicker = (window as Window & {
        showSaveFilePicker?: (options?: SaveFilePickerOptions) => Promise<FileSystemFileHandleLike>;
      }).showSaveFilePicker;

      if (typeof showSaveFilePicker === 'function') {
        try {
          const handle = await showSaveFilePicker({
            suggestedName,
            types: [{
              description: 'WAV Audio',
              accept: { 'audio/wav': ['.wav'] },
            }],
          });
          const writable = await handle.createWritable();
          await writable.write(wavBlob);
          await writable.close();
        } catch (error) {
          // User clicked Cancel (AbortError) - discard recording silently
          if (error instanceof DOMException && error.name === 'AbortError') {
            return;
          }
          throw error;
        }
      } else {
        // Fallback: trigger download to Downloads folder
        const url = URL.createObjectURL(wavBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = suggestedName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error converting recording to WAV:', error);
    }
  };

  mediaRecorder.start();
  setTimeout(() => {
    if (mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
  }, durationMs);
}

// ============================================
// AUDIO RECORDING SYSTEM - END
// ============================================