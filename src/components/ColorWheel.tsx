'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { hexToHsl, hslToHex, positionToHsl, hslToPosition } from '@/lib/colorUtils';

interface ColorWheelProps {
  selectedColors: string[];
  onColorSelect: (color: string) => void;
  onColorRemove: (index: number) => void;
  mode: 'free' | 'recommend';
  baseColor?: string;
}

export default function ColorWheel({ 
  selectedColors, 
  onColorSelect, 
  onColorRemove,
  mode,
  baseColor
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredColorIndex, setHoveredColorIndex] = useState<number | null>(null);
  const size = 280;
  const radius = size / 2;

  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, size, size);

    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - radius;
        const dy = y - radius;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= radius) {
          let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
          if (angle < 0) angle += 360;
          
          const h = angle;
          const s = Math.min((distance / radius) * 100, 100);
          const l = 50;

          const hsl = { h, s, l };
          const rgb = hslToRgb(hsl.h, hsl.s, hsl.l);
          
          const index = (y * size + x) * 4;
          data[index] = rgb.r;
          data[index + 1] = rgb.g;
          data[index + 2] = rgb.b;
          data[index + 3] = 255;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    const gradient = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0.3)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(radius, radius, radius, 0, Math.PI * 2);
    ctx.fill();
  }, [radius, size]);

  useEffect(() => {
    drawColorWheel();
  }, [drawColorWheel]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const dx = x - radius;
    const dy = y - radius;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance <= radius) {
      const hsl = positionToHsl(x, y, radius);
      const hex = hslToHex(hsl.h, hsl.s, hsl.l);
      onColorSelect(hex);
    }
  };

  const handleMouseDown = () => {
    setIsDragging(true);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    handleCanvasClick(e);
  };

  const getColorPosition = (hex: string) => {
    const hsl = hexToHsl(hex);
    return hslToPosition(hsl.h, hsl.s, hsl.l, radius);
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="rounded-full cursor-crosshair shadow-lg border-4 border-background"
        onClick={handleCanvasClick}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseUp}
      />
      
      {mode === 'free' && selectedColors.map((color, index) => {
        const pos = getColorPosition(color);
        return (
          <div
            key={`selected-${index}`}
            className="absolute w-6 h-6 rounded-full border-3 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-125"
            style={{
              left: pos.x,
              top: pos.y,
              backgroundColor: color,
              zIndex: 20
            }}
            onMouseEnter={() => setHoveredColorIndex(index)}
            onMouseLeave={() => setHoveredColorIndex(null)}
            onClick={(e) => {
              e.stopPropagation();
              onColorRemove(index);
            }}
            title="点击删除"
          />
        );
      })}

      {mode === 'recommend' && baseColor && (() => {
        const pos = getColorPosition(baseColor);
        return (
          <div
            key="base-color"
            className="absolute w-7 h-7 rounded-full border-4 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-125 ring-2 ring-primary ring-offset-2 ring-offset-background"
            style={{
              left: pos.x,
              top: pos.y,
              backgroundColor: baseColor,
              zIndex: 20
            }}
            title="基础颜色 - 点击色轮更改"
          />
        );
      })()}

      {hoveredColorIndex !== null && mode === 'free' && (
        <div 
          className="absolute bg-popover text-popover-foreground text-xs px-2 py-1 rounded shadow-lg pointer-events-none z-30"
          style={{
            left: '50%',
            top: '-30px',
            transform: 'translateX(-50%)'
          }}
        >
          点击删除此颜色
        </div>
      )}
    </div>
  );
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h /= 360;
  s /= 100;
  l /= 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}
