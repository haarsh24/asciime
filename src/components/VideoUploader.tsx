import React, { useState, useRef, useEffect } from 'react';
import { Upload, Video as VideoIcon, Play, Pause, Volume2, VolumeX, RotateCcw, RefreshCw, X, Sparkles, Film } from 'lucide-react';

interface VideoUploaderProps {
  onVideoLoaded: (video: HTMLVideoElement, details: { name: string; duration: number; width: number; height: number }) => void;
  onClear: () => void;
  currentVideo: HTMLVideoElement | null;
  videoDetails: { name: string; duration: number; width: number; height: number } | null;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({
  onVideoLoaded,
  onClear,
  currentVideo,
  videoDetails,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [isLooping, setIsLooping] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const hiddenVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (currentVideo) {
      setIsPlaying(!currentVideo.paused);
      setIsMuted(currentVideo.muted);
      setDuration(currentVideo.duration || 0);
    }
  }, [currentVideo]);

  const processVideoFile = (file: File) => {
    if (!file.type.startsWith('video/')) return;

    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.src = url;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;

    video.onloadedmetadata = () => {
      video.play().catch(() => {});
      onVideoLoaded(video, {
        name: file.name,
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
      });
      setDuration(video.duration);
    };
  };

  const createProceduralVideo = () => {
    // Generate an animated video stream using a canvas
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext('2d')!;

    let angle = 0;
    const drawFrame = () => {
      angle += 0.04;
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, 640, 360);

      // Rotating glowing neon shapes
      ctx.save();
      ctx.translate(320, 180);
      ctx.rotate(angle);

      for (let i = 0; i < 5; i++) {
        const radius = 40 + i * 25;
        ctx.strokeStyle = i % 2 === 0 ? '#00f0ff' : '#ff007f';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, radius, angle * (i + 1), angle * (i + 1) + Math.PI * 1.3);
        ctx.stroke();
      }

      // Moving center orb
      ctx.fillStyle = '#ffe600';
      ctx.beginPath();
      ctx.arc(Math.sin(angle * 2) * 80, Math.cos(angle * 2) * 50, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      requestAnimationFrame(drawFrame);
    };

    drawFrame();
    const stream = canvas.captureStream(30);

    const video = document.createElement('video');
    video.srcObject = stream;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;

    video.onloadedmetadata = () => {
      video.play().catch(() => {});
      onVideoLoaded(video, {
        name: 'Sample Animated Loop',
        duration: 9999,
        width: 640,
        height: 360,
      });
    };
  };

  const togglePlay = () => {
    if (!currentVideo) return;
    if (currentVideo.paused) {
      currentVideo.play();
      setIsPlaying(true);
    } else {
      currentVideo.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!currentVideo) return;
    currentVideo.muted = !currentVideo.muted;
    setIsMuted(currentVideo.muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentVideo) return;
    const targetTime = parseFloat(e.target.value);
    currentVideo.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  const handleSpeedChange = (speed: number) => {
    if (!currentVideo) return;
    currentVideo.playbackRate = speed;
    setPlaybackSpeed(speed);
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds >= 9000) return 'Live Loop';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (currentVideo && videoDetails) {
    return (
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-slate-200 shadow-lg space-y-3">
        {/* Title bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-lg shrink-0">
              <Film className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-slate-100 truncate">{videoDetails.name}</h4>
              <p className="text-xs text-slate-400">
                {videoDetails.width} × {videoDetails.height} px • {formatTime(videoDetails.duration)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 text-xs flex items-center gap-1 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Change</span>
            </button>
            <button
              onClick={onClear}
              className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg border border-rose-500/20 text-xs flex items-center gap-1 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Video Player Controls */}
        <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-2">
          {videoDetails.duration < 9000 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 w-10 text-right">{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              <span className="text-slate-400 w-10">{formatTime(duration)}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <button
                onClick={togglePlay}
                className="p-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg border border-emerald-500/30 transition-colors"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <button
                onClick={toggleMute}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>

            {/* Speed Selector */}
            <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs">
              {[0.5, 1.0, 1.5, 2.0].map((s) => (
                <button
                  key={s}
                  onClick={() => handleSpeedChange(s)}
                  className={`px-2 py-1 rounded-md transition-colors ${
                    playbackSpeed === s
                      ? 'bg-emerald-500 text-black font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={(e) => e.target.files?.[0] && processVideoFile(e.target.files[0])}
          className="hidden"
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.[0]) processVideoFile(e.dataTransfer.files[0]);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-6 md:p-8 text-center cursor-pointer transition-all duration-200 group ${
          isDragging
            ? 'border-purple-500 bg-purple-500/10 scale-[0.99]'
            : 'border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-900'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={(e) => e.target.files?.[0] && processVideoFile(e.target.files[0])}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center text-purple-400 group-hover:scale-110 group-hover:border-purple-500/50 transition-all">
            <VideoIcon className="w-6 h-6" />
          </div>

          <div>
            <p className="text-sm font-medium text-slate-200">
              Drop a video file here or <span className="text-purple-400 underline underline-offset-2">browse file</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">Supports MP4, WEBM, MOV, OGV</p>
          </div>
        </div>
      </div>

      {/* Procedural Sample Video button */}
      <div className="flex items-center justify-between p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <p className="text-xs font-medium text-slate-200">Don't have a video handy?</p>
            <p className="text-[11px] text-slate-400">Try a real-time procedural animation stream</p>
          </div>
        </div>
        <button
          onClick={createProceduralVideo}
          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-medium transition-colors shrink-0"
        >
          Load Animated Loop
        </button>
      </div>
    </div>
  );
};
