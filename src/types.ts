export type InputMode = 'webcam' | 'image' | 'video';

export type ColorStyle = 'mono-cyan' | 'mono-magenta' | 'mono-green' | 'mono-amber' | 'mono-white' | 'full-color';

export type RampPreset = 'complex' | 'simple' | 'blocks' | 'binary' | 'cyber';

export type FocusMode = 'full-frame' | 'person';

export interface AsciiOptions {
  detailLevel: number; // 10 to 100 percentage. Automatically calculates columns & font size
  colorStyle: ColorStyle;
  rampPreset: RampPreset;
  focusMode: FocusMode;
  scanlines: boolean;
  glow: boolean;
}

export interface RecordingState {
  isRecording: boolean;
  duration: number; // in seconds
  blobUrl: string | null;
}

