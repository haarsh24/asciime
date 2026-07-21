import { AsciiOptions, ColorStyle, RampPreset } from '../types';

// High-definition character ramps optimized for maximum legibility and edge clarity
const RAMP_HD = " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
const RAMP_SIMPLE = ' .:-=+*#%@';
const RAMP_BLOCKS = ' ░▒▓█';
const RAMP_CYBER = ' .:+=*#@█';

export const RAMP_MAP: Record<RampPreset, string> = {
  simple: RAMP_SIMPLE,
  complex: RAMP_HD,
  blocks: RAMP_BLOCKS,
  binary: ' 01',
  cyber: RAMP_CYBER,
};

export const COLOR_HEX_MAP: Record<ColorStyle, string> = {
  'mono-cyan': '#00f0ff',
  'mono-magenta': '#ff2e88',
  'full-color': 'full-color',
  'mono-green': '#00ff66',
  'mono-amber': '#ffb000',
  'mono-white': '#ffffff',
};

export interface ConvertResult {
  text: string;
  cols: number;
  rows: number;
  renderWidth: number;
  renderHeight: number;
}

/**
 * Main ASCII Conversion Engine for Ascii Me - High Definition Crisp Edition
 */
export function convertSourceToAscii(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  outputCanvas: HTMLCanvasElement,
  offscreenCanvas: HTMLCanvasElement,
  options: AsciiOptions
): ConvertResult {
  if (!sourceWidth || !sourceHeight) {
    return { text: '', cols: 0, rows: 0, renderWidth: 0, renderHeight: 0 };
  }

  // 1. High Resolution Columns mapped from detail level (70 -> 180 cols, 100 -> 260 cols)
  const detail = Math.max(30, Math.min(100, options.detailLevel || 85));
  const targetCols = Math.round(90 + (detail / 100) * 170); // 140 to 260 columns for maximum clarity!

  // Font size mapped for crisp rendering (6px to 10px)
  const fontSize = Math.max(6, Math.round(12 - (detail / 100) * 6));
  const cellWidthRatio = 0.52;
  const cellWidth = Math.max(1, fontSize * cellWidthRatio);

  const ramp = RAMP_MAP[options.rampPreset] || RAMP_HD;

  // 2. Offscreen sampling setup
  const offCtx = offscreenCanvas.getContext('2d', { willReadFrequently: true });
  if (!offCtx) return { text: '', cols: 0, rows: 0, renderWidth: 0, renderHeight: 0 };

  offscreenCanvas.width = sourceWidth;
  offscreenCanvas.height = sourceHeight;
  offCtx.drawImage(source, 0, 0, sourceWidth, sourceHeight);

  // Aspect ratio calculations
  const aspect = sourceWidth / sourceHeight;
  const charAspect = cellWidth / fontSize;
  const cols = targetCols;
  const rows = Math.max(12, Math.round(cols / (aspect / charAspect)));

  // Sample grid to secondary buffer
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

  // 3. Contrast & Luminance Normalization for crisp edges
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

  // 4. Output Canvas Sizing & Crisp Text Rendering
  const renderWidth = Math.round(cols * cellWidth);
  const renderHeight = Math.round(rows * fontSize);

  outputCanvas.width = renderWidth;
  outputCanvas.height = renderHeight;

  const outCtx = outputCanvas.getContext('2d');
  if (!outCtx) return { text: '', cols: 0, rows: 0, renderWidth: 0, renderHeight: 0 };

  // Pure black background for maximum contrast
  outCtx.fillStyle = '#000000';
  outCtx.fillRect(0, 0, renderWidth, renderHeight);

  outCtx.font = `700 ${fontSize}px SFMono-Regular, Consolas, "Liberation Mono", Menlo, Courier, monospace`;
  outCtx.textBaseline = 'top';

  const rampLen = ramp.length;
  let textBuffer = '';

  const isFullColor = options.colorStyle === 'full-color';
  const monoColorHex = COLOR_HEX_MAP[options.colorStyle] || '#00f0ff';

  for (let y = 0; y < rows; y++) {
    let rowText = '';
    for (let x = 0; x < cols; x++) {
      const idx = (y * cols + x) * 4;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      // Auto-normalized linear luminance
      let normLum = Math.max(0, Math.min(1, (lum - minLum) / lumRange));

      // S-curve contrast enhancement to sharpen details & facial features
      normLum = Math.pow(normLum, 0.85);

      const charIdx = Math.min(rampLen - 1, Math.floor(normLum * rampLen));
      const char = ramp[charIdx] || ' ';
      rowText += char;

      const drawX = x * cellWidth;
      const drawY = y * fontSize;

      if (isFullColor) {
        outCtx.fillStyle = `rgb(${r},${g},${b})`;
      } else {
        // High opacity for sharp readability
        const alpha = Math.max(0.25, Math.min(1.0, normLum * 1.2));
        outCtx.fillStyle = monoColorHex;
        outCtx.globalAlpha = alpha;
      }

      outCtx.fillText(char, drawX, drawY);
      outCtx.globalAlpha = 1.0;
    }
    textBuffer += rowText + '\n';
  }

  // Subtle Scanlines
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
