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

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export function hexToHSL(hex: string): HSL {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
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

  return { h: h * 360, s, l };
}

export function hslToHex(hsl: HSL): string {
  const { h, s, l } = hsl;
  const hue = h / 360;

  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, hue + 1 / 3);
    g = hue2rgb(p, q, hue);
    b = hue2rgb(p, q, hue - 1 / 3);
  }

  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function getComplementaryColor(hex: string): string {
  const hsl = hexToHSL(hex);
  hsl.h = (hsl.h + 180) % 360;
  return hslToHex(hsl);
}

export function getAnalogousColors(hex: string, angle: number = 30): [string, string] {
  const hsl = hexToHSL(hex);
  const left = { ...hsl, h: (hsl.h - angle + 360) % 360 };
  const right = { ...hsl, h: (hsl.h + angle) % 360 };
  return [hslToHex(left), hslToHex(right)];
}

export function getTriadicColors(hex: string): [string, string] {
  const hsl = hexToHSL(hex);
  const color1 = { ...hsl, h: (hsl.h + 120) % 360 };
  const color2 = { ...hsl, h: (hsl.h + 240) % 360 };
  return [hslToHex(color1), hslToHex(color2)];
}

export function getSplitComplementaryColors(hex: string): [string, string] {
  const hsl = hexToHSL(hex);
  const color1 = { ...hsl, h: (hsl.h + 150) % 360 };
  const color2 = { ...hsl, h: (hsl.h + 210) % 360 };
  return [hslToHex(color1), hslToHex(color2)];
}

export function getTetradicColors(hex: string): [string, string, string] {
  const hsl = hexToHSL(hex);
  const color1 = { ...hsl, h: (hsl.h + 90) % 360 };
  const color2 = { ...hsl, h: (hsl.h + 180) % 360 };
  const color3 = { ...hsl, h: (hsl.h + 270) % 360 };
  return [hslToHex(color1), hslToHex(color2), hslToHex(color3)];
}

export function getMonochromaticColors(hex: string, count: number = 5): string[] {
  const hsl = hexToHSL(hex);
  const colors: string[] = [];
  const step = 1 / (count + 1);
  
  for (let i = 1; i <= count; i++) {
    const newL = Math.max(0.1, Math.min(0.9, hsl.l + step * i - step * count / 2));
    colors.push(hslToHex({ ...hsl, l: newL }));
  }
  
  return colors;
}

export type RecommendationType = 'complementary' | 'analogous' | 'triadic' | 'splitComplementary' | 'tetradic' | 'monochromatic';

export function getRecommendedColors(hex: string, type: RecommendationType): string[] {
  switch (type) {
    case 'complementary':
      return [hex, getComplementaryColor(hex)];
    case 'analogous':
      return [hex, ...getAnalogousColors(hex)];
    case 'triadic':
      return [hex, ...getTriadicColors(hex)];
    case 'splitComplementary':
      return [hex, ...getSplitComplementaryColors(hex)];
    case 'tetradic':
      return [hex, ...getTetradicColors(hex)];
    case 'monochromatic':
      return getMonochromaticColors(hex, 4);
    default:
      return [hex, ...getAnalogousColors(hex)];
  }
}