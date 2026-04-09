# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Advanced color selection module with two modes:
  - **Free Selection Mode**: Click anywhere on the color wheel to freely add colors to your palette
  - **Recommended Combinations Mode**: System recommends optimal color pairs based on color theory
- **Smart Color Recommendation Algorithms**: 6 professional color harmony algorithms:
  - **Complementary Colors**: Opposite colors on the color wheel for maximum contrast
  - **Analogous Colors**: Adjacent colors on the color wheel for harmonious blends
  - **Triadic Colors**: Three evenly spaced colors forming a triangle
  - **Split Complementary**: A variation on complementary with softer contrast
  - **Tetradic (Double Complementary)**: Four colors in two complementary pairs
  - **Monochromatic Colors**: Variations in lightness of the same hue
- **Custom Color Palettes**: Add up to 8 colors to create unique gradients
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Wheel Usage

1. **Navigate to the Color Wheel section** in the right-hand control panel
2. **Choose your selection mode**:
   - **自由选择 (Free Selection)**: Click on the color wheel to add colors individually
   - **推荐组合 (Recommended Combinations)**: Select a base color and algorithm, the system will apply a complete harmonious color palette
3. **For recommendation mode**: Select a base color using the color picker, then choose from 6 different color harmony algorithms to instantly apply a professional color combination

## Color Theory Algorithms

| Algorithm | Description | Best For |
|-----------|-------------|----------|
| **Complementary** | 180° opposite colors | High-impact, energetic designs |
| **Analogous** | 30° adjacent colors | Soft, harmonious, natural feel |
| **Triadic** | 120° triangle spacing | Balanced contrast with rich variety |
| **Split Complementary** | 150°/210° offset | Softer contrast than complementary |
| **Tetradic** | 90° four-color rectangle | Rich color combinations for complex designs |
| **Monochromatic** | Single hue variations | Elegant, unified, minimalist approach |

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
