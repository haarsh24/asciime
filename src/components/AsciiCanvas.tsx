import React, { useRef, useEffect, useState, useCallback } from 'react';
import { AsciiOptions, InputMode } from '../types';
import { convertSourceToAscii, ConvertResult } from '../utils/asciiConverter';
import { copyToClipboard } from '../utils/recorder';

interface AsciiCanvasProps {
  inputMode: InputMode;
  webcamSource: HTMLVideoElement | null;
  isWebcamMirror: boolean;
  options: AsciiOptions;
  onCanvasReady: (canvas: HTMLCanvasElement) => void;
  onTextUpdated: (text: string) => void;
  onAudioTrackReady?: (audioTrack: MediaStreamTrack | null) => void;
  viewMode?: 'canvas' | 'text';
}

export const AsciiCanvas: React.FC<AsciiCanvasProps> = ({
  inputMode,
  webcamSource,
  isWebcamMirror,
  options,
  onCanvasReady,
  onTextUpdated,
  onAudioTrackReady,
  viewMode = 'canvas',
}) => {
  const outputCanvasRef = useRef<HTMLCanvasElement>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  const [asciiResult, setAsciiResult] = useState<ConvertResult>({
    text: '',
    cols: 0,
    rows: 0,
    renderWidth: 0,
    renderHeight: 0,
  });

  // Initialize offscreen canvas once
  useEffect(() => {
    if (!offscreenCanvasRef.current) {
      offscreenCanvasRef.current = document.createElement('canvas');
    }
  }, []);

  // Pass output canvas reference up to parent
  useEffect(() => {
    if (outputCanvasRef.current) {
      onCanvasReady(outputCanvasRef.current);
    }
  }, [onCanvasReady]);

  // Main Frame Conversion Processor
  const processFrame = useCallback(() => {
    const outputCanvas = outputCanvasRef.current;
    const offscreenCanvas = offscreenCanvasRef.current;
    if (!outputCanvas || !offscreenCanvas) return;

    let source: CanvasImageSource | null = null;
    let width = 0;
    let height = 0;

    if (webcamSource && webcamSource.readyState >= 2) {
      source = webcamSource;
      width = webcamSource.videoWidth;
      height = webcamSource.videoHeight;
    }

    if (!source || !width || !height) return;

    // Convert frame to ASCII
    const result = convertSourceToAscii(
      source,
      width,
      height,
      outputCanvas,
      offscreenCanvas,
      options
    );

    setAsciiResult(result);
    onTextUpdated(result.text);
  }, [webcamSource, options, onTextUpdated]);

  // Animation Loop
  useEffect(() => {
    const renderLoop = () => {
      processFrame();
      animationFrameIdRef.current = requestAnimationFrame(renderLoop);
    };

    animationFrameIdRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [processFrame]);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-black overflow-hidden">
      {viewMode === 'canvas' ? (
        <canvas
          ref={outputCanvasRef}
          className={`w-full h-full object-cover transition-transform duration-300 ${
            isWebcamMirror ? '-scale-x-100' : ''
          }`}
        />
      ) : (
        <div className="w-full h-full overflow-auto bg-black p-6 font-mono text-[11px] leading-[1.1] text-[#00f0ff] whitespace-pre selection:bg-[#00f0ff] selection:text-black">
          {asciiResult.text || '// INITIALIZING LIVE MATRIX...'}
        </div>
      )}
    </div>
  );
};
