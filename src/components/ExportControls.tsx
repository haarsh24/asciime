import React, { useState, useRef, useEffect } from 'react';
import { InputMode } from '../types';
import { AsciiRecorder, downloadCanvasImage, downloadTextFile, copyToClipboard } from '../utils/recorder';
import { Download, FileText, Copy, Video, Square, Check, Sparkles, RefreshCw, Film } from 'lucide-react';

interface ExportControlsProps {
  inputMode: InputMode;
  canvas: HTMLCanvasElement | null;
  asciiText: string;
  audioTrack?: MediaStreamTrack | null;
}

export const ExportControls: React.FC<ExportControlsProps> = ({
  inputMode,
  canvas,
  asciiText,
  audioTrack,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  const recorderRef = useRef<AsciiRecorder | null>(null);

  useEffect(() => {
    recorderRef.current = new AsciiRecorder();
    recorderRef.current.onTimeUpdate = (seconds) => {
      setRecordingTime(seconds);
    };
    recorderRef.current.onRecordingComplete = (url) => {
      setIsRecording(false);
      setRecordedVideoUrl(url);
    };
    recorderRef.current.onError = (err) => {
      setIsRecording(false);
      alert(`Recording error: ${err.message}`);
    };

    return () => {
      if (recorderRef.current && recorderRef.current.isRecording) {
        recorderRef.current.stop();
      }
    };
  }, []);

  const handleDownloadImage = () => {
    if (!canvas) return;
    downloadCanvasImage(canvas, `ascii-art-${Date.now()}.png`);
  };

  const handleDownloadText = () => {
    if (!asciiText) return;
    downloadTextFile(asciiText, `ascii-art-${Date.now()}.txt`);
  };

  const handleCopyText = async () => {
    if (!asciiText) return;
    const ok = await copyToClipboard(asciiText);
    if (ok) {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    }
  };

  const startVideoRecording = () => {
    if (!canvas || !recorderRef.current) return;
    setRecordedVideoUrl(null);
    setRecordingTime(0);
    const success = recorderRef.current.start(canvas, audioTrack, 30);
    if (success) {
      setIsRecording(true);
    }
  };

  const stopVideoRecording = () => {
    if (recorderRef.current) {
      recorderRef.current.stop();
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 text-slate-200 shadow-xl backdrop-blur-md space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
          <Download className="w-3.5 h-3.5 text-emerald-400" />
          Export & Save
        </h4>
        {inputMode !== 'image' && (
          <span className="text-[11px] text-slate-400 font-mono">Real-time Recorder</span>
        )}
      </div>

      {/* Main Export Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {/* Download PNG Snapshot */}
        <button
          onClick={handleDownloadImage}
          disabled={!canvas}
          className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/10"
        >
          <Download className="w-4 h-4" />
          <span>Download PNG</span>
        </button>

        {/* Download TXT File */}
        <button
          onClick={handleDownloadText}
          disabled={!asciiText}
          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 border border-slate-700 rounded-xl text-xs flex items-center justify-center gap-2 transition-all"
        >
          <FileText className="w-4 h-4 text-cyan-400" />
          <span>Download TXT</span>
        </button>

        {/* Copy Text to Clipboard */}
        <button
          onClick={handleCopyText}
          disabled={!asciiText}
          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 border border-slate-700 rounded-xl text-xs flex items-center justify-center gap-2 transition-all"
        >
          {copiedText ? (
            <Check className="w-4 h-4 text-emerald-400" />
          ) : (
            <Copy className="w-4 h-4 text-purple-400" />
          )}
          <span>{copiedText ? 'Copied!' : 'Copy Text'}</span>
        </button>
      </div>

      {/* Video / Webcam Recording Controls */}
      {inputMode !== 'image' && (
        <div className="pt-2 border-t border-slate-800/80 space-y-2">
          {!isRecording ? (
            <button
              onClick={startVideoRecording}
              disabled={!canvas}
              className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-600/20"
            >
              <Video className="w-4 h-4" />
              <span>Record ASCII Video (.webm)</span>
            </button>
          ) : (
            <div className="flex items-center justify-between p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
                <span className="text-xs font-semibold text-rose-300">Recording ASCII Video</span>
                <span className="text-xs font-mono text-rose-200 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800/80">
                  {formatTimer(recordingTime)}
                </span>
              </div>
              <button
                onClick={stopVideoRecording}
                className="px-3 py-1 bg-rose-500 hover:bg-rose-600 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-colors"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Stop & Save
              </button>
            </div>
          )}

          {/* Download ready recorded WebM video link */}
          {recordedVideoUrl && (
            <div className="p-3 bg-slate-950 border border-purple-500/30 rounded-xl flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-purple-400" />
                <div>
                  <p className="text-xs font-medium text-slate-200">Video Recording Ready!</p>
                  <p className="text-[10px] text-slate-400">Recorded as WEBM video format</p>
                </div>
              </div>
              <a
                href={recordedVideoUrl}
                download={`ascii-video-${Date.now()}.webm`}
                className="px-3 py-1.5 bg-purple-500 hover:bg-purple-400 text-black font-semibold rounded-lg text-xs flex items-center gap-1 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Save Video
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
