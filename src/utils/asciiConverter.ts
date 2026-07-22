import { AsciiOptions, ColorStyle, RampPreset } from '../types';

// Clean, high-legibility character ramps that avoid muddy letter blobs
const RAMP_CYBER = ' .:+=*#@█';
const RAMP_SIMPLE = ' .:-=+*#%@';
const RAMP_BLOCKS = ' ░▒▓█';
const RAMP_BINARY = ' 01';
const RAMP_HD = " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";

export const RAMP_MAP: Record<RampPreset, string> = {
  cyber: RAMP_CYBER,
  simple: RAMP_SIMPLE,
  complex: RAMP_HD,
  blocks: RAMP_BLOCKS,
  binary: RAMP_BINARY,
};

export const COLOR_HEX_MAP: Record<ColorStyle, string> = {
  'mono-green': '#00ff66',
  'mono-cyan': '#00f0ff',
  'mono-magenta': '#ff2e88',
  'mono-amber': '#ffb000',
  'mono-white': '#ffffff',
  'full-color': 'full-color',
};

export interface ConvertResult {
  text: string;
  cols: number;
  rows: number;
  renderWidth: number;
  renderHeight: number;
}

/**
 * High Precision ASCII Engine for Ascii Me - Distortion-Free Edition
 */
export function convertSourceToAscii(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  outputCanvas: HTMLCanvasElement,
  offscreenCanvas: HTMLCanvasElement,
  options: AsciiOptions,
  isMirror: boolean = false
): ConvertResult {
  if (!sourceWidth || !sourceHeight) {
    return { text: '', cols: 0, rows: 0, renderWidth: 0, renderHeight: 0 };
  }

  // 1. Precise Font & Grid Metrics (0.6 width-to-height ratio for perfect Courier/Consolas alignment)
  const fontSize = 8; // Crisp 8px font
  const cellWidth = 4.8; // Exact 0.6 ratio (8 * 0.6 = 4.8px) prevents overlapping & distortion

  const aspect = sourceWidth / sourceHeight; // e.g. 16:9 = 1.777
  const charAspect = cellWidth / fontSize; // 0.6

  // Determine columns based on high resolution target (160 to 220 cols)
  const targetCols = 180;
  const cols = targetCols;
  const rows = Math.max(16, Math.round(cols / (aspect / charAspect)));

  // 2. Prepare Offscreen Sampling Buffer
  const offCtx = offscreenCanvas.getContext('2d', { willReadFrequently: true });
  if (!offCtx) return { text: '', cols: 0, rows: 0, renderWidth: 0, renderHeight: 0 };

  offscreenCanvas.width = sourceWidth;
  offscreenCanvas.height = sourceHeight;

  offCtx.save();
  if (isMirror) {
    offCtx.translate(sourceWidth, 0);
    offCtx.scale(-1, 1);
  }
  offCtx.drawImage(source, 0, 0, sourceWidth, sourceHeight);
  offCtx.restore();

  // Downsample to ASCII grid
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = cols;
  gridCanvas.height = rows;
  const gridCtx = gridCanvas.getContext('2d');
  if (!gridCtx) return { text: '', cols: 0, rows: 0, renderWidth: 0, renderHeight: 0 };

  gridCtx.imageSmoothingEnabled = true;
  gridCtx.imageSmoothingQuality = 'high';
  gridCtx.drawImage(offscreenCanvas, 0, 0, sourceWidth, sourceHeight, 0, 0, cols, rows);

  const imgData = gridCtx.getImageData(0, 0, cols, rows);
  const pixels = imgData.data;

  // 3. Contrast, Luminance Normalization & Inversion Handling
  let minLum = 255;
  let maxLum = 0;

  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    if (l < minLum) minLum = l;
    if (l > maxLum) maxLum = l;
  }

  const lumRange = Math.max(30, maxLum - minLum);
  const contrastFactor = options.contrast || 1.4;

  const ramp = RAMP_MAP[options.rampPreset] || RAMP_CYBER;
  const rampLen = ramp.length;

  // 4. Output Canvas Setup
  const renderWidth = Math.round(cols * cellWidth);
  const renderHeight = Math.round(rows * fontSize);

  outputCanvas.width = renderWidth;
  outputCanvas.height = renderHeight;

  const outCtx = outputCanvas.getContext('2d');
  if (!outCtx) return { text: '', cols: 0, rows: 0, renderWidth: 0, renderHeight: 0 };

  // Pure pitch-black background
  outCtx.fillStyle = '#000000';
  outCtx.fillRect(0, 0, renderWidth, renderHeight);

  // Exact Monospace font string matching cellWidth
  outCtx.font = `700 ${fontSize}px "Courier New", Consolas, "Liberation Mono", Courier, monospace`;
  outCtx.textBaseline = 'top';

  let textBuffer = '';
  const isFullColor = options.colorStyle === 'full-color';
  const monoColorHex = COLOR_HEX_MAP[options.colorStyle] || '#00ff66';

  // Noise gate cutoff to keep background dark
  const noiseGate = 0.18;

  for (let y = 0; y < rows; y++) {
    let rowText = '';
    for (let x = 0; x < cols; x++) {
      const idx = (y * cols + x) * 4;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      let normLum = (lum - minLum) / lumRange;

      // Invert if requested (e.g., when room background is bright and face is dark)
      if (options.invert) {
        normLum = 1.0 - normLum;
      }

      // Apply contrast curve and noise gate
      if (normLum < noiseGate) {
        normLum = 0;
      } else {
        normLum = Math.pow((normLum - noiseGate) / (1 - noiseGate), 1.0 / contrastFactor);
      }

      normLum = Math.max(0, Math.min(1, normLum));

      const charIdx = Math.min(rampLen - 1, Math.floor(normLum * rampLen));
      const char = ramp[charIdx] || ' ';
      rowText += char;

      if (char !== ' ') {
        const drawX = x * cellWidth;
        const drawY = y * fontSize;

        if (isFullColor) {
          outCtx.fillStyle = `rgb(${r},${g},${b})`;
        } else {
          outCtx.fillStyle = monoColorHex;
        }

        outCtx.fillText(char, drawX, drawY);
      }
    }
    textBuffer += rowText + '\n';
  }

  // CRT Scanlines
  if (options.scanlines) {
    outCtx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    for (let y = 0; y < renderHeight; y += 3) {
      outCtx.fillRect(0, y, renderWidth, 1);
    }
  }

  return {
    text: textBuffer.trimEnd(),
    cols,
    rows,
    renderWidth,
    renderHeight,
  };
}
