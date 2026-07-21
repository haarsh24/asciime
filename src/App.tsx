import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AsciiOptions, ColorStyle } from './types';
import { AsciiCanvas } from './components/AsciiCanvas';
import { downloadCanvasImage, copyToClipboard, AsciiRecorder } from './utils/recorder';
import {
  Camera,
  Download,
  Copy,
  Check,
  Disc,
  Palette,
  Sliders,
  RefreshCw,
  FlipHorizontal,
  Monitor,
  FileText,
  ExternalLink,
} from 'lucide-react';

const DEFAULT_OPTIONS: AsciiOptions = {
  detailLevel: 90,
  colorStyle: 'mono-cyan',
  rampPreset: 'complex',
  focusMode: 'full-frame',
  scanlines: true,
  glow: true,
};

export default function App() {
  const [options, setOptions] = useState<AsciiOptions>(DEFAULT_OPTIONS);

  // Webcam stream state
  const [webcamSource, setWebcamSource] = useState<HTMLVideoElement | null>(null);
  const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [isWebcamLoading, setIsWebcamLoading] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [isMirror, setIsMirror] = useState(true);
  const [viewMode, setViewMode] = useState<'canvas' | 'text'>('canvas');

  // Output export handles
  const [outputCanvas, setOutputCanvas] = useState<HTMLCanvasElement | null>(null);
  const [asciiText, setAsciiText] = useState<string>('');
  const [audioTrack, setAudioTrack] = useState<MediaStreamTrack | null>(null);

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recorderRef = useRef<AsciiRecorder | null>(null);

  const [copiedSuccess, setCopiedSuccess] = useState(false);

  // WebCam Start Function
  const startWebcam = useCallback(async () => {
    setIsWebcamLoading(true);
    setWebcamError(null);

    try {
      if (webcamStream) {
        webcamStream.getTracks().forEach((t) => t.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      const videoEl = document.createElement('video');
      videoEl.srcObject = stream;
      videoEl.muted = true;
      videoEl.playsInline = true;

      videoEl.onloadedmetadata = () => {
        videoEl.play().catch((err) => console.log('Autoplay play error:', err));
        setWebcamSource(videoEl);
        setWebcamStream(stream);
        setIsWebcamActive(true);
        setIsWebcamLoading(false);

        const micTrack = stream.getAudioTracks()[0] || null;
        setAudioTrack(micTrack);
      };
    } catch (err: any) {
      console.error('Webcam initialization error:', err);
      setIsWebcamLoading(false);
      setIsWebcamActive(false);

      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setWebcamError('Camera permission denied.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setWebcamError('No camera found on this device.');
      } else {
        setWebcamError(err.message || 'Unable to access camera.');
      }
    }
  }, [webcamStream]);

  // Auto Start Webcam on Mount
  useEffect(() => {
    startWebcam();

    return () => {
      if (webcamStream) {
        webcamStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement) => {
    setOutputCanvas(canvas);
  }, []);

  const handleTextUpdated = useCallback((text: string) => {
    setAsciiText(text);
  }, []);

  // One-Tap Capture Photo (PNG)
  const handleCapturePhoto = () => {
    if (!outputCanvas) return;
    downloadCanvasImage(outputCanvas, `ascii-me-${Date.now()}.png`);
  };

  // One-Tap Record / Stop Recording (WebM)
  const handleToggleRecord = () => {
    if (!outputCanvas) return;

    if (isRecording) {
      if (recorderRef.current) {
        recorderRef.current.stop();
      }
      setIsRecording(false);
    } else {
      const recorder = new AsciiRecorder();
      recorderRef.current = recorder;

      recorder.onTimeUpdate = (sec) => setRecordingSeconds(sec);
      recorder.onRecordingComplete = (blobUrl) => {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `ascii-me-${Date.now()}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      };

      const success = recorder.start(outputCanvas, audioTrack, 30);
      if (success) {
        setIsRecording(true);
      }
    }
  };

  const handleCopyText = async () => {
    if (!asciiText) return;
    const ok = await copyToClipboard(asciiText);
    if (ok) {
      setCopiedSuccess(true);
      setTimeout(() => setCopiedSuccess(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 w-screen h-screen bg-black text-slate-100 font-mono overflow-hidden select-none">
      {/* FULL-SCREEN LIVE ASCII FEED */}
      <div className="absolute inset-0 w-full h-full z-0">
        {isWebcamActive ? (
          <AsciiCanvas
            inputMode="webcam"
            webcamSource={webcamSource}
            isWebcamMirror={isMirror}
            options={options}
            onCanvasReady={handleCanvasReady}
            onTextUpdated={handleTextUpdated}
            viewMode={viewMode}
          />
        ) : (
          /* Permission / Camera Setup Overlay */
          <div className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-black/95">
            <div className="bg-slate-950/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 text-center max-w-sm mx-auto space-y-5">
              <div className="w-14 h-14 rounded-full bg-[#00f0ff]/10 border border-[#00f0ff]/30 flex items-center justify-center text-[#00f0ff] mx-auto">
                {isWebcamLoading ? (
                  <RefreshCw className="w-6 h-6 animate-spin" />
                ) : (
                  <Camera className="w-6 h-6 animate-pulse" />
                )}
              </div>

              <div>
                <h2 className="text-xs font-bold text-white tracking-widest uppercase font-mono">
                  {isWebcamLoading ? 'CONNECTING CAMERA...' : 'CAMERA NEEDED'}
                </h2>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  {webcamError || 'Grant camera permission to activate live ASCII converter.'}
                </p>
              </div>

              <button
                onClick={startWebcam}
                disabled={isWebcamLoading}
                className="w-full py-2.5 bg-[#00f0ff] hover:bg-[#5ce1e6] text-black font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {isWebcamLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                <span>{isWebcamLoading ? 'INITIALIZING...' : 'ALLOW CAMERA'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TOP FLOATING OVERLAY BAR */}
      <header className="absolute top-0 left-0 right-0 z-30 p-4 pointer-events-none">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          {/* Brand Badge */}
          <div className="pointer-events-auto flex items-center gap-2.5 bg-black/60 backdrop-blur-2xl px-4 py-2 rounded-full border border-white/10 shadow-2xl">
            <span className="w-2 h-2 rounded-full bg-[#00f0ff] animate-pulse" />
            <span className="text-xs font-bold tracking-widest text-white uppercase font-mono">ASCII ME</span>
          </div>

          {/* Action Buttons */}
          <div className="pointer-events-auto flex items-center gap-2">
            {/* Capture Photo Button */}
            <button
              onClick={handleCapturePhoto}
              className="px-4 py-2 bg-[#00f0ff] hover:bg-[#5ce1e6] text-black font-extrabold text-xs rounded-full flex items-center gap-2 shadow-xl transition-all active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CAPTURE</span>
            </button>

            {/* Record Video Button */}
            <button
              onClick={handleToggleRecord}
              className={`px-4 py-2 font-extrabold text-xs rounded-full flex items-center gap-2 transition-all active:scale-95 shadow-xl ${
                isRecording
                  ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse'
                  : 'bg-black/60 hover:bg-black/80 text-white border border-white/10 backdrop-blur-xl'
              }`}
            >
              <Disc className={`w-3.5 h-3.5 ${isRecording ? 'animate-spin text-white' : 'text-rose-400'}`} />
              <span>{isRecording ? `${recordingSeconds}s` : 'RECORD'}</span>
            </button>

            {/* Subtle Tools */}
            <div className="flex items-center gap-1 bg-black/60 backdrop-blur-2xl border border-white/10 p-1 rounded-full">
              <button
                onClick={() => setViewMode(viewMode === 'canvas' ? 'text' : 'canvas')}
                className="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                title="Toggle Text Mode"
              >
                {viewMode === 'canvas' ? <FileText className="w-3.5 h-3.5 text-[#00f0ff]" /> : <Monitor className="w-3.5 h-3.5 text-[#00f0ff]" />}
              </button>

              <button
                onClick={handleCopyText}
                className="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                title="Copy Text"
              >
                {copiedSuccess ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={() => setIsMirror(!isMirror)}
                className={`p-1.5 rounded-full transition-colors ${
                  isMirror ? 'text-[#00f0ff]' : 'text-slate-400 hover:text-white'
                }`}
                title="Toggle Mirror"
              >
                <FlipHorizontal className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* BOTTOM CONTROL PANEL (2 CLEAN OPTIONS) */}
      <footer className="absolute bottom-6 left-0 right-0 z-30 px-4 pointer-events-none">
        <div className="max-w-md mx-auto pointer-events-auto bg-black/60 backdrop-blur-2xl border border-white/10 rounded-full px-5 py-2.5 shadow-2xl flex items-center justify-between gap-4">
          {/* OPTION 1: COLOR THEME */}
          <div className="flex items-center gap-2 flex-1">
            <Palette className="w-3.5 h-3.5 text-[#00f0ff] shrink-0" />
            <select
              value={options.colorStyle}
              onChange={(e) => setOptions((o) => ({ ...o, colorStyle: e.target.value as ColorStyle }))}
              className="w-full bg-transparent text-white font-bold rounded-lg py-1 text-xs outline-none cursor-pointer uppercase tracking-wider"
            >
              <option value="mono-cyan" className="bg-slate-950">ELECTRIC CYAN [0x01]</option>
              <option value="mono-magenta" className="bg-slate-950">CYBER PINK [0x02]</option>
              <option value="mono-green" className="bg-slate-950">MATRIX GREEN [0x03]</option>
              <option value="mono-amber" className="bg-slate-950">AMBER CRT [0x04]</option>
              <option value="full-color" className="bg-slate-950">FULL RGB COLOR [0x05]</option>
              <option value="mono-white" className="bg-slate-950">MONOCHROME [0x06]</option>
            </select>
          </div>

          <div className="w-[1px] h-5 bg-white/10 shrink-0" />

          {/* OPTION 2: DENSITY / QUALITY */}
          <div className="flex items-center gap-2 flex-1">
            <Sliders className="w-3.5 h-3.5 text-[#00f0ff] shrink-0" />
            <select
              value={options.detailLevel}
              onChange={(e) => setOptions((o) => ({ ...o, detailLevel: parseInt(e.target.value) }))}
              className="w-full bg-transparent text-white font-bold rounded-lg py-1 text-xs outline-none cursor-pointer uppercase tracking-wider"
            >
              <option value={95} className="bg-slate-950">ULTRA CRISP HD</option>
              <option value={75} className="bg-slate-950">HIGH DETAIL</option>
              <option value={45} className="bg-slate-950">RETRO MATRIX</option>
            </select>
          </div>
        </div>
      </footer>

      {/* SMART CYBERPUNK BOTTOM-RIGHT DEV TAG */}
      <a
        href="https://kumarharsh.in"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-3 right-4 z-40 bg-black/60 hover:bg-black/90 backdrop-blur-2xl border border-white/10 hover:border-[#00f0ff]/50 text-slate-400 hover:text-[#00f0ff] px-3 py-1 rounded-full text-[10px] font-mono tracking-widest transition-all duration-300 flex items-center gap-1.5 shadow-2xl group"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#00f0ff] group-hover:animate-ping" />
        <span className="opacity-60 group-hover:opacity-100 uppercase">DEV ::</span>
        <span className="font-bold text-white group-hover:text-[#00f0ff]">kumarharsh.in</span>
        <ExternalLink className="w-2.5 h-2.5 opacity-40 group-hover:opacity-100 transition-opacity ml-0.5" />
      </a>
    </div>
  );
}
