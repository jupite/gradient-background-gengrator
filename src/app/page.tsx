'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useGradientGenerator } from '@/hooks/useGradientGenerator';
import { colorPresets } from '@/lib/constants';
import { colorToParam } from '@/lib/utils';
import { ColorWheel } from '@/components/ColorWheel';
import { 
  generateHarmonyColors, 
  getSmartColorRecommendation,
  type HarmonyType 
} from '@/lib/colorUtils';
import { 
  Download, 
  RefreshCw, 
  Palette, 
  Sparkles, 
  Layers, 
  Code, 
  Zap,
  Wand2,
  MousePointer2
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SelectionMode = 'free' | 'recommended';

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

  const [mode, setMode] = useState<SelectionMode>('free');
  const [primaryColor, setPrimaryColor] = useState(colors[0] || '#5135FF');
  const [secondaryColor, setSecondaryColor] = useState(colors[1] || '#FF5828');
  const [harmonyType, setHarmonyType] = useState<HarmonyType>('complementary');
  const [recommendedColors, setRecommendedColors] = useState<string[]>([]);
  const [apiLinkCopied, setApiLinkCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    generateGradient();
  }, [generateGradient]);

  // 当颜色变化时更新渐变
  useEffect(() => {
    if (mode === 'recommended') {
      // 推荐模式下，基于主色生成推荐颜色
      const harmony = generateHarmonyColors(primaryColor, harmonyType);
      setRecommendedColors(harmony);
      
      // 更新次要颜色为推荐的第二个颜色
      if (harmony.length > 1) {
        setSecondaryColor(harmony[1]);
      }
      
      // 更新所有颜色用于渐变生成
      setColors(harmony.slice(0, 4));
    } else {
      // 自由模式下，使用选中的两种颜色
      setColors([primaryColor, secondaryColor]);
    }
  }, [primaryColor, secondaryColor, mode, harmonyType, setColors]);

  // 处理主色变化
  const handlePrimaryColorChange = (color: string) => {
    setPrimaryColor(color);
    if (mode === 'recommended') {
      // 在推荐模式下，自动更新推荐颜色
      const harmony = generateHarmonyColors(color, harmonyType);
      setRecommendedColors(harmony);
    }
  };

  // 应用智能推荐
  const applySmartRecommendation = () => {
    const recommendation = getSmartColorRecommendation(primaryColor);
    setHarmonyType(recommendation.harmonyType);
    setRecommendedColors(recommendation.colors);
    setSecondaryColor(recommendation.colors[1]);
    setColors(recommendation.colors);
  };

  const applyPreset = (preset: typeof colorPresets[0]) => {
    setColors(preset.colors);
    if (preset.colors.length >= 2) {
      setPrimaryColor(preset.colors[0]);
      setSecondaryColor(preset.colors[1]);
    }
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
        
        {/* Hero Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-2 animate-fade-in">
            <Palette className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-foreground tracking-tight">
            Gradient Generator
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground font-sans max-w-2xl mx-auto leading-relaxed">
            使用色轮选择颜色，创建令人惊叹的渐变背景。
            <span className="text-primary font-medium ml-1">自由选择或智能推荐。</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Preview */}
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
                    className="bg-white hover:bg-white/90 text-gray-900 shadow-md backdrop-blur-sm border border-gray-200"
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

            {/* API Section */}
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

          {/* Right Column: Controls */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Dimensions */}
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

            {/* Color Selection with Color Wheel */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-primary" />
                  <h2 className="font-display font-semibold text-lg">Color Selection</h2>
                </div>
              </div>

              {/* Mode Selection */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-muted rounded-lg">
                <button
                  onClick={() => setMode('free')}
                  className={cn(
                    "flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all",
                    mode === 'free'
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <MousePointer2 className="w-4 h-4" />
                  自由选择
                </button>
                <button
                  onClick={() => setMode('recommended')}
                  className={cn(
                    "flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all",
                    mode === 'recommended'
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Wand2 className="w-4 h-4" />
                  推荐选择
                </button>
              </div>

              {/* Color Wheel */}
              <ColorWheel
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                onPrimaryColorChange={handlePrimaryColorChange}
                onSecondaryColorChange={setSecondaryColor}
                mode={mode}
                harmonyType={harmonyType}
                onHarmonyTypeChange={setHarmonyType}
                recommendedColors={recommendedColors}
                currentColors={colors}
              />

              {/* Smart Recommendation Button */}
              {mode === 'recommended' && (
                <Button
                  variant="outline"
                  onClick={applySmartRecommendation}
                  className="w-full border-dashed border-2 hover:border-primary hover:bg-primary/5"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  智能推荐最佳组合
                </Button>
              )}
            </div>

            {/* Presets */}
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
