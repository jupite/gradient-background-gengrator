/**
 * 色彩工具库 - 提供色彩转换和色彩和谐算法
 * 基于色彩理论：互补色、类似色、三角色、分裂互补色、四角色等
 */

// HSL 色彩空间接口
export interface HSLColor {
  h: number; // 色相: 0-360
  s: number; // 饱和度: 0-100
  l: number; // 亮度: 0-100
}

// RGB 色彩空间接口
export interface RGBColor {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

// 色彩和谐规则类型
export type HarmonyType = 
  | 'complementary'      // 互补色 (180°)
  | 'analogous'          // 类似色 (±30°)
  | 'triadic'            // 三角色 (120°)
  | 'splitComplementary' // 分裂互补色 (150°, 210°)
  | 'tetradic'           // 四角色 (90°)
  | 'square'             // 方形色 (120°)
  | 'monochromatic';     // 单色 (相同色相)

/**
 * 将 HEX 颜色转换为 RGB
 */
export function hexToRgb(hex: string): RGBColor {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

/**
 * 将 RGB 颜色转换为 HEX
 */
export function rgbToHex(rgb: RGBColor): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
}

/**
 * 将 RGB 颜色转换为 HSL
 */
export function rgbToHsl(rgb: RGBColor): HSLColor {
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
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * 将 HSL 颜色转换为 RGB
 */
export function hslToRgb(hsl: HSLColor): RGBColor {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

/**
 * 将 HEX 颜色转换为 HSL
 */
export function hexToHsl(hex: string): HSLColor {
  return rgbToHsl(hexToRgb(hex));
}

/**
 * 将 HSL 颜色转换为 HEX
 */
export function hslToHex(hsl: HSLColor): string {
  return rgbToHex(hslToRgb(hsl));
}

/**
 * 标准化色相角度到 0-360 范围
 */
export function normalizeHue(hue: number): number {
  return ((hue % 360) + 360) % 360;
}

/**
 * 根据色彩和谐规则生成推荐颜色
 * @param baseColor 基础颜色 (HEX)
 * @param harmonyType 和谐类型
 * @returns 推荐的颜色数组 (包含基础色)
 */
export function generateHarmonyColors(
  baseColor: string, 
  harmonyType: HarmonyType
): string[] {
  const baseHsl = hexToHsl(baseColor);
  const colors: string[] = [baseColor];

  switch (harmonyType) {
    case 'complementary':
      // 互补色: 180° 对面
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 180)
      }));
      break;

    case 'analogous':
      // 类似色: ±30°
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h - 30)
      }));
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 30)
      }));
      break;

    case 'triadic':
      // 三角色: 120° 间隔
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 120)
      }));
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 240)
      }));
      break;

    case 'splitComplementary':
      // 分裂互补色: 基础色 + 150° 和 210°
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 150)
      }));
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 210)
      }));
      break;

    case 'tetradic':
      // 四角色: 矩形 0°, 90°, 180°, 270°
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 90)
      }));
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 180)
      }));
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 270)
      }));
      break;

    case 'square':
      // 方形色: 0°, 90°, 180°, 270° (等距)
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 90)
      }));
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 180)
      }));
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 270)
      }));
      break;

    case 'monochromatic':
      // 单色: 相同色相，不同亮度 - 在轴向（垂直轴）上选择
      // 基础色作为中间色调，上下各生成两个颜色
      colors.push(hslToHex({
        ...baseHsl,
        l: Math.max(15, baseHsl.l - 40)
      }));
      colors.push(hslToHex({
        ...baseHsl,
        l: Math.max(25, baseHsl.l - 20)
      }));
      colors.push(hslToHex({
        ...baseHsl,
        l: Math.min(75, baseHsl.l + 20)
      }));
      colors.push(hslToHex({
        ...baseHsl,
        l: Math.min(85, baseHsl.l + 40)
      }));
      break;
  }

  return colors;
}

/**
 * 获取所有色彩和谐规则及其描述
 */
export const harmonyRules: { type: HarmonyType; name: string; description: string }[] = [
  { type: 'complementary', name: '互补色', description: '色轮上相对的两种颜色，对比强烈' },
  { type: 'analogous', name: '类似色', description: '色轮上相邻的颜色，和谐统一' },
  { type: 'triadic', name: '三角色', description: '色轮上等距的三种颜色，平衡活泼' },
  { type: 'splitComplementary', name: '分裂互补色', description: '基础色加互补色两侧的颜色，对比柔和' },
  { type: 'tetradic', name: '四角色', description: '色轮上矩形分布的四种颜色，丰富多样' },
  { type: 'square', name: '方形色', description: '色轮上等距的四种颜色，均衡稳定' },
  { type: 'monochromatic', name: '单色', description: '相同色相的不同明度和饱和度，简洁优雅' }
];

/**
 * 计算色轮上的坐标
 * @param hue 色相 (0-360)
 * @param saturation 饱和度 (0-100)
 * @param radius 色轮半径
 * @returns 坐标 {x, y} (相对于中心点)
 */
export function getColorWheelPosition(
  hue: number, 
  saturation: number, 
  radius: number
): { x: number; y: number } {
  const angleRad = (hue - 90) * (Math.PI / 180); // -90 度使 0° 在顶部
  const distance = (saturation / 100) * radius;
  return {
    x: Math.cos(angleRad) * distance,
    y: Math.sin(angleRad) * distance
  };
}

/**
 * 从色轮坐标计算色相和饱和度
 * @param x 相对于中心点的 x 坐标
 * @param y 相对于中心点的 y 坐标
 * @param radius 色轮半径
 * @returns HSL 色相和饱和度
 */
export function getHslFromWheelPosition(
  x: number, 
  y: number, 
  radius: number
): { h: number; s: number } {
  const distance = Math.min(Math.sqrt(x * x + y * y), radius);
  let angle = Math.atan2(y, x) * (180 / Math.PI);
  angle = (angle + 90 + 360) % 360; // 转换回标准色相
  
  return {
    h: Math.round(angle),
    s: Math.round((distance / radius) * 100)
  };
}

/**
 * 生成色轮的渐变背景 CSS
 */
export function generateColorWheelGradient(): string {
  return `conic-gradient(
    from 0deg,
    hsl(0, 100%, 50%),
    hsl(30, 100%, 50%),
    hsl(60, 100%, 50%),
    hsl(90, 100%, 50%),
    hsl(120, 100%, 50%),
    hsl(150, 100%, 50%),
    hsl(180, 100%, 50%),
    hsl(210, 100%, 50%),
    hsl(240, 100%, 50%),
    hsl(270, 100%, 50%),
    hsl(300, 100%, 50%),
    hsl(330, 100%, 50%),
    hsl(360, 100%, 50%)
  )`;
}

/**
 * 智能推荐最佳色彩组合
 * 根据用户选择的颜色，自动选择最适合的和谐规则
 */
export function getSmartColorRecommendation(baseColor: string): {
  harmonyType: HarmonyType;
  colors: string[];
  name: string;
} {
  const hsl = hexToHsl(baseColor);
  
  // 根据色相选择最适合的和谐规则
  // 暖色 (红橙黄): 推荐互补色或分裂互补色，产生对比
  // 冷色 (青蓝紫): 推荐类似色或三角色，产生和谐
  const isWarm = hsl.h >= 0 && hsl.h <= 60 || hsl.h >= 300;
  const isCool = hsl.h >= 120 && hsl.h <= 270;
  
  let recommendedType: HarmonyType;
  
  if (isWarm) {
    // 暖色推荐互补色，产生视觉冲击力
    recommendedType = 'splitComplementary';
  } else if (isCool) {
    // 冷色推荐类似色，产生和谐感
    recommendedType = 'analogous';
  } else {
    // 中性色推荐三角色
    recommendedType = 'triadic';
  }
  
  const rule = harmonyRules.find(r => r.type === recommendedType)!;
  
  return {
    harmonyType: recommendedType,
    colors: generateHarmonyColors(baseColor, recommendedType),
    name: rule.name
  };
}
