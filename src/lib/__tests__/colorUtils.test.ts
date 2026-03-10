/**
 * 色彩工具库测试
 * 测试色彩转换和色彩和谐算法
 */

import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  normalizeHue,
  generateHarmonyColors,
  getColorWheelPosition,
  getHslFromWheelPosition,
  getSmartColorRecommendation,
  harmonyRules,
  type HarmonyType
} from '../colorUtils';

// 测试数据
const TEST_COLORS = {
  red: '#FF0000',
  green: '#00FF00',
  blue: '#0000FF',
  white: '#FFFFFF',
  black: '#000000',
  yellow: '#FFFF00',
  cyan: '#00FFFF',
  magenta: '#FF00FF'
};

describe('Color Conversion', () => {
  describe('hexToRgb', () => {
    it('should convert red hex to RGB', () => {
      const result = hexToRgb(TEST_COLORS.red);
      expect(result).toEqual({ r: 255, g: 0, b: 0 });
    });

    it('should convert green hex to RGB', () => {
      const result = hexToRgb(TEST_COLORS.green);
      expect(result).toEqual({ r: 0, g: 255, b: 0 });
    });

    it('should convert blue hex to RGB', () => {
      const result = hexToRgb(TEST_COLORS.blue);
      expect(result).toEqual({ r: 0, g: 0, b: 255 });
    });

    it('should convert white hex to RGB', () => {
      const result = hexToRgb(TEST_COLORS.white);
      expect(result).toEqual({ r: 255, g: 255, b: 255 });
    });

    it('should convert black hex to RGB', () => {
      const result = hexToRgb(TEST_COLORS.black);
      expect(result).toEqual({ r: 0, g: 0, b: 0 });
    });
  });

  describe('rgbToHex', () => {
    it('should convert RGB to hex', () => {
      expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#FF0000');
      expect(rgbToHex({ r: 0, g: 255, b: 0 })).toBe('#00FF00');
      expect(rgbToHex({ r: 0, g: 0, b: 255 })).toBe('#0000FF');
      expect(rgbToHex({ r: 255, g: 255, b: 255 })).toBe('#FFFFFF');
      expect(rgbToHex({ r: 0, g: 0, b: 0 })).toBe('#000000');
    });
  });

  describe('rgbToHsl', () => {
    it('should convert red RGB to HSL', () => {
      const result = rgbToHsl({ r: 255, g: 0, b: 0 });
      expect(result.h).toBe(0);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert green RGB to HSL', () => {
      const result = rgbToHsl({ r: 0, g: 255, b: 0 });
      expect(result.h).toBe(120);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert blue RGB to HSL', () => {
      const result = rgbToHsl({ r: 0, g: 0, b: 255 });
      expect(result.h).toBe(240);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert white RGB to HSL', () => {
      const result = rgbToHsl({ r: 255, g: 255, b: 255 });
      expect(result.s).toBe(0);
      expect(result.l).toBe(100);
    });

    it('should convert black RGB to HSL', () => {
      const result = rgbToHsl({ r: 0, g: 0, b: 0 });
      expect(result.s).toBe(0);
      expect(result.l).toBe(0);
    });
  });

  describe('hslToRgb', () => {
    it('should convert HSL to RGB and back', () => {
      const testCases = [
        { r: 255, g: 0, b: 0 },
        { r: 0, g: 255, b: 0 },
        { r: 0, g: 0, b: 255 },
        { r: 128, g: 128, b: 128 },
        { r: 255, g: 255, b: 0 },
        { r: 255, g: 128, b: 0 }
      ];

      testCases.forEach(rgb => {
        const hsl = rgbToHsl(rgb);
        const convertedRgb = hslToRgb(hsl);
        expect(convertedRgb.r).toBeCloseTo(rgb.r, -1);
        expect(convertedRgb.g).toBeCloseTo(rgb.g, -1);
        expect(convertedRgb.b).toBeCloseTo(rgb.b, -1);
      });
    });
  });

  describe('hexToHsl and hslToHex', () => {
    it('should convert hex to HSL and back', () => {
      const testColors = [
        '#FF0000',
        '#00FF00',
        '#0000FF',
        '#FFFF00',
        '#FF00FF',
        '#00FFFF',
        '#808080'
      ];

      testColors.forEach(hex => {
        const hsl = hexToHsl(hex);
        const convertedHex = hslToHex(hsl);
        expect(convertedHex).toBe(hex);
      });
    });
  });
});

describe('normalizeHue', () => {
  it('should normalize positive hues', () => {
    expect(normalizeHue(360)).toBe(0);
    expect(normalizeHue(450)).toBe(90);
    expect(normalizeHue(720)).toBe(0);
  });

  it('should normalize negative hues', () => {
    expect(normalizeHue(-90)).toBe(270);
    expect(normalizeHue(-360)).toBe(0);
    expect(normalizeHue(-450)).toBe(270);
  });

  it('should keep valid hues unchanged', () => {
    expect(normalizeHue(0)).toBe(0);
    expect(normalizeHue(180)).toBe(180);
    expect(normalizeHue(359)).toBe(359);
  });
});

describe('Color Harmony', () => {
  describe('generateHarmonyColors', () => {
    const baseColor = '#FF0000'; // Red

    it('should generate complementary colors', () => {
      const colors = generateHarmonyColors(baseColor, 'complementary');
      expect(colors).toHaveLength(2);
      expect(colors[0]).toBe(baseColor);
      // Complementary of red (0°) should be cyan (~180°)
      const hsl = hexToHsl(colors[1]);
      expect(hsl.h).toBeGreaterThan(170);
      expect(hsl.h).toBeLessThan(190);
    });

    it('should generate analogous colors', () => {
      const colors = generateHarmonyColors(baseColor, 'analogous');
      expect(colors).toHaveLength(3);
      expect(colors[0]).toBe(baseColor);
      // Should have colors at -30° and +30°
      const hsl1 = hexToHsl(colors[1]);
      const hsl2 = hexToHsl(colors[2]);
      expect(Math.abs(hsl1.h - hsl2.h)).toBeCloseTo(60, -1);
    });

    it('should generate triadic colors', () => {
      const colors = generateHarmonyColors(baseColor, 'triadic');
      expect(colors).toHaveLength(3);
      expect(colors[0]).toBe(baseColor);
      // Should have colors at 120° and 240° intervals
      const hsl1 = hexToHsl(colors[1]);
      const hsl2 = hexToHsl(colors[2]);
      expect(Math.abs(hsl1.h - hsl2.h)).toBeCloseTo(120, -1);
    });

    it('should generate split complementary colors', () => {
      const colors = generateHarmonyColors(baseColor, 'splitComplementary');
      expect(colors).toHaveLength(3);
      expect(colors[0]).toBe(baseColor);
      // Should have colors at 150° and 210°
      const hsl1 = hexToHsl(colors[1]);
      const hsl2 = hexToHsl(colors[2]);
      expect(Math.abs(hsl1.h - hsl2.h)).toBeCloseTo(60, -1);
    });

    it('should generate tetradic colors', () => {
      const colors = generateHarmonyColors(baseColor, 'tetradic');
      expect(colors).toHaveLength(4);
      expect(colors[0]).toBe(baseColor);
    });

    it('should generate square colors', () => {
      const colors = generateHarmonyColors(baseColor, 'square');
      expect(colors).toHaveLength(4);
      expect(colors[0]).toBe(baseColor);
    });

    it('should generate monochromatic colors', () => {
      const colors = generateHarmonyColors(baseColor, 'monochromatic');
      expect(colors).toHaveLength(4);
      expect(colors[0]).toBe(baseColor);
      // All colors should have same hue
      colors.forEach(color => {
        const hsl = hexToHsl(color);
        expect(hsl.h).toBe(0);
      });
    });
  });

  describe('harmonyRules', () => {
    it('should have all harmony types', () => {
      const types: HarmonyType[] = [
        'complementary',
        'analogous',
        'triadic',
        'splitComplementary',
        'tetradic',
        'square',
        'monochromatic'
      ];

      types.forEach(type => {
        const rule = harmonyRules.find(r => r.type === type);
        expect(rule).toBeDefined();
        expect(rule?.name).toBeDefined();
        expect(rule?.description).toBeDefined();
      });
    });
  });
});

describe('Color Wheel Position', () => {
  describe('getColorWheelPosition', () => {
    it('should calculate position for red (0°)', () => {
      const pos = getColorWheelPosition(0, 100, 100);
      expect(pos.x).toBeCloseTo(0, 0);
      expect(pos.y).toBeCloseTo(-100, 0);
    });

    it('should calculate position for green (120°)', () => {
      const pos = getColorWheelPosition(120, 100, 100);
      expect(pos.x).toBeCloseTo(86.6, 0);
      expect(pos.y).toBeCloseTo(50, 0);
    });

    it('should calculate position for blue (240°)', () => {
      const pos = getColorWheelPosition(240, 100, 100);
      expect(pos.x).toBeCloseTo(-86.6, 0);
      expect(pos.y).toBeCloseTo(50, 0);
    });

    it('should handle zero saturation', () => {
      const pos = getColorWheelPosition(180, 0, 100);
      expect(pos.x).toBe(0);
      expect(pos.y).toBe(0);
    });
  });

  describe('getHslFromWheelPosition', () => {
    it('should calculate HSL from position for red', () => {
      const hsl = getHslFromWheelPosition(0, -100, 100);
      expect(hsl.h).toBeCloseTo(0, 0);
      expect(hsl.s).toBe(100);
    });

    it('should calculate HSL from position for green', () => {
      const hsl = getHslFromWheelPosition(86.6, 50, 100);
      expect(hsl.h).toBeCloseTo(120, 0);
      expect(hsl.s).toBeCloseTo(100, 0);
    });

    it('should handle center position', () => {
      const hsl = getHslFromWheelPosition(0, 0, 100);
      expect(hsl.s).toBe(0);
    });
  });
});

describe('Smart Recommendation', () => {
  it('should recommend colors for warm colors', () => {
    // Red (warm)
    const result = getSmartColorRecommendation('#FF0000');
    expect(result.harmonyType).toBeDefined();
    expect(result.colors.length).toBeGreaterThan(1);
    expect(result.name).toBeDefined();
  });

  it('should recommend colors for cool colors', () => {
    // Blue (cool)
    const result = getSmartColorRecommendation('#0000FF');
    expect(result.harmonyType).toBeDefined();
    expect(result.colors.length).toBeGreaterThan(1);
    expect(result.name).toBeDefined();
  });

  it('should recommend colors for neutral colors', () => {
    // Green (neutral)
    const result = getSmartColorRecommendation('#00FF00');
    expect(result.harmonyType).toBeDefined();
    expect(result.colors.length).toBeGreaterThan(1);
    expect(result.name).toBeDefined();
  });
});

// 运行测试
console.log('Running color utility tests...');
