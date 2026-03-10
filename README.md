# Gradient Background Generator

一个功能强大的 Next.js 应用程序，用于创建令人惊叹的 SVG 渐变背景，具有实时预览和全新的色轮色彩选择功能。

## 功能特性

- **实时预览**: 修改颜色时即时查看渐变背景更新
- **色轮色彩选择**: 直观的可视化色轮，支持同时选择两种颜色
- **双模式选择**:
  - **自由选择模式**: 在色轮上自由拖动选择主色和辅色
  - **推荐选择模式**: 基于色彩和谐理论智能推荐最佳配色方案
- **智能色彩推荐**: 根据色相自动选择最适合的色彩和谐规则
- **7种色彩和谐算法**: 互补色、类似色、三角色、分裂互补色、四角色、方形色、单色
- **预设模板**: 从专业设计的色彩组合中选择
- **API 集成**: 通过 REST API 程序化生成渐变
- **SVG 导出**: 下载高质量 SVG 文件
- **响应式设计**: 在桌面和移动设备上无缝运行

## 色彩和谐算法

本项目实现了基于色彩理论的专业配色算法：

| 算法 | 描述 | 颜色数 |
|------|------|--------|
| **互补色** | 色轮上相对的两种颜色，对比强烈 | 2 |
| **类似色** | 色轮上相邻的颜色，和谐统一 | 3 |
| **三角色** | 色轮上等距的三种颜色，平衡活泼 | 3 |
| **分裂互补色** | 基础色加互补色两侧的颜色，对比柔和 | 3 |
| **四角色** | 色轮上矩形分布的四种颜色，丰富多样 | 4 |
| **方形色** | 色轮上等距的四种颜色，均衡稳定 | 4 |
| **单色** | 相同色相的不同明度和饱和度，简洁优雅 | 4 |

### 智能推荐逻辑

系统根据用户选择的基础颜色自动推荐最佳配色方案：

- **暖色** (红/橙/黄): 推荐分裂互补色，产生视觉冲击力
- **冷色** (青/蓝/紫): 推荐类似色，产生和谐感
- **中性色** (绿): 推荐三角色，平衡活泼

## 快速开始

阅读文档：https://opennext.js.org/cloudflare

### 开发

运行 Next.js 开发服务器：

```bash
npm run dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 查看结果。

你可以通过修改 `app/page.tsx` 开始编辑页面。页面会随着编辑自动更新。

### 测试

运行色彩工具库测试：

```bash
node test-color-utils.js
```

### 预览

在 Cloudflare 运行时本地预览应用：

```bash
npm run preview
```

### 部署

部署应用到 Cloudflare：

```bash
npm run deploy
```

## 自定义域名

部署的应用可在以下地址访问：

**gbg.nuclearrockstone.xyz**

相应配置 DNS 和 Cloudflare 设置（添加适当的 CNAME/A 记录并将域名路由到 Cloudflare 部署）。

## API 使用

使用 REST API 程序化生成渐变：

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### 参数：

- `colors`: 带 `hex_` 前缀的十六进制颜色（例如 `hex_FF0000` 表示红色）
- `width`: 图片宽度（像素，100-2000）
- `height`: 图片高度（像素，100-2000）

## 项目结构

```
src/
├── app/
│   ├── api/           # API 路由
│   ├── globals.css    # 全局样式
│   ├── layout.tsx     # 根布局
│   └── page.tsx       # 主页面（包含色轮选择器）
├── components/
│   ├── ui/            # UI 组件
│   └── ColorWheel.tsx # 色轮组件
├── hooks/
│   └── useGradientGenerator.tsx  # 渐变生成 Hook
├── lib/
│   ├── services/
│   │   └── gradientGenerator.ts  # SVG 生成服务
│   ├── colorUtils.ts  # 色彩工具函数（色彩转换、和谐算法）
│   ├── constants.ts   # 常量（预设模板）
│   └── utils.ts       # 通用工具函数
└── __tests__/
    └── colorUtils.test.ts  # 色彩工具测试
```

## 技术实现

### 色彩空间转换

- **HEX ↔ RGB**: 十六进制与 RGB 颜色空间转换
- **RGB ↔ HSL**: RGB 与 HSL 色彩空间的双向转换
- **色轮坐标计算**: 色相/饱和度与二维坐标的相互转换

### 色彩和谐算法

基于 HSL 色彩空间的色相旋转实现：

```typescript
// 互补色示例：色相旋转 180°
const complementaryColor = hslToHex({
  ...baseHsl,
  h: normalizeHue(baseHsl.h + 180)
});
```

### 智能推荐算法

```typescript
function getSmartColorRecommendation(baseColor: string) {
  const hsl = hexToHsl(baseColor);
  
  // 根据色相范围选择和谐类型
  const isWarm = hsl.h >= 0 && hsl.h <= 60 || hsl.h >= 300;
  const isCool = hsl.h >= 120 && hsl.h <= 270;
  
  if (isWarm) return generateHarmonyColors(baseColor, 'splitComplementary');
  if (isCool) return generateHarmonyColors(baseColor, 'analogous');
  return generateHarmonyColors(baseColor, 'triadic');
}
```

## 了解更多

要了解更多关于 Next.js 的信息，请查看以下资源：

- [Next.js 文档](https://nextjs.org/docs) - 了解 Next.js 功能和 API
- [学习 Next.js](https://nextjs.org/learn) - 交互式 Next.js 教程

你可以查看 [Next.js GitHub 仓库](https://github.com/vercel/next.js) - 欢迎提供反馈和贡献！

## 更新日志

### 2024-03

- ✨ 新增色轮色彩选择器
- ✨ 新增自由选择模式和推荐选择模式
- ✨ 新增7种色彩和谐算法
- ✨ 新增智能色彩推荐功能
- ✅ 新增色彩工具库测试
- 📝 更新文档
