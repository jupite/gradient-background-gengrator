'use client';

import { ColorRecommendation } from '@/lib/colorUtils';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ColorRecommendationsProps {
  recommendations: ColorRecommendation[];
  selectedColors: string[];
  onSelectRecommendation: (colors: string[]) => void;
}

export default function ColorRecommendations({ 
  recommendations, 
  selectedColors,
  onSelectRecommendation 
}: ColorRecommendationsProps) {
  const isRecommendationSelected = (recColors: string[]) => {
    if (selectedColors.length !== recColors.length) return false;
    return recColors.every(color => selectedColors.includes(color));
  };

  return (
    <div className="space-y-3">
      <h3 className="font-display font-semibold text-base text-foreground">
        推荐配色方案
      </h3>
      <div className="space-y-2">
        {recommendations.map((rec, index) => {
          const isSelected = isRecommendationSelected(rec.colors);
          return (
            <button
              key={index}
              onClick={() => onSelectRecommendation(rec.colors)}
              className={cn(
                "w-full p-3 rounded-lg border-2 transition-all text-left group",
                "hover:shadow-md hover:-translate-y-0.5",
                isSelected 
                  ? "border-primary bg-primary/5 shadow-sm" 
                  : "border-border hover:border-primary/50"
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-foreground">
                    {rec.name}
                  </span>
                  {isSelected && (
                    <Check className="w-4 h-4 text-primary" />
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {rec.colors.length}色
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                {rec.description}
              </p>
              <div className="flex gap-1.5">
                {rec.colors.map((color, colorIndex) => (
                  <div
                    key={colorIndex}
                    className="flex-1 h-8 rounded-md shadow-sm transition-transform group-hover:scale-105"
                    style={{ backgroundColor: color }}
                    title={color.toUpperCase()}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
