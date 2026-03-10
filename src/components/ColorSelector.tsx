'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ColorWheel } from './ColorWheel';
import { getColorRecommendations } from '@/lib/utils';
import { Sparkles, Palette, MousePointer2 } from 'lucide-react';

interface ColorSelectorProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
}

export function ColorSelector({ colors, onColorsChange }: ColorSelectorProps) {
  const [mode, setMode] = useState<'free' | 'recommended'>('recommended');
  const [localColors, setLocalColors] = useState([colors[0] || '#5135FF', colors[1] || '#FF5828']);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const primaryColor = localColors[0];
  const secondaryColor = localColors[1];
  
  const recommendations = getColorRecommendations(primaryColor);

  useEffect(() => {
    setLocalColors([colors[0] || '#5135FF', colors[1] || '#FF5828']);
  }, [colors]);

  const debouncedOnColorsChange = useCallback((newColors: string[]) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      onColorsChange(newColors);
    }, 150);
  }, [onColorsChange]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleColorChange = useCallback((color1: string, color2: string) => {
    setLocalColors([color1, color2]);
    const newColors = [...colors];
    newColors[0] = color1;
    newColors[1] = color2;
    debouncedOnColorsChange(newColors);
  }, [colors, debouncedOnColorsChange]);

  const applyRecommendation = useCallback((color: string) => {
    setLocalColors([primaryColor, color]);
    const newColors = [...colors];
    newColors[1] = color;
    onColorsChange(newColors);
  }, [colors, primaryColor, onColorsChange]);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            <h2 className="font-display font-semibold text-lg">Color Wheel</h2>
          </div>
        </div>
        
        <div className="flex gap-2 bg-muted/30 p-1 rounded-lg">
          <Button
            variant={mode === 'recommended' ? 'default' : 'ghost'}
            onClick={() => setMode('recommended')}
            className="flex-1 gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Recommended
          </Button>
          <Button
            variant={mode === 'free' ? 'default' : 'ghost'}
            onClick={() => setMode('free')}
            className="flex-1 gap-2"
          >
            <MousePointer2 className="w-4 h-4" />
            Free Choice
          </Button>
        </div>
        
        <div className="flex justify-center py-4 bg-muted/20 rounded-xl">
          <ColorWheel
            color1={primaryColor}
            color2={secondaryColor}
            onColorChange={handleColorChange}
            mode={mode}
          />
        </div>
      </div>

      {mode === 'recommended' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="font-display font-semibold text-base">Color Combinations</h3>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Complementary</span>
                <span className="text-xs text-muted-foreground">180°</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => applyRecommendation(recommendations.complementary)}
                  className="flex-1 h-12 rounded-lg border border-border transition-all hover:ring-2 hover:ring-primary"
                  style={{ backgroundColor: recommendations.complementary }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Analogous</span>
                <span className="text-xs text-muted-foreground">±30°</span>
              </div>
              <div className="flex gap-2">
                {recommendations.analogous.map((color, i) => (
                  <button
                    key={i}
                    onClick={() => applyRecommendation(color)}
                    className="flex-1 h-12 rounded-lg border border-border transition-all hover:ring-2 hover:ring-primary"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Triadic</span>
                <span className="text-xs text-muted-foreground">±120°</span>
              </div>
              <div className="flex gap-2">
                {recommendations.triadic.map((color, i) => (
                  <button
                    key={i}
                    onClick={() => applyRecommendation(color)}
                    className="flex-1 h-12 rounded-lg border border-border transition-all hover:ring-2 hover:ring-primary"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Split Complementary</span>
                <span className="text-xs text-muted-foreground">±150°</span>
              </div>
              <div className="flex gap-2">
                {recommendations.splitComplementary.map((color, i) => (
                  <button
                    key={i}
                    onClick={() => applyRecommendation(color)}
                    className="flex-1 h-12 rounded-lg border border-border transition-all hover:ring-2 hover:ring-primary"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Monochromatic</span>
                <span className="text-xs text-muted-foreground">Brightness</span>
              </div>
              <div className="flex gap-2">
                {recommendations.monochromatic.map((color, i) => (
                  <button
                    key={i}
                    onClick={() => applyRecommendation(color)}
                    className="flex-1 h-12 rounded-lg border border-border transition-all hover:ring-2 hover:ring-primary"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}