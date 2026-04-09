export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'split-complementary' | 'tetradic' | 'monochromatic';

export interface ColorRecommendation {
  type: HarmonyType;
  name: string;
  description: string;
  colors: string[];
}

export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      }
    : { r: 0, g: 0, b: 0 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

export function hslToRgb(h: number, s: number, l: number): RGB {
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

export function hexToHsl(hex: string): HSL {
  const rgb = hexToRgb(hex);
  return rgbToHsl(rgb.r, rgb.g, rgb.b);
}

export function hslToHex(h: number, s: number, l: number): string {
  const rgb = hslToRgb(h, s, l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

export function generateComplementaryColors(baseHex: string): string[] {
  const hsl = hexToHsl(baseHex);
  const complement = (hsl.h + 180) % 360;
  return [
    baseHex,
    hslToHex(complement, hsl.s, hsl.l)
  ];
}

export function generateAnalogousColors(baseHex: string): string[] {
  const hsl = hexToHsl(baseHex);
  return [
    hslToHex((hsl.h - 30 + 360) % 360, hsl.s, hsl.l),
    baseHex,
    hslToHex((hsl.h + 30) % 360, hsl.s, hsl.l)
  ];
}

export function generateTriadicColors(baseHex: string): string[] {
  const hsl = hexToHsl(baseHex);
  return [
    baseHex,
    hslToHex((hsl.h + 120) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 240) % 360, hsl.s, hsl.l)
  ];
}

export function generateSplitComplementaryColors(baseHex: string): string[] {
  const hsl = hexToHsl(baseHex);
  const complement = (hsl.h + 180) % 360;
  return [
    baseHex,
    hslToHex((complement - 30 + 360) % 360, hsl.s, hsl.l),
    hslToHex((complement + 30) % 360, hsl.s, hsl.l)
  ];
}

export function generateTetradicColors(baseHex: string): string[] {
  const hsl = hexToHsl(baseHex);
  return [
    baseHex,
    hslToHex((hsl.h + 90) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 270) % 360, hsl.s, hsl.l)
  ];
}

export function generateMonochromaticColors(baseHex: string): string[] {
  const hsl = hexToHsl(baseHex);
  return [
    hslToHex(hsl.h, hsl.s, Math.max(hsl.l - 30, 10)),
    hslToHex(hsl.h, hsl.s, Math.max(hsl.l - 15, 20)),
    baseHex,
    hslToHex(hsl.h, hsl.s, Math.min(hsl.l + 15, 80)),
    hslToHex(hsl.h, hsl.s, Math.min(hsl.l + 30, 90))
  ];
}

export function getAllColorRecommendations(baseHex: string): ColorRecommendation[] {
  return [
    {
      type: 'complementary',
      name: '互补色',
      description: '高对比度，充满活力',
      colors: generateComplementaryColors(baseHex)
    },
    {
      type: 'analogous',
      name: '近似色',
      description: '自然和谐，视觉舒适',
      colors: generateAnalogousColors(baseHex)
    },
    {
      type: 'triadic',
      name: '三元色',
      description: '生动活泼，平衡丰富',
      colors: generateTriadicColors(baseHex)
    },
    {
      type: 'split-complementary',
      name: '分裂互补色',
      description: '对比强烈但不刺眼',
      colors: generateSplitComplementaryColors(baseHex)
    },
    {
      type: 'tetradic',
      name: '四元色',
      description: '丰富多样，富有表现力',
      colors: generateTetradicColors(baseHex)
    },
    {
      type: 'monochromatic',
      name: '单色系',
      description: '统一优雅，简约精致',
      colors: generateMonochromaticColors(baseHex)
    }
  ];
}

export function hslToPosition(h: number, s: number, l: number, radius: number): { x: number; y: number } {
  const angle = (h - 90) * Math.PI / 180;
  const r = (s / 100) * radius;
  const x = radius + r * Math.cos(angle);
  const y = radius + r * Math.sin(angle);
  return { x, y };
}

export function positionToHsl(x: number, y: number, radius: number): HSL {
  const dx = x - radius;
  const dy = y - radius;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
  if (angle < 0) angle += 360;
  
  const h = angle;
  const s = Math.min((distance / radius) * 100, 100);
  const l = 50;
  
  return { h, s, l };
}
