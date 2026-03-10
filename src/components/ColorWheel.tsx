'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { 
  hexToHsl, 
  hslToHex, 
  getColorWheelPosition, 
  getHslFromWheelPosition,
  harmonyRules,
  type HarmonyType
} from '@/lib/colorUtils';
import { cn } from '@/lib/utils';

interface ColorWheelProps {
  primaryColor: string;
  secondaryColor: string;
  onPrimaryColorChange: (color: string) => void;
  onSecondaryColorChange: (color: string) => void;
  mode: 'free' | 'recommended';
  harmonyType: HarmonyType;
  onHarmonyTypeChange: (type: HarmonyType) => void;
  recommendedColors?: string[];
  currentColors?: string[];
  className?: string;
}

const WHEEL_SIZE = 280;
const WHEEL_RADIUS = WHEEL_SIZE / 2 - 16;
const CENTER = WHEEL_SIZE / 2;

export function ColorWheel({
  primaryColor,
  secondaryColor,
  onPrimaryColorChange,
  onSecondaryColorChange,
  mode,
  harmonyType,
  onHarmonyTypeChange,
  recommendedColors = [],
  currentColors = [],
  className
}: ColorWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const monoAxisRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<'primary' | 'secondary' | null>(null);
  const [brightness, setBrightness] = useState(50);

  // 获取颜色在色轮上的位置
  const getPositionForColor = useCallback((color: string) => {
    const hsl = hexToHsl(color);
    return getColorWheelPosition(hsl.h, hsl.s, WHEEL_RADIUS);
  }, []);

  // 处理鼠标/触摸事件 - 色轮
  const handleWheelInteraction = useCallback((clientX: number, clientY: number) => {
    if (!wheelRef.current) return;

    const rect = wheelRef.current.getBoundingClientRect();
    const x = clientX - rect.left - CENTER;
    const y = clientY - rect.top - CENTER;

    const { h, s } = getHslFromWheelPosition(x, y, WHEEL_RADIUS);
    const newColor = hslToHex({ h, s, l: brightness });

    if (dragging === 'primary') {
      onPrimaryColorChange(newColor);
    } else if (dragging === 'secondary') {
      onSecondaryColorChange(newColor);
    }
  }, [dragging, brightness, onPrimaryColorChange, onSecondaryColorChange]);

  // 处理单色轴向选择
  const handleMonoAxisInteraction = useCallback((clientY: number) => {
    if (!monoAxisRef.current || harmonyType !== 'monochromatic') return;

    const rect = monoAxisRef.current.getBoundingClientRect();
    const relativeY = clientY - rect.top;
    const percentage = 1 - Math.max(0, Math.min(1, relativeY / rect.height));
    
    // 将百分比转换为亮度 (15% - 85%)
    const newLightness = Math.round(15 + percentage * 70);
    
    const baseHsl = hexToHsl(primaryColor);
    const newColor = hslToHex({ ...baseHsl, l: newLightness });
    
    onPrimaryColorChange(newColor);
  }, [harmonyType, primaryColor, onPrimaryColorChange]);

  // 鼠标事件
  const handleMouseDown = (e: React.MouseEvent, type: 'primary' | 'secondary') => {
    e.preventDefault();
    setDragging(type);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (dragging) {
      handleWheelInteraction(e.clientX, e.clientY);
    }
  }, [dragging, handleWheelInteraction]);

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  // 触摸事件
  const handleTouchStart = (e: React.TouchEvent, type: 'primary' | 'secondary') => {
    setDragging(type);
  };

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (dragging && e.touches[0]) {
      handleWheelInteraction(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, [dragging, handleWheelInteraction]);

  // 添加全局事件监听
  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('touchend', handleMouseUp);
      };
    }
  }, [dragging, handleMouseMove, handleMouseUp, handleTouchMove]);

  // 点击色轮选择颜色
  const handleWheelClick = useCallback((e: React.MouseEvent) => {
    if (dragging) return;
    
    const rect = wheelRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left - (harmonyType === 'monochromatic' && mode === 'recommended' ? 60 : CENTER);
    const y = e.clientY - rect.top - (harmonyType === 'monochromatic' && mode === 'recommended' ? 60 : CENTER);

    const radius = harmonyType === 'monochromatic' && mode === 'recommended' ? 50 : WHEEL_RADIUS;
    const { h, s } = getHslFromWheelPosition(x, y, radius);
    
    // 单色模式下只更新色相，保持当前明度
    const currentHsl = hexToHsl(primaryColor);
    const newColor = hslToHex({ 
      h, 
      s, 
      l: harmonyType === 'monochromatic' && mode === 'recommended' ? currentHsl.l : brightness 
    });

    // 根据模式决定更新哪个颜色
    if (mode === 'free') {
      // 自由模式下，点击靠近哪个选择器就更新哪个
      const primaryPos = getPositionForColor(primaryColor);
      const secondaryPos = getPositionForColor(secondaryColor);
      
      const distToPrimary = Math.sqrt(Math.pow(x - primaryPos.x, 2) + Math.pow(y - primaryPos.y, 2));
      const distToSecondary = Math.sqrt(Math.pow(x - secondaryPos.x, 2) + Math.pow(y - secondaryPos.y, 2));
      
      if (distToPrimary <= distToSecondary) {
        onPrimaryColorChange(newColor);
      } else {
        onSecondaryColorChange(newColor);
      }
    } else {
      // 推荐模式下更新主色
      onPrimaryColorChange(newColor);
    }
  }, [dragging, harmonyType, mode, brightness, primaryColor, secondaryColor, onPrimaryColorChange, onSecondaryColorChange, getPositionForColor]);

  // 点击单色轴选择明度
  const handleMonoAxisClick = (e: React.MouseEvent) => {
    handleMonoAxisInteraction(e.clientY);
  };

  const primaryPos = getPositionForColor(primaryColor);
  const secondaryPos = getPositionForColor(secondaryColor);

  // 生成推荐颜色的位置（用于显示指示器）
  const recommendedPositions = mode === 'recommended' 
    ? recommendedColors.slice(1).map(color => ({
        color,
        pos: getPositionForColor(color)
      }))
    : [];

  // 计算单色轴上的指示器位置
  const getMonoAxisPosition = () => {
    const hsl = hexToHsl(primaryColor);
    // 将亮度 (15-85) 转换为百分比位置
    return 1 - (hsl.l - 15) / 70;
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* 色轮或单色轴 */}
      <div className="relative flex justify-center">
        {harmonyType === 'monochromatic' && mode === 'recommended' ? (
          // 单色模式：显示垂直轴向选择器
          <div className="flex gap-8 items-center">
            {/* 色相选择器（小色轮） */}
            <div
              ref={wheelRef}
              className="relative rounded-full cursor-crosshair select-none"
              style={{
                width: 120,
                height: 120,
                background: `conic-gradient(
                  from 0deg,
                  hsl(0, 100%, 50%),
                  hsl(60, 100%, 50%),
                  hsl(120, 100%, 50%),
                  hsl(180, 100%, 50%),
                  hsl(240, 100%, 50%),
                  hsl(300, 100%, 50%),
                  hsl(360, 100%, 50%)
                )`
              }}
              onClick={handleWheelClick}
            >
              <div 
                className="absolute inset-2 rounded-full"
                style={{
                  background: `radial-gradient(circle, white 0%, transparent 70%)`
                }}
              />
              {/* 色相选择指示器 */}
              <div
                className="absolute w-4 h-4 rounded-full border-2 border-white shadow-md"
                style={{
                  backgroundColor: primaryColor,
                  left: 60 + primaryPos.x * 0.4,
                  top: 60 + primaryPos.y * 0.4,
                  transform: 'translate(-50%, -50%)'
                }}
              />
            </div>

            {/* 明度轴向选择器 */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">同色系明度选择</label>
              <div
                ref={monoAxisRef}
                className="relative w-16 h-[200px] rounded-lg cursor-pointer shadow-inner"
                style={{
                  background: `linear-gradient(to bottom, 
                    ${hslToHex({ ...hexToHsl(primaryColor), l: 85 })} 0%,
                    ${hslToHex({ ...hexToHsl(primaryColor), l: 50 })} 50%,
                    ${hslToHex({ ...hexToHsl(primaryColor), l: 15 })} 100%
                  )`
                }}
                onClick={handleMonoAxisClick}
              >
                {/* 明度指示器 */}
                <div
                  className="absolute left-0 right-0 h-1 bg-white shadow-md border-y border-gray-400"
                  style={{
                    top: `${getMonoAxisPosition() * 100}%`,
                    transform: 'translateY(-50%)'
                  }}
                />
                {/* 刻度标签 */}
                <div className="absolute -right-8 top-0 text-xs text-muted-foreground">亮</div>
                <div className="absolute -right-8 bottom-0 text-xs text-muted-foreground">暗</div>
              </div>
            </div>
          </div>
        ) : (
          // 普通模式：显示完整色轮
          <div
            ref={wheelRef}
            className="relative rounded-full cursor-crosshair select-none"
            style={{
              width: WHEEL_SIZE,
              height: WHEEL_SIZE,
              background: `conic-gradient(
                from 0deg,
                hsl(0, 100%, 50%),
                hsl(60, 100%, 50%),
                hsl(120, 100%, 50%),
                hsl(180, 100%, 50%),
                hsl(240, 100%, 50%),
                hsl(300, 100%, 50%),
                hsl(360, 100%, 50%)
              )`
            }}
            onClick={handleWheelClick}
          >
            {/* 饱和度遮罩 - 从中心向外逐渐饱和 */}
            <div 
              className="absolute inset-4 rounded-full"
              style={{
                background: `radial-gradient(circle, white 0%, transparent 70%)`
              }}
            />

            {/* 亮度遮罩 */}
            <div 
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: `radial-gradient(circle, transparent 30%, rgba(0,0,0,${0.5 - brightness / 200}) 100%)`
              }}
            />

            {/* 推荐颜色指示器（仅在推荐模式显示） */}
            {mode === 'recommended' && recommendedPositions.map((item, index) => (
              <div
                key={index}
                className="absolute w-4 h-4 rounded-full border-2 border-white shadow-md pointer-events-none"
                style={{
                  backgroundColor: item.color,
                  left: CENTER + item.pos.x - 8,
                  top: CENTER + item.pos.y - 8,
                  transform: 'translate(-50%, -50%)'
                }}
                title={`推荐颜色 ${index + 2}: ${item.color}`}
              />
            ))}

            {/* 主要颜色选择器 */}
            <div
              className="absolute w-8 h-8 rounded-full border-4 border-white shadow-lg cursor-grab active:cursor-grabbing z-10"
              style={{
                backgroundColor: primaryColor,
                left: CENTER + primaryPos.x,
                top: CENTER + primaryPos.y,
                transform: 'translate(-50%, -50%)',
                boxShadow: `0 0 0 2px ${primaryColor}, 0 4px 12px rgba(0,0,0,0.3)`
              }}
              onMouseDown={(e) => handleMouseDown(e, 'primary')}
              onTouchStart={(e) => handleTouchStart(e, 'primary')}
            >
              <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-medium text-foreground whitespace-nowrap">
                主色
              </span>
            </div>

            {/* 次要颜色选择器 */}
            <div
              className="absolute w-8 h-8 rounded-full border-4 border-white shadow-lg cursor-grab active:cursor-grabbing z-10"
              style={{
                backgroundColor: secondaryColor,
                left: CENTER + secondaryPos.x,
                top: CENTER + secondaryPos.y,
                transform: 'translate(-50%, -50%)',
                boxShadow: `0 0 0 2px ${secondaryColor}, 0 4px 12px rgba(0,0,0,0.3)`
              }}
              onMouseDown={(e) => handleMouseDown(e, 'secondary')}
              onTouchStart={(e) => handleTouchStart(e, 'secondary')}
            >
              <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-medium text-foreground whitespace-nowrap">
                辅色
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 亮度调节（仅在非单色模式显示） */}
      {harmonyType !== 'monochromatic' && (
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-muted-foreground">亮度</label>
            <span className="text-sm font-mono text-muted-foreground">{brightness}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="90"
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
            className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
          />
        </div>
      )}

      {/* 和谐规则选择（仅在推荐模式显示） */}
      {mode === 'recommended' && (
        <div className="space-y-3">
          <label className="text-sm font-medium text-muted-foreground">色彩和谐规则</label>
          <div className="grid grid-cols-2 gap-2">
            {harmonyRules.map((rule) => (
              <button
                key={rule.type}
                onClick={() => onHarmonyTypeChange(rule.type)}
                className={cn(
                  "p-3 text-left rounded-lg border transition-all duration-200",
                  harmonyType === rule.type
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                )}
              >
                <div className="font-medium text-sm">{rule.name}</div>
                <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {rule.description}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 当前使用的颜色（合并后的显示） */}
      <div className="space-y-3 pt-4 border-t border-border">
        <label className="text-sm font-medium text-muted-foreground">当前使用的颜色</label>
        <div className="flex flex-wrap gap-2">
          {currentColors.length > 0 ? currentColors.map((color, index) => (
            <div
              key={index}
              className={cn(
                "flex items-center gap-2 rounded-lg p-2 border-2 transition-all",
                color === primaryColor 
                  ? "border-primary bg-primary/5" 
                  : "border-transparent bg-muted"
              )}
              title={color === primaryColor ? "当前选中的主色" : `颜色 ${index + 1}`}
            >
              <div
                className="w-6 h-6 rounded-md border border-border cursor-pointer"
                style={{ backgroundColor: color }}
                onClick={() => onPrimaryColorChange(color)}
              />
              <span className="text-xs font-mono">{color.toUpperCase()}</span>
              {color === primaryColor && (
                <span className="text-xs text-primary font-medium">主</span>
              )}
            </div>
          )) : (
            <div className="flex items-center gap-2">
              <div
                className="w-10 h-10 rounded-lg border-2 border-primary shadow-sm"
                style={{ backgroundColor: primaryColor }}
              />
              <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                {primaryColor.toUpperCase()}
              </code>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
