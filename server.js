'use strict';

const express = require('express');
const cors = require('cors');
const path = require('path');
const { createCanvas } = require('canvas');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─────────────────────────────────────────────
// Utility helpers
// ─────────────────────────────────────────────

function parseSize(sizeStr) {
  const parts = String(sizeStr).split('x');
  const w = Math.min(Math.max(parseInt(parts[0]) || 600, 1), 4096);
  const h = parts[1] ? Math.min(Math.max(parseInt(parts[1]) || 400, 1), 4096) : w;
  return { width: w, height: h };
}

function parseColor(str) {
  if (!str) return null;
  str = str.trim();
  if (/^[0-9a-fA-F]{3,8}$/.test(str)) return '#' + str;
  return str;
}

function parseBoolean(val, def = false) {
  if (val === undefined || val === null) return def;
  if (typeof val === 'boolean') return val;
  return String(val).toLowerCase() === 'true';
}

function decodeText(raw) {
  if (!raw) return '';
  return raw
    .replace(/\+/g, ' ')
    .replace(/%20/g, ' ')
    .replace(/\\n/g, '\n')
    .replace(/%0A/gi, '\n');
}

// ─────────────────────────────────────────────
// Image generator
// ─────────────────────────────────────────────

function generateImage(opts) {
  const {
    width, height,
    bg, textColor, text,
    neon, neonColor,
    fontSize, fontFamily,
    bold, italic,
    borderWidth, borderColor,
    opacity, radius,
    gradient, gradientColor2, gradientDir,
    pattern,
    showDimensions,
    watermark
  } = opts;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // --- background ---
  ctx.globalAlpha = opacity !== undefined ? opacity : 1;

  if (gradient && gradientColor2) {
    let grd;
    if (gradientDir === 'radial') {
      grd = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, Math.max(width, height)/2);
    } else if (gradientDir === 'diagonal') {
      grd = ctx.createLinearGradient(0, 0, width, height);
    } else {
      // default horizontal
      grd = ctx.createLinearGradient(0, 0, width, 0);
    }
    grd.addColorStop(0, bg);
    grd.addColorStop(1, gradientColor2);
    ctx.fillStyle = grd;
  } else {
    ctx.fillStyle = bg;
  }

  if (radius > 0) {
    roundRect(ctx, 0, 0, width, height, radius);
    ctx.fill();
  } else {
    ctx.fillRect(0, 0, width, height);
  }

  ctx.globalAlpha = 1;

  // --- pattern overlay ---
  if (pattern === 'dots') {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    const gap = 20;
    for (let x = 0; x < width; x += gap) {
      for (let y = 0; y < height; y += gap) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'grid') {
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 1;
    const gap = 30;
    for (let x = 0; x < width; x += gap) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += gap) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
  } else if (pattern === 'diagonal') {
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    const gap = 25;
    for (let i = -height; i < width + height; i += gap) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + height, height); ctx.stroke();
    }
  }

  // --- border ---
  if (borderWidth > 0) {
    ctx.strokeStyle = borderColor || textColor;
    ctx.lineWidth = borderWidth;
    if (radius > 0) {
      roundRect(ctx, borderWidth/2, borderWidth/2, width - borderWidth, height - borderWidth, radius);
      ctx.stroke();
    } else {
      ctx.strokeRect(borderWidth/2, borderWidth/2, width - borderWidth, height - borderWidth);
    }
  }

  // --- text ---
  const lines = text ? text.split('\n') : [];
  const autoSize = fontSize || Math.max(14, Math.min(width / 10, height / 6, 72));
  const fStyle = `${italic ? 'italic ' : ''}${bold ? 'bold ' : ''}${autoSize}px ${fontFamily || 'Arial, sans-serif'}`;
  ctx.font = fStyle;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lineH = autoSize * 1.35;
  const totalH = lines.length * lineH;
  const startY = height / 2 - totalH / 2 + lineH / 2;

  lines.forEach((line, i) => {
    const y = startY + i * lineH;
    const x = width / 2;

    if (neon) {
      const nc = neonColor || textColor;
      ctx.shadowColor = nc;
      ctx.shadowBlur = 20;
      ctx.fillStyle = nc;
      ctx.fillText(line, x, y);
      ctx.shadowBlur = 40;
      ctx.fillText(line, x, y);
      ctx.shadowBlur = 80;
      ctx.globalAlpha = 0.5;
      ctx.fillText(line, x, y);
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.shadowColor = 'transparent';
    } else {
      ctx.fillStyle = textColor;
      ctx.fillText(line, x, y);
    }
  });

  // --- show dimensions overlay ---
  if (showDimensions) {
    const dimText = `${width} × ${height}`;
    const dimSize = Math.max(10, Math.min(width / 18, 16));
    ctx.font = `${dimSize}px monospace`;
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(dimText, width - 8, height - 6);
  }

  // --- watermark ---
  if (watermark) {
    const wSize = Math.max(9, Math.min(width / 25, 13));
    ctx.font = `${wSize}px monospace`;
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(watermark, 8, height - 6);
  }

  return canvas.toBuffer('image/png');
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ─────────────────────────────────────────────
// Parse query → options
// ─────────────────────────────────────────────

function parseOpts(sizeStr, query) {
  const { width, height } = parseSize(sizeStr || '600x400');

  const bg        = parseColor(query.bg) || parseColor(query['bg-color']) || '#0a0a0a';
  const textColor = parseColor(query['text-colour']) || parseColor(query['text-color']) || '#ffffff';
  const text      = decodeText(query.text || '');
  const neon      = parseBoolean(query.neon);
  const neonColor = parseColor(query['neon-color']) || parseColor(query['neon-colour']) || textColor;
  const fontSize  = parseInt(query['font-size'] || query.fs) || 0;
  const fontFamily= query.font || '';
  const bold      = parseBoolean(query.bold);
  const italic    = parseBoolean(query.italic);
  const borderWidth = parseInt(query['border-width'] || query.border) || 0;
  const borderColor = parseColor(query['border-color'] || query['border-colour']) || '#ffffff';
  const radius    = parseInt(query.radius || query.r) || 0;
  const opacity   = parseFloat(query.opacity) || 1;
  const gradient  = parseBoolean(query.gradient);
  const gradientColor2 = parseColor(query['gradient-color'] || query['gradient-colour'] || query.gc) || '#1a1a2e';
  const gradientDir = query['gradient-dir'] || 'horizontal';
  const pattern   = query.pattern || '';
  const showDimensions = parseBoolean(query.dimensions || query.dim, true);
  const watermark = query.watermark || '';

  return {
    width, height,
    bg, textColor, text,
    neon, neonColor,
    fontSize, fontFamily,
    bold, italic,
    borderWidth, borderColor,
    radius, opacity,
    gradient, gradientColor2, gradientDir,
    pattern,
    showDimensions,
    watermark
  };
}

// ─────────────────────────────────────────────
// Routes
// ─────────────────────────────────────────────

// Main image route: /:size  e.g. /600x400
app.get('/:size', (req, res, next) => {
  const size = req.params.size;
  if (!/^\d+(x\d+)?$/i.test(size)) return next();

  try {
    const opts = parseOpts(size, req.query);
    const buf = generateImage(opts);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(buf);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// API JSON route: /api/generate
app.get('/api/generate', (req, res) => {
  try {
    const size = req.query.size || '600x400';
    const opts = parseOpts(size, req.query);
    const buf = generateImage(opts);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(buf);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// API info route
app.get('/api/info', (req, res) => {
  res.json({
    name: 'Placeholder Image Text API',
    version: '1.0.0',
    endpoints: {
      image: '/:WIDTHxHEIGHT?params',
      api: '/api/generate?size=WIDTHxHEIGHT&params',
      info: '/api/info',
      docs: '/'
    },
    params: {
      text: 'Text to display. Use + or %20 for space, \\n for newline',
      bg: 'Background color (hex or name), default: 0a0a0a',
      'text-colour': 'Text color (hex or name), default: ffffff',
      neon: 'Enable neon glow effect (true/false)',
      'neon-color': 'Neon glow color (hex or name)',
      'font-size': 'Font size in px',
      font: 'Font family name',
      bold: 'Bold text (true/false)',
      italic: 'Italic text (true/false)',
      border: 'Border width in px',
      'border-color': 'Border color',
      radius: 'Corner radius in px',
      opacity: 'Background opacity 0-1',
      gradient: 'Enable gradient background (true/false)',
      'gradient-color': 'Second gradient color',
      'gradient-dir': 'Gradient direction: horizontal / diagonal / radial',
      pattern: 'Background pattern: dots / grid / diagonal',
      dimensions: 'Show dimension label (true/false, default true)',
      watermark: 'Watermark text'
    }
  });
});

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`✦ Placeholder Image Text running on http://localhost:${PORT}`);
});
