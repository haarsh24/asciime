import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Sparkles, RefreshCw, X, FileImage } from 'lucide-react';
import { SAMPLE_IMAGES } from '../utils/sampleGenerator';

interface ImageUploaderProps {
  currentImage: HTMLImageElement | null;
  imageDetails: { name: string; width: number; height: number; size?: string } | null;
  onImageLoaded: (img: HTMLImageElement, details: { name: string; width: number; height: number; size?: string }) => void;
  onClear: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  currentImage,
  imageDetails,
  onImageLoaded,
  onClear,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;

    const sizeStr = file.size > 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.round(file.size / 1024)} KB`;

    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target?.result as string;
      if (!src) return;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        onImageLoaded(img, {
          name: file.name,
          width: img.naturalWidth,
          height: img.naturalHeight,
          size: sizeStr,
        });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const loadSample = (sampleId: string) => {
    const sample = SAMPLE_IMAGES.find((s) => s.id === sampleId);
    if (!sample) return;

    const dataUrl = sample.generate();
    const img = new Image();
    img.onload = () => {
      onImageLoaded(img, {
        name: `Sample - ${sample.name}`,
        width: img.naturalWidth,
        height: img.naturalHeight,
        size: 'Procedural',
      });
    };
    img.src = dataUrl;
  };

  if (currentImage && imageDetails) {
    return (
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-slate-200 shadow-lg">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg shrink-0">
              <FileImage className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-slate-100 truncate">{imageDetails.name}</h4>
              <p className="text-xs text-slate-400">
                {imageDetails.width} × {imageDetails.height} px • {imageDetails.size || 'Loaded'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700 text-xs flex items-center gap-1 transition-colors"
              title="Replace image"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Change</span>
            </button>
            <button
              onClick={onClear}
              className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg border border-rose-500/20 text-xs flex items-center gap-1 transition-colors"
              title="Remove image"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Drag & Drop Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-6 md:p-8 text-center cursor-pointer transition-all duration-200 group ${
          isDragging
            ? 'border-emerald-500 bg-emerald-500/10 scale-[0.99]'
            : 'border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-900'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center text-emerald-400 group-hover:scale-110 group-hover:border-emerald-500/50 transition-all">
            <Upload className="w-6 h-6" />
          </div>

          <div>
            <p className="text-sm font-medium text-slate-200">
              Drop an image here or <span className="text-emerald-400 underline underline-offset-2">browse file</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Supports JPG, PNG, WEBP, GIF, SVG
            </p>
          </div>
        </div>
      </div>

      {/* Preset Sample Images */}
      <div>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Or try a sample image:</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SAMPLE_IMAGES.map((sample) => (
            <button
              key={sample.id}
              onClick={() => loadSample(sample.id)}
              className="p-2 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 rounded-lg text-left transition-all group"
            >
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-300 group-hover:text-white truncate">
                    {sample.name}
                  </p>
                  <p className="text-[10px] text-slate-500">{sample.category}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
