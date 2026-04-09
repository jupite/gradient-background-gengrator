'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useGradientGenerator } from '@/hooks/useGradientGenerator';
import { colorPresets } from '@/lib/constants';
import { colorToParam } from '@/lib/utils';
import { getAllColorRecommendations, ColorRecommendation } from '@/lib/colorUtils';
import { Download, RefreshCw, Palette, Sparkles, Layers, Code, Zap, Wand2, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import ColorWheel from '@/components/ColorWheel';
import ColorRecommendations from '@/components/ColorRecommendations';

type SelectionMode = 'free' | 'recommend';

export default function GradientGenerator() {
  const {
    colors,
    setColors,
    width,
    setWidth,
    height,
    setHeight,
    svgContent,
    isGenerating,
    generateGradient,
    downloadGradient
  } = useGradientGenerator();

  const [selectionMode, setSelectionMode] = useState<SelectionMode>('free');
  const [baseColor, setBaseColor] = useState('#3498db');
  const [recommendations, setRecommendations] = useState<ColorRecommendation[]>([]);
  const [apiLinkCopied, setApiLinkCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    generateGradient();
  }, [generateGradient]);

  useEffect(() => {
    if (selectionMode === 'recommend') {
      const recs = getAllColorRecommendations(baseColor);
      setRecommendations(recs);
    }
  }, [baseColor, selectionMode]);

  const handleColorSelect = (color: string) => {
    if (selectionMode === 'recommend') {
      setBaseColor(color);
    } else {
      if (colors.length < 8) {
        setColors([...colors, color]);
      }
    }
  };

  const handleColorRemove = (index: number) => {
    if (colors.length > 1) {
      const newColors = colors.filter((_, i) => i !== index);
      setColors(newColors);
    }
  };

  const handleClearColors = () => {
    setColors([]);
  };

  const applyPreset = (preset: typeof colorPresets[0]) => {
    setColors(preset.colors);
  };

  const handleSelectRecommendation = (recColors: string[]) => {
    setColors(recColors);
  };

  const handleBaseColorChange = (color: string) => {
    setBaseColor(color);
  };

  const generateApiLink = () => {
    if (!mounted) return '';
    const baseUrl = typeof window !== 'undefined'
      ? `${window.location.origin}/api`
      : '/api';
    const params = new URLSearchParams();
    colors.forEach(color => params.append('colors', colorToParam(color)));
    params.append('width', width.toString());
    params.append('height', height.toString());
    return `${baseUrl}?${params.toString()}`;
  };

  const copyApiLink = async () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        const apiLink = generateApiLink();
        await navigator.clipboard.writeText(apiLink);
        setApiLinkCopied(true);
        setTimeout(() => setApiLinkCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy API link:', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 sm:py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-12">
        
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-2 animate-fade-in">
            <Palette className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-foreground tracking-tight">
            Gradient Generator
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground font-sans max-w-2xl mx-auto leading-relaxed">
            Create stunning, randomized SVG gradients for your next project. 
            <span className="text-primary font-medium ml-1">Simple, fast, and open source.</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-card rounded-2xl shadow-sm border border-border p-1.5 sm:p-2">
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-muted/30 flex items-center justify-center border border-border/50">
                {svgContent ? (
                  <div 
                    dangerouslySetInnerHTML={{ __html: svgContent }}
                    className="w-full h-full transform transition-transform duration-500 hover:scale-[1.01] [&>svg]:w-full [&>svg]:h-full"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-muted border-t-primary"></div>
                    <span className="text-sm font-medium font-display">Generating...</span>
                  </div>
                )}
                
                <div className="absolute top-4 right-4 flex gap-2">
                  <Button 
                    onClick={generateGradient} 
                    disabled={isGenerating}
                    size="sm"
                    className="bg-white/90 dark:bg-black/80 hover:bg-white dark:hover:bg-black text-foreground shadow-sm backdrop-blur-sm border border-black/5 dark:border-white/10"
                  >
                    <RefreshCw className={cn("w-4 h-4 mr-2", isGenerating && "animate-spin")} />
                    Regenerate
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
               <Button 
                onClick={downloadGradient} 
                disabled={!svgContent}
                className="flex-1 h-12 text-base font-medium shadow-md hover:shadow-lg transition-all"
              >
                <Download className="w-5 h-5 mr-2" />
                Download SVG
              </Button>
              <Button 
                variant="outline"
                className="flex-1 h-12 text-base font-medium border-2 hover:bg-muted/50"
                onClick={copyApiLink}
              >
                 <Code className="w-5 h-5 mr-2" />
                 {apiLinkCopied ? 'Link Copied!' : 'Copy API Link'}
              </Button>
            </div>

            <div className="bg-muted/30 rounded-xl border border-border p-6 space-y-4">
              <div className="flex items-center gap-2 font-display text-lg font-semibold">
                <Zap className="w-5 h-5 text-chart-2" />
                <span>Developer API</span>
              </div>
              <div className="bg-card border border-border rounded-lg p-4 font-mono text-xs sm:text-sm text-muted-foreground break-all shadow-sm">
                {generateApiLink() || 'Loading...'}
              </div>
               <div className="flex gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                    <span>Hex colors required</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-chart-2"></div>
                    <span>Auto-optimized</span>
                  </div>
                </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-8">
            
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border">
                 <Layers className="w-5 h-5 text-primary" />
                 <h2 className="font-display font-semibold text-lg">Dimensions</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Width</label>
                  <div className="relative">
                    <Input
                      type="number"
                      value={width}
                      onChange={(e) => setWidth(Number(e.target.value))}
                      className="font-mono"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-muted-foreground">px</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Height</label>
                  <div className="relative">
                    <Input
                      type="number"
                      value={height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      className="font-mono"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-muted-foreground">px</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-primary" />
                  <h2 className="font-display font-semibold text-lg">Colors</h2>
                </div>
                <span className="text-xs font-mono bg-muted px-2 py-1 rounded-md text-muted-foreground">
                  {colors.length}/8
                </span>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => setSelectionMode('free')}
                  variant={selectionMode === 'free' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1"
                >
                  <Target className="w-4 h-4 mr-2" />
                  自由选择
                </Button>
                <Button
                  onClick={() => setSelectionMode('recommend')}
                  variant={selectionMode === 'recommend' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1"
                >
                  <Wand2 className="w-4 h-4 mr-2" />
                  推荐选择
                </Button>
              </div>

              <div className="flex justify-center py-4">
                <ColorWheel
                  selectedColors={colors}
                  onColorSelect={handleColorSelect}
                  onColorRemove={handleColorRemove}
                  mode={selectionMode}
                  baseColor={selectionMode === 'recommend' ? baseColor : undefined}
                />
              </div>

              {selectionMode === 'free' && colors.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-muted-foreground">
                      已选颜色
                    </label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearColors}
                      className="text-xs text-muted-foreground hover:text-destructive"
                    >
                      清空全部
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color, index) => (
                      <div
                        key={index}
                        className="group relative flex items-center gap-2 bg-card border border-border rounded-lg p-2 hover:border-primary transition-colors"
                      >
                        <div
                          className="w-8 h-8 rounded-md shadow-sm"
                          style={{ backgroundColor: color }}
                        />
                        <span className="text-xs font-mono text-muted-foreground">
                          {color.toUpperCase()}
                        </span>
                        <button
                          onClick={() => handleColorRemove(index)}
                          className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectionMode === 'recommend' && colors.length > 0 && (
                <div className="space-y-3">
                  <label className="text-sm font-medium text-muted-foreground">
                    当前配色方案
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 bg-card border border-border rounded-lg p-2"
                      >
                        <div
                          className="w-8 h-8 rounded-md shadow-sm"
                          style={{ backgroundColor: color }}
                        />
                        <span className="text-xs font-mono text-muted-foreground">
                          {color.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectionMode === 'recommend' && (
                <div className="space-y-3">
                  <label className="text-sm font-medium text-muted-foreground">
                    选择基础颜色
                  </label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="color"
                      value={baseColor}
                      onChange={(e) => handleBaseColorChange(e.target.value)}
                      className="w-12 h-12 p-1 rounded-xl cursor-pointer border-2 hover:border-primary transition-colors"
                    />
                    <Input
                      type="text"
                      value={baseColor.toUpperCase()}
                      onChange={(e) => handleBaseColorChange(e.target.value)}
                      className="font-mono text-sm tracking-wider uppercase"
                    />
                  </div>
                  
                  <ColorRecommendations
                    recommendations={recommendations}
                    selectedColors={colors}
                    onSelectRecommendation={handleSelectRecommendation}
                  />
                </div>
              )}
            </div>

             <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border">
                 <Sparkles className="w-5 h-5 text-primary" />
                 <h2 className="font-display font-semibold text-lg">Presets</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {colorPresets.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => applyPreset(preset)}
                    className="group relative overflow-hidden rounded-lg aspect-[3/2] border border-border shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
                  >
                    <div 
                      className="absolute inset-0" 
                      style={{ background: `linear-gradient(135deg, ${preset.colors.join(', ')})` }}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/50 to-transparent">
                      <span className="text-xs font-medium text-white drop-shadow-sm">
                        {preset.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
