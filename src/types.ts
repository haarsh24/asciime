export type InputMode = 'webcam' | 'image' | 'video';

export type ColorStyle = 'mono-green' | 'mono-cyan' | 'mono-magenta' | 'mono-amber' | 'mono-white' | 'full-color';

export type RampPreset = 'cyber' | 'complex' | 'simple' | 'blocks' | 'binary';

export type FocusMode = 'full-frame' | 'person';

export interface AsciiOptions {
  detailLevel: number; // 10 to 100 percentage
  colorStyle: ColorStyle;
  rampPreset: RampPreset;
  focusMode: FocusMode;
  scanlines: boolean;
  glow: boolean;
  invert: boolean; // Flips luminance so subject is rendered & background is black
  contrast: number; // Contrast boost factor (1.0 to 3.0)
}

export interface RecordingState {
  isRecording: boolean;
  duration: number; // in seconds
  blobUrl: string | null;
}
