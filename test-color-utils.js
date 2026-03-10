/**
 * 色彩工具库测试脚本
 * 运行: node test-color-utils.js
 */

// 模拟色彩工具函数
function hexToRgb(hex) {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

function rgbToHex(rgb) {
  const toHex = (n) => n.toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
}

function rgbToHsl(rgb) {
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

function hslToRgb(hsl) {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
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

function hexToHsl(hex) {
  return rgbToHsl(hexToRgb(hex));
}

function hslToHex(hsl) {
  return rgbToHex(hslToRgb(hsl));
}

function normalizeHue(hue) {
  return ((hue % 360) + 360) % 360;
}

function generateHarmonyColors(baseColor, harmonyType) {
  const baseHsl = hexToHsl(baseColor);
  const colors = [baseColor];

  switch (harmonyType) {
    case 'complementary':
      colors.push(hslToHex({
        ...baseHsl,
        h: normalizeHue(baseHsl.h + 180)
      }));
      break;

    case 'analogous':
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
      colors.push(hslToHex({
        ...baseHsl,
        l: Math.max(10, baseHsl.l - 30)
      }));
      colors.push(hslToHex({
        ...baseHsl,
        l: Math.min(90, baseHsl.l + 30)
      }));
      colors.push(hslToHex({
        ...baseHsl,
        s: Math.max(10, baseHsl.s - 30)
      }));
      break;
  }

  return colors;
}

const harmonyRules = [
  { type: 'complementary', name: '互补色', description: '色轮上相对的两种颜色，对比强烈' },
  { type: 'analogous', name: '类似色', description: '色轮上相邻的颜色，和谐统一' },
  { type: 'triadic', name: '三角色', description: '色轮上等距的三种颜色，平衡活泼' },
  { type: 'splitComplementary', name: '分裂互补色', description: '基础色加互补色两侧的颜色，对比柔和' },
  { type: 'tetradic', name: '四角色', description: '色轮上矩形分布的四种颜色，丰富多样' },
  { type: 'square', name: '方形色', description: '色轮上等距的四种颜色，均衡稳定' },
  { type: 'monochromatic', name: '单色', description: '相同色相的不同明度和饱和度，简洁优雅' }
];

function getSmartColorRecommendation(baseColor) {
  const hsl = hexToHsl(baseColor);
  
  const isWarm = hsl.h >= 0 && hsl.h <= 60 || hsl.h >= 300;
  const isCool = hsl.h >= 120 && hsl.h <= 270;
  
  let recommendedType;
  
  if (isWarm) {
    recommendedType = 'splitComplementary';
  } else if (isCool) {
    recommendedType = 'analogous';
  } else {
    recommendedType = 'triadic';
  }
  
  const rule = harmonyRules.find(r => r.type === recommendedType);
  
  return {
    harmonyType: recommendedType,
    colors: generateHarmonyColors(baseColor, recommendedType),
    name: rule.name
  };
}

// 测试函数
function runTests() {
  console.log('🎨 色彩工具库测试开始\n');
  console.log('=' .repeat(60));
  
  let passed = 0;
  let failed = 0;

  function test(name, fn) {
    try {
      fn();
      console.log(`✅ ${name}`);
      passed++;
    } catch (e) {
      console.log(`❌ ${name}: ${e.message}`);
      failed++;
    }
  }

  function assertEqual(actual, expected, msg = '') {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`${msg} Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
  }

  // 颜色转换测试
  console.log('\n📌 颜色转换测试');
  console.log('-'.repeat(60));
  
  test('hexToRgb - 红色', () => {
    assertEqual(hexToRgb('#FF0000'), { r: 255, g: 0, b: 0 });
  });

  test('hexToRgb - 绿色', () => {
    assertEqual(hexToRgb('#00FF00'), { r: 0, g: 255, b: 0 });
  });

  test('hexToRgb - 蓝色', () => {
    assertEqual(hexToRgb('#0000FF'), { r: 0, g: 0, b: 255 });
  });

  test('rgbToHex - 红色', () => {
    assertEqual(rgbToHex({ r: 255, g: 0, b: 0 }), '#FF0000');
  });

  test('rgbToHsl - 红色', () => {
    const result = rgbToHsl({ r: 255, g: 0, b: 0 });
    assertEqual(result.h, 0);
    assertEqual(result.s, 100);
    assertEqual(result.l, 50);
  });

  test('hexToHsl -> hslToHex 往返', () => {
    const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00'];
    testColors.forEach(color => {
      const hsl = hexToHsl(color);
      const converted = hslToHex(hsl);
      assertEqual(converted, color);
    });
  });

  // 色彩和谐测试
  console.log('\n📌 色彩和谐算法测试');
  console.log('-'.repeat(60));

  test('互补色生成', () => {
    const colors = generateHarmonyColors('#FF0000', 'complementary');
    if (colors.length !== 2) throw new Error('应该生成2个颜色');
    if (colors[0] !== '#FF0000') throw new Error('第一个颜色应该是红色');
    // 红色的互补色应该是青色
    const hsl = hexToHsl(colors[1]);
    if (hsl.h < 170 || hsl.h > 190) throw new Error(`互补色色相应该在170-190之间，实际为${hsl.h}`);
  });

  test('类似色生成', () => {
    const colors = generateHarmonyColors('#FF0000', 'analogous');
    if (colors.length !== 3) throw new Error('应该生成3个颜色');
  });

  test('三角色生成', () => {
    const colors = generateHarmonyColors('#FF0000', 'triadic');
    if (colors.length !== 3) throw new Error('应该生成3个颜色');
  });

  test('单色生成', () => {
    const colors = generateHarmonyColors('#FF0000', 'monochromatic');
    if (colors.length !== 4) throw new Error('应该生成4个颜色');
    colors.forEach(color => {
      const hsl = hexToHsl(color);
      if (hsl.h !== 0) throw new Error('单色应该保持相同色相');
    });
  });

  // 智能推荐测试
  console.log('\n📌 智能推荐算法测试');
  console.log('-'.repeat(60));

  test('暖色智能推荐 (红色)', () => {
    const result = getSmartColorRecommendation('#FF0000');
    if (!result.harmonyType) throw new Error('应该返回和谐类型');
    if (result.colors.length < 2) throw new Error('应该返回至少2个颜色');
    console.log(`   推荐类型: ${result.name} (${result.harmonyType})`);
    console.log(`   推荐颜色: ${result.colors.join(', ')}`);
  });

  test('冷色智能推荐 (蓝色)', () => {
    const result = getSmartColorRecommendation('#0066FF');
    console.log(`   推荐类型: ${result.name} (${result.harmonyType})`);
    console.log(`   推荐颜色: ${result.colors.join(', ')}`);
  });

  test('中性色智能推荐 (绿色)', () => {
    const result = getSmartColorRecommendation('#00AA00');
    console.log(`   推荐类型: ${result.name} (${result.harmonyType})`);
    console.log(`   推荐颜色: ${result.colors.join(', ')}`);
  });

  // 显示所有和谐规则示例
  console.log('\n📌 色彩和谐规则示例');
  console.log('-'.repeat(60));
  
  const baseColor = '#5135FF'; // 紫色
  console.log(`基础颜色: ${baseColor}\n`);
  
  harmonyRules.forEach(rule => {
    const colors = generateHarmonyColors(baseColor, rule.type);
    console.log(`${rule.name} (${rule.type})`);
    console.log(`  描述: ${rule.description}`);
    console.log(`  颜色: ${colors.join(' → ')}`);
    console.log('');
  });

  // 测试结果汇总
  console.log('='.repeat(60));
  console.log(`\n📊 测试结果: ${passed} 通过, ${failed} 失败`);
  
  if (failed === 0) {
    console.log('🎉 所有测试通过！');
  } else {
    console.log('⚠️ 部分测试失败');
    process.exit(1);
  }
}

// 运行测试
runTests();
