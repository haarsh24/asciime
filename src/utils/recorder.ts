export class AsciiRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private timerId: number | null = null;
  private startTime: number = 0;

  public isRecording: boolean = false;
  public onTimeUpdate?: (seconds: number) => void;
  public onRecordingComplete?: (blobUrl: string, blob: Blob) => void;
  public onError?: (error: Error) => void;

  public start(canvas: HTMLCanvasElement, audioTrack?: MediaStreamTrack | null, fps: number = 30): boolean {
    if (this.isRecording) return false;

    try {
      const stream = canvas.captureStream(fps);

      // Attach audio track if provided
      if (audioTrack && audioTrack.readyState === 'live') {
        stream.addTrack(audioTrack);
      }

      // Check supported MIME types
      let mimeType = 'video/webm;codecs=vp9';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm;codecs=vp8';
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm';
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/mp4'; // Safari fallback
      }

      this.recordedChunks = [];
      this.mediaRecorder = new MediaRecorder(stream, { mimeType });

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        this.stopTimer();
        const blob = new Blob(this.recordedChunks, { type: this.mediaRecorder?.mimeType || 'video/webm' });
        const blobUrl = URL.createObjectURL(blob);
        if (this.onRecordingComplete) {
          this.onRecordingComplete(blobUrl, blob);
        }
      };

      this.mediaRecorder.start(100); // collect 100ms chunks
      this.isRecording = true;
      this.startTime = Date.now();

      this.startTimer();
      return true;
    } catch (err) {
      console.error('Failed to start MediaRecorder:', err);
      if (this.onError) {
        this.onError(err instanceof Error ? err : new Error('Recording failed'));
      }
      return false;
    }
  }

  public stop() {
    if (!this.isRecording || !this.mediaRecorder) return;

    this.isRecording = false;
    if (this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    this.stopTimer();
  }

  private startTimer() {
    this.stopTimer();
    this.timerId = window.setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - this.startTime) / 1000);
      if (this.onTimeUpdate) {
        this.onTimeUpdate(elapsedSeconds);
      }
    }, 1000);
  }

  private stopTimer() {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}

/**
 * Helper to download text content as a file
 */
export function downloadTextFile(text: string, filename: string = 'ascii-art.txt') {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Helper to download canvas snapshot as PNG
 */
export function downloadCanvasImage(canvas: HTMLCanvasElement, filename: string = 'ascii-art.png') {
  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Copy text string to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback for non-secure context or older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      return successful;
    }
  } catch (err) {
    console.error('Failed to copy text:', err);
    return false;
  }
}
