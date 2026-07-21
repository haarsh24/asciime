import React, { useState, useEffect, useRef } from 'react';
import { Camera, CameraOff, FlipHorizontal, Mic, MicOff, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';

interface WebcamCaptureProps {
  onWebcamActive: (video: HTMLVideoElement, stream: MediaStream) => void;
  onWebcamStop: () => void;
  isMirror: boolean;
  onToggleMirror: (mirror: boolean) => void;
}

export const WebcamCapture: React.FC<WebcamCaptureProps> = ({
  onWebcamActive,
  onWebcamStop,
  isMirror,
  onToggleMirror,
}) => {
  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [enableAudio, setEnableAudio] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // List cameras on mount
  useEffect(() => {
    if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
      navigator.mediaDevices.enumerateDevices()
        .then((devs) => {
          const videoDevs = devs.filter((d) => d.kind === 'videoinput');
          setDevices(videoDevs);
          if (videoDevs.length > 0) {
            setSelectedDeviceId(videoDevs[0].deviceId);
          }
        })
        .catch(() => {});
    }
  }, []);

  const startCamera = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: {
          deviceId: selectedDeviceId ? { exact: selectedDeviceId } : undefined,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: enableAudio,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      mediaStreamRef.current = stream;

      const video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;

      video.onloadedmetadata = () => {
        video.play().catch(() => {});
        setIsActive(true);
        setIsLoading(false);
        onWebcamActive(video, stream);
      };
    } catch (err: any) {
      console.error('Camera access error:', err);
      setIsLoading(false);
      setIsActive(false);

      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorMsg('Camera access was denied. Please allow camera permissions in your browser address bar.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setErrorMsg('No camera device found connected to your system.');
      } else {
        setErrorMsg(err.message || 'Unable to access camera.');
      }
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setIsActive(false);
    onWebcamStop();
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-slate-200 shadow-lg space-y-3">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-lg border ${
            isActive
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-slate-800 border-slate-700 text-slate-400'
          }`}>
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              Live Webcam
              {isActive && (
                <span className="flex items-center gap-1 text-[11px] font-normal text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  LIVE
                </span>
              )}
            </h4>
            <p className="text-xs text-slate-400">Render live camera feed as ASCII art</p>
          </div>
        </div>

        {isActive ? (
          <button
            onClick={stopCamera}
            className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <CameraOff className="w-4 h-4" />
            Stop Camera
          </button>
        ) : (
          <button
            onClick={startCamera}
            disabled={isLoading}
            className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/10 disabled:opacity-50"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Camera className="w-4 h-4" />
            )}
            {isLoading ? 'Connecting...' : 'Start Camera'}
          </button>
        )}
      </div>

      {/* Device & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs">
        {/* Device selector */}
        {devices.length > 1 && (
          <select
            value={selectedDeviceId}
            onChange={(e) => setSelectedDeviceId(e.target.value)}
            disabled={isActive}
            className="bg-slate-950 border border-slate-800 text-slate-300 rounded-lg px-2.5 py-1 text-xs focus:border-emerald-500 outline-none max-w-[200px]"
          >
            {devices.map((d, idx) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label || `Camera ${idx + 1}`}
              </option>
            ))}
          </select>
        )}

        {/* Action Toggles */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleMirror(!isMirror)}
            className={`px-2.5 py-1 rounded-lg border flex items-center gap-1.5 transition-colors ${
              isMirror
                ? 'bg-slate-800 border-emerald-500/40 text-emerald-400'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Flip video horizontally"
          >
            <FlipHorizontal className="w-3.5 h-3.5" />
            <span>Mirror</span>
          </button>

          <button
            onClick={() => setEnableAudio(!enableAudio)}
            disabled={isActive}
            className={`px-2.5 py-1 rounded-lg border flex items-center gap-1.5 transition-colors ${
              enableAudio
                ? 'bg-slate-800 border-purple-500/40 text-purple-400'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Include microphone audio when recording ASCII video"
          >
            {enableAudio ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
            <span>Mic Audio</span>
          </button>
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-lg text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <div>
            <p className="font-semibold text-rose-200">Camera Access Error</p>
            <p className="mt-0.5 text-rose-300/90">{errorMsg}</p>
          </div>
        </div>
      )}
    </div>
  );
};
