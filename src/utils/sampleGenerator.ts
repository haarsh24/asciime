export interface SampleItem {
  id: string;
  name: string;
  category: string;
  dataUrl?: string;
  generate: () => string; // returns data URL
}

/**
 * Procedurally generates high-contrast, visually striking sample images
 * for instant testing without needing external network calls or file downloads.
 */
export function generateSampleImage(type: 'synthwave' | 'cyberpunk' | 'geometric' | 'portrait'): string {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const w = canvas.width;
  const h = canvas.height;

  if (type === 'synthwave') {
    // Dark deep blue sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.75);
    skyGrad.addColorStop(0, '#0d0221');
    skyGrad.addColorStop(0.5, '#260859');
    skyGrad.addColorStop(1, '#ff007f');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Glowing Neon Sun
    const sunY = h * 0.52;
    const sunGrad = ctx.createLinearGradient(0, sunY - 100, 0, sunY + 100);
    sunGrad.addColorStop(0, '#ffe600');
    sunGrad.addColorStop(0.5, '#ff007f');
    sunGrad.addColorStop(1, '#7900ff');

    ctx.save();
    ctx.beginPath();
    ctx.arc(w / 2, sunY, 110, 0, Math.PI * 2);
    ctx.fillStyle = sunGrad;
    ctx.shadowColor = '#ff007f';
    ctx.shadowBlur = 40;
    ctx.fill();
    ctx.restore();

    // Sun horizontal cuts
    ctx.fillStyle = '#0d0221';
    for (let i = 0; i < 8; i++) {
      const cutY = sunY + i * 11;
      const cutH = 2 + i * 1.2;
      ctx.fillRect(w / 2 - 120, cutY, 240, cutH);
    }

    // Grid floor
    const horizon = h * 0.65;
    const floorGrad = ctx.createLinearGradient(0, horizon, 0, h);
    floorGrad.addColorStop(0, '#0d0221');
    floorGrad.addColorStop(1, '#05010d');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, horizon, w, h - horizon);

    // Grid lines
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 8;

    // Horizontal grid lines perspective
    for (let y = horizon; y < h; y += Math.pow((y - horizon) / 30, 1.8) + 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Perspective lines
    const perspectiveCount = 18;
    for (let i = -perspectiveCount; i <= perspectiveCount; i++) {
      ctx.beginPath();
      ctx.moveTo(w / 2, horizon);
      ctx.lineTo(w / 2 + i * 45, h);
      ctx.stroke();
    }

  } else if (type === 'cyberpunk') {
    // Cyberpunk portrait silhouette with glowing visor
    ctx.fillStyle = '#070a14';
    ctx.fillRect(0, 0, w, h);

    // Glowing cyan/magenta background atmosphere
    const bgGrad = ctx.createRadialGradient(w * 0.3, h * 0.4, 10, w * 0.3, h * 0.4, 300);
    bgGrad.addColorStop(0, 'rgba(0, 240, 255, 0.4)');
    bgGrad.addColorStop(0.6, 'rgba(255, 0, 128, 0.2)');
    bgGrad.addColorStop(1, 'rgba(7, 10, 20, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Head silhouette
    ctx.fillStyle = '#121829';
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2 - 20, 110, 140, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shoulders
    ctx.beginPath();
    ctx.moveTo(w / 2 - 220, h);
    ctx.lineTo(w / 2 - 110, h / 2 + 80);
    ctx.lineTo(w / 2 + 110, h / 2 + 80);
    ctx.lineTo(w / 2 + 220, h);
    ctx.fill();

    // Glowing Neon Visor across eyes
    ctx.save();
    ctx.fillStyle = '#00ffcc';
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 25;
    ctx.fillRect(w / 2 - 80, h / 2 - 40, 160, 32);

    // Visor text / binary overlay
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('SYS.ASCII.v2', w / 2 - 60, h / 2 - 18);
    ctx.restore();

    // Side Cyberpunk circuit lines
    ctx.strokeStyle = '#ff007f';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ff007f';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(w / 2 + 80, h / 2 - 25);
    ctx.lineTo(w / 2 + 140, h / 2 - 25);
    ctx.lineTo(w / 2 + 170, h / 2 + 40);
    ctx.stroke();

  } else if (type === 'portrait') {
    // High contrast artistic portrait
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, h);

    // Soft face glow
    const faceGrad = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 180);
    faceGrad.addColorStop(0, '#fef08a');
    faceGrad.addColorStop(0.5, '#f97316');
    faceGrad.addColorStop(0.8, '#be123c');
    faceGrad.addColorStop(1, '#111827');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 180, 0, Math.PI * 2);
    ctx.fill();

    // High contrast facial features
    ctx.fillStyle = '#030712';
    // Eyes
    ctx.beginPath();
    ctx.arc(w / 2 - 50, h / 2 - 30, 22, 0, Math.PI * 2);
    ctx.arc(w / 2 + 50, h / 2 - 30, 22, 0, Math.PI * 2);
    ctx.fill();

    // Pupils
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(w / 2 - 50, h / 2 - 30, 8, 0, Math.PI * 2);
    ctx.arc(w / 2 + 50, h / 2 - 30, 8, 0, Math.PI * 2);
    ctx.fill();

    // Smile / expression
    ctx.strokeStyle = '#030712';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 + 20, 60, 0.2, Math.PI - 0.2);
    ctx.stroke();

  } else {
    // Geometric Sacred Mandala / Aztec Wheel
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h / 2);

    const rings = 6;
    for (let r = 1; r <= rings; r++) {
      const radius = r * 32;
      const count = r * 8;
      ctx.strokeStyle = r % 2 === 0 ? '#38bdf8' : '#a855f7';
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < count; i++) {
        const angle = (i * Math.PI * 2) / count;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        ctx.fillStyle = i % 2 === 0 ? '#f43f5e' : '#eab308';
        ctx.beginPath();
        ctx.arc(x, y, 4 + (r % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  return canvas.toDataURL('image/png');
}

export const SAMPLE_IMAGES: SampleItem[] = [
  {
    id: 'synthwave',
    name: 'Neon Synthwave',
    category: 'Retro',
    generate: () => generateSampleImage('synthwave'),
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Visor',
    category: 'Sci-Fi',
    generate: () => generateSampleImage('cyberpunk'),
  },
  {
    id: 'geometric',
    name: 'Sacred Geometry',
    category: 'Pattern',
    generate: () => generateSampleImage('geometric'),
  },
  {
    id: 'portrait',
    name: 'Artistic Portrait',
    category: 'People',
    generate: () => generateSampleImage('portrait'),
  },
];
