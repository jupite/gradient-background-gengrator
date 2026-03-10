'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { hexToHsl, hslToHex, getAngleFromPosition, getPositionFromAngle, getDistanceFromCenter, getBestRecommendation } from '@/lib/utils';

interface ColorWheelProps {
  color1: string;
  color2: string;
  onColorChange: (color1: string, color2: string) => void;
  mode: 'free' | 'recommended';
}

const WHEEL_SIZE = 280;
const HANDLE_RADIUS = 14;

export function ColorWheel({ color1, color2, onColorChange, mode }: ColorWheelProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [activeHandle, setActiveHandle] = useState<1 | 2 | null>(null);

  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);

  const center = useMemo(() => ({ x: WHEEL_SIZE / 2, y: WHEEL_SIZE / 2 }), []);
  const wheelRadius = (WHEEL_SIZE / 2) - 10;

  const pos1 = getPositionFromAngle(hsl1.h, (hsl1.s / 100) * wheelRadius, center);
  const pos2 = getPositionFromAngle(hsl2.h, (hsl2.s / 100) * wheelRadius, center);

  const getColorFromEvent = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!svgRef.current) return null;

    const rect = svgRef.current.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const angle = getAngleFromPosition(x, y, center);
    const distance = Math.min(getDistanceFromCenter(x, y, center), wheelRadius);
    const saturation = (distance / wheelRadius) * 100;

    return { h: angle, s: saturation };
  }, [center, wheelRadius]);

  const handleMouseDown = (handle: 1 | 2) => (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    if (mode === 'recommended' && handle === 2) {
      return;
    }
    setActiveHandle(handle);
  };

  const handleMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!activeHandle) return;

    const colorData = getColorFromEvent(e);
    if (!colorData) return;

    if (activeHandle === 1) {
      const newColor1 = hslToHex({ ...hsl1, h: colorData.h, s: colorData.s });
      if (mode === 'recommended') {
        const newColor2 = getBestRecommendation(newColor1);
        onColorChange(newColor1, newColor2);
      } else {
        onColorChange(newColor1, color2);
      }
    } else {
      if (mode === 'free') {
        const newColor2 = hslToHex({ ...hsl2, h: colorData.h, s: colorData.s });
        onColorChange(color1, newColor2);
      }
    }
  }, [activeHandle, getColorFromEvent, hsl1, hsl2, color1, color2, mode, onColorChange]);

  const handleUp = useCallback(() => {
    setActiveHandle(null);
  }, []);

  useEffect(() => {
    const handleWindowMouseMove = (e: MouseEvent) => handleMove(e as unknown as React.MouseEvent);
    const handleWindowTouchMove = (e: TouchEvent) => handleMove(e as unknown as React.TouchEvent);
    const handleWindowMouseUp = () => handleUp();
    const handleWindowTouchEnd = () => handleUp();

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
    window.addEventListener('touchmove', handleWindowTouchMove);
    window.addEventListener('touchend', handleWindowTouchEnd);
    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
      window.removeEventListener('touchmove', handleWindowTouchMove);
      window.removeEventListener('touchend', handleWindowTouchEnd);
    };
  }, [handleMove, handleUp]);

  const handleWheelClick = (e: React.MouseEvent) => {
    if (mode === 'recommended') {
      const colorData = getColorFromEvent(e);
      if (!colorData) return;
      const newColor1 = hslToHex({ ...hsl1, h: colorData.h, s: colorData.s });
      const newColor2 = getBestRecommendation(newColor1);
      onColorChange(newColor1, newColor2);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative select-none">
        <svg
          ref={svgRef}
          width={WHEEL_SIZE}
          height={WHEEL_SIZE}
          className="cursor-crosshair"
          onClick={handleWheelClick}
        >
          <defs>
            <radialGradient id="saturation-gradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="white" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
          </defs>
          
          {Array.from({ length: 360 }, (_, i) => {
            const color = hslToHex({ h: i, s: 100, l: 50 });
            return (
              <line
                key={i}
                x1={center.x}
                y1={center.y}
                x2={getPositionFromAngle(i, wheelRadius, center).x}
                y2={getPositionFromAngle(i, wheelRadius, center).y}
                stroke={color}
                strokeWidth="2"
              />
            );
          })}
          
          <circle cx={center.x} cy={center.y} r={wheelRadius} fill="url(#saturation-gradient)" />
          <circle cx={center.x} cy={center.y} r={wheelRadius} fill="none" stroke="#e5e7eb" strokeWidth="2" />
          
          <g
            onMouseDown={handleMouseDown(1)}
            onTouchStart={handleMouseDown(1)}
            style={{ cursor: 'grab' }}
          >
            <circle
              cx={pos1.x}
              cy={pos1.y}
              r={HANDLE_RADIUS + 4}
              fill="white"
              stroke="#374151"
              strokeWidth="2"
              className="shadow-md"
            />
            <circle cx={pos1.x} cy={pos1.y} r={HANDLE_RADIUS} fill={color1} />
            <circle cx={pos1.x} cy={pos1.y} r={HANDLE_RADIUS - 4} fill="none" stroke="white" strokeWidth="2" />
            <text x={pos1.x} y={pos1.y + 4} textAnchor="middle" fontSize="10" fontWeight="bold" fill="white" style={{ textShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
              1
            </text>
          </g>
          
          {mode === 'free' && (
            <g
              onMouseDown={handleMouseDown(2)}
              onTouchStart={handleMouseDown(2)}
              style={{ cursor: 'grab' }}
            >
              <circle
                cx={pos2.x}
                cy={pos2.y}
                r={HANDLE_RADIUS + 4}
                fill="white"
                stroke="#374151"
                strokeWidth="2"
                className="shadow-md"
              />
              <circle cx={pos2.x} cy={pos2.y} r={HANDLE_RADIUS} fill={color2} />
              <circle cx={pos2.x} cy={pos2.y} r={HANDLE_RADIUS - 4} fill="none" stroke="white" strokeWidth="2" />
              <text x={pos2.x} y={pos2.y + 4} textAnchor="middle" fontSize="10" fontWeight="bold" fill="white" style={{ textShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
                2
              </text>
            </g>
          )}
          
          {mode === 'recommended' && (
            <g style={{ pointerEvents: 'none' }}>
              <circle
                cx={pos2.x}
                cy={pos2.y}
                r={HANDLE_RADIUS + 4}
                fill="white"
                stroke="#374151"
                strokeWidth="2"
                strokeDasharray="4 2"
                className="shadow-md opacity-70"
              />
              <circle cx={pos2.x} cy={pos2.y} r={HANDLE_RADIUS} fill={color2} />
              <circle cx={pos2.x} cy={pos2.y} r={HANDLE_RADIUS - 4} fill="none" stroke="white" strokeWidth="2" />
              <text x={pos2.x} y={pos2.y + 4} textAnchor="middle" fontSize="10" fontWeight="bold" fill="white" style={{ textShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
                2
              </text>
            </g>
          )}
        </svg>
      </div>
      
      <div className="flex items-center gap-6 w-full justify-center">
        <div className="flex flex-col items-center gap-2">
          <div 
            className="w-16 h-16 rounded-xl border-2 border-border shadow-sm"
            style={{ backgroundColor: color1 }}
          />
          <span className="font-mono text-sm text-muted-foreground">{color1.toUpperCase()}</span>
          <span className="text-xs font-semibold text-primary">Primary</span>
        </div>
        
        <div className="flex flex-col items-center gap-2">
          <div 
            className="w-16 h-16 rounded-xl border-2 border-border shadow-sm"
            style={{ backgroundColor: color2 }}
          />
          <span className="font-mono text-sm text-muted-foreground">{color2.toUpperCase()}</span>
          <span className="text-xs font-semibold text-chart-2">{mode === 'recommended' ? 'Recommended' : 'Secondary'}</span>
        </div>
      </div>
      
      <div className="w-full px-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-muted-foreground">Brightness</span>
          <span className="text-xs font-mono text-muted-foreground">{hsl1.l}%</span>
        </div>
        <input
          type="range"
          min="10"
          max="90"
          value={hsl1.l}
          onChange={(e) => {
            const newLightness = Number(e.target.value);
            const newColor1 = hslToHex({ ...hsl1, l: newLightness });
            if (mode === 'recommended') {
              const hsl2New = hexToHsl(color2);
              const newColor2 = hslToHex({ ...hsl2New, l: newLightness });
              onColorChange(newColor1, newColor2);
            } else {
              onColorChange(newColor1, color2);
            }
          }}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
        />
      </div>
    </div>
  );
}