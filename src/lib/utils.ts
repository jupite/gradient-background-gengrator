import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function colorToParam(color: string): string {
  if (color.startsWith('#')) {
    return 'hex_' + color.slice(1);
  }
  return color;
}

export function paramToColor(param: string): string {
  if (param.startsWith('hex_')) {
    return '#' + param.slice(4);
  }
  return param;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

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
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

export interface ColorRecommendations {
  complementary: string;
  analogous: [string, string];
  triadic: [string, string];
  splitComplementary: [string, string];
  monochromatic: [string, string];
}

export function getColorRecommendations(hex: string): ColorRecommendations {
  const hsl = hexToHsl(hex);

  const complementary = hslToHex({ ...hsl, h: (hsl.h + 180) % 360 });

  const analogous1 = hslToHex({ ...hsl, h: (hsl.h + 330) % 360 });
  const analogous2 = hslToHex({ ...hsl, h: (hsl.h + 30) % 360 });

  const triadic1 = hslToHex({ ...hsl, h: (hsl.h + 120) % 360 });
  const triadic2 = hslToHex({ ...hsl, h: (hsl.h + 240) % 360 });

  const split1 = hslToHex({ ...hsl, h: (hsl.h + 150) % 360 });
  const split2 = hslToHex({ ...hsl, h: (hsl.h + 210) % 360 });

  const mono1 = hslToHex({ ...hsl, l: Math.max(10, hsl.l - 20) });
  const mono2 = hslToHex({ ...hsl, l: Math.min(90, hsl.l + 20) });

  return {
    complementary,
    analogous: [analogous1, analogous2],
    triadic: [triadic1, triadic2],
    splitComplementary: [split1, split2],
    monochromatic: [mono1, mono2]
  };
}

export function getBestRecommendation(hex: string): string {
  const recommendations = getColorRecommendations(hex);
  const hsl = hexToHsl(hex);

  if (hsl.s < 20) {
    return recommendations.monochromatic[0];
  } else if (hsl.s > 70) {
    return recommendations.complementary;
  } else {
    return recommendations.triadic[0];
  }
}

export function getPositionFromAngle(angle: number, radius: number, center: { x: number; y: number }) {
  const rad = (angle - 90) * Math.PI / 180;
  return {
    x: center.x + radius * Math.cos(rad),
    y: center.y + radius * Math.sin(rad)
  };
}

export function getAngleFromPosition(x: number, y: number, center: { x: number; y: number }) {
  const dx = x - center.x;
  const dy = y - center.y;
  let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
  if (angle < 0) angle += 360;
  return angle;
}

export function getDistanceFromCenter(x: number, y: number, center: { x: number; y: number }) {
  const dx = x - center.x;
  const dy = y - center.y;
  return Math.sqrt(dx * dx + dy * dy);
}