# Placeholder Image Text

Ultra-modern placeholder image generator with text, neon glow, gradients, patterns & more. Deploy anywhere — Vercel, Railway, Render, Docker, VPS.

## ✨ Features

- Custom size, text, colors, fonts
- Neon/glow text effects
- Gradient backgrounds (horizontal, diagonal, radial)
- Overlay patterns (dots, grid, diagonal)
- Border, corner radius, opacity
- Bold & italic
- Watermark support
- PNG download
- Full REST API
- Interactive web builder UI

## 🚀 Quick Start

```bash
git clone https://github.com/your-username/placeholder-image-text
cd placeholder-image-text
npm install
npm start
# → http://localhost:3000
```

## 📡 API Usage

```
GET /:WIDTHxHEIGHT?params
GET /api/generate?size=WIDTHxHEIGHT&params
```

### Examples

```
/600x400?text=Hello+World&bg=0a0a0a&text-colour=ffffff
/800x450?text=NEON&neon=true&neon-color=00d4ff&bg=060608
/600x400?text=Line+1\nLine+2&gradient=true&gradient-color=1a1a2e&pattern=dots
/400x300?text=Card&radius=24&border=2&border-color=c9a84c
```

### Parameters

| Param | Description | Default |
|-------|-------------|---------|
| `text` | Text content. `+` or `%20` for space, `\n` for new line | — |
| `bg` | Background color (hex) | `0a0a0a` |
| `text-colour` | Text color (hex) | `ffffff` |
| `neon` | Neon glow effect | `false` |
| `neon-color` | Neon glow color | text-colour |
| `font-size` | Font size px (0=auto) | auto |
| `font` | Font family | Arial |
| `bold` | Bold text | `false` |
| `italic` | Italic text | `false` |
| `border` | Border width px | `0` |
| `border-color` | Border color | `ffffff` |
| `radius` | Corner radius px | `0` |
| `gradient` | Gradient background | `false` |
| `gradient-color` | Second gradient color | `1a1a2e` |
| `gradient-dir` | `horizontal` / `diagonal` / `radial` | `horizontal` |
| `pattern` | `dots` / `grid` / `diagonal` | — |
| `opacity` | Background opacity 0-1 | `1` |
| `dimensions` | Show size label | `true` |
| `watermark` | Watermark text | — |

## Deploy

### Vercel
```bash
npm i -g vercel
vercel --prod
```

### Railway / Render
Connect GitHub repo → set start command: `node server.js`

### Docker / VPS
```bash
npm install
node server.js
# With PM2:
pm2 start server.js --name placeholder
```

> **Note:** The `canvas` package requires native libs. On Ubuntu/Debian: `apt-get install libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev`

## License
MIT
