import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  generateComplementaryColors,
  generateAnalogousColors,
  generateTriadicColors,
  generateSplitComplementaryColors,
  generateTetradicColors,
  generateMonochromaticColors,
  getAllColorRecommendations,
  hslToPosition,
  positionToHsl
} from '../colorUtils';

describe('Color Utility Functions', () => {
  describe('hexToRgb', () => {
    it('should convert hex to rgb correctly', () => {
      expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
      expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
      expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
      expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
      expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    });

    it('should handle hex without #', () => {
      expect(hexToRgb('FF0000')).toEqual({ r: 255, g: 0, b: 0 });
    });
  });

  describe('rgbToHex', () => {
    it('should convert rgb to hex correctly', () => {
      expect(rgbToHex(255, 0, 0)).toBe('#ff0000');
      expect(rgbToHex(0, 255, 0)).toBe('#00ff00');
      expect(rgbToHex(0, 0, 255)).toBe('#0000ff');
      expect(rgbToHex(255, 255, 255)).toBe('#ffffff');
      expect(rgbToHex(0, 0, 0)).toBe('#000000');
    });
  });

  describe('rgbToHsl', () => {
    it('should convert rgb to hsl correctly', () => {
      const red = rgbToHsl(255, 0, 0);
      expect(red.h).toBe(0);
      expect(red.s).toBe(100);
      expect(red.l).toBe(50);

      const green = rgbToHsl(0, 255, 0);
      expect(green.h).toBe(120);
      expect(green.s).toBe(100);
      expect(green.l).toBe(50);

      const blue = rgbToHsl(0, 0, 255);
      expect(blue.h).toBe(240);
      expect(blue.s).toBe(100);
      expect(blue.l).toBe(50);
    });
  });

  describe('hslToRgb', () => {
    it('should convert hsl to rgb correctly', () => {
      const red = hslToRgb(0, 100, 50);
      expect(red.r).toBe(255);
      expect(red.g).toBe(0);
      expect(red.b).toBe(0);

      const green = hslToRgb(120, 100, 50);
      expect(green.r).toBe(0);
      expect(green.g).toBe(255);
      expect(green.b).toBe(0);

      const blue = hslToRgb(240, 100, 50);
      expect(blue.r).toBe(0);
      expect(blue.g).toBe(0);
      expect(blue.b).toBe(255);
    });
  });

  describe('hexToHsl and hslToHex', () => {
    it('should convert hex to hsl and back', () => {
      const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];
      
      testColors.forEach(color => {
        const hsl = hexToHsl(color);
        const backToHex = hslToHex(hsl.h, hsl.s, hsl.l);
        expect(backToHex.toLowerCase()).toBe(color.toLowerCase());
      });
    });
  });
});

describe('Color Harmony Functions', () => {
  describe('generateComplementaryColors', () => {
    it('should generate complementary colors', () => {
      const colors = generateComplementaryColors('#FF0000');
      expect(colors).toHaveLength(2);
      expect(colors[0]).toBe('#FF0000');
      
      const hsl1 = hexToHsl(colors[0]);
      const hsl2 = hexToHsl(colors[1]);
      
      const hueDiff = Math.abs(hsl1.h - hsl2.h);
      expect(hueDiff).toBe(180);
    });
  });

  describe('generateAnalogousColors', () => {
    it('should generate analogous colors', () => {
      const colors = generateAnalogousColors('#FF0000');
      expect(colors).toHaveLength(3);
      
      const hsl1 = hexToHsl(colors[0]);
      const hsl2 = hexToHsl(colors[1]);
      const hsl3 = hexToHsl(colors[2]);
      
      const getHueDistance = (h1: number, h2: number) => {
        const diff = Math.abs(h1 - h2);
        return Math.min(diff, 360 - diff);
      };
      
      const hueDiff1 = getHueDistance(hsl1.h, hsl2.h);
      const hueDiff2 = getHueDistance(hsl2.h, hsl3.h);
      
      expect(hueDiff1).toBeLessThanOrEqual(30);
      expect(hueDiff2).toBeLessThanOrEqual(30);
    });
  });

  describe('generateTriadicColors', () => {
    it('should generate triadic colors', () => {
      const colors = generateTriadicColors('#FF0000');
      expect(colors).toHaveLength(3);
      
      const hsl1 = hexToHsl(colors[0]);
      const hsl2 = hexToHsl(colors[1]);
      const hsl3 = hexToHsl(colors[2]);
      
      const getHueDistance = (h1: number, h2: number) => {
        const diff = Math.abs(h1 - h2);
        return Math.min(diff, 360 - diff);
      };
      
      const hueDiff1 = getHueDistance(hsl1.h, hsl2.h);
      const hueDiff2 = getHueDistance(hsl2.h, hsl3.h);
      const hueDiff3 = getHueDistance(hsl3.h, hsl1.h);
      
      expect(hueDiff1).toBeCloseTo(120, 0);
      expect(hueDiff2).toBeCloseTo(120, 0);
      expect(hueDiff3).toBeCloseTo(120, 0);
    });
  });

  describe('generateSplitComplementaryColors', () => {
    it('should generate split complementary colors', () => {
      const colors = generateSplitComplementaryColors('#FF0000');
      expect(colors).toHaveLength(3);
      expect(colors[0]).toBe('#FF0000');
    });
  });

  describe('generateTetradicColors', () => {
    it('should generate tetradic colors', () => {
      const colors = generateTetradicColors('#FF0000');
      expect(colors).toHaveLength(4);
      
      const hues = colors.map(c => hexToHsl(c).h);
      const sortedHues = hues.sort((a, b) => a - b);
      
      const diffs = [];
      for (let i = 1; i < sortedHues.length; i++) {
        diffs.push(sortedHues[i] - sortedHues[i - 1]);
      }
      
      diffs.forEach(diff => {
        expect(diff).toBeCloseTo(90, 0);
      });
    });
  });

  describe('generateMonochromaticColors', () => {
    it('should generate monochromatic colors', () => {
      const colors = generateMonochromaticColors('#FF0000');
      expect(colors).toHaveLength(5);
      
      const hues = colors.map(c => hexToHsl(c).h);
      const allSameHue = hues.every(h => Math.abs(h - hues[0]) < 1);
      expect(allSameHue).toBe(true);
    });
  });

  describe('getAllColorRecommendations', () => {
    it('should return all color recommendations', () => {
      const recommendations = getAllColorRecommendations('#FF0000');
      
      expect(recommendations).toHaveLength(6);
      expect(recommendations.map(r => r.type)).toEqual([
        'complementary',
        'analogous',
        'triadic',
        'split-complementary',
        'tetradic',
        'monochromatic'
      ]);
      
      recommendations.forEach(rec => {
        expect(rec).toHaveProperty('type');
        expect(rec).toHaveProperty('name');
        expect(rec).toHaveProperty('description');
        expect(rec).toHaveProperty('colors');
        expect(rec.colors.length).toBeGreaterThan(0);
      });
    });
  });
});

describe('Position Conversion Functions', () => {
  describe('hslToPosition and positionToHsl', () => {
    it('should convert hsl to position and back', () => {
      const radius = 100;
      const testCases = [
        { h: 0, s: 100, l: 50 },
        { h: 90, s: 50, l: 50 },
        { h: 180, s: 75, l: 50 },
        { h: 270, s: 25, l: 50 }
      ];
      
      testCases.forEach(hsl => {
        const pos = hslToPosition(hsl.h, hsl.s, hsl.l, radius);
        expect(pos.x).toBeGreaterThanOrEqual(0);
        expect(pos.x).toBeLessThanOrEqual(radius * 2);
        expect(pos.y).toBeGreaterThanOrEqual(0);
        expect(pos.y).toBeLessThanOrEqual(radius * 2);
        
        const backToHsl = positionToHsl(pos.x, pos.y, radius);
        expect(Math.abs(backToHsl.h - hsl.h)).toBeLessThan(2);
        expect(Math.abs(backToHsl.s - hsl.s)).toBeLessThan(2);
      });
    });
  });
});
