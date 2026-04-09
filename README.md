# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Select colors visually using an intuitive color wheel interface
- **Dual Selection Modes**: 
  - **Free Selection Mode**: Click anywhere on the color wheel to freely choose colors
  - **Recommendation Mode**: Get AI-powered color harmony suggestions based on color theory
- **Color Harmony Algorithms**: Six professional color harmony schemes:
  - Complementary (互补色) - High contrast, vibrant combinations
  - Analogous (近似色) - Natural, harmonious blends
  - Triadic (三元色) - Balanced, energetic palettes
  - Split-Complementary (分裂互补色) - Strong contrast without harshness
  - Tetradic (四元色) - Rich, expressive multi-color schemes
  - Monochromatic (单色系) - Unified, elegant variations
- **Custom Color Palettes**: Add up to 8 colors to create unique gradients
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Comprehensive Testing**: Full test suite ensuring reliability and correctness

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

## Testing

Run the test suite to ensure all functionality works correctly:

```bash
npm test
```

Run tests in watch mode during development:

```bash
npm run test:watch
```

Generate test coverage report:

```bash
npm run test:coverage
```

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

## Color Selection Guide

### Free Selection Mode
1. Click the "自由选择" (Free Selection) button
2. Click anywhere on the color wheel to add colors
3. Click on selected color markers to remove them
4. Add up to 8 colors to your palette

### Recommendation Mode
1. Click the "推荐选择" (Recommendation) button
2. Choose a base color using the color picker
3. Select from 6 professionally generated color harmony schemes
4. Click on a recommendation to apply it to your gradient

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Color Theory Reference

The application implements classic color harmony principles:

- **Complementary Colors**: Colors opposite on the color wheel (180° apart), creating maximum contrast
- **Analogous Colors**: Adjacent colors on the wheel (30° apart), creating natural harmony
- **Triadic Colors**: Three colors equally spaced (120° apart), offering balanced vibrancy
- **Split-Complementary**: A base color with two colors adjacent to its complement, providing contrast with less tension
- **Tetradic Colors**: Four colors forming two complementary pairs, offering rich variety
- **Monochromatic**: Variations of a single hue through saturation and lightness changes

## Project Structure

```
src/
├── app/
│   ├── api/route.ts          # API endpoint for gradient generation
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main application page
├── components/
│   ├── ColorWheel.tsx        # Interactive color wheel component
│   ├── ColorRecommendations.tsx # Color harmony recommendations panel
│   └── ui/                   # Reusable UI components
├── hooks/
│   └── useGradientGenerator.tsx # Gradient generation logic
└── lib/
    ├── __tests__/            # Test files
    ├── colorUtils.ts         # Color conversion and harmony algorithms
    ├── constants.ts          # Application constants
    └── utils.ts              # Utility functions
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
