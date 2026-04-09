'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { hexToHSL, hslToHex, getRecommendedColors, RecommendationType } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ColorWheelProps {
  selectedColors: string[];
  onColorSelect: (colors: string[]) => void;
  maxColors?: number;
}

const recommendationLabels: Record<RecommendationType, string> = {
  complementary: '互补色',
  analogous: '类似色',
  triadic: '三色组',
  splitComplementary: '分裂互补',
  tetradic: '四色组',
  monochromatic: '单色',
};

export default function ColorWheel({ selectedColors, onColorSelect, maxColors = 8 }: ColorWheelProps) {
  const [mode, setMode] = useState<'free' | 'recommended'>('free');
  const [selectedBaseColor, setSelectedBaseColor] = useState('#5135FF');
  const [recommendationType, setRecommendationType] = useState<RecommendationType>('analogous');
  const [selectedHSL, setSelectedHSL] = useState({ h: 250, s: 1, l: 0.6 });

  const getPositionFromHSL = (hsl: { h: number; s: number; l: number }) => {
    const angle = ((hsl.h - 90 + 360) % 360) * (Math.PI / 180);
    const radius = 50;
    const distance = hsl.s * radius;
    const x = 50 + distance * Math.cos(angle);
    const y = 50 + distance * Math.sin(angle);
    return { x, y };
  };

  const recommendedColors = useMemo(() => {
    if (mode === 'recommended') {
      return getRecommendedColors(selectedBaseColor, recommendationType).slice(0, maxColors);
    }
    return [];
  }, [mode, selectedBaseColor, recommendationType, maxColors]);

  const recommendedColorPositions = useMemo(() => {
    if (mode !== 'recommended') return [];
    return recommendedColors.map((color, index) => ({
      color,
      position: getPositionFromHSL(hexToHSL(color)),
      isBase: index === 0,
    }));
  }, [mode, recommendedColors]);

  const handleWheelClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const x = e.clientX - rect.left - centerX;
    const y = e.clientY - rect.top - centerY;
    
    const angle = Math.atan2(y, x) * (180 / Math.PI) + 90;
    const hue = angle < 0 ? angle + 360 : angle;
    const distance = Math.sqrt(x * x + y * y);
    const radius = Math.min(centerX, centerY);
    const saturation = Math.min(distance / radius, 1);
    
    const newHSL = { h: hue, s: saturation, l: 0.6 };
    const newColor = hslToHex(newHSL);
    
    setSelectedHSL(newHSL);
    setSelectedBaseColor(newColor);
    
    if (mode === 'free') {
      if (selectedColors.length < maxColors) {
        onColorSelect([...selectedColors, newColor]);
      } else {
        const newColors = [...selectedColors];
        newColors[newColors.length - 1] = newColor;
        onColorSelect(newColors);
      }
    } else {
      const recommended = getRecommendedColors(newColor, recommendationType).slice(0, maxColors);
      onColorSelect(recommended);
    }
  }, [mode, selectedColors, maxColors, recommendationType, onColorSelect]);

  const handleBaseColorChange = (color: string) => {
    setSelectedBaseColor(color);
    setSelectedHSL(hexToHSL(color));
    if (mode === 'recommended') {
      const recommended = getRecommendedColors(color, recommendationType).slice(0, maxColors);
      onColorSelect(recommended);
    }
  };

  const handleRecommendationTypeChange = (type: RecommendationType) => {
    setRecommendationType(type);
    const recommended = getRecommendedColors(selectedBaseColor, type).slice(0, maxColors);
    onColorSelect(recommended);
  };

  const indicatorPosition = getPositionFromHSL(selectedHSL);

  return (
    <div className="space-y-6">
      <div className="flex gap-2 mb-4">
        <Button
          variant={mode === 'free' ? 'default' : 'outline'}
          onClick={() => setMode('free')}
          className="flex-1"
        >
          自由选择
        </Button>
        <Button
          variant={mode === 'recommended' ? 'default' : 'outline'}
          onClick={() => setMode('recommended')}
          className="flex-1"
        >
          推荐组合
        </Button>
      </div>

      {mode === 'recommended' && (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium whitespace-nowrap">基准颜色:</span>
            <Input
              type="color"
              value={selectedBaseColor}
              onChange={(e) => handleBaseColorChange(e.target.value)}
              className="w-16 h-10 p-1 cursor-pointer"
            />
            <Input
              type="text"
              value={selectedBaseColor.toUpperCase()}
              onChange={(e) => handleBaseColorChange(e.target.value)}
              className="font-mono text-sm w-28"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(recommendationLabels) as RecommendationType[]).map((type) => (
              <Button
                key={type}
                variant={recommendationType === type ? 'default' : 'outline'}
                onClick={() => handleRecommendationTypeChange(type)}
                className="text-xs h-9"
                size="sm"
              >
                {recommendationLabels[type]}
              </Button>
            ))}
          </div>
          
          <div className="flex flex-wrap gap-2 mt-3">
            {recommendedColors.map((color, idx) => (
              <div
                key={idx}
                className="flex items-center gap-1.5 px-2 py-1 rounded-md border bg-muted/50"
              >
                <div
                  className="w-4 h-4 rounded-full border border-white/50"
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs font-mono">{color.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-center">
        <div
          onClick={handleWheelClick}
          className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full cursor-pointer border-4 border-muted-foreground/20 hover:border-primary/50 transition-colors overflow-hidden"
          style={{
            background: `conic-gradient(
              red,
              #ff8000,
              yellow,
              #80ff00,
              lime,
              #00ff80,
              cyan,
              #0080ff,
              blue,
              #8000ff,
              magenta,
              #ff0080,
              red
            )`,
          }}
        >
          <div
            className="absolute inset-4 rounded-full"
            style={{
              background: `radial-gradient(circle, white, transparent 70%)`,
            }}
          />
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              boxShadow: 'inset 0 0 60px rgba(0,0,0,0.1)',
            }}
          />
          
          {mode === 'free' && (
            <div
              className="absolute w-6 h-6 rounded-full border-4 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 transition-all duration-150 z-10"
              style={{
                backgroundColor: selectedBaseColor,
                left: `${indicatorPosition.x}%`,
                top: `${indicatorPosition.y}%`,
              }}
            />
          )}
          
          {mode === 'recommended' && recommendedColorPositions.map((item, idx) => (
            <div
              key={idx}
              className="absolute rounded-full border-2 border-white shadow-md transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200"
              style={{
                width: item.isBase ? '28px' : '18px',
                height: item.isBase ? '28px' : '18px',
                backgroundColor: item.color,
                left: `${item.position.x}%`,
                top: `${item.position.y}%`,
                zIndex: item.isBase ? 10 : 5,
                borderWidth: item.isBase ? '4px' : '2px',
              }}
            />
          ))}
        </div>
      </div>

      <div className="text-center text-xs text-muted-foreground">
        点击色轮选择颜色
        {mode === 'recommended' && (
          <span>
            {' '}— 大圆点表示基准色，小圆点显示推荐色彩的位置
          </span>
        )}
      </div>
    </div>
  );
}